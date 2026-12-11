// Dev-only contact sheet of every portrait in one art style: /sheet.html?art=pop|ink|aura
// (not part of the production build, which only bundles index.html).
import { createRoot } from 'react-dom/client';
import { BOTS } from './bots';
import { Portrait } from './Portrait';
import { ART_STYLES, type ArtStyle } from './portraits/draw';

const q = new URLSearchParams(location.search).get('art');
const art: ArtStyle = ART_STYLES.some((s) => s.id === q) ? (q as ArtStyle) : 'pop';
const meta = ART_STYLES.find((s) => s.id === art)!;

createRoot(document.getElementById('root')!).render(
  <>
    <h1>
      {meta.name} — {meta.desc}
    </h1>
    <div className="grid">
      {BOTS.map((b) => (
        <figure key={b.id}>
          <Portrait bot={b} art={art} />
          <figcaption>{b.name}</figcaption>
        </figure>
      ))}
    </div>
  </>,
);
