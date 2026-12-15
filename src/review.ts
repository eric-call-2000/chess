import { Chess, type Move, type PieceSymbol } from 'chess.js';
import type { Engine } from './engine';
import { identifyOpening } from './openings';

export type Classification =
  | 'brilliant' | 'great' | 'best' | 'excellent' | 'good' | 'book'
  | 'inaccuracy' | 'mistake' | 'miss' | 'blunder';

export const CLASS_META: Record<Classification, { label: string; symbol: string; color: string }> = {
  brilliant: { label: 'Brilliant', symbol: '!!', color: '#26c2a3' },
  great: { label: 'Great', symbol: '!', color: '#749bbf' },
  best: { label: 'Best', symbol: '★', color: '#81b64c' },
  excellent: { label: 'Excellent', symbol: '👍', color: '#96bc4b' },
  good: { label: 'Good', symbol: '✓', color: '#a3b18a' },
  book: { label: 'Book', symbol: '📖', color: '#a88865' },
  inaccuracy: { label: 'Inaccuracy', symbol: '?!', color: '#f7c631' },
  mistake: { label: 'Mistake', symbol: '?', color: '#ffa459' },
  miss: { label: 'Miss', symbol: '✕', color: '#ff7769' },
  blunder: { label: 'Blunder', symbol: '??', color: '#fa412d' },
};

export const CLASS_ORDER: Classification[] = [
  'brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'miss', 'blunder',
];

export interface PositionEval {
  fen: string;
  cp: number; // white's perspective, mates clamped to +-10000
  mate?: number; // white's perspective
  winPct: number; // white's win chance 0-100
  bestUci: string | null;
  secondWinPctMover?: number; // win% (mover's view) of 2nd best line
  terminal: boolean;
}

export interface MoveReview {
  ply: number; // 1-based
  san: string;
  uci: string;
  color: 'w' | 'b';
  from: string;
  to: string;
  classification: Classification;
  loss: number; // win% lost vs best
  accuracy: number;
  bestSan: string | null;
  bestUci: string | null;
  comment: string;
  /** Forced-mate context for this move (like chess.com's "Mate in 3", "Missed mate in 2"). */
  mate?: { kind: 'delivered' | 'found' | 'slow' | 'missed' | 'allowed'; n: number };
}

export interface GameReview {
  startFen: string;
  positions: PositionEval[]; // length = moves + 1
  moves: MoveReview[];
  accuracy: { w: number; b: number };
  counts: { w: Record<Classification, number>; b: Record<Classification, number> };
  opening: string | null;
  depth: number;
}

const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export const winPct = (cp: number) => {
  const c = Math.max(-1000, Math.min(1000, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * c)) - 1);
};

/** Human text for a forced mate in a position, e.g. "White mates in 3". */
export function mateText(p: { mate?: number }): string | null {
  if (p.mate === undefined) return null;
  if (p.mate === 0) return 'Checkmate';
  return `${p.mate > 0 ? 'White' : 'Black'} mates in ${Math.abs(p.mate)}`;
}

export function formatEval(p: { cp: number; mate?: number }): string {
  if (p.mate !== undefined) return p.mate === 0 ? '#' : `${p.mate > 0 ? '' : '-'}M${Math.abs(p.mate)}`;
  const v = p.cp / 100;
  return (v > 0 ? '+' : '') + v.toFixed(1);
}

const moveAccuracy = (loss: number) =>
  Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * loss) - 3.1669));

function emptyCounts(): Record<Classification, number> {
  return Object.fromEntries(CLASS_ORDER.map((c) => [c, 0])) as Record<Classification, number>;
}

function uciToSan(fen: string, uci: string | null): string | null {
  if (!uci) return null;
  try {
    const c = new Chess(fen);
    return c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san;
  } catch {
    return null;
  }
}

async function evalPosition(engine: Engine, fen: string, depth: number): Promise<PositionEval> {
  const chess = new Chess(fen);
  const whiteToMove = chess.turn() === 'w';
  if (chess.isGameOver()) {
    if (chess.isCheckmate()) {
      const winner = whiteToMove ? -1 : 1;
      return { fen, cp: winner * 10000, mate: 0, winPct: winner > 0 ? 100 : 0, bestUci: null, terminal: true };
    }
    return { fen, cp: 0, winPct: 50, bestUci: null, terminal: true };
  }
  const { lines, best } = await engine.analyze(fen, { depth, multipv: 2 });
  const sign = whiteToMove ? 1 : -1;
  const toCp = (l: { cp?: number; mate?: number }) =>
    l.mate !== undefined ? sign * (l.mate > 0 ? 10000 - l.mate : -10000 - l.mate) : sign * (l.cp ?? 0);
  const top = lines[0];
  const cp = top ? toCp(top) : 0;
  const mate = top?.mate !== undefined ? sign * top.mate : undefined;
  const second = lines[1];
  return {
    fen,
    cp,
    mate,
    winPct: winPct(cp),
    bestUci: best ?? top?.pv[0] ?? null,
    secondWinPctMover: second ? (whiteToMove ? winPct(toCp(second)) : 100 - winPct(toCp(second))) : undefined,
    terminal: false,
  };
}

/** Did this move sacrifice material (piece left en prise for less than it is worth)? */
function isSacrifice(before: Chess, move: Move): boolean {
  if (move.piece === 'k' || move.piece === 'p') return false;
  const after = new Chess(move.after);
  const enemy = move.color === 'w' ? 'b' : 'w';
  const attackers = after.attackers(move.to, enemy);
  if (attackers.length === 0) return false;
  const moved = VALUE[move.piece];
  const gained = move.captured ? VALUE[move.captured] : 0;
  const lowestAttacker = Math.min(
    ...attackers.map((sq) => VALUE[after.get(sq)!.type] || 100),
  );
  const defended = after.attackers(move.to, move.color).length > 0;
  const netLoss = moved - gained;
  void before;
  return netLoss >= 2 && (!defended || lowestAttacker < moved);
}

export async function reviewGame(
  engine: Engine,
  pgn: string,
  opts: { depth?: number; onProgress?: (done: number, total: number) => void; signal?: { cancelled: boolean } } = {},
): Promise<GameReview> {
  const depth = opts.depth ?? 12;
  const game = new Chess();
  game.loadPgn(pgn);
  const history = game.history({ verbose: true });
  const startFen = history[0]?.before ?? new Chess().fen();

  const fens = [startFen, ...history.map((m) => m.after)];
  const positions: PositionEval[] = [];
  for (let i = 0; i < fens.length; i++) {
    if (opts.signal?.cancelled) throw new Error('cancelled');
    positions.push(await evalPosition(engine, fens[i], depth));
    opts.onProgress?.(i + 1, fens.length);
  }

  const moves: MoveReview[] = [];
  const counts = { w: emptyCounts(), b: emptyCounts() };
  const accSum = { w: [] as number[], b: [] as number[] };
  const sans: string[] = [];
  let prevLoss = 0;

  history.forEach((m, i) => {
    sans.push(m.san);
    const before = positions[i];
    const after = positions[i + 1];
    const mover = m.color;
    const moverPct = (p: PositionEval) => (mover === 'w' ? p.winPct : 100 - p.winPct);
    const wpBefore = moverPct(before);
    const wpAfter = moverPct(after);
    const loss = Math.max(0, wpBefore - wpAfter);
    const uci = m.from + m.to + (m.promotion ?? '');
    const isBest = before.bestUci === uci;
    const book = identifyOpening(sans)?.inBook && i < 16 && loss < 5;

    let cls: Classification;
    if (book) cls = 'book';
    else if (isBest || loss < 0.5) {
      cls = 'best';
      const gap = before.secondWinPctMover !== undefined ? wpAfter - before.secondWinPctMover : 0;
      if (loss < 2 && isSacrifice(new Chess(m.before), m) && wpAfter > 45 && wpBefore < 90) cls = 'brilliant';
      else if (isBest && gap >= 12 && wpBefore < 92 && !m.captured) cls = 'great';
      else if (isBest && gap >= 20 && wpBefore < 92) cls = 'great';
    } else if (loss < 2) cls = 'excellent';
    else if (loss < 5) cls = 'good';
    else if (loss < 10) cls = 'inaccuracy';
    else if (loss < 20) cls = 'mistake';
    else cls = 'blunder';

    // A "miss": the opponent just blundered and this move failed to capitalise.
    if (['inaccuracy', 'mistake'].includes(cls) && prevLoss >= 15 && loss >= 8 && wpBefore >= 60) cls = 'miss';

    const bestSan = isBest ? m.san : uciToSan(before.fen, before.bestUci);

    // Forced-mate analysis (chess.com style). `mate` is from White's view: >0 White mates, <0 Black mates.
    const side = (p: PositionEval) => (p.mate === undefined || p.mate === 0 ? null : (p.mate > 0) === (mover === 'w') ? 'mover' : 'opp');
    const mateBefore = side(before) === 'mover' ? Math.abs(before.mate!) : undefined;
    const mateAfter = after.terminal && after.mate === 0 ? 0
      : side(after) === 'mover' ? Math.abs(after.mate!) : undefined;
    const oppMateAfter = side(after) === 'opp' ? Math.abs(after.mate!) : undefined;
    const oppMateBefore = side(before) === 'opp';
    let mate: MoveReview['mate'];
    let mateComment: string | null = null;
    if (mateAfter === 0) {
      mate = { kind: 'delivered', n: 0 };
      mateComment = `${m.san} is checkmate!`;
    } else if (mateBefore !== undefined && mateAfter === undefined) {
      mate = { kind: 'missed', n: mateBefore };
      cls = loss >= 20 || oppMateAfter !== undefined ? 'blunder' : 'miss';
      mateComment = `${m.san} misses a forced mate in ${mateBefore}.${bestSan ? ` ${bestSan} mates in ${mateBefore}.` : ''}`;
    } else if (mateAfter !== undefined && mateBefore !== undefined && mateAfter > mateBefore - 1) {
      mate = { kind: 'slow', n: mateAfter };
      mateComment = `${m.san} still wins by force (mate in ${mateAfter}), but a faster mate in ${mateBefore} was available${bestSan ? `: ${bestSan}` : ''}.`;
    } else if (mateAfter !== undefined) {
      mate = { kind: 'found', n: mateAfter };
      mateComment = `${m.san} ${mateBefore !== undefined ? 'keeps the attack going' : 'finds a forced mate'}: mate in ${mateAfter}.`;
    } else if (oppMateAfter !== undefined && !oppMateBefore) {
      mate = { kind: 'allowed', n: oppMateAfter };
      if (cls !== 'blunder') cls = 'blunder';
    }
    const meta = CLASS_META[cls];
    let comment: string;
    switch (cls) {
      case 'book': comment = `${m.san} is a book move.`; break;
      case 'brilliant': comment = `${m.san} is brilliant — a sound sacrifice!`; break;
      case 'great': comment = `${m.san} is a great move — hard to find.`; break;
      case 'best': comment = `${m.san} is the best move.`; break;
      case 'excellent': comment = `${m.san} is excellent.`; break;
      case 'good': comment = `${m.san} is a good move.`; break;
      case 'miss': comment = `${m.san} is a miss. ${bestSan ? `${bestSan} was the chance to punish the last move.` : ''}`; break;
      default: comment = `${m.san} is ${/^[aeiou]/i.test(meta.label) ? 'an' : 'a'} ${meta.label.toLowerCase()}.${bestSan ? ` Best was ${bestSan}.` : ''}`;
    }

    if (mateComment) comment = mateComment;
    else if (mate?.kind === 'allowed') {
      comment = `${m.san} is a blunder: it allows a forced mate in ${mate.n}.${bestSan && !isBest ? ` Best was ${bestSan}.` : ''}`;
    }

    const acc = moveAccuracy(loss);
    accSum[mover].push(acc);
    counts[mover][cls]++;
    prevLoss = loss;
    moves.push({
      ply: i + 1, san: m.san, uci, color: mover, from: m.from, to: m.to,
      classification: cls, loss, accuracy: acc,
      bestSan: isBest ? null : bestSan, bestUci: isBest ? null : before.bestUci, comment, mate,
    });
  });

  const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 100);
  const harmonic = (a: number[]) => (a.length ? a.length / a.reduce((x, y) => x + 1 / Math.max(y, 1), 0) : 100);
  const blend = (a: number[]) => (avg(a) + harmonic(a)) / 2;

  const opening = identifyOpening(sans.slice(0, 20));
  return {
    startFen,
    positions,
    moves,
    accuracy: { w: blend(accSum.w), b: blend(accSum.b) },
    counts,
    opening: opening?.name || null,
    depth,
  };
}
