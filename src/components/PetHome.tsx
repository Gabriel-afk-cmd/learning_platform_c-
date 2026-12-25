import { useEffect, useRef, useState } from 'react';
import { COATS, ITEMS, type Coat, type Face } from '../lib/pet-art';
import { FISH, FRIENDSHIP, PET_NAME, changePet, feedPet, fishLeft, friendship, ownsItem, petName } from '../lib/progress';
import { WIN, beep } from '../lib/sound';
import { setProgress, useProgress } from '../lib/store';
import { WORLDS } from '../lib/worlds';
import { COAT_IDS, PetSprite } from './PetSprite';

type Act = 'stroke' | 'fish' | NonNullable<(typeof FRIENDSHIP)[number]['trick']>['id'];
const SOUND: Record<Act, number[]> = { stroke: [180, 160, 180], fish: [330, 392, 523], sprung: [440, 880], rolle: [523, 440, 349, 440, 523], ball: [440, 220, 440, 220], tanz: WIN };

function Coats({ value, onPick }: { value: Coat; onPick: (c: Coat) => void }) {
  return (
    <fieldset className="coats">
      <legend>Fell</legend>
      {COAT_IDS.map((id) => (
        <label key={id}><input type="radio" name="fell" checked={value === id} onChange={() => onPick(id)} /><PetSprite pet={{ coat: id, item: 0 }} /><span>{COATS[id].name}</span></label>
      ))}
    </fieldset>
  );
}

export default function PetHome() {
  const p = useProgress();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [coat, setCoat] = useState<Coat>('honig');
  const [name, setName] = useState('');
  const [act, setAct] = useState<{ what: Act; id: number } | null>(null);
  const [note, setNote] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const pet = p.pet;

  // Der gespeicherte Stand ist erst im Browser bekannt. Vorher kurz nichts zeigen statt der Kiste.
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (!act) return;
    const t = setTimeout(() => setAct(null), 1900);
    return () => clearTimeout(t);
  }, [act]);

  function perform(what: Act, text: string) {
    setAct((a) => ({ what, id: (a?.id ?? 0) + 1 }));
    setNote(text);
    beep(SOUND[what]);
  }

  if (!ready) return <div className="pet-scene" />;

  if (!pet) {
    return (
      <>
        <div className="pet-scene">{open ? <span className="pet-big hop"><PetSprite pet={{ coat, item: 0 }} face="froh" /></span> : <span className="pet-crate"><PetSprite pose="kiste" /></span>}</div>
        {!open ? (
          <section className="sheet">
            <h2>In der Kiste raschelt etwas</h2>
            <p>Sie stand plötzlich am Strand. Zwei Ohren schauen schon heraus.</p>
            <div className="row"><button type="button" className="btn big" onClick={() => { setOpen(true); beep([523, 659, 784]); setTimeout(() => field.current?.focus({ preventScroll: true })); }}>Kiste öffnen</button></div>
          </section>
        ) : (
          <form className="sheet pet-form" onSubmit={(e) => { e.preventDefault(); setProgress((x) => ({ ...x, pet: { name: petName(name), coat, item: 0, fed: 0, along: true } })); setNote(''); beep(WIN); }}>
            <h2>Eine Katze! Sie will mit dir Pong bauen.</h2>
            <label className="field">Wie heisst sie?<input ref={field} type="text" maxLength={14} autoComplete="off" placeholder={PET_NAME} value={name} onChange={(e) => setName(e.target.value)} /></label>
            <Coats value={coat} onPick={setCoat} />
            <div className="row"><button className="btn big">Mitnehmen</button></div>
          </form>
        )}
      </>
    );
  }

  const fish = fishLeft(p);
  const level = friendship(pet);
  const next = FRIENDSHIP[level + 1];
  const face: Face = act ? 'froh' : 'wach';

  function feed() {
    const after = friendship(setProgress(feedPet).pet!);
    const trick = FRIENDSHIP[after].trick;
    perform('fish', after > level ? `Ihr seid jetzt «${FRIENDSHIP[after].name}». Neuer Trick: ${trick!.name}!` : 'Mjam!');
  }

  return (
    <>
      <div className="pet-scene">
        <span key={act?.id ?? 0} className={`pet-big${act ? ` act-${act.what}` : ''}`}><PetSprite pet={pet} face={face} />{act?.what === 'stroke' && <i className="heart" />}{act?.what === 'fish' && <i className="fish" />}</span>
        {act?.what === 'ball' && <i className="pet-ball" key={`b${act.id}`} />}
      </div>
      <section className="sheet">
        <h2>{pet.name}</h2>
        <div className="row">
          <button type="button" className="btn" disabled={fish === 0} onClick={feed}>Fisch geben ({fish})</button>
          <button type="button" className="btn quiet" onClick={() => perform('stroke', 'Purrr.')}>Streicheln</button>
          {FRIENDSHIP.slice(1, level + 1).map((s) => <button key={s.name} type="button" className="btn quiet" onClick={() => perform(s.trick!.id, '')}>{s.trick!.name}</button>)}
        </div>
        <p role="status" className="pet-note">{note}</p>
        <p><b>{FRIENDSHIP[level].name}.</b> {next ? `Noch ${next.from - pet.fed} ${next.from - pet.fed === 1 ? 'Fisch' : 'Fische'} bis «${next.name}», dann lernt ${pet.name} «${next.trick!.name}».` : `${pet.name} kann alle Tricks.`}</p>
        <progress className="pet-meter" max={next ? next.from - FRIENDSHIP[level].from : 1} value={next ? pet.fed - FRIENDSHIP[level].from : 1} aria-label="Freundschaft" />
        <p>Jede geschaffte Aufgabe bringt {FISH.task} Fisch, jeder Boss {FISH.boss}. {pet.name} wird nie hungrig, auch wenn du länger Pause machst.</p>
      </section>
      <section className="sheet">
        <h2>Fundstücke</h2>
        <ul className="finds">
          <li><button type="button" aria-pressed={pet.item === 0} onClick={() => setProgress((x) => changePet(x, { item: 0 }))}><PetSprite pet={{ coat: pet.coat, item: 0 }} /><b>Nichts</b></button></li>
          {ITEMS.map((it, i) => {
            const nr = i + 1;
            const own = ownsItem(p, nr);
            return <li key={it.name}><button type="button" disabled={!own} aria-pressed={pet.item === nr} onClick={() => { setProgress((x) => changePet(x, { item: nr })); beep([660, 880]); }}><PetSprite pet={{ coat: pet.coat, item: nr }} /><b>{own ? it.name : '?'}</b>{!own && <span>Boss von Welt {WORLDS[i].nr}</span>}</button></li>;
          })}
        </ul>
      </section>
      <section className="sheet">
        <h2>Anpassen</h2>
        {/* Erst beim Verlassen speichern, sonst liesse sich der Name nicht leeren und neu tippen */}
        <label className="field">Name<input key={pet.name} type="text" maxLength={14} autoComplete="off" defaultValue={pet.name} onBlur={(e) => { const value = petName(e.target.value); e.target.value = value; setProgress((x) => changePet(x, { name: value })); }} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} /></label>
        <Coats value={pet.coat} onPick={(c) => setProgress((x) => changePet(x, { coat: c }))} />
        <label className="pet-switch"><input type="checkbox" checked={pet.along} onChange={(e) => setProgress((x) => changePet(x, { along: e.target.checked }))} /> {pet.name} sitzt in den Aufgaben und bei den Bossen daneben</label>
      </section>
    </>
  );
}
