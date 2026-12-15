import { useState, type CSSProperties } from 'react';
import { Chess, type Color } from 'chess.js';
import { BOTS, DEFAULT_BOT_ID, TIERS, eloLabel, getBot } from './bots';
import { PlayView } from './PlayView';
import { OnlineView } from './OnlineView';
import { newCode, normalizeCode } from './net';
import { ReviewView } from './ReviewView';
import { Portrait } from './Portrait';
import { deleteGame, loadGames, type SavedGame } from './storage';

type View =
  | { kind: 'home' }
  | { kind: 'play'; botId: string; color: Color; nonce: number }
  | { kind: 'online'; role: 'host' | 'guest'; code: string; nonce: number }
  | { kind: 'review'; pgn: string; title: string; gameId?: string; orientation: Color };

const PROFILE_KEY = 'chess-practice.profile.v1';
const SESSION_KEY = 'chess-practice.online.v1';
const hashRoom = () => normalizeCode(new URLSearchParams(location.hash.slice(1)).get('room') ?? '');

function loadProfile(): { name: string; avatar: string } {
  try {
    const p = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? 'null');
    if (p && typeof p.name === 'string' && typeof p.avatar === 'string') return { name: p.name.slice(0, 24), avatar: p.avatar };
  } catch { /* ignore */ }
  return { name: '', avatar: DEFAULT_BOT_ID };
}

/** Resume an online game after a refresh, or accept an invite link. */
function initialView(): { view: View; invite: string } {
  const room = hashRoom();
  try {
    const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null');
    if (s && typeof s.code === 'string' && (s.role === 'host' || s.role === 'guest') && (!room || room === s.code))
      return { view: { kind: 'online', role: s.role, code: s.code, nonce: 0 }, invite: '' };
  } catch { /* ignore */ }
  return { view: { kind: 'home' }, invite: room };
}

export function App() {
  const init = useState(initialView)[0];
  const [view, setView] = useState<View>(init.view);
  const [invite, setInvite] = useState(init.invite);
  const [profile, setProfile] = useState(loadProfile);
  const [botId, setBotId] = useState(() => (init.view.kind === 'online' ? loadProfile().avatar : DEFAULT_BOT_ID));
  const [joinCode, setJoinCode] = useState('');
  const [query, setQuery] = useState('');
  const [colorPref, setColorPref] = useState<'w' | 'b' | 'random'>('w');
  const [games, setGames] = useState<SavedGame[]>(loadGames());
  const [pgnText, setPgnText] = useState('');
  const [pgnError, setPgnError] = useState('');

  const home = () => {
    setGames(loadGames());
    setInvite('');
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    setView({ kind: 'home' });
  };

  const startOnline = (role: 'host' | 'guest', code: string) => {
    const p = { name: profile.name.trim().slice(0, 24), avatar: botId };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
    setProfile(p);
    sessionStorage.removeItem(SESSION_KEY);
    if (role === 'guest') history.replaceState(null, '', `${location.pathname}${location.search}#room=${code}`);
    setView({ kind: 'online', role, code, nonce: Date.now() });
  };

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
  if (view.kind === 'online')
    return (
      <OnlineView
        key={view.nonce}
        role={view.role}
        code={view.code}
        name={profile.name}
        avatarId={botId}
        onHome={home}
        onReview={(g) => setView({ kind: 'review', pgn: g.pgn, title: g.title, gameId: g.id, orientation: g.playerColor })}
      />
    );
  if (view.kind === 'review')
    return <ReviewView pgn={view.pgn} title={view.title} gameId={view.gameId} orientation={view.orientation} onBack={home} />;

  const chosen = getBot(botId);

  const start = () => {
    const color: Color = colorPref === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : colorPref;
    setView({ kind: 'play', botId, color, nonce: Date.now() });
  };

  const pick = (id: string) => {
    setBotId(id);
    // On narrow screens the hero sits above the roster; bring it into view.
    if (window.matchMedia('(max-width: 900px)').matches) window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const q = query.trim().toLowerCase();
  const tierVar = (color: string) => ({ '--tc': color }) as CSSProperties;

  return (
    <div className="home">
      <header className="home-head">
        <h1>♞ Chess Practice</h1>
        <p className="sub">Pick a fighter, play the game, then get a full game review — all in your browser.</p>
      </header>

      <div className="select">
        <aside className="hero" style={tierVar(chosen.tier.color)} aria-live="polite">
          <Portrait bot={chosen} className="hero-img" />
          <div className="hero-info">
            <div className="hero-name">{chosen.name}</div>
            <div className="hero-tier">Tier {chosen.tier.id} · {chosen.tier.name} — <b>{eloLabel(chosen)}</b></div>
            <p className="hero-blurb muted">{chosen.blurb}</p>
            <p className="quote">“{chosen.greet}”</p>
          </div>
          <div className="side-pick" role="group" aria-label="Play as">
            {(['w', 'random', 'b'] as const).map((c) => (
              <button key={c} className={`chip ${colorPref === c ? 'active' : ''}`} onClick={() => setColorPref(c)} aria-pressed={colorPref === c}>
                {c === 'w' ? '⚪ White' : c === 'b' ? '⚫ Black' : '🎲 Random'}
              </button>
            ))}
          </div>
          <button className="fight" onClick={start}>FIGHT</button>
          <div className="online-box">
            <strong>👥 Play a friend online</strong>
            <input placeholder="Your name" maxLength={24} value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })} aria-label="Your name" />
            <p className="muted small">You'll play as {chosen.name}.</p>
            {invite ? (
              <button className="primary" onClick={() => startOnline('guest', invite)}>Join game {invite}</button>
            ) : (
              <>
                <button className="primary" onClick={() => startOnline('host', newCode())}>Create game &amp; get link</button>
                <div className="row">
                  <input placeholder="Have a code?" value={joinCode} maxLength={12} style={{ flex: 1, margin: 0 }}
                    onChange={(e) => setJoinCode(e.target.value)} aria-label="Room code" />
                  <button disabled={normalizeCode(joinCode).length < 4} onClick={() => startOnline('guest', normalizeCode(joinCode))}>Join</button>
                </div>
              </>
            )}
          </div>
        </aside>

        <section className="roster">
          <div className="roster-head">
            <h2>Choose your opponent</h2>
            <input className="search" placeholder="Search characters…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <p className="muted small roster-note">100 opponents, ranked by in-universe intelligence. Tap or hover a portrait to see who it is; double-click to fight straight away.</p>
          {TIERS.map((t) => {
            const bots = BOTS.filter((b) => b.tier.id === t.id && (!q || b.name.toLowerCase().includes(q)));
            if (!bots.length) return null;
            return (
              <div key={t.id} className="tier-row" style={tierVar(t.color)}>
                <div className="tier-title">
                  <strong>Tier {t.id} · {t.name}</strong>
                  <span className="muted small">{eloLabel(bots[0])}–{eloLabel(bots[bots.length - 1])} · {t.desc}</span>
                </div>
                <div className="tiles">
                  {bots.map((b) => (
                    <button key={b.id} className={`tile ${b.id === botId ? 'active' : ''}`} title={`${b.name} · ${eloLabel(b)}`}
                      aria-label={`${b.name}, ${eloLabel(b)}`} aria-pressed={b.id === botId} onClick={() => pick(b.id)} onDoubleClick={start}>
                      <Portrait bot={b} />
                      <span className="tile-name">{b.name}</span>
                      <span className="tile-elo">{eloLabel(b)}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
          {q && !BOTS.some((b) => b.name.toLowerCase().includes(q)) && <p className="muted">No character matches “{query}”.</p>}
        </section>
      </div>

      <div className="lower">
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
    </div>
  );
}
