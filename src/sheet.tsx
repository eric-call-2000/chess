// Dev-only contact sheet of every portrait: /sheet.html
// (not part of the production build, which only bundles index.html).
import { createRoot } from 'react-dom/client';
import { BOTS } from './bots';
import { Portrait } from './Portrait';

createRoot(document.getElementById('root')!).render(
  <>
    <h1>All {BOTS.length} portraits</h1>
    <div className="grid">
      {BOTS.map((b) => (
        <figure key={b.id}>
          <Portrait bot={b} />
          <figcaption>{b.name}</figcaption>
        </figure>
      ))}
    </div>
  </>,
);
