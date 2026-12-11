// Procedural character portraits. Every portrait is built once as a list of
// shapes tagged with colour *roles* (skin, hair, cloth, eyes…); each art style
// then decides how those roles are painted. Original drawings — no official art.
import type { Hair, Look } from './types';
import { CUSTOM } from './customs';

export type ArtStyle = 'pop' | 'ink' | 'aura';

export const ART_STYLES: { id: ArtStyle; name: string; desc: string }[] = [
  { id: 'pop', name: 'Pop', desc: 'Bold flat colour and big chibi heads' },
  { id: 'ink', name: 'Manga Ink', desc: 'Black-and-white linework with screentone' },
  { id: 'aura', name: 'Cursed Energy', desc: 'Dark silhouettes glowing with each character’s cursed energy' },
];

import { circ, ell, heart, mx, r, star, type S } from './geom';

// ── colour helpers ───────────────────────────────────────────────
const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const hex = (c: number[]) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
const lum = (h: string) => { const [R, G, B] = rgb(h).map((v) => v / 255); return 0.2126 * R + 0.7152 * G + 0.0722 * B; };

function seeded(str: string) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}

// ── shared human geometry ────────────────────────────────────────
const HEAD_ROUND = 'M35,46 C35,31 42,26.5 50,26.5 C58,26.5 65,31 65,46 C65,58 59,68.5 50,70.5 C41,68.5 35,58 35,46 Z';
const HEAD_SHARP = 'M35,45 C35,31 42,26.5 50,26.5 C58,26.5 65,31 65,45 C65,54 62.5,61.5 57.5,66.5 C55,69 52.5,71 50,71.5 C47.5,71 45,69 42.5,66.5 C37.5,61.5 35,54 35,45 Z';
const BODY = 'M4,100 C6,87 20,81 35,79 C40,78 45,77 50,77 C55,77 60,78 65,79 C80,81 94,87 96,100 Z';
const NECK = 'M43.5,58 L43.5,79.5 C47,81.5 53,81.5 56.5,79.5 L56.5,58 Z';
const NECK_SHADE = 'M43.5,64 C46,69.5 54,69.5 56.5,64 L56.5,70 C53.5,73 46.5,73 43.5,70 Z';
const COLLAR = 'M40.5,70.5 C40,75.5 41,80.5 42,83 C47,85.6 53,85.6 58,83 C59,80.5 60,75.5 59.5,70.5 C55,73 45,73 40.5,70.5 Z';
const HOOD = 'M27,85 C28,76 37,71.5 43,71.5 L57,71.5 C63,71.5 72,76 73,85 C66,81.5 59,80.5 50,80.5 C41,80.5 34,81.5 27,85 Z';
const CAP = 'M33.5,49 C31.5,37 37,26 50,25.5 C63,26 68.5,37 66.5,49 Z';
const SLICK = 'M34,45 C33.5,32 40.5,25.5 50,25.5 C59.5,25.5 66.5,32 66,45 C64,37 58.5,32 50,32 C41.5,32 36,37 34,45 Z';
const BOB_LOCK = 'M33.6,45 C32.6,53 33,61 35,67 L39.2,65.5 C37.8,58 37.6,51 38.6,44.5 Z';
const LONG_LOCK = 'M33.8,44 C32.6,56 33.5,70 29.5,88 L36.5,88 C38.5,74 38,58 38.6,45 Z';

interface HairDef { long?: string[]; back?: string[]; backX?: boolean; front?: string[]; sides?: string[]; lines?: string[] }

const HAIR: Record<Hair, HairDef> = {
  spiky: {
    back: [CAP], backX: true,
    front: ['M33,47 L31.5,37 L35,32 L34,25 L41,25.5 L44,18 L50,22.5 L56,17 L59,24 L66,24 L65,31 L69,35.5 L67,47 L64.5,40 L62.5,44 L59.5,35.5 L56,41.5 L52.5,33.5 L49.5,40.5 L45.5,33.5 L42.5,41.5 L39.5,36 L37.5,43.5 L35.3,38.5 Z'],
    lines: ['M45,27 L46.5,32', 'M55,26 L54,31.5', 'M50,24.5 L50,29.5'],
  },
  wild: {
    back: ['M31,52 L25.5,45 L29.5,41 L22.5,33 L30.5,31 L27.5,22 L36.5,24 L37.5,14 L45,20.5 L49,10 L54,19 L61,12 L62,22 L71,20 L68.5,29 L77,32 L70.5,38 L75.5,45 L69,51 Z'],
    front: ['M34,46 C33.5,34 40,27 50,27 C60,27 66.5,34 66,46 L63.5,38.5 L61.5,44.5 L58.5,36 L55.5,43 L51.5,34 L48.5,42 L45,35 L42,43.5 L40,37.5 L37.2,45 Z'],
    lines: ['M40,22 L43,30', 'M58,18 L56,28', 'M50,14 L50,27'],
  },
  whiteUp: {
    front: ['M34,46 L33.5,37 L28.5,31.5 L35,30 L32.5,21 L40,24 L40.5,13.5 L46.5,19.5 L50.5,9 L54,18.5 L60,12 L60.5,21.5 L67.5,19.5 L65.5,27.5 L71.5,30 L66.5,36 L66,46 C62,43.5 38,43.5 34,46 Z'],
    lines: ['M44,22 L46,31', 'M55.5,20 L54,30', 'M50.5,14 L50.5,27', 'M39,30 L42,36', 'M62,29 L59,36'],
  },
  messy: {
    back: ['M33,50 C30.5,40 34,26 50,25 C66,26 69.5,40 67,50 Z'],
    front: ['M32.5,47 C31,33 38,23.5 50,23.5 C62,23.5 69,33 67.5,47 L65,41 L63,45.5 L61,37 L57.5,44.5 L54.5,36 L50.5,43.5 L47,35.5 L43.5,44.5 L40,37.5 L37.5,45.5 L35.2,40.5 Z'],
    lines: ['M46,26 C45,30 44,33 43.5,36', 'M55,26 C56,30 57,33 57.5,36'],
  },
  bob: {
    back: ['M30.5,66 C28,52 29.5,27 50,25.5 C70.5,27 72,52 69.5,66 C66,68 63,68 61,66 L61,52 L39,52 L39,66 C37,68 34,68 30.5,66 Z'],
    front: ['M33.5,47 C33,32 40.5,26.5 50,26.5 C59.5,26.5 67,32 66.5,47 C64.5,41.5 62,37.5 58.5,35.5 C56,39.5 51,41 46,39.5 C42.5,41.5 38.5,43.5 33.5,47 Z'],
    sides: [BOB_LOCK, mx(BOB_LOCK)],
    lines: ['M46,29 C50,30 55,32 58,35.5'],
  },
  ponytail: {
    back: [CAP, 'M63,31 C73,32 76,46 73,62 C71.5,71 68,78 64,84 C66.5,72 67.5,58 64.5,45 Z'],
    front: ['M33.6,46 C33.5,33 40.5,27 50,27 C59.5,27 66.5,33 66.4,46 C63,39 57,34.5 49,34.5 C44,36.5 39,40 33.6,46 Z'],
    sides: ['M34,44 C33.2,50 33.6,56 35,60 L37.8,59 C37,54 37,49 37.8,44 Z'],
    lines: ['M42,30 C47,29 54,29.5 60,32'],
  },
  bunBang: {
    back: [circ(52.5, 21, 6.6)],
    front: [
      'M33.5,48 C32,34 39.5,25.5 50,25.5 C60.5,25.5 68,34 66.5,48 C64.5,39 58.5,33 50,33 C41.5,33 35.5,39 33.5,48 Z',
      'M43.5,31.5 C39.5,37 38.2,45 39.5,54 C40.6,47.5 42.6,41 46.8,34.2 Z',
    ],
    lines: ['M42,29 C46,30 50,30.5 54,29.5', 'M48,17.5 C51,19 54,19 56.5,17.5'],
  },
  long: {
    long: ['M30,46 C29.5,30 38,23.5 50,23.5 C62,23.5 70.5,30 70,46 L72.5,94 C66,97 61,97 57,94 L58,62 L42,62 L43,94 C39,97 34,97 27.5,94 Z'],
    front: ['M33.5,48 C33.2,33 40.5,26 50,26 C59.5,26 66.8,33 66.5,48 C63.5,39 57,32 50,30.5 C43,32 36.5,39 33.5,48 Z'],
    sides: [LONG_LOCK, mx(LONG_LOCK)],
    lines: ['M44,29 C41,33 38,38 36,43', 'M56,29 C59,33 62,38 64,43'],
  },
  longBlunt: {
    long: ['M30,46 C29.5,30 38,23.5 50,23.5 C62,23.5 70.5,30 70,46 L72.5,94 C66,97 61,97 57,94 L58,62 L42,62 L43,94 C39,97 34,97 27.5,94 Z'],
    front: ['M33.5,46 C33,32 40.5,25.5 50,25.5 C59.5,25.5 67,32 66.5,46 L66,42.5 L34,42.5 Z'],
    sides: [LONG_LOCK, mx(LONG_LOCK)],
    lines: ['M42,30 L41.5,40', 'M50,28 L50,40', 'M58,30 L58.5,40'],
  },
  sidePart: {
    back: [CAP],
    front: [
      'M33.3,47 C32.5,33 39,25 50,25 C61,25 67.5,33 66.7,47 C66,40.5 64,35.5 60.5,33.5 C54,36 45.5,36.6 39.5,35 C36.5,38 34.5,42 33.3,47 Z',
    ],
    lines: ['M39.5,35 C45,29.5 57.5,28.5 60.5,33.5', 'M41,30 C47,27.5 55,27.5 60,30'],
  },
  slicked: {
    back: [CAP],
    front: [SLICK],
    lines: ['M40,31 C45,28.5 55,28.5 60,31', 'M37.5,36 C43,31.5 57,31.5 62.5,36'],
  },
  bowl: {
    back: ['M33,50 C31,37 37.5,26 50,25.5 C62.5,26 69,37 67,50 Z'],
    front: ['M33,48 C32,33 39,25 50,25 C61,25 68,33 67,48 L64.8,43.4 L60.2,45.8 L55.4,42.6 L50,45.6 L44.6,42.6 L39.8,45.8 L35.2,43.4 Z'],
    lines: ['M44,28 L42.5,40', 'M50,27 L50,41', 'M56,28 L57.5,40'],
  },
  topknot: {
    back: [CAP, 'M47.5,26 C47,18 53,13.5 59.5,15.5 C56,17 54.5,20.5 54.5,26 Z'],
    front: [SLICK],
    lines: ['M40,31 C45,28.5 55,28.5 60,31'],
  },
  buzz: {
    front: ['M35,43 C35,30.5 42,26 50,26 C58,26 65,30.5 65,43 C62.5,36.5 57,33 50,33 C43,33 37.5,36.5 35,43 Z'],
  },
  bald: {},
  baldTufts: {
    front: ['M35.4,49.5 C32,48.8 30.6,45.6 31.8,43 C30.6,40.6 31.8,37.6 34.6,37.2 C35.8,40.6 36.6,44.6 36.8,48.6 Z', mx('M35.4,49.5 C32,48.8 30.6,45.6 31.8,43 C30.6,40.6 31.8,37.6 34.6,37.2 C35.8,40.6 36.6,44.6 36.8,48.6 Z')],
  },
  fringe: {
    back: ['M31,62 C28.5,50 30,27 50,25.5 C70,27 71.5,50 69,62 C66,64 63,64 61,62 L61,52 L39,52 L39,62 C37,64 34,64 31,62 Z'],
    front: ['M33,48 C32,33 39.5,25 51,25 C62,25 68,33 67,47 C63.5,40.5 58.5,37 54,37.2 C52.5,45 49,52 43.5,56.5 C44,50.5 42.5,46.5 40.5,44.5 C37.5,45 35.2,46.2 33,48 Z'],
    lines: ['M52,28 C51,36 49,44 45.5,52', 'M58,29 C59.5,32 61,35 62,38'],
  },
  pompadour: {
    back: [CAP],
    front: ['M34,44 C30,30 31,13 45,9 C57,6 71,10 69,21 C66.5,17.5 62.5,16.5 59.5,18.5 C65.5,25 67.5,35 66,44 C62,36 56,33.5 50,33.5 C44,33.5 38,36 34,44 Z'],
    lines: ['M38,20 C44,14 54,12 62,15', 'M36,28 C44,21 56,20 64,24', 'M36,36 C43,29 57,28 65,32'],
  },
  tufts: {
    back: [CAP, 'M37.5,31 L30,23.5 L34.5,24 L28.5,16.5 L34.8,19.6 L33.6,12.2 L39,19 L43.5,27 Z', mx('M37.5,31 L30,23.5 L34.5,24 L28.5,16.5 L34.8,19.6 L33.6,12.2 L39,19 L43.5,27 Z')],
    front: ['M33.4,48 C32.6,33 40,25.5 50,25.5 C60,25.5 67.4,33 66.6,48 L64.6,41 L61.8,45.2 L59.6,36.6 L55,35 L50,31.5 L45,35 L40.4,36.6 L38.2,45.2 L35.4,41 Z'],
    lines: ['M33.5,18 L37,24', mx('M33.5,18 L37,24')],
  },
  dreads: {
    back: [CAP],
    front: ['M33.5,46 C33,32 40.5,25.5 50,25.5 C59.5,25.5 67,32 66.5,46 C62,38 56,34 50,34 C44,34 38,38 33.5,46 Z'],
  },
  oldBun: {
    back: [circ(50, 21.5, 6.2)],
    front: ['M34,45 C33.5,32 40.5,26 50,26 C59.5,26 66.5,32 66,45 C63,37 57,33 50,33 C43,33 37,37 34,45 Z'],
    lines: ['M40,31 C45,28.5 55,28.5 60,31', 'M46,18 C49,20 52,20 55,18'],
  },
  wavy: {
    back: ['M30,62 C27,55 30.5,48 29,42 C28,30 38,24 50,24 C62,24 72,30 71,42 C69.5,48 73,55 70,62 C67,64.5 63.5,64 61.5,61 L61,52 L39,52 L38.5,61 C36.5,64 33,64.5 30,62 Z'],
    front: ['M33,47 C32.5,33 40,25 50,25 C60,25 67.5,33 67,47 C64.5,42 63,38 59,35.5 C57,39.5 53,40.5 49.5,38.5 C46,41 41.5,40.5 39,38 C36.5,40.5 34.5,43.5 33,47 Z'],
    sides: ['M33.5,45 C32,50 34.5,54 33,59 C34.5,62 37,62 38.2,60 C37,56 38.8,51 38,45 Z', mx('M33.5,45 C32,50 34.5,54 33,59 C34.5,62 37,62 38.2,60 C37,56 38.8,51 38,45 Z')],
    lines: ['M44,28 C46,31 48,34 49.5,38', 'M55,28 C57,30.5 58,33 59,35.5'],
  },
  swept: {
    back: [CAP], backX: true,
    front: ['M34,45 C33,35 36.5,29.5 41.5,27.5 L37.5,19 L45.5,22.5 L47.5,12.5 L52.5,20.5 L58.5,12.5 L59.5,22.5 L67,18.5 L63.5,28 C66,32.5 67,38.5 66,45 C62,37 56.5,33 50,33 C43.5,33 38,37 34,45 Z'],
    lines: ['M44,24 L46,31', 'M52,18 L51.5,29', 'M59,20 L57,30'],
  },
};

// ── human portrait assembly ──────────────────────────────────────
function human(L: Look, style: ArtStyle, defs: string[]): S[] {
  const out: S[] = [];
  const pop = style === 'pop';
  const acc = new Set(L.acc ?? []);
  const H = (d: string, f: string, x: Partial<S> = {}) => out.push({ g: 'h', d, f, ...x });
  const B = (d: string, f: string, x: Partial<S> = {}) => out.push({ g: 'b', d, f, ...x });
  const HL = (d: string, s: string, w: number, x: Partial<S> = {}) => out.push({ g: 'h', d, s, w, line: true, ...x });
  const BL = (d: string, s: string, w: number, x: Partial<S> = {}) => out.push({ g: 'b', d, s, w, line: true, ...x });
  const both = (d: string, f: string, x: Partial<S> = {}) => { H(d, f, x); H(mx(d), f, x); };
  const bothL = (d: string, s: string, w: number, x: Partial<S> = {}) => { HL(d, s, w, x); HL(mx(d), s, w, x); };
  const hair = HAIR[L.hair ?? 'messy'];
  let clipN = 0;

  // long hair falls behind the shoulders
  hair.long?.forEach((d) => H(d, 'hair'));

  // ── body & outfit
  const outfit = L.outfit ?? 'gakuran';
  const neck = () => { B(NECK, 'skin'); B(NECK_SHADE, style === 'ink' ? 'url(#hatchT)' : 'skin2', { nol: true, o: style === 'pop' ? 0.6 : 0.9 }); };
  B(BODY, 'cloth');
  if (outfit === 'gakuran' || outfit === 'hood' || outfit === 'white' || outfit === 'zip') {
    neck();
    if (outfit === 'hood') B(HOOD, 'acc');
    B(COLLAR, 'cloth2');
    BL('M50,85.5 L50,100', 'ink', 0.7, { o: 0.5 });
    B(circ(50, 91, 2.3), 'metal');
    BL('M49,91 Q50,89.6 51,91 Q50,92.2 49.4,91.2', 'ink', 0.5);
    BL('M22,90 C27,87 31,86 36,86', 'ink', 0.6, { o: 0.35 }); BL(mx('M22,90 C27,87 31,86 36,86'), 'ink', 0.6, { o: 0.35 });
  } else if (outfit === 'suit') {
    neck();
    B('M42.5,76.5 L50,97 L57.5,76.5 C55,78.5 45,78.5 42.5,76.5 Z', '#f2f0ec');
    B('M42.5,76.5 L46,83 L49,79 Z', '#ffffff'); B(mx('M42.5,76.5 L46,83 L49,79 Z'), '#ffffff');
    B('M48.6,79.5 L51.4,79.5 L52.5,83 L51.3,96 L50,98 L48.7,96 L47.5,83 Z', 'clothA');
    B('M48.2,78 L51.8,78 L51.2,81 L48.8,81 Z', 'clothA');
    if (acc.has('leopard')) [[50.3, 85], [49.4, 88.5], [50.7, 91.5], [49.8, 94.5]].forEach(([x, y]) => B(circ(x, y, 0.6), '#3a2a1a', { nol: true }));
    BL('M42.5,76.5 L46.5,89 L43,91 L50,100', 'ink', 0.8, { o: 0.7 }); BL(mx('M42.5,76.5 L46.5,89 L43,91 L50,100'), 'ink', 0.8, { o: 0.7 });
  } else if (outfit === 'robe' || outfit === 'kasaya' || outfit === 'miko') {
    neck();
    const band = L.oc2 ? 'clothA' : 'cloth2';
    if (outfit === 'miko') {
      B('M43,76.5 L57,76.5 L50,92 Z', 'clothA');
      B('M58.5,73.5 L54.6,73.5 L45.8,90.5 L48.6,93 Z', 'cloth');
      B('M41.5,73.5 L45.4,73.5 L56.2,98 L51.6,98 Z', 'cloth');
    } else {
      B('M44,76 L56,76 L50,88 Z', 'skin', { nol: true });
      B('M58.5,73.5 L54.6,73.5 L45.8,90.5 L48.6,93 Z', band);
      B('M41.5,73.5 L45.4,73.5 L56.2,98 L51.6,98 Z', band);
    }
    if (outfit === 'kasaya') {
      B('M20,84 L29,79.5 L72,100 L58,100 Z', L.oc2 ? 'clothA' : '#c98a2a');
      BL('M26,81.5 L66,100', 'ink', 0.5, { o: 0.35 });
    }
  } else if (outfit === 'shirt') {
    neck();
    B('M43,78 C45,83.5 55,83.5 57,78 Z', 'skin', { nol: true });
    BL('M42.5,78.5 C45,83.5 55,83.5 57.5,78.5', 'ink', 0.9);
    BL('M36,93 C42,96 46,96 50,94 C54,96 58,96 64,93', 'ink', 0.6, { o: 0.35 });
  } else if (outfit === 'hoodie') {
    B(HOOD, 'cloth2');
    neck();
    BL('M46.5,82 L45.5,93', '#eeeeee', 0.9); BL('M53.5,82 L54.5,93', '#eeeeee', 0.9);
  } else if (outfit === 'jacket' || outfit === 'coat') {
    B('M43,77 L50,100 L57,77 Z', outfit === 'coat' ? 'clothA' : L.oc2 ? 'clothA' : '#e9e6df');
    neck();
    B('M43,77 L38.5,79.5 L44,90 L41.5,91.5 L50,100 Z', 'cloth2'); B(mx('M43,77 L38.5,79.5 L44,90 L41.5,91.5 L50,100 Z'), 'cloth2');
  } else if (outfit === 'sailor') {
    neck();
    B('M43.5,77 L56.5,77 L50,89 Z', 'skin', { nol: true });
    B('M35,80 L43.5,77 L50,89 L56.5,77 L65,80 L67.5,87 L50,97 L32.5,87 Z', 'cloth2');
    BL('M34.5,84.5 L50,94.5 L65.5,84.5', '#ffffff', 0.7);
    B('M46.5,88 L53.5,88 L50,96 Z', 'clothA');
  } else if (outfit === 'maid') {
    neck();
    B('M39,79 C43,85 57,85 61,79 L63,83 C57,91 43,91 37,83 Z', '#f4f2ee');
  } else if (outfit === 'hospital') {
    neck();
    B('M44,77 L56,77 L50,87 Z', 'skin', { nol: true });
    BL('M50,87 L50,100', 'ink', 0.5, { o: 0.4 });
  }

  // ── hair behind the head, ears, head
  hair.back?.forEach((d) => H(d, hair.backX && L.hc2 ? 'hairX' : 'hair'));
  H(ell(34.6, 50.5, 2.4, 4), 'skin'); H(ell(65.4, 50.5, 2.4, 4), 'skin');
  if (acc.has('earrings')) { H(circ(34.8, 55.6, 1), 'metal'); H(circ(65.2, 55.6, 1), 'metal'); }
  if (acc.has('gauges')) { both(circ(34.7, 56.4, 1.9), 'skin'); both(circ(34.7, 56.4, 0.95), '#2a2226', { nol: true }); }
  if (acc.has('piercings')) [[66.3, 47], [66.6, 50], [66.2, 53.4]].forEach(([x, y]) => H(circ(x, y, 0.65), 'metal', { nol: true }));
  H(pop ? HEAD_ROUND : HEAD_SHARP, 'skin');
  if (pop) H('M60.5,44 C63.5,50 62,59 55.5,66 C58.5,58.5 59.8,51.5 60.5,44 Z', 'skin2', { nol: true, o: 0.45 });
  if (style === 'ink') H('M59,36 C65,42 65,55 57,66.5 C60,57 61.5,47 59,36 Z', 'url(#hatchT)', { nol: true });
  if (L.blush && style !== 'aura') { H(ell(40, 57.5, 2.6, 1.3), 'blush', { nol: true, o: 0.45 }); H(ell(60, 57.5, 2.6, 1.3), 'blush', { nol: true, o: 0.45 }); }

  // ── skin details under the features
  if (acc.has('stubble')) H('M38.5,58 C40.5,67 45,72 50,72 C55,72 59.5,67 61.5,58 C59,63 55,65.5 50,65.5 C45,65.5 41,63 38.5,58 Z', 'hair', { nol: true, o: 0.22 });
  if (acc.has('halfCurse')) {
    H('M35,44 C35.5,35 42,28.5 50,28 L48.5,38 L52.5,46 L47.5,54 L50.5,62 L49,71 C41,68.5 35,58 35,44 Z', '#5f6e36', { nol: true, o: 0.9 });
    HL('M38,40 L44,46 L40,54', 'blood', 1);
  }
  if (acc.has('burns')) {
    H('M36,40 C40,37 46,38 47,43 C44,45 45,50 41,52 C38,51 36.5,46 36,40 Z', 'skin2', { o: 0.9 });
    H('M55.5,58 C59,55 63,56 63.5,60 C61,63.5 58,63.5 55.5,58 Z', 'skin2', { o: 0.9 });
    HL('M38,42 L43,46 M39,47 L42,49', 'ink', 0.5, { o: 0.6 });
  }
  if (acc.has('wrinkles')) {
    HL('M43,35.8 L57,35.8', 'skin2', 0.8); HL('M44.5,38.2 L55.5,38.2', 'skin2', 0.7);
    bothL('M44.2,57 C43.2,60 43.8,62.5 45,64', 'skin2', 0.8);
  }
  if (acc.has('eyebags')) bothL('M40,53.8 C42,54.8 44.5,54.8 46,53.8', 'skin2', 0.8);
  if (acc.has('mole')) H(circ(40, 55.2, 0.55), 'ink', { nol: true });
  if (acc.has('choso')) H('M37.5,52.4 L62.5,52.4 L62.5,54.6 L37.5,54.6 Z', '#3a1218', { nol: true });
  if (acc.has('scarFace')) { HL('M41.5,39.5 L44,58', 'skin2', 2); HL('M41.5,39.5 L44,58', 'ink', 0.7); }
  if (acc.has('scarNose')) { HL('M38.5,46.5 L60,58.5', 'skin2', 2.2); HL('M38.5,46.5 L60,58.5', 'ink', 0.6, { o: 0.7 }); }
  if (acc.has('scarCheek')) { HL('M58.5,55.5 L62.5,58.2', 'ink', 0.8); HL('M59.6,54.6 L60.4,56.4', 'ink', 0.6); }
  if (acc.has('scarMouth')) HL('M54.4,58.6 L55.7,64.8', 'ink', 0.9);
  if (acc.has('bandage')) {
    H('M53.2,52.6 L61,50.4 L61.9,53.9 L54.1,56.1 Z', '#f4efe4');
    HL('M56,51.9 L56.9,55.3 M58.6,51.2 L59.5,54.6', 'ink', 0.45, { o: 0.5 });
  }
  if (acc.has('cracks')) { HL('M38,40 L42,44 L40,48', 'ink', 0.6); HL('M61,55 L58,58.5 L60,62', 'ink', 0.6); HL('M47,29.5 L49,33.5 L47.5,37', 'ink', 0.6); }
  if (acc.has('stitchesFace')) {
    H('M35.5,36 L41,33 L42.5,47 C40,50 37,51 35.4,50 Z', 'skin2', { nol: true, o: 0.35 });
    HL('M37,54 C44,56 56,56 63,54', 'ink', 0.8);
    for (const x of [39, 43, 47, 51, 55, 59]) HL(`M${x},${53.4} L${x + 0.4},${56.6}`, 'ink', 0.6);
    HL('M41,33.5 L42.4,47', 'ink', 0.8);
    for (const y of [36, 39, 42, 45]) HL(`M${40},${y} L${43.4},${y + 0.4}`, 'ink', 0.6);
  }
  if (acc.has('sukuna')) {
    H('M47.5,33.8 L50,38.4 L52.5,33.8 L50,35.8 Z', 'mark', { nol: true });
    const y1 = acc.has('eyesBelow') ? 58.4 : 54.6;
    bothL(`M35.8,${y1} L41.4,${y1 + 0.6}`, 'mark', 1.1);
    bothL(`M36.2,${y1 + 2.4} L41.8,${y1 + 3}`, 'mark', 1.1);
    HL('M50,66.6 L50,69.4', 'mark', 1);
  }

  // ── eyes, brows, nose, mouth
  const eyeSet = (cy: number, s: number) => {
    const st = L.eyes ?? 'normal';
    if (st === 'covered') return;
    for (const [cx, dir] of [[43, -1], [57, 1]] as const) {
      const p = (u: number, v: number) => `${r(cx + dir * u * s)},${r(cy + v * s)}`;
      if (st === 'closed') { HL(`M${p(-3.6, 0)} Q${p(0, 1.9)} ${p(3.6, 0)}`, 'ink', 1.2); continue; }
      const hf = st === 'wide' ? 1.15 : st === 'narrow' ? 0.62 : st === 'slit' ? 0.36 : st === 'sleepy' ? 0.85 : 1;
      const sclera = st === 'curse' ? '#141414' : st === 'glow' ? 'iris' : 'eyeW';
      const id = `e${clipN++}`;
      let shape: string, top: number;
      if (pop && st !== 'slit') {
        const rx = 3.3 * s, ry = 4.1 * hf * s;
        shape = ell(cx, cy, rx, ry);
        top = cy - ry;
        H(shape, sclera, { eye: st === 'glow' });
        defs.push(`<clipPath id="${id}"><path d="${shape}"/></clipPath>`);
        if (st !== 'blank' && st !== 'glow') {
          H(ell(cx + dir * 0.25 * s, cy + 0.45 * s, 2.45 * s, 3.05 * s), 'iris', { nol: true, clip: id, eye: true });
          H(ell(cx + dir * 0.25 * s, cy + 0.6 * s, 1.1 * s, 1.45 * s), 'pupil', { nol: true, clip: id });
        }
        if (st !== 'blank') { H(circ(cx - 0.9 * s, cy - 0.9 * s * hf, 0.85 * s), 'hl', { nol: true, clip: id }); H(circ(cx + 0.8 * s, cy + 1.2 * s * hf, 0.4 * s), 'hl', { nol: true, clip: id }); }
        if (st === 'sleepy') {
          const ly = cy - ry * 0.15;
          H(`M${r(cx - 4.2 * s)},${r(top - 1.2)} L${r(cx + 4.2 * s)},${r(top - 1.2)} L${r(cx + 4.2 * s)},${r(ly)} Q${r(cx)},${r(ly + 0.8 * s)} ${r(cx - 4.2 * s)},${r(ly)} Z`, 'skin', { nol: true });
          HL(`M${r(cx - 3.9 * s)},${r(ly)} Q${r(cx)},${r(ly + 0.8 * s)} ${r(cx + 3.9 * s)},${r(ly)}`, 'ink', 1.4);
        } else {
          HL(`M${r(cx - 3.8 * s)},${r(cy - ry * 0.3)} Q${r(cx)},${r(top - 1.9 * s)} ${r(cx + 3.8 * s)},${r(cy - ry * 0.3)}`, 'ink', 1.5);
        }
      } else {
        shape = `M${p(-4, 0.6)} C${p(-2.2, -2.6 * hf)} ${p(2.2, -2.8 * hf)} ${p(4.2, -0.6)} C${p(2.4, 1.8 * hf)} ${p(-2.2, 1.9 * hf)} ${p(-4, 0.6)} Z`;
        H(shape, sclera, { nol: true, eye: st === 'glow' });
        defs.push(`<clipPath id="${id}"><path d="${shape}"/></clipPath>`);
        if (st !== 'blank' && st !== 'glow') {
          H(circ(cx + dir * 0.15 * s, cy - 0.1 * s, 1.85 * s), 'iris', { nol: true, clip: id, eye: true });
          H(circ(cx + dir * 0.15 * s, cy - 0.1 * s, 0.8 * s), 'pupil', { nol: true, clip: id });
        }
        if (st !== 'blank') H(circ(cx - 0.6 * s, cy - 0.8 * s * hf, 0.45 * s), 'hl', { nol: true, clip: id });
        if (st === 'sleepy') {
          H(`M${p(-4.6, -3.4)} L${p(4.8, -3.4)} L${p(4.8, -0.4)} C${p(2, 0.3)} ${p(-2, 0.4)} ${p(-4.6, 0.3)} Z`, 'skin', { nol: true });
          HL(`M${p(-4.4, 0.4)} C${p(-2, 0.5)} ${p(2, 0.4)} ${p(4.6, -0.4)}`, 'ink', 1.25);
        } else {
          HL(`M${p(-4.3, 0.7)} C${p(-2.2, -2.9 * hf)} ${p(2.2, -3.1 * hf)} ${p(4.5, -0.7)}`, 'ink', 1.35);
        }
      }
    }
  };
  eyeSet(50, 1);
  if (acc.has('eyesBelow')) eyeSet(55.6, 0.62);
  if (acc.has('eyesAbove')) eyeSet(42.2, 0.7);

  const brows = L.eyes === 'covered' ? 'none' : (L.brows ?? 'normal');
  if (brows !== 'none') {
    for (const [cx, dir] of [[43, -1], [57, 1]] as const) {
      const o = pop ? -0.9 : 0;
      const p = (u: number, v: number) => `${r(cx + dir * u)},${r(50 + v + o)}`;
      const d = brows === 'angry' ? `M${p(-3.6, -5)} Q${p(0.5, -6.6)} ${p(4.2, -7.6)}`
        : brows === 'worried' ? `M${p(-3.6, -7.4)} Q${p(0.5, -7.3)} ${p(4, -5.6)}`
          : brows === 'raised' ? `M${p(-3.4, -7.6)} Q${p(0.5, -9.2)} ${p(4, -7.8)}`
            : `M${p(-3.4, -6.2)} Q${p(0.5, -7.6)} ${p(4, -6.3)}`;
      HL(d, 'brow', pop ? 1.5 : 1.3);
    }
  }
  HL('M50.9,53.4 Q51.9,56.1 50.2,56.9', 'ink', 0.8, { o: 0.75 });

  if (acc.has('beard')) H('M38.5,57 C39.5,67 44.5,75 50,75 C55.5,75 60.5,67 61.5,57 C59.5,63.5 55.5,66.5 50,66.5 C44.5,66.5 40.5,63.5 38.5,57 Z', 'hair');
  if (acc.has('goatee')) H('M47.4,65.2 C48,68.5 49,71 50,72 C51,71 52,68.5 52.6,65.2 C51,66.2 49,66.2 47.4,65.2 Z', 'hair');
  switch (L.mouth ?? 'neutral') {
    case 'neutral': HL('M46.6,62.4 L53.4,62.4', 'ink', 1); break;
    case 'smile': HL('M45.6,61.2 Q50,64.8 54.4,61.2', 'ink', 1.1); break;
    case 'smirk': HL('M46.2,62.8 Q50.5,63.4 54.4,60.8', 'ink', 1.1); break;
    case 'frown': HL('M46.4,63.4 Q50,61.4 53.6,63.4', 'ink', 1.1); break;
    case 'open': H(ell(50, 62.6, 2.5, 2.1), 'mouth'); break;
    case 'grin':
      H('M44.8,60.6 Q50,67.6 55.2,60.6 Q50,62 44.8,60.6 Z', 'mouth');
      H('M45.6,61 Q50,62.4 54.4,61 L54,62.3 Q50,63.6 46,62.3 Z', 'teeth', { nol: true });
      break;
    case 'fangs':
      H('M44.4,60.4 Q50,67 55.6,60.4 Q50,61.8 44.4,60.4 Z', 'mouth');
      H('M46.2,61.1 L47.2,63.4 L48.1,61.4 Z', 'teeth', { nol: true });
      H('M51.9,61.4 L52.8,63.4 L53.8,61.1 Z', 'teeth', { nol: true });
      break;
    default: break;
  }
  if (acc.has('mustache')) H('M44.5,59.6 C47,58 49,58.5 50,59.6 C51,58.5 53,58 55.5,59.6 C54,61.2 52,61 50,60.3 C48,61 46,61.2 44.5,59.6 Z', 'hair');
  if (acc.has('cigarette')) { HL('M53.5,62.6 L61,64.2', '#f4f4f4', 1.3); H(circ(61.3, 64.3, 0.75), '#e0582a', { nol: true, eye: true }); HL('M62,62.5 C63.5,60 61.5,58 63,55.5', '#bbbbbb', 0.5, { o: 0.6 }); }
  if (outfit === 'zip') {
    H('M37.5,57 C39.5,65 41.5,72 42.5,80 L57.5,80 C58.5,72 60.5,65 62.5,57 C56,60.5 44,60.5 37.5,57 Z', 'cloth2');
    HL('M50,59.6 L50,80', 'metal', 0.9);
    H('M49,62 L51,62 L51,65 L49,65 Z', 'metal', { nol: true });
  }

  // ── eyewear (under the fringe)
  if (acc.has('glasses') || acc.has('glassesRect')) {
    const lens = 'M37.2,46.4 L48.4,46.4 L48,53 L37.8,53 Z';
    const w = acc.has('glasses') ? 0.95 : 0.7;
    both(lens, '#cfe6ff', { nol: true, o: 0.18 });
    bothL(lens, 'ink', w);
    HL('M48.4,48.2 L51.6,48.2', 'ink', w);
    bothL('M37.2,47.5 L34.8,48', 'ink', w);
  }
  if (acc.has('roundShades')) {
    both(circ(43, 49.6, 4.4), '#141418');
    bothL('M40.5,47.5 Q41.5,46.3 43,46.2', '#ffffff', 0.6, { o: 0.7 });
    HL('M47.4,49 Q50,47.8 52.6,49', 'ink', 0.8);
  }
  if (acc.has('shades')) {
    both('M36.6,46.2 L48.6,46.2 L48,52 C45,53.4 40,53.4 37.4,52 Z', '#141418');
    HL('M48.6,47.4 L51.4,47.4', 'ink', 0.9);
  }
  if (acc.has('goggles')) {
    const lens = 'M36.4,46 L48.6,46 L48.2,52.6 L37,52.6 Z';
    both(lens, '#cfe9ff', { nol: true, o: 0.25 });
    bothL(lens, '#1a1a1a', 1.6);
    HL('M48.6,48 L51.4,48', '#1a1a1a', 1.6);
  }

  // ── hair in front
  hair.front?.forEach((d) => H(d, 'hair'));
  hair.sides?.forEach((d) => H(d, 'hair'));
  if (L.hair === 'dreads') {
    for (const [x, y1, y2] of [[31.5, 38, 70], [34.5, 42, 74], [37.5, 44, 66], [62.5, 44, 66], [65.5, 42, 74], [68.5, 38, 70]]) {
      H(`M${x - 1.7},${y1} L${x - 1.7},${y2} A1.7 1.7 0 0 0 ${x + 1.7},${y2} L${x + 1.7},${y1} A1.7 1.7 0 0 0 ${x - 1.7},${y1} Z`, 'hair');
    }
  }
  if (acc.has('sideLock')) H('M60.5,44 C63.5,56 63,70 66,88 L61,88 C59.5,72 59,57 57.5,46 Z', 'hair');
  if (L.hc2 && L.hair === 'slicked') H('M36.5,40 C39,34.5 44,32.2 50,32 C56,32.2 61,34.5 63.5,40 C61,36.5 56,34.6 50,34.5 C44,34.6 39,36.5 36.5,40 Z', 'hairX', { nol: true });
  hair.lines?.forEach((d) => HL(d, 'hair2', 0.7, { o: 0.8 }));

  // ── things worn over the hair
  if (acc.has('blindfold')) {
    H('M33.2,44.2 C40,43 60,43 66.8,44.2 L66.8,52.8 C60,51.6 40,51.6 33.2,52.8 Z', '#16161c');
    HL('M38,47.8 C45,47 55,47 62,47.8', '#3a3a46', 0.6);
  }
  if (acc.has('beret')) { H('M32.5,37.5 C33.5,27 45,22 57.5,23.5 C68,25 71,31 67,37 C58,34.5 42,34.5 32.5,37.5 Z', 'acc'); H(circ(52, 23, 1.4), 'acc'); }
  if (acc.has('beanie')) {
    H('M32.8,41 C32,27.5 40,21 50,21 C60,21 68,27.5 67.2,41 Z', 'acc');
    H('M32.4,37 C44,35.6 56,35.6 67.6,37 L67.8,42.4 C56,41 44,41 32.2,42.4 Z', 'acc2');
  }
  if (acc.has('maidBand')) H('M37,31.5 C43,27 57,27 63,31.5 L62,34 C56,30.5 44,30.5 38,34 Z', '#f6f4f0');
  if (acc.has('hairband')) HL('M34.5,38 C37,28 45,25 50,25 C55,25 63,28 65.5,38', 'acc', 2.2);
  if (acc.has('star')) H(star(38.5, 33.5, 3.4), '#ffd84a');
  if (acc.has('halo')) HL(ell(50, 15.5, 11.5, 3.2), '#ffd84a', 1.6, { eye: true });
  if (acc.has('stitchesHead')) {
    HL('M35.5,37.5 C43,39.5 57,39.5 64.5,37.5', 'ink', 1);
    for (let x = 38; x <= 62; x += 3) HL(`M${x},${36.7} L${x},${40.3}`, 'ink', 0.7);
  }
  if (acc.has('secondFace')) {
    H('M57,40 C62,38 66.5,42 66.5,50 C66.5,58 63,63 58.5,64 C59.5,57 59.5,47 57,40 Z', 'skin2', { o: 0.95 });
    HL('M60,47.2 L64.5,46.6', 'ink', 1);
    H(circ(62.3, 47, 0.8), 'iris', { nol: true, eye: true });
    HL('M60,57.4 L64.4,56.8', 'ink', 0.8);
    for (const x of [61, 62.4, 63.6]) HL(`M${x},${56.2} L${x},${58}`, 'ink', 0.5);
  }
  if (acc.has('blood')) {
    H('M38,36 C36.5,40 37.5,44 36.5,48 C38.5,46 39,41 40.5,37 Z', 'blood', { nol: true });
    HL('M56,58 C57.5,62 57,66 58,69', 'blood', 1.4);
    HL('M45,30 L44,37', 'blood', 1.1);
  }
  if (acc.has('sweat')) H('M67,37.5 C65.5,41 65.5,43 67,44 C68.5,43 68.5,41 67,37.5 Z', '#bfe3ff');

  // ── things held / worn on the body, in front of everything
  if (acc.has('braid')) for (let i = 0; i < 7; i++) B(ell(61 + i * 0.6, 60 + i * 5.4, 2.6, 3.2), 'hair');
  if (acc.has('mic')) { BL('M71,100 L74.5,86', '#2a2a2a', 3.2); B(circ(75.5, 82.5, 3.6), '#6a6a72'); BL('M73,81.5 L78,81.5 M73,83.5 L78,83.5', '#2a2a2a', 0.5); }
  if (acc.has('phone')) { B('M22,86.5 L30.5,84.5 L33,99.5 L24.5,101 Z', '#1e1e24'); B('M23.6,87.6 L29.8,86.2 L31.6,97.8 L25.4,99 Z', '#8ac6ff', { nol: true, o: 0.85, eye: true }); }
  if (acc.has('hammer')) { BL('M69,100 L76,82', '#8a5a2a', 2.6); B('M70.5,79 L82,83.2 L80.8,86.6 L69.3,82.4 Z', '#8a8f98'); }
  if (acc.has('pen')) { BL('M70,100 L78,82', '#2a2a2a', 2); B('M77,83.5 L80,79 L79.5,84.5 Z', '#c9c9c9'); }
  if (acc.has('heart')) B(heart(62, 90, 3.2), '#e0476b');
  if (acc.has('badge')) B(circ(40.5, 88, 1.9), 'metal');
  return out;
}

// ── palette & painting ───────────────────────────────────────────
type Pal = Record<string, string>;

function palette(L: Look, energy: string): Pal {
  const skin = L.skin ?? '#f4d5bf';
  const hair = L.hc ?? '#202024';
  const dark = lum(hair) < 0.2;
  const cloth = L.oc ?? '#1d2333';
  const ac = L.ac ?? '#c8322e';
  return {
    skin, skin2: mix(skin, '#7a3f35', 0.3),
    hair, hair2: dark ? mix(hair, '#7f93b8', 0.5) : mix(hair, '#4a3020', 0.35), hairX: L.hc2 ?? hair,
    brow: dark ? hair : mix(hair, '#3a2a20', 0.45),
    cloth, cloth2: mix(cloth, lum(cloth) < 0.3 ? '#ffffff' : '#000000', 0.13), clothA: L.oc2 ?? '#c8322e',
    eyeW: '#ffffff', iris: L.ec ?? '#5a3d2b', pupil: '#141416', hl: '#ffffff', ink: '#1d1b1a', mark: '#141414',
    blood: '#b3202c', acc: ac, acc2: mix(ac, '#000000', 0.3), metal: '#d4ad3f', mouth: '#5a1f22', teeth: '#ffffff',
    blush: '#ff8a8a', glow: energy,
  };
}

const DARK = '#0b0a10';

function fillFor(style: ArtStyle, c: string, role: string | undefined, eye: boolean | undefined, energy: string): string {
  if (c.startsWith('url(') || c === 'none') return style === 'ink' ? c : c.startsWith('url(') ? 'none' : c;
  if (style === 'pop') return c;
  if (style === 'ink') {
    if (role === 'blush') return 'none';
    if (role === 'skin' || role === 'eyeW' || role === 'hl' || role === 'teeth' || role === 'glow') return '#ffffff';
    if (role === 'pupil' || role === 'mark' || role === 'mouth' || role === 'ink') return '#111111';
    if (role === 'skin2') return 'url(#hatchT)';
    if (role === 'iris') return lum(c) < 0.45 ? '#111111' : 'url(#tone1)';
    const l = lum(c);
    return l < 0.17 ? '#111111' : l < 0.38 ? 'url(#tone2)' : l < 0.66 ? 'url(#tone1)' : '#ffffff';
  }
  // aura
  if (role === 'blush') return 'none';
  if (role === 'eyeW' || (eye && role !== 'iris' && role !== 'hl')) return mix(energy, '#ffffff', 0.25);
  if (role === 'iris' || role === 'hl' || role === 'teeth') return '#ffffff';
  if (role === 'pupil' || role === 'mark' || role === 'glow') return energy;
  if (role === 'blood') return mix(energy, '#ff2a2a', 0.5);
  if (role === 'mouth') return '#050508';
  if (role === 'hair' || role === 'hairX') return mix(c, DARK, 0.62);
  return mix(c, DARK, 0.8);
}

function lineFor(style: ArtStyle, c: string, role: string | undefined, energy: string): string {
  if (style === 'pop') return c;
  if (style === 'ink') return role === 'hl' || c === '#ffffff' || c === '#f4f4f4' || c === '#eeeeee' ? '#ffffff' : '#111111';
  if (role === 'mark' || role === 'blood' || role === 'glow') return energy;
  if (role === 'hl') return '#ffffff';
  return mix(energy, '#ffffff', 0.5);
}

const HEAD_T: Record<ArtStyle, string> = {
  pop: 'translate(0 -3.5) translate(50 52) scale(1.13) translate(-50 -52)',
  ink: '',
  aura: '',
};

function paint(shapes: S[], style: ArtStyle, pal: Pal, energy: string, sil = false): string {
  const outline = style === 'pop' ? ['#1d1b1a', 1.25] : style === 'ink' ? ['#111111', 0.95] : [energy, 0.6];
  let html = '';
  let open: string | null = null;
  for (const sh of shapes) {
    if (sil && (sh.line || sh.f === 'none')) continue;
    const g = sh.g === 'h' ? HEAD_T[style] : '';
    if (g !== open) { if (open !== null) html += '</g>'; html += `<g${g ? ` transform="${g}"` : ''}>`; open = g; }
    const role = (v?: string) => (v && !v.startsWith('#') && !v.startsWith('url(') && v !== 'none' ? v : undefined);
    const col = (v: string) => (role(v) ? pal[v] : v);
    const attrs: string[] = [`d="${sh.d}"`];
    if (sh.line) {
      attrs.push('fill="none"', `stroke="${lineFor(style, col(sh.s ?? 'ink'), role(sh.s), energy)}"`, `stroke-width="${sh.w ?? 1}"`);
    } else {
      const f = fillFor(style, col(sh.f ?? 'skin'), role(sh.f), sh.eye, energy);
      if (f === 'none' && !sil) continue;
      attrs.push(`fill="${f}"`);
      if (!sh.nol) attrs.push(`stroke="${outline[0]}"`, `stroke-width="${outline[1]}"`);
    }
    if (sh.o !== undefined) attrs.push(`opacity="${sh.o}"`);
    if (sh.clip && !sil) attrs.push(`clip-path="url(#${sh.clip})"`);
    attrs.push('stroke-linejoin="round" stroke-linecap="round"');
    html += `<path ${attrs.join(' ')}/>`;
  }
  if (open !== null) html += '</g>';
  return html;
}

// ── backgrounds ──────────────────────────────────────────────────
function background(style: ArtStyle, tier: string, energy: string, rnd: () => number): { defs: string; back: string; front: string } {
  if (style === 'pop') {
    let rays = '';
    for (let i = 0; i < 16; i += 2) {
      const a1 = (i * Math.PI) / 8, a2 = ((i + 1) * Math.PI) / 8;
      rays += `<path d="M50,50 L${r(50 + 90 * Math.cos(a1))},${r(50 + 90 * Math.sin(a1))} L${r(50 + 90 * Math.cos(a2))},${r(50 + 90 * Math.sin(a2))} Z" fill="#ffffff" opacity=".13"/>`;
    }
    return {
      defs: '',
      back: `<rect width="100" height="100" fill="${mix(tier, '#ffffff', 0.15)}"/>${rays}<circle cx="50" cy="48" r="34" fill="${mix(tier, '#ffffff', 0.45)}" opacity=".35"/>`,
      front: '',
    };
  }
  if (style === 'ink') {
    let lines = '';
    for (let i = 0; i < 46; i++) {
      const a = rnd() * Math.PI * 2;
      const r1 = 40 + rnd() * 12, r2 = 75;
      lines += `<path d="M${r(50 + r1 * Math.cos(a))},${r(48 + r1 * Math.sin(a))} L${r(50 + r2 * Math.cos(a))},${r(48 + r2 * Math.sin(a))}" stroke="#111" stroke-width="${r(0.25 + rnd() * 0.6)}" opacity=".7"/>`;
    }
    return {
      defs: `<pattern id="tone1" width="2.2" height="2.2" patternUnits="userSpaceOnUse"><rect width="2.2" height="2.2" fill="#fff"/><circle cx="1.1" cy="1.1" r=".5" fill="#111"/></pattern>
<pattern id="tone2" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="2" height="2" fill="#fff"/><circle cx="1" cy="1" r=".82" fill="#111"/></pattern>
<pattern id="hatchT" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="1.6" stroke="#111" stroke-width=".45"/></pattern>`,
      back: `<rect width="100" height="100" fill="#ffffff"/>${lines}<rect x="0" y="78" width="100" height="22" fill="url(#tone1)" opacity=".35"/>`,
      front: `<rect x="1.5" y="1.5" width="97" height="97" fill="none" stroke="${tier}" stroke-width="3"/>`,
    };
  }
  // aura: dark backdrop, flames of cursed energy and sparks
  let flames = '';
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * (1.05 + (i / 12) * 0.9) + (rnd() - 0.5) * 0.1;
    const bx = 50 + 26 * Math.cos(a), by = 50 + 34 * Math.sin(a);
    const len = 10 + rnd() * 14;
    const tx = 50 + (26 + len) * Math.cos(a) + (rnd() - 0.5) * 6, ty = 50 + (34 + len) * Math.sin(a) - len * 0.4;
    const w = 6 + rnd() * 4;
    const nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
    flames += `<path d="M${r(bx - nx)},${r(by - ny)} Q${r((bx + tx) / 2 - nx * 0.6)},${r((by + ty) / 2 - ny * 0.6)} ${r(tx)},${r(ty)} Q${r((bx + tx) / 2 + nx * 0.6)},${r((by + ty) / 2 + ny * 0.6)} ${r(bx + nx)},${r(by + ny)} Z" fill="${energy}" opacity=".6"/>`;
  }
  let sparks = '';
  for (let i = 0; i < 14; i++) sparks += `<circle cx="${r(8 + rnd() * 84)}" cy="${r(6 + rnd() * 60)}" r="${r(0.3 + rnd() * 0.7)}" fill="${mix(energy, '#ffffff', 0.4)}" opacity="${r(0.4 + rnd() * 0.5)}"/>`;
  return {
    defs: `<radialGradient id="bgG" cx="50%" cy="52%" r="62%"><stop offset="0" stop-color="${energy}" stop-opacity=".55"/><stop offset=".5" stop-color="${mix(energy, '#0a0910', 0.82)}"/><stop offset="1" stop-color="#060509"/></radialGradient>
<filter id="blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter>
<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.2"/></filter>`,
    back: `<rect width="100" height="100" fill="url(#bgG)"/><g filter="url(#blur)">${flames}</g>${sparks}`,
    front: '',
  };
}

/** Build the SVG markup for one character in one art style. */
export function portraitSVG(id: string, look: Look | undefined, tierColor: string, style: ArtStyle): string {
  const L: Look = look ?? { hair: 'messy' };
  const energy = L.energy ?? tierColor;
  const pal = palette(L, energy);
  const defs: string[] = [];
  const shapes = L.custom ? CUSTOM[L.custom]() : human(L, style, defs);
  const rnd = seeded(id + style);
  const bg = background(style, tierColor, energy, rnd);
  const fig = paint(shapes, style, pal, energy);
  let glow = '';
  if (style === 'aura') {
    const silhouette = paint(shapes, style, pal, energy, true);
    glow = `<style>.sil *{fill:${energy}!important;stroke:${energy}!important;opacity:1!important}</style><g class="sil" filter="url(#blur)" opacity=".85" transform="translate(50 56) scale(1.06) translate(-50 -56)">${silhouette}</g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>${bg.defs}${defs.join('')}</defs>${bg.back}${glow}${fig}${bg.front}</svg>`;
}
