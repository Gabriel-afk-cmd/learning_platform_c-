import { useEffect, useState } from 'react';
import { changeAudio } from '../lib/progress';
import { play } from '../lib/sound';
import { setProgress, useProgress } from '../lib/store';

/** Fragt beim ersten Besuch, ob mit Ton gespielt wird. Ungefragt loslegen wäre im Büro peinlich. */
export default function SoundOffer() {
  const p = useProgress();
  const [ready, setReady] = useState(false);
  // Der gespeicherte Stand ist erst im Browser bekannt.
  useEffect(() => setReady(true), []);
  if (!ready || p.audio) return null;
  const choose = (on: boolean) => { setProgress((x) => changeAudio(x, { on })); play('muenze'); };
  return (
    <div className="sound-offer" role="group" aria-label="Ton">
      <p>Mit Musik und Geräuschen spielen?</p>
      <button type="button" className="btn small" onClick={() => choose(true)}>Mit Ton</button>
      <button type="button" className="btn quiet small" onClick={() => choose(false)}>Ohne Ton</button>
    </div>
  );
}
