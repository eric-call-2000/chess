import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import { Board } from './Board';
import { eloLabel, getBot, pickLine, type Lines } from './bots';
import { getEngine } from './engine';
import { saveGame, type SavedGame } from './storage';

interface Props {
  botId: string;
  color: Color;
  onHome: () => void;
  onRematch: () => void;
  onReview: (g: SavedGame) => void;
}

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function PlayView({ botId, color, onHome, onRematch, onReview }: Props) {
  const bot = getBot(botId);
  const chessRef = useRef(new Chess());
  const idRef = useRef(String(Date.now()));
  const [fen, setFen] = useState(chessRef.current.fen());
  const [orientation, setOrientation] = useState<Color>(color);
  const [thinking, setThinking] = useState(false);
  const [over, setOver] = useState<{ text: string; saved: SavedGame } | null>(null);
  const [engineError, setEngineError] = useState('');
  const [speech, setSpeech] = useState<{ text: string; n: number }>({ text: bot.greet, n: 0 });
  const say = (text: string) => setSpeech((s) => ({ text, n: s.n + 1 }));
  const sayLine = (kind: keyof Lines, chance = 1) => { if (Math.random() < chance) say(pickLine(bot, kind)); };

  const chess = chessRef.current;
  const title = `${color === 'w' ? 'You' : bot.name} vs ${color === 'w' ? bot.name : 'You'}`;

  // warm up the engine so the first bot move is quick
  useEffect(() => {
    getEngine().ready.catch(() => setEngineError('Could not start the chess engine.'));
  }, []);

  const finish = (text: string, result: string) => {
    chess.setHeader('White', color === 'w' ? 'You' : bot.name);
    chess.setHeader('Black', color === 'b' ? 'You' : bot.name);
    chess.setHeader('Result', result);
    chess.setHeader('Date', new Date().toISOString().slice(0, 10).replace(/-/g, '.'));
    const saved: SavedGame = { id: idRef.current, date: Date.now(), title, pgn: chess.pgn(), result: text, playerColor: color };
    saveGame(saved);
    setOver({ text, saved });
  };

  const sync = () => {
    setFen(chess.fen());
    if (!chess.isGameOver()) return;
    const winner = chess.turn() === 'w' ? 'b' : 'w';
    if (chess.isCheckmate()) {
      say(winner === color ? bot.lose : bot.win);
      finish(winner === color ? 'Checkmate — you won!' : 'Checkmate — you lost', winner === 'w' ? '1-0' : '0-1');
    } else {
      sayLine('draw');
      const why = chess.isStalemate() ? 'Stalemate' : chess.isThreefoldRepetition() ? 'Draw by repetition'
        : chess.isInsufficientMaterial() ? 'Draw — insufficient material' : 'Draw by 50-move rule';
      finish(why, '1/2-1/2');
    }
  };

  const playerMove = (from: Square, to: Square, promotion?: PieceSymbol) => {
    if (over || chess.turn() !== color) return;
    let m;
    try { m = chess.move({ from, to, promotion }); } catch { return; }
    if (m.captured && VALUE[m.captured] >= 3) sayLine('hurt', 0.8);
    sync();
  };

  // Bot turn
  useEffect(() => {
    if (over || chess.isGameOver() || chess.turn() === color) return;
    let cancelled = false;
    setThinking(true);
    (async () => {
      const t0 = performance.now();
      let uci: string | null;
      if (Math.random() < bot.randomMove) {
        const ms = chess.moves({ verbose: true });
        const m = ms[Math.floor(Math.random() * ms.length)];
        uci = m.from + m.to + (m.promotion ?? '');
      } else {
        try { uci = await getEngine().bestMove(chess.fen(), bot.strength); }
        catch { setEngineError('The chess engine failed to respond.'); uci = null; }
      }
      await sleep(Math.max(0, 400 - (performance.now() - t0)));
      if (cancelled) return;
      setThinking(false);
      if (!uci) return;
      const m = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
      if (m.san.endsWith('+')) sayLine('check', 0.7);
      else if (m.captured) sayLine('capture', VALUE[m.captured] >= 3 ? 0.9 : 0.35);
      sync();
    })();
    return () => { cancelled = true; setThinking(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, over]);

  const undo = () => {
    if (over || chess.history().length === 0) return;
    if (chess.turn() === color) { chess.undo(); if (chess.history().length > 0 || color === 'w') chess.undo(); }
    else chess.undo();
    setFen(chess.fen());
  };

  const resign = () => {
    if (over || chess.history().length === 0) return;
    say(bot.win);
    finish('You resigned', color === 'w' ? '0-1' : '1-0');
  };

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

  return (
    <div className="layout">
      <div className="board-col">
        <div className="player-tag">
          <span className="avatar" style={{ borderColor: bot.tier.color }}>{bot.icon}</span>
          <span>{bot.name}</span><span className="muted">{eloLabel(bot)}</span>
          {thinking && <span className="thinking">thinking…</span>}
        </div>
        <div className="speech" key={speech.n} style={{ borderColor: bot.tier.color }}>{speech.text}</div>
        <Board fen={fen} orientation={orientation} playable={over ? null : color} onMove={playerMove}
          lastMove={last ? { from: last.from, to: last.to } : null} />
        <div className="player-tag"><span>🙂 You</span></div>
      </div>

      <aside className="panel">
        <h2>vs {bot.name}</h2>
        <p className="muted small">Tier {bot.tier.id} · {bot.tier.name} — {bot.blurb}</p>
        {engineError && <p className="error">{engineError}</p>}
        <ol className="moves" ref={listRef}>
          {pairs.length === 0 && <li className="muted">Make your move{color === 'b' ? ' after the bot opens' : ''}…</li>}
          {pairs.map(([w, b], i) => (<li key={i}><span className="n">{i + 1}.</span><span>{w}</span><span>{b}</span></li>))}
        </ol>

        {over ? (
          <div className="result">
            <h3>{over.text}</h3>
            <button className="primary" onClick={() => onReview(over.saved)}>📊 Game Review</button>
            <button onClick={onRematch}>Rematch</button>
            <button className="ghost" onClick={onHome}>Home</button>
          </div>
        ) : (
          <div className="controls">
            <button onClick={undo} disabled={verbose.length === 0}>↶ Take back</button>
            <button onClick={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}>⇅ Flip</button>
            <button className="danger" onClick={resign} disabled={verbose.length === 0}>🏳 Resign</button>
            <button className="ghost" onClick={onHome}>Quit</button>
          </div>
        )}
      </aside>
    </div>
  );
}
