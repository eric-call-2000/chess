import { useEffect, useMemo, useState } from 'react';
import type { Color } from 'chess.js';
import { Board } from './Board';
import { EvalGraph } from './EvalGraph';
import { getEngine } from './engine';
import { CLASS_META, CLASS_ORDER, formatEval, mateText, reviewGame, type GameReview } from './review';
import { attachReview, loadGames } from './storage';

interface Props { pgn: string; title: string; gameId?: string; orientation: Color; onBack: () => void }

export function ReviewView({ pgn, title, gameId, orientation: initial, onBack }: Props) {
  const [review, setReview] = useState<GameReview | null>(() => loadGames().find((g) => g.id === gameId)?.review ?? null);
  const [progress, setProgress] = useState<[number, number]>([0, 1]);
  const [error, setError] = useState('');
  const [ply, setPly] = useState(0);
  const [orientation, setOrientation] = useState<Color>(initial);
  const [showBest, setShowBest] = useState(true);

  useEffect(() => {
    if (review) return;
    const signal = { cancelled: false };
    reviewGame(getEngine(), pgn, { onProgress: (d, t) => setProgress([d, t]), signal })
      .then((r) => { if (signal.cancelled) return; setReview(r); setPly(0); if (gameId) attachReview(gameId, r); })
      .catch((e) => { if (!signal.cancelled) setError(String(e?.message ?? e)); });
    return () => { signal.cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const total = review?.moves.length ?? 0;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setPly((p) => Math.max(0, p - 1));
      else if (e.key === 'ArrowRight') setPly((p) => Math.min(total, p + 1));
      else if (e.key === 'ArrowUp') setPly(0);
      else if (e.key === 'ArrowDown') setPly(total);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [total]);

  const pairs = useMemo(() => {
    if (!review) return [];
    const out: { n: number; w: number; b?: number }[] = [];
    for (let i = 0; i < review.moves.length; i += 2) out.push({ n: i / 2 + 1, w: i, b: i + 1 < review.moves.length ? i + 1 : undefined });
    return out;
  }, [review]);

  if (!review) {
    return (
      <div className="home">
        <h1>📊 Game Review</h1>
        <p className="sub">{title}</p>
        {error ? <p className="error">{error}</p> : (
          <>
            <p>Analyzing every move with Stockfish… {progress[0]} / {progress[1]}</p>
            <div className="progress"><div style={{ width: `${(progress[0] / progress[1]) * 100}%` }} /></div>
          </>
        )}
        <button className="ghost" onClick={onBack}>← Back</button>
      </div>
    );
  }

  const pos = review.positions[ply];
  const move = ply > 0 ? review.moves[ply - 1] : null;
  const meta = move ? CLASS_META[move.classification] : null;
  const bad = move && ['inaccuracy', 'mistake', 'miss', 'blunder'].includes(move.classification);
  const arrows = [];
  if (move && showBest && move.bestUci && bad) arrows.push({ from: move.bestUci.slice(0, 2), to: move.bestUci.slice(2, 4), color: '#81b64c' });
  const evalLabel = formatEval(pos);
  const mateLine = mateText(pos);
  const whitePct = pos.winPct;
  const flipped = orientation === 'b';

  return (
    <div className="layout review">
      <div className="board-col">
        <div className="evalwrap">
          <div className="evalbar" title={evalLabel}>
            <div className="evalfill" style={{ height: `${flipped ? 100 - whitePct : whitePct}%`, [flipped ? 'top' : 'bottom']: 0 } as React.CSSProperties} />
            <span className={`evaltext ${whitePct >= 50 ? (flipped ? 'top' : 'bot') : (flipped ? 'bot' : 'top')}`}>{evalLabel}</span>
          </div>
          <div>
            <Board fen={pos.fen} orientation={orientation} lastMove={move ? { from: move.from, to: move.to } : null}
              arrows={arrows} badge={move && meta ? { square: move.to, symbol: meta.symbol, color: meta.color } : null} />
            <div className="nav">
              <button onClick={() => setPly(0)} disabled={ply === 0}>⏮</button>
              <button onClick={() => setPly(ply - 1)} disabled={ply === 0}>◀</button>
              <button onClick={() => setPly(ply + 1)} disabled={ply === total}>▶</button>
              <button onClick={() => setPly(total)} disabled={ply === total}>⏭</button>
              <button onClick={() => setOrientation(flipped ? 'w' : 'b')}>⇅</button>
              <label className="chk"><input type="checkbox" checked={showBest} onChange={(e) => setShowBest(e.target.checked)} /> best move</label>
            </div>
          </div>
        </div>
      </div>

      <aside className="panel">
        <div className="top">
          <h2>Game Review</h2>
          <button className="ghost" onClick={onBack}>← Home</button>
        </div>
        <p className="muted">{title}{review.opening ? ` · ${review.opening}` : ''}</p>

        <div className="acc">
          <div><span className="muted">White</span><b>{review.accuracy.w.toFixed(1)}</b><span className="muted">accuracy</span></div>
          <div><span className="muted">Black</span><b>{review.accuracy.b.toFixed(1)}</b><span className="muted">accuracy</span></div>
        </div>

        <EvalGraph positions={review.positions} current={ply} onSelect={(i) => setPly(Math.max(0, Math.min(total, i)))} />

        <div className="comment" style={meta ? { borderLeftColor: meta.color } : undefined}>
          {move && meta ? (
            <>
              <span className="badge" style={{ background: meta.color }}>{meta.symbol}</span>
              <div><strong>{move.comment}</strong>
                <div className="muted">Evaluation {evalLabel} · {Math.round(move.accuracy)}% accurate</div>
                {mateLine && <div className="matetag">♚ {mateLine}</div>}</div>
            </>
          ) : <div><strong>Start of the game.</strong>{mateLine && <div className="matetag">♚ {mateLine}</div>}<div className="muted">Use ← → keys or the buttons to step through.</div></div>}
        </div>

        <table className="counts">
          <tbody>
            {CLASS_ORDER.map((c) => (
              <tr key={c}>
                <td><span className="dot" style={{ background: CLASS_META[c].color }} /> {CLASS_META[c].label}</td>
                <td>{review.counts.w[c]}</td>
                <td>{review.counts.b[c]}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <ol className="moves tall">
          {pairs.map((p) => (
            <li key={p.n}>
              <span className="n">{p.n}.</span>
              {[p.w, p.b].map((idx, k) => idx === undefined ? <span key={k} /> : (
                <button key={k} className={`mv ${ply === idx + 1 ? 'cur' : ''}`} onClick={() => setPly(idx + 1)}>
                  <i style={{ color: CLASS_META[review.moves[idx].classification].color }}>{CLASS_META[review.moves[idx].classification].symbol}</i>
                  {review.moves[idx].san}
                </button>
              ))}
            </li>
          ))}
        </ol>
        <p className="muted small">Analysis depth {review.depth} · Stockfish 19 (WASM) running in your browser</p>
      </aside>
    </div>
  );
}
