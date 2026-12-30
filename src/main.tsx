import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/instrument-sans';
import 'lenis/dist/lenis.css';
import './index.css';

const render = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

// The fonts started downloading before this script did. Without them the page would be laid out
// and measured twice, which costs a slow device far more than the short wait. A second is the limit.
void Promise.race([
  Promise.allSettled([
    document.fonts.load('1em "Instrument Sans Variable"'),
    document.fonts.load('700 1em "Bricolage Grotesque Variable"'),
    // Asked for by name, since load() with a "₱" would also fetch the big file it was cut from.
    ...[...document.fonts].filter((face) => face.unicodeRange.toUpperCase() === 'U+20B1').map((face) => face.load()),
  ]),
  new Promise((resolve) => setTimeout(resolve, 1000)),
]).then(render);
