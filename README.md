# ♞ Chess Practice

Play chess against 100 Jujutsu Kaisen character bots (Elo 250 → full-strength Stockfish), ranked into 10 tiers by in-universe intelligence and with in-game dialogue, and get a chess.com-style **Game Review** after every game: per-move classifications (Brilliant, Great, Best, Excellent, Good, Book, Inaccuracy, Mistake, Miss, Blunder), accuracy scores, an evaluation bar and graph, best-move arrows, and opening names. You can also paste any PGN to review it.

Everything runs **in your browser**: the engine is Stockfish 19 (WebAssembly) in a web worker, so there is no backend. The same build runs locally and on GitHub Pages.

## Play a friend online

On the home screen, pick your fighter (it becomes your avatar), enter a name and click **Create game & get link**. Send the link to a friend; when they open it and click **Join game**, you're connected. Games run directly between the two browsers over WebRTC ([PeerJS](https://peerjs.com/); its free public broker is used only to set up the connection), so there is still no backend of our own. Moves are validated by chess.js on both sides. Resign, draw offers, rematch (colours swap) and the Game Review all work; refreshing a tab rejoins the game. Keep the host's tab open while playing. Some strict networks (e.g. certain mobile or corporate ones) can block WebRTC without a TURN relay.

## Run locally

Requires Node 20+.

```bash
npm install
npm run dev        # dev server with hot reload → http://localhost:5173
# or
npm start          # production build + preview server (opens your browser)
```

> Open it through one of these commands, not by double-clicking `index.html` — browsers block web workers on `file://`.

## Deploy online (GitHub Pages)

1. Push this repo to GitHub (default branch `main`).
2. In the repo go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`, which builds and publishes the site to `https://<user>.github.io/<repo>/`.

The build uses relative paths (`base: './'`), so it works under any sub-path. Any other static host (Netlify, Cloudflare Pages, S3…) works too: serve the `dist/` folder after `npm run build`.

## How it works

| Piece | Where |
| --- | --- |
| Rules, PGN | [chess.js](https://github.com/jhlywa/chess.js) |
| Engine (UCI over a web worker) | `src/engine.ts`, Stockfish copied to `public/stockfish` by `scripts/copy-stockfish.mjs` |
| JJK roster, tiers, dialogue, Elo → engine settings | `src/bots.ts` |
| Review: win-% model, classifications, accuracy | `src/review.ts` (depth 12, MultiPV 2) |
| Opening names / book moves | `src/openings.ts` (small built-in table) |
| Character portraits (drawn as SVG in code) | `src/portraits/`: `looks.ts` describes each character, `draw.ts` renders them in a flat-colour pop style, `customs.ts` draws the non-human ones |

Finished games and their reviews are stored in your browser's `localStorage`.

To see every portrait at once while developing, run `npm run dev` and open `/sheet.html`. This contact sheet is not part of the production build.

Review notes: classification uses the change in win probability versus the engine's best move (the same style of model chess.com and lichess use). It is an approximation — chess.com's exact thresholds and opening book are proprietary.

## License

Stockfish is GPLv3, so distributing this app with the bundled engine means the combined work should also be GPLv3-compatible.

## Disclaimer

Non-commercial fan project. Jujutsu Kaisen and its characters belong to Gege Akutami / Shueisha. No official artwork is included: every portrait is an original stylised drawing generated from code.
