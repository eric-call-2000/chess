// Shared shape type and path helpers for the portrait drawings (100×100 viewBox).

export interface S {
  d: string;
  f?: string; // fill: colour role name, #hex, url(...) or 'none'
  s?: string; // stroke for line shapes: role name or #hex
  w?: number;
  o?: number;
  g: 'h' | 'b' | 'c'; // head group, body group, custom (unscaled)
  line?: boolean; // stroke-only shape
  nol?: boolean; // no outline
  eye?: boolean; // glows in the Cursed Energy style
  clip?: string;
}

export const r = (n: number) => Math.round(n * 100) / 100;

export const ell = (cx: number, cy: number, rx: number, ry: number) =>
  `M${r(cx - rx)},${r(cy)} A${r(rx)} ${r(ry)} 0 1 0 ${r(cx + rx)},${r(cy)} A${r(rx)} ${r(ry)} 0 1 0 ${r(cx - rx)},${r(cy)} Z`;

export const circ = (cx: number, cy: number, rad: number) => ell(cx, cy, rad, rad);

/** Mirror a path drawn with absolute "x,y" pairs across the vertical centre line. */
export const mx = (d: string) => d.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (_, x, y) => `${r(100 - Number(x))},${y}`);

export const poly = (pts: number[][]) => 'M' + pts.map(([x, y]) => `${r(x)},${r(y)}`).join(' L') + ' Z';

export const star = (cx: number, cy: number, R: number) => {
  const pts: number[][] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? R * 0.45 : R;
    pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
  }
  return poly(pts);
};

export const heart = (cx: number, cy: number, s: number) =>
  `M${r(cx)},${r(cy + s)} C${r(cx - s * 1.6)},${r(cy - s * 0.2)} ${r(cx - s * 0.9)},${r(cy - s * 1.4)} ${r(cx)},${r(cy - s * 0.5)} C${r(cx + s * 0.9)},${r(cy - s * 1.4)} ${r(cx + s * 1.6)},${r(cy - s * 0.2)} ${r(cx)},${r(cy + s)} Z`;
