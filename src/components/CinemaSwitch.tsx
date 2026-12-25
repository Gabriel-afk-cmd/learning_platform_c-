import type { CinemaPlace } from '../config';
import { setProgress, useProgress } from '../lib/store';
import { WORLDS } from '../lib/worlds';

/** Nur in Testversionen (PUBLIC_KINO_TEST=1): wechselt zwischen den beiden Plätzen für die Videos. */
export default function CinemaSwitch({ place, change }: { place: CinemaPlace; change: (p: CinemaPlace) => void }) {
  const p = useProgress();
  const before = WORLDS.slice(0, -1).map((w) => String(w.nr));
  const openAll = () => setProgress((x) => ({ ...x, boss: { ...Object.fromEntries(before.map((nr) => [nr, new Date().toISOString()])), ...x.boss } }));
  return (
    <div className="cinema-switch" role="group" aria-label="Test: Platz der Videos">
      <span>Test:</span>
      <button type="button" aria-pressed={place === 'meer'} onClick={() => change('meer')}>A: ein Kino</button>
      <button type="button" aria-pressed={place === 'inseln'} onClick={() => change('inseln')}>B: Kino pro Insel</button>
      {before.some((nr) => !p.boss[nr]) && <button type="button" onClick={openAll}>Alle Inseln öffnen</button>}
    </div>
  );
}
