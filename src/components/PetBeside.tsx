import { useEffect, useRef, useState } from 'react';
import type { Face } from '../lib/pet-art';
import { LINES, onPet, tellPet, type PetEvent } from '../lib/pet';
import { beep } from '../lib/sound';
import { useProgress } from '../lib/store';
import { PetSprite } from './PetSprite';

const FACE: Record<PetEvent, Face> = { step: 'froh', right: 'froh', wrong: 'staunt', tip: 'staunt', solution: 'wach', finish: 'froh', fish: 'froh', stroke: 'froh' };
/** Nach so langer Ruhe schläft es ein, zum Beispiel während im Editor gearbeitet wird. */
const SLEEPY = 3 * 60_000;
const REACTS = 3500;

/**
 * Das Haustier neben der Aufgabe. Gross sitzt es im Kopf auf dem Fensterrand. Mit `small` sitzt es
 * in der Leiste und erscheint erst, wenn der Kopf weggescrollt ist. So deckt es nie Text zu.
 */
export default function PetBeside({ homeUrl, small = false }: { homeUrl: string; small?: boolean }) {
  const { pet } = useProgress();
  const box = useRef<HTMLDivElement>(null);
  const count = useRef(0);
  const [now, setNow] = useState<{ what: PetEvent; line: string; id: number } | null>(null);
  const [asleep, setAsleep] = useState(false);
  const [away, setAway] = useState(false);
  const shown = !!pet?.along;

  useEffect(() => {
    if (!shown) return;
    let calm: ReturnType<typeof setTimeout> | undefined;
    let sleep: ReturnType<typeof setTimeout> | undefined;
    const wake = () => { setAsleep(false); clearTimeout(sleep); sleep = setTimeout(() => setAsleep(true), SLEEPY); };
    const off = onPet((what) => {
      wake();
      const id = ++count.current;
      setNow({ what, line: LINES[what][id % LINES[what].length], id });
      clearTimeout(calm);
      calm = setTimeout(() => setNow(null), REACTS);
    });
    const signs = ['pointermove', 'keydown', 'scroll'];
    for (const s of signs) window.addEventListener(s, wake, { passive: true });
    wake();
    return () => { off(); clearTimeout(calm); clearTimeout(sleep); for (const s of signs) window.removeEventListener(s, wake); };
  }, [shown]);

  // Die Leiste macht rechts Platz, sobald der Kopf nicht mehr zu sehen ist
  useEffect(() => {
    const head = document.querySelector('.work-head');
    if (!small || !shown || !head) return;
    const watch = new IntersectionObserver(([e]) => setAway(!e.isIntersecting));
    watch.observe(head);
    return () => watch.disconnect();
  }, [small, shown]);
  useEffect(() => { if (small) box.current?.closest('.rail')?.classList.toggle('with-pet', away && shown); }, [small, away, shown]);

  if (!pet) return small ? null : <a className="pet-hint" href={homeUrl} aria-label="Eine Kiste raschelt. Nachschauen"><PetSprite pose="kiste" /></a>;
  if (!shown) return null;
  return (
    <div ref={box} className={small ? 'pet-rail' : 'pet-head'} hidden={small && !away}>
      <button type="button" className="pet" aria-label={`${pet.name} streicheln`} onClick={() => { tellPet('stroke'); beep([180, 160, 180], 0.05); }}>
        <span key={now?.id ?? 0} className={now && FACE[now.what] === 'froh' ? 'hop' : undefined}><PetSprite pet={pet} face={now ? FACE[now.what] : 'wach'} pose={asleep ? 'schlaeft' : 'sitzt'} />{now?.what === 'stroke' && <i className="heart" />}</span>
      </button>
      {!small && now && <p className="pet-says" aria-hidden="true">{now.line}</p>}
    </div>
  );
}
