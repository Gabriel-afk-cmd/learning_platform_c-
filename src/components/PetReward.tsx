import { useState } from 'react';
import { ITEMS } from '../lib/pet-art';
import { FISH, FRIENDSHIP, changePet, feedPet, fishLeft, friendship } from '../lib/progress';
import { beep } from '../lib/sound';
import { setProgress, useProgress } from '../lib/store';
import { PetSprite } from './PetSprite';

/** Nach einer Aufgabe gibt es einen Fisch, nach einem Boss (`world`) zwei und ein Fundstück. */
export default function PetReward({ world }: { world?: number }) {
  const p = useProgress();
  const [fed, setFed] = useState(false);
  const [trick, setTrick] = useState('');
  if (!p.pet) return null;
  const { name, item } = p.pet;
  const find = world ? ITEMS[world - 1].name : '';
  const worn = !!world && item === world;
  function feed() {
    const before = friendship(p.pet!);
    const after = friendship(setProgress(feedPet).pet!);
    if (after > before) setTrick(FRIENDSHIP[after].trick!.name);
    setFed(true);
    beep([330, 392, 523]);
  }
  return (
    <div className="pet-reward">
      <span className={fed || worn ? 'hop' : undefined}><PetSprite pet={p.pet} face={fed || worn ? 'froh' : 'wach'} /></span>
      <p role="status">{world
        ? <>{name} hat etwas gefunden: <b>{find}</b>. Dazu gibt es {FISH.boss} Fische.</>
        : fed ? <>{name} schnurrt. {trick ? <>Neuer Trick: <b>{trick}</b>!</> : 'Mjam!'}</> : <>Dazu gibt es einen Fisch für {name}.</>}</p>
      {world
        ? !worn && <button type="button" className="btn quiet small" onClick={() => { setProgress((x) => changePet(x, { item: world })); beep([660, 880]); }}>Anziehen</button>
        : !fed && fishLeft(p) > 0 && <button type="button" className="btn quiet small" onClick={feed}>Fisch geben</button>}
    </div>
  );
}
