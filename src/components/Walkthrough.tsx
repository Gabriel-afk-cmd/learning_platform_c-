import { useState } from 'react';
import type { Slide } from '../lib/scenes';
import Scene from './Scene';

export default function Walkthrough({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const slide = slides[i];
  return (
    <div className="walk">
      {/* Alle Bilder liegen übereinander. So bleibt die Höhe gleich, und die Tasten springen nicht. */}
      <div className="walk-stack">{slides.map((s, k) => <div key={k} className={k === i ? undefined : 'off'} aria-hidden={k !== i}><Scene scene={s.scene} /></div>)}</div>
      <div className="walk-text">
        <p aria-live="polite"><span className="sr">Bild {i + 1} von {slides.length}: </span><span dangerouslySetInnerHTML={{ __html: slide.text }} /></p>
        <div className="walk-nav">
          <button type="button" className="btn quiet" onClick={() => setI(i - 1)} disabled={i === 0}>Zurück</button>
          <ol aria-label="Bilder">
            {slides.map((_, k) => (
              <li key={k}><button type="button" aria-label={`Bild ${k + 1}`} aria-current={k === i ? 'step' : undefined} onClick={() => setI(k)} /></li>
            ))}
          </ol>
          <button type="button" className="btn quiet" onClick={() => setI(i + 1)} disabled={i === slides.length - 1}>Weiter</button>
        </div>
      </div>
    </div>
  );
}
