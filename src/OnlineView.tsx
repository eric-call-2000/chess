import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import { Board } from './Board';
import { getBot } from './bots';
import { openRoom, type Msg, type Room } from './net';
import { Portrait } from './Portrait';
import { saveGame, type SavedGame } from './storage';

interface Props {
  role: 'host' | 'guest';
  code: string;
  name: string;
  avatarId: string;
  onHome: () => void;
  onReview: (g: SavedGame) => void;
}

const SESSION_KEY = 'chess-practice.online.v1';
interface Session { code: string; role: 'host' | 'guest'; pgn: string; color: Color | null; gameNo: number }

function loadSession(code: string, role: string): Session | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null');
    return s && s.code === code && s.role === role ? s : null;
  } catch { return null; }
}

export const shareLink = (code: string) => `${location.origin}${location.pathname}#room=${code}`;

export function OnlineView({ role, code, name, avatarId, onHome, onReview }: Props) {
  const me = getBot(avatarId);
  const saved = useMemo(() => loadSession(code, role), [code, role]);

  const chessRef = useRef(new Chess());
  const chess = chessRef.current;
  const colorRef = useRef<Color | null>(saved?.color ?? (role === 'host' ? (Math.random() < 0.5 ? 'w' : 'b') : null));
  const gameNoRef = useRef(saved?.gameNo ?? 0);
  const roomRef = useRef<Room | null>(null);
  const peerRef = useRef<{ name: string; avatar: string } | null>(null);
  const overRef = useRef(false);
  const offerRef = useRef<'none' | 'sent' | 'received'>('none');
  const rematchRef = useRef({ me: false, them: false });
  const handleRef = useRef<(m: Msg) => void>(() => {});

  const [fen, setFen] = useState(() => {
    if (saved?.pgn) { try { chess.loadPgn(saved.pgn); } catch { chess.reset(); } }
    return chess.fen();
  });
  const [myColor, setMyColor] = useState<Color | null>(colorRef.current);
  const [peer, setPeer] = useState<{ name: string; avatar: string } | null>(null);
  const [connected, setConnected] = useState(false);
  const [over, setOver] = useState<{ text: string; saved: SavedGame } | null>(null);
  const [offer, setOfferState] = useState<'none' | 'sent' | 'received'>('none');
  const [rematch, setRematchState] = useState({ me: false, them: false });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [orientation, setOrientation] = useState<Color | null>(null);

  const setOffer = (o: 'none' | 'sent' | 'received') => { offerRef.current = o; setOfferState(o); };
  const setRematch = (r: { me: boolean; them: boolean }) => { rematchRef.current = r; setRematchState(r); };
  const setColor = (c: Color) => { colorRef.current = c; setMyColor(c); };

  const persist = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ code, role, pgn: chess.pgn(), color: colorRef.current, gameNo: gameNoRef.current } satisfies Session));
    } catch { /* ignore */ }
  };

  const names = () => {
    const mine = name || 'You';
    const theirs = peerRef.current?.name || 'Opponent';
    return colorRef.current === 'w' ? { white: mine, black: theirs } : { white: theirs, black: mine };
  };

  const finish = (text: string, result: string) => {
    if (overRef.current) return;
    overRef.current = true;
    const { white, black } = names();
    chess.setHeader('White', white);
    chess.setHeader('Black', black);
    chess.setHeader('Result', result);
    chess.setHeader('Date', new Date().toISOString().slice(0, 10).replace(/-/g, '.'));
    const g: SavedGame = {
      id: `online-${code}-${gameNoRef.current}`, date: Date.now(), title: `${white} vs ${black}`,
      pgn: chess.pgn(), result: text, playerColor: colorRef.current ?? 'w',
    };
    saveGame(g);
    setOffer('none');
    setOver({ text, saved: g });
  };

  /** Refresh the board and detect the end of the game. */
  const sync = () => {
    setFen(chess.fen());
    persist();
    if (!chess.isGameOver()) return;
    if (chess.isCheckmate()) {
      const winner: Color = chess.turn() === 'w' ? 'b' : 'w';
      finish(winner === colorRef.current ? 'Checkmate — you won!' : 'Checkmate — you lost', winner === 'w' ? '1-0' : '0-1');
    } else {
      finish(chess.isStalemate() ? 'Stalemate' : chess.isThreefoldRepetition() ? 'Draw by repetition'
        : chess.isInsufficientMaterial() ? 'Draw — insufficient material' : 'Draw by 50-move rule', '1/2-1/2');
    }
  };

  const hello = (): Msg => ({
    t: 'hello', name: name.slice(0, 40), avatar: avatarId, pgn: chess.pgn(),
    hostColor: role === 'host' ? colorRef.current ?? undefined : undefined,
  });

  const handle = (m: Msg) => {
    if (m.t === 'hello') {
      const info = { name: (m.name || 'Opponent').slice(0, 40), avatar: m.avatar };
      peerRef.current = info;
      setPeer(info);
      if (role === 'guest' && m.hostColor) setColor(m.hostColor === 'w' ? 'b' : 'w');
      // If the other side is ahead (e.g. we refreshed), adopt their game, but only if ours is a prefix of it.
      try {
        const theirs = new Chess();
        theirs.loadPgn(m.pgn);
        const a = chess.history(), b = theirs.history();
        if (b.length > a.length && a.every((s, i) => s === b[i])) { chess.loadPgn(m.pgn); sync(); }
      } catch { /* ignore bad pgn */ }
      return;
    }
    if (m.t === 'rematch') {
      setRematch({ ...rematchRef.current, them: true });
      return;
    }
    if (overRef.current) return;
    const mine = colorRef.current;
    if (!mine) return;
    switch (m.t) {
      case 'move': {
        if (chess.turn() === mine || m.ply !== chess.history().length) {
          roomRef.current?.send(hello()); // out of step: share our game so the other side can resync
          return;
        }
        try { chess.move({ from: m.from, to: m.to, promotion: m.promotion }); } catch { return; }
        sync();
        return;
      }
      case 'resign':
        finish('Opponent resigned — you won!', mine === 'w' ? '1-0' : '0-1');
        return;
      case 'draw-offer':
        setOffer('received');
        return;
      case 'draw-accept':
        if (offerRef.current === 'sent') finish('Draw agreed', '1/2-1/2');
        return;
      case 'draw-decline':
        if (offerRef.current === 'sent') { setOffer('none'); setNotice('Draw offer declined.'); }
        return;
    }
  };
  handleRef.current = handle;
  const helloRef = useRef(hello);
  helloRef.current = hello;

  useEffect(() => {
    const room = openRoom(role, code);
    roomRef.current = room;
    room.onOpen = () => { setConnected(true); setError(''); setNotice(''); room.send(helloRef.current()); };
    room.onMessage = (m) => handleRef.current(m);
    room.onClose = () => { setConnected(false); setNotice('Opponent disconnected. They can rejoin with the same link.'); };
    room.onError = (t) => setError(t);
    persist();
    return () => { room.close(); roomRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, code]);

  // Rematch: when both sides asked, swap colours and start over.
  useEffect(() => {
    if (!rematch.me || !rematch.them) return;
    chess.reset();
    overRef.current = false;
    gameNoRef.current += 1;
    if (colorRef.current) setColor(colorRef.current === 'w' ? 'b' : 'w');
    setRematch({ me: false, them: false });
    setOver(null);
    setOffer('none');
    setNotice('');
    setFen(chess.fen());
    persist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rematch]);

  const playerMove = (from: Square, to: Square, promotion?: PieceSymbol) => {
    if (overRef.current || !connected || !myColor || chess.turn() !== myColor) return;
    const ply = chess.history().length;
    try { chess.move({ from, to, promotion }); } catch { return; }
    roomRef.current?.send({ t: 'move', from, to, promotion, ply });
    sync();
  };

  const resign = () => {
    if (over || chess.history().length === 0) return;
    roomRef.current?.send({ t: 'resign' });
    finish('You resigned', myColor === 'w' ? '0-1' : '1-0');
  };
  const offerDraw = () => { roomRef.current?.send({ t: 'draw-offer' }); setOffer('sent'); setNotice(''); };
  const answerDraw = (accept: boolean) => {
    roomRef.current?.send({ t: accept ? 'draw-accept' : 'draw-decline' });
    if (accept) finish('Draw agreed', '1/2-1/2'); else setOffer('none');
  };
  const askRematch = () => { roomRef.current?.send({ t: 'rematch' }); setRematch({ ...rematchRef.current, me: true }); };
  const leave = () => { sessionStorage.removeItem(SESSION_KEY); onHome(); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(shareLink(code)); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ignore */ }
  };

  const opp = peer ? getBot(peer.avatar) : null;
  const verbose = chess.history({ verbose: true });
  const last = verbose[verbose.length - 1];
  const pairs = useMemo(() => {
    const out: [string, string?][] = [];
    for (let i = 0; i < verbose.length; i += 2) out.push([verbose[i].san, verbose[i + 1]?.san]);
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen]);
  const listRef = useRef<HTMLOListElement>(null);
  useEffect(() => { listRef.current?.scrollTo({ top: 1e6 }); }, [fen]);

  const flipped = orientation ?? myColor ?? 'w';
  const yourTurn = !over && myColor && chess.turn() === myColor;

  return (
    <div className="layout">
      <div className="board-col">
        <div className="player-tag">
          {opp && <Portrait bot={opp} className="avatar" size={36} />}
          <span>{peer?.name ?? 'Waiting for opponent…'}</span>
          <span className="muted">{opp?.name}</span>
          {!over && myColor && connected && !yourTurn && <span className="thinking">their move…</span>}
        </div>
        <Board fen={fen} orientation={flipped} playable={over || !connected ? null : myColor} onMove={playerMove}
          lastMove={last ? { from: last.from, to: last.to } : null} />
        <div className="player-tag">
          <Portrait bot={me} className="avatar" size={36} />
          <span>{name || 'You'}</span><span className="muted">{me.name}</span>
          {yourTurn && connected && <span className="thinking">your move</span>}
        </div>
      </div>

      <aside className="panel">
        <div className="vs" style={{ borderColor: me.tier.color }}>
          <div>
            <h2>Online game</h2>
            <p className="muted small">
              <span className={connected ? 'dot-on' : 'dot-off'} />
              {connected ? 'Connected' : role === 'host' ? 'Waiting for your friend…' : 'Connecting…'}
              {myColor && ` · you are ${myColor === 'w' ? 'White' : 'Black'}`}
            </p>
          </div>
        </div>

        {role === 'host' && !connected && !over && (
          <div className="online-box">
            <p className="small">Send this link to your friend:</p>
            <input readOnly value={shareLink(code)} onFocus={(e) => e.currentTarget.select()} />
            <div className="row"><button className="primary" onClick={copy}>{copied ? '✓ Copied' : 'Copy link'}</button>
              <span className="muted small">Room code: <b>{code}</b></span></div>
            <p className="muted small">Keep this tab open while you play: the game runs directly between your browsers.</p>
          </div>
        )}
        {error && <p className="error">{error}</p>}
        {notice && <p className="muted small">{notice}</p>}

        <ol className="moves" ref={listRef}>
          {pairs.length === 0 && <li className="muted">{myColor === 'w' ? 'You move first.' : myColor === 'b' ? 'White moves first.' : 'Waiting for the game to start…'}</li>}
          {pairs.map(([w, b], i) => (<li key={i}><span className="n">{i + 1}.</span><span>{w}</span><span>{b}</span></li>))}
        </ol>

        {over ? (
          <div className="result">
            <h3>{over.text}</h3>
            <button className="primary" onClick={() => onReview(over.saved)}>📊 Game Review</button>
            <button onClick={askRematch} disabled={rematch.me || !connected}>
              {rematch.me ? 'Waiting for opponent…' : rematch.them ? 'Accept rematch (swap colours)' : 'Rematch (swap colours)'}
            </button>
            <button className="ghost" onClick={leave}>Home</button>
          </div>
        ) : (
          <div className="controls">
            {offer === 'received' ? (
              <>
                <span className="small">Opponent offers a draw</span>
                <button className="primary" onClick={() => answerDraw(true)}>Accept</button>
                <button onClick={() => answerDraw(false)}>Decline</button>
              </>
            ) : (
              <button onClick={offerDraw} disabled={!connected || offer === 'sent' || verbose.length === 0}>
                {offer === 'sent' ? 'Draw offered…' : '½ Offer draw'}
              </button>
            )}
            <button onClick={() => setOrientation(flipped === 'w' ? 'b' : 'w')}>⇅ Flip</button>
            <button className="danger" onClick={resign} disabled={verbose.length === 0 || !connected}>🏳 Resign</button>
            <button className="ghost" onClick={leave}>Quit</button>
          </div>
        )}
      </aside>
    </div>
  );
}
