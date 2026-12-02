// Thin promise wrapper around the Stockfish WASM web worker (UCI protocol).

export interface EngineLine {
  multipv: number;
  depth: number;
  cp?: number; // centipawns, from the side-to-move's perspective
  mate?: number; // moves to mate, from the side-to-move's perspective
  pv: string[];
}

export interface BotStrength {
  elo?: number; // uses UCI_LimitStrength (Stockfish supports 1320-3190)
  skill?: number; // 0-20 Skill Level
  depth?: number;
  movetime?: number;
}

export class Engine {
  private worker: Worker;
  private listeners = new Set<(line: string) => void>();
  private chain: Promise<unknown> = Promise.resolve();
  ready: Promise<void>;

  constructor() {
    const url = new URL(`${import.meta.env.BASE_URL}stockfish/stockfish-19-lite-single.js`, document.baseURI);
    this.worker = new Worker(url);
    this.worker.onmessage = (e: MessageEvent) => {
      const line = typeof e.data === 'string' ? e.data : String(e.data);
      this.listeners.forEach((l) => l(line));
    };
    this.ready = this.handshake();
  }

  private send(cmd: string) {
    this.worker.postMessage(cmd);
  }

  private waitFor(pred: (line: string) => boolean): Promise<void> {
    return new Promise((resolve) => {
      const l = (line: string) => {
        if (pred(line)) {
          this.listeners.delete(l);
          resolve();
        }
      };
      this.listeners.add(l);
    });
  }

  private async handshake() {
    const uciok = this.waitFor((l) => l === 'uciok');
    this.send('uci');
    await uciok;
    await this.isReady();
  }

  private isReady() {
    const ok = this.waitFor((l) => l === 'readyok');
    this.send('isready');
    return ok;
  }

  /** Serialise engine jobs so searches never overlap. */
  private enqueue<T>(job: () => Promise<T>): Promise<T> {
    const run = this.chain.then(() => this.ready).then(job);
    this.chain = run.catch(() => undefined);
    return run;
  }

  /** Search a position and return the best lines (MultiPV) at the final depth. */
  analyze(fen: string, opts: { depth: number; multipv?: number }): Promise<{ lines: EngineLine[]; best: string | null }> {
    return this.enqueue(async () => {
      const multipv = opts.multipv ?? 1;
      this.send('setoption name UCI_LimitStrength value false');
      this.send('setoption name Skill Level value 20');
      this.send(`setoption name MultiPV value ${multipv}`);
      this.send(`position fen ${fen}`);
      const byPv = new Map<number, EngineLine>();
      let best: string | null = null;
      const done = new Promise<void>((resolve) => {
        const l = (line: string) => {
          if (line.startsWith('info') && line.includes(' pv ') && line.includes(' score ')) {
            const parsed = parseInfo(line);
            if (parsed) byPv.set(parsed.multipv, parsed);
          } else if (line.startsWith('bestmove')) {
            const mv = line.split(' ')[1];
            best = mv && mv !== '(none)' ? mv : null;
            this.listeners.delete(l);
            resolve();
          }
        };
        this.listeners.add(l);
      });
      this.send(`go depth ${opts.depth}`);
      await done;
      const lines = [...byPv.values()].sort((a, b) => a.multipv - b.multipv);
      return { lines, best };
    });
  }

  /** Pick a move for a bot with the given handicap settings. */
  bestMove(fen: string, s: BotStrength): Promise<string | null> {
    return this.enqueue(async () => {
      this.send('setoption name MultiPV value 1');
      if (s.elo) {
        this.send('setoption name UCI_LimitStrength value true');
        this.send(`setoption name UCI_Elo value ${s.elo}`);
        this.send('setoption name Skill Level value 20');
      } else {
        this.send('setoption name UCI_LimitStrength value false');
        this.send(`setoption name Skill Level value ${s.skill ?? 20}`);
      }
      this.send(`position fen ${fen}`);
      let best: string | null = null;
      const done = new Promise<void>((resolve) => {
        const l = (line: string) => {
          if (line.startsWith('bestmove')) {
            const mv = line.split(' ')[1];
            best = mv && mv !== '(none)' ? mv : null;
            this.listeners.delete(l);
            resolve();
          }
        };
        this.listeners.add(l);
      });
      this.send(s.depth ? `go depth ${s.depth}` : `go movetime ${s.movetime ?? 500}`);
      await done;
      return best;
    });
  }

  terminate() {
    this.worker.terminate();
  }
}

function parseInfo(line: string): EngineLine | null {
  const t = line.split(' ');
  const get = (key: string) => {
    const i = t.indexOf(key);
    return i >= 0 ? t[i + 1] : undefined;
  };
  const depth = Number(get('depth'));
  const multipv = Number(get('multipv') ?? 1);
  const si = t.indexOf('score');
  const kind = t[si + 1];
  const val = Number(t[si + 2]);
  const pvIdx = t.indexOf('pv');
  if (!Number.isFinite(depth) || si < 0 || pvIdx < 0) return null;
  const out: EngineLine = { multipv, depth, pv: t.slice(pvIdx + 1) };
  if (kind === 'cp') out.cp = val;
  else if (kind === 'mate') out.mate = val;
  else return null;
  return out;
}

let shared: Engine | null = null;
export function getEngine(): Engine {
  if (!shared) shared = new Engine();
  return shared;
}
