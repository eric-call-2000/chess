import { useMemo, useState } from 'react';
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';

const GLYPH: Record<PieceSymbol, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const FILES = 'abcdefgh';

export interface Arrow { from: string; to: string; color: string }
export interface Badge { square: string; symbol: string; color: string }

interface Props {
  fen: string;
  orientation: Color;
  /** Side the user may move; null/undefined = read-only board. */
  playable?: Color | null;
  onMove?: (from: Square, to: Square, promotion?: PieceSymbol) => void;
  lastMove?: { from: string; to: string } | null;
  arrows?: Arrow[];
  badge?: Badge | null;
}

export function Board({ fen, orientation, playable, onMove, lastMove, arrows = [], badge }: Props) {
  const chess = useMemo(() => new Chess(fen), [fen]);
  const [selected, setSelected] = useState<Square | null>(null);
  const [promo, setPromo] = useState<{ from: Square; to: Square } | null>(null);

  const canMove = !!playable && chess.turn() === playable && !chess.isGameOver();
  const targets = useMemo(() => {
    if (!selected || !canMove) return new Map<string, boolean>();
    return new Map(chess.moves({ square: selected, verbose: true }).map((m) => [m.to, !!m.captured || m.flags.includes('e')]));
  }, [chess, selected, canMove]);

  const kingInCheck = chess.isCheck()
    ? chess.board().flat().find((p) => p && p.type === 'k' && p.color === chess.turn())?.square
    : undefined;

  const squares: Square[] = [];
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const file = orientation === 'w' ? c : 7 - c;
      const rank = orientation === 'w' ? 7 - r : r;
      squares.push((FILES[file] + (rank + 1)) as Square);
    }

  const center = (sq: string) => {
    const f = FILES.indexOf(sq[0]);
    const rk = Number(sq[1]) - 1;
    return orientation === 'w' ? { x: f + 0.5, y: 7 - rk + 0.5 } : { x: 7 - f + 0.5, y: rk + 0.5 };
  };

  const tryMove = (from: Square, to: Square) => {
    const piece = chess.get(from);
    const legal = chess.moves({ square: from, verbose: true }).some((m) => m.to === to);
    setSelected(null);
    if (!legal || !piece) return;
    if (piece.type === 'p' && (to[1] === '8' || to[1] === '1')) setPromo({ from, to });
    else onMove?.(from, to);
  };

  const click = (sq: Square) => {
    if (!canMove) return;
    if (selected && targets.has(sq)) return tryMove(selected, sq);
    const p = chess.get(sq);
    setSelected(p && p.color === playable && sq !== selected ? sq : null);
  };

  const badgePos = badge ? center(badge.square) : null;

  return (
    <div className="board" onDragOver={(e) => e.preventDefault()}>
      {squares.map((sq) => {
        const f = FILES.indexOf(sq[0]);
        const rk = Number(sq[1]) - 1;
        const dark = (f + rk) % 2 === 0;
        const p = chess.get(sq);
        const cls = ['sq', dark ? 'dark' : 'light'];
        if (lastMove && (sq === lastMove.from || sq === lastMove.to)) cls.push('last');
        if (sq === selected) cls.push('selected');
        if (sq === kingInCheck) cls.push('check');
        const isTarget = targets.has(sq);
        return (
          <div
            key={sq}
            className={cls.join(' ')}
            onClick={() => click(sq)}
            onDrop={(e) => {
              e.preventDefault();
              const from = e.dataTransfer.getData('text/plain') as Square;
              if (from && canMove) tryMove(from, sq);
            }}
          >
            {p && (
              <span
                className={`piece ${p.color === 'w' ? 'white' : 'black'}`}
                draggable={canMove && p.color === playable}
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', sq);
                  setSelected(sq);
                }}
              >
                {GLYPH[p.type]}&#xFE0E;
              </span>
            )}
            {isTarget && <span className={targets.get(sq) ? 'ring' : 'dot'} />}
            {sq[1] === (orientation === 'w' ? '1' : '8') && <span className="coord file">{sq[0]}</span>}
            {sq[0] === (orientation === 'w' ? 'a' : 'h') && <span className="coord rank">{sq[1]}</span>}
          </div>
        );
      })}

      <svg className="overlay" viewBox="0 0 8 8">
        <defs>
          {[...new Set(arrows.map((a) => a.color))].map((c) => (
            <marker key={c} id={`ah-${c.replace('#', '')}`} markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto">
              <path d="M0,0 L4,2 L0,4 z" fill={c} />
            </marker>
          ))}
        </defs>
        {arrows.map((a, i) => {
          const s = center(a.from), e = center(a.to);
          return (
            <line key={i} x1={s.x} y1={s.y} x2={e.x} y2={e.y} stroke={a.color} strokeWidth="0.17"
              strokeLinecap="round" opacity="0.85" markerEnd={`url(#ah-${a.color.replace('#', '')})`} />
          );
        })}
        {badge && badgePos && (
          <g transform={`translate(${badgePos.x + 0.3}, ${badgePos.y - 0.3})`}>
            <circle r="0.27" fill={badge.color} stroke="#fff" strokeWidth="0.04" />
            <text textAnchor="middle" dy="0.1" fontSize="0.27" fontWeight="800" fill="#fff">{badge.symbol}</text>
          </g>
        )}
      </svg>

      {promo && (
        <div className="promo">
          {(['q', 'n', 'r', 'b'] as PieceSymbol[]).map((t) => (
            <button key={t} onClick={() => { onMove?.(promo.from, promo.to, t); setPromo(null); }}>
              <span className={`piece ${playable === 'w' ? 'white' : 'black'}`}>{GLYPH[t]}&#xFE0E;</span>
            </button>
          ))}
          <button className="cancel" onClick={() => setPromo(null)}>✕</button>
        </div>
      )}
    </div>
  );
}
