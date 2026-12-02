import { useState } from 'react';
import { Chess, type Color } from 'chess.js';
import { BOTS } from './bots';
import { PlayView } from './PlayView';
import { ReviewView } from './ReviewView';
import { deleteGame, loadGames, type SavedGame } from './storage';

type View =
  | { kind: 'home' }
  | { kind: 'play'; botId: string; color: Color; nonce: number }
  | { kind: 'review'; pgn: string; title: string; gameId?: string; orientation: Color };

export function App() {
  const [view, setView] = useState<View>({ kind: 'home' });
  const [botId, setBotId] = useState('club');
  const [colorPref, setColorPref] = useState<'w' | 'b' | 'random'>('w');
  const [games, setGames] = useState<SavedGame[]>(loadGames());
  const [pgnText, setPgnText] = useState('');
  const [pgnError, setPgnError] = useState('');

  const home = () => { setGames(loadGames()); setView({ kind: 'home' }); };

  if (view.kind === 'play')
    return (
      <PlayView
        key={view.nonce}
        botId={view.botId}
        color={view.color}
        onHome={home}
        onRematch={() => setView({ ...view, nonce: view.nonce + 1 })}
        onReview={(g) => setView({ kind: 'review', pgn: g.pgn, title: g.title, gameId: g.id, orientation: g.playerColor })}
      />
    );
  if (view.kind === 'review')
    return <ReviewView pgn={view.pgn} title={view.title} gameId={view.gameId} orientation={view.orientation} onBack={home} />;

  const start = () => {
    const color: Color = colorPref === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : colorPref;
    setView({ kind: 'play', botId, color, nonce: Date.now() });
  };

  const importPgn = () => {
    try {
      const c = new Chess();
      c.loadPgn(pgnText.trim());
      if (c.history().length < 2) throw new Error('too short');
      const h = c.getHeaders();
      setView({ kind: 'review', pgn: c.pgn(), title: h.White && h.Black && h.White !== '?' ? `${h.White} vs ${h.Black}` : 'Imported game', orientation: 'w' });
    } catch {
      setPgnError('Could not read that PGN. Paste a complete game with at least two moves.');
    }
  };

  return (
    <div className="home">
      <h1>♞ Chess Practice</h1>
      <p className="sub">Play a bot, then get a full game review — all in your browser.</p>

      <section>
        <h2>Choose your opponent</h2>
        <div className="bots">
          {BOTS.map((b) => (
            <button key={b.id} className={`bot ${b.id === botId ? 'active' : ''}`} onClick={() => setBotId(b.id)}>
              <span className="bot-icon">{b.icon}</span>
              <span className="bot-name">{b.name}</span>
              <span className="bot-elo">{b.id === 'stockfish' ? 'Max' : b.elo}</span>
              <span className="bot-blurb">{b.blurb}</span>
            </button>
          ))}
        </div>
        <div className="row">
          <span>Play as</span>
          {(['w', 'random', 'b'] as const).map((c) => (
            <button key={c} className={`chip ${colorPref === c ? 'active' : ''}`} onClick={() => setColorPref(c)}>
              {c === 'w' ? '⚪ White' : c === 'b' ? '⚫ Black' : '🎲 Random'}
            </button>
          ))}
          <button className="primary" onClick={start}>Start game</button>
        </div>
      </section>

      <section>
        <h2>Recent games</h2>
        {games.length === 0 && <p className="muted">No games yet — your finished games and reviews are saved here.</p>}
        <ul className="games">
          {games.map((g) => (
            <li key={g.id}>
              <div>
                <strong>{g.title}</strong>
                <div className="muted">{new Date(g.date).toLocaleString()} · {g.result}{g.review ? ' · reviewed' : ''}</div>
              </div>
              <div className="row">
                <button onClick={() => setView({ kind: 'review', pgn: g.pgn, title: g.title, gameId: g.id, orientation: g.playerColor })}>Review</button>
                <button className="ghost" onClick={() => { deleteGame(g.id); setGames(loadGames()); }}>✕</button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Review any game</h2>
        <textarea placeholder="Paste a PGN here (e.g. from chess.com or lichess)…" value={pgnText}
          onChange={(e) => { setPgnText(e.target.value); setPgnError(''); }} rows={4} />
        <div className="row">
          <button onClick={importPgn} disabled={!pgnText.trim()}>Analyze PGN</button>
          {pgnError && <span className="error">{pgnError}</span>}
        </div>
      </section>
    </div>
  );
}
