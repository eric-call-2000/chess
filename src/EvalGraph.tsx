import type { PositionEval } from './review';

export function EvalGraph({ positions, current, onSelect }: { positions: PositionEval[]; current: number; onSelect: (i: number) => void }) {
  const W = 400, H = 90;
  const n = Math.max(1, positions.length - 1);
  const x = (i: number) => (i / n) * W;
  const y = (p: number) => H - (p / 100) * H;
  const pts = positions.map((p, i) => `${x(i)},${y(p.winPct)}`);
  const area = `M0,${H} L${pts.join(' L')} L${W},${H} Z`;
  return (
    <svg className="graph" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        onSelect(Math.round(((e.clientX - r.left) / r.width) * n));
      }}>
      <rect width={W} height={H} fill="#3a3835" />
      <path d={area} fill="#f1f1f1" />
      <line x1="0" y1={H / 2} x2={W} y2={H / 2} stroke="#888" strokeWidth="0.5" strokeDasharray="3 3" />
      <line x1={x(current)} y1="0" x2={x(current)} y2={H} stroke="#f7c631" strokeWidth="1.5" />
    </svg>
  );
}
