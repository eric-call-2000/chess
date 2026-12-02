// Copies the Stockfish WASM engine from node_modules into public/ so it is
// served as a static file (works for `vite dev`, `vite build` and GitHub Pages).
import { cpSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'node_modules', 'stockfish', 'bin');
const dest = join(root, 'public', 'stockfish');
if (!existsSync(src)) {
  console.warn('[copy-stockfish] stockfish package not installed yet, skipping');
  process.exit(0);
}
mkdirSync(dest, { recursive: true });
for (const f of ['stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm']) {
  cpSync(join(src, f), join(dest, f));
}
console.log('[copy-stockfish] engine copied to public/stockfish');
