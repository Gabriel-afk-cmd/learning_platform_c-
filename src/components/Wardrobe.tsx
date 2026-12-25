import { useEffect, useState } from 'react';
import { CHOICES, CLOTH, DYES, EYES, FIRST_LOOK, HAIR, HATS, JEWELS, METALS, SKINS, TOPS, toggleJewel, type Look } from '../lib/hero-art';
import { changeLook, hatNeeds, ownsHat } from '../lib/progress';
import { beep } from '../lib/sound';
import { setProgress, useProgress } from '../lib/store';
import { PetSprite } from './PetSprite';
import { Figure } from './sprites';

const TABS = ['Haare', 'Gesicht', 'Kleider', 'Hüte', 'Schmuck'] as const;
const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T)[];
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

function Swatches<K extends string>({ title, list, value, onPick }: { title: string; list: Record<K, { name: string; a: string }>; value: K; onPick: (id: K) => void }) {
  return (
    <div>
      <h3>{title}</h3>
      <div className="swatches">{keys(list).map((id) => <button key={id} type="button" style={{ background: list[id].a }} aria-label={`${title}: ${list[id].name}`} title={list[id].name} aria-pressed={value === id} onClick={() => onPick(id)} />)}</div>
    </div>
  );
}

export default function Wardrobe() {
  const p = useProgress();
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Haare');
  const [turn, setTurn] = useState(0);
  // Der gespeicherte Stand ist erst im Browser bekannt.
  useEffect(() => setReady(true), []);
  if (!ready) return <div className="pet-scene" />;
  const look = p.look ?? FIRST_LOOK;

  function wear(change: Partial<Look>) {
    setProgress((x) => changeLook(x, change));
    setTurn((n) => n + 1);
    beep([660, 880], 0.05);
  }
  function surprise() {
    const random = Object.fromEntries(keys(CHOICES).map((k) => [k, pick(Object.keys(CHOICES[k]).filter((id) => k !== 'hat' || ownsHat(p, id as Look['hat'])))])) as unknown as Look;
    // Nicht jedes Mal ein Hut, sonst sieht man die Frisuren kaum
    wear({ ...random, hat: Math.random() < 0.5 ? 'keiner' : random.hat, jewels: keys(JEWELS).reduce<Look['jewels']>((list, id) => (Math.random() < 0.3 ? toggleJewel(list, id) : list), []) });
  }
  /** Kachel, die zeigt, wie das Teil an der eigenen Figur aussieht */
  const tile = (id: string, name: string, change: Partial<Look>, on: boolean, crop: 'ganz' | 'kopf' = 'kopf', needs = 0) => {
    const locked = Object.keys(p.done).length < needs;
    return <li key={id}><button type="button" disabled={locked} aria-pressed={on} onClick={() => wear(change)}><Figure look={{ ...look, ...change }} crop={crop} /><b>{name}</b>{locked && <span>Nach {needs} Aufgaben</span>}</button></li>;
  };

  return (
    <>
      <div className="pet-scene">
        <span key={turn} className={`stage-hero${turn ? ' new' : ''}`}><Figure look={look} /></span>
        {p.pet && <span className="stage-pet"><PetSprite pet={p.pet} /></span>}
        <button type="button" className="btn quiet small" onClick={surprise}>Überrasch mich</button>
      </div>
      <section className="sheet closet">
        <div className="closet-tabs" role="group" aria-label="Bereiche">{TABS.map((t) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}</div>
        {tab === 'Haare' && (
          <>
            <Swatches title="Haarfarbe" list={DYES} value={look.hairColor} onPick={(hairColor) => wear({ hairColor })} />
            {/* Ohne Hut, sonst sähen viele Frisuren gleich aus */}
            <ul className="tiles">{keys(HAIR).map((id) => <li key={id}><button type="button" aria-pressed={look.hair === id} onClick={() => wear({ hair: id })}><Figure look={{ ...look, hat: 'keiner', hair: id }} crop="kopf" /><b>{HAIR[id].name}</b></button></li>)}</ul>
          </>
        )}
        {tab === 'Gesicht' && (
          <>
            <Swatches title="Hautfarbe" list={SKINS} value={look.skin} onPick={(skin) => wear({ skin })} />
            <Swatches title="Augenfarbe" list={EYES} value={look.eyes} onPick={(eyes) => wear({ eyes })} />
          </>
        )}
        {tab === 'Kleider' && (
          <>
            <Swatches title="Farbe" list={CLOTH} value={look.topColor} onPick={(topColor) => wear({ topColor })} />
            <ul className="tiles">{keys(TOPS).map((id) => tile(id, TOPS[id].name, { top: id }, look.top === id, 'ganz'))}</ul>
          </>
        )}
        {tab === 'Hüte' && (
          <>
            <Swatches title="Farbe" list={CLOTH} value={look.hatColor} onPick={(hatColor) => wear({ hatColor })} />
            <ul className="tiles">{keys(HATS).map((id) => tile(id, HATS[id].name, { hat: id }, look.hat === id, 'ganz', hatNeeds(id)))}</ul>
          </>
        )}
        {tab === 'Schmuck' && (
          <>
            <Swatches title="Metall" list={METALS} value={look.metal} onPick={(metal) => wear({ metal })} />
            <p>Du kannst mehrere Stücke zusammen tragen. Ein zweiter Klick legt ein Stück wieder ab.{look.jewels.includes('haarspange') && look.hair === 'keine' && ' Die Haarspange hält nur in Haaren.'}</p>
            <ul className="tiles">{keys(JEWELS).map((id) => <li key={id}><button type="button" aria-pressed={look.jewels.includes(id)} onClick={() => wear({ jewels: toggleJewel(look.jewels, id) })}><Figure look={{ ...look, jewels: look.jewels.includes(id) ? look.jewels : toggleJewel(look.jewels, id) }} /><b>{JEWELS[id].name}</b></button></li>)}</ul>
          </>
        )}
        <p>Alles wird sofort gespeichert. So läufst du über die Karte und trittst gegen die Bosse an.</p>
      </section>
    </>
  );
}
