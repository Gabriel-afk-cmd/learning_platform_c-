import { FIRST_AUDIO, changeAudio, type Audio } from '../lib/progress';
import { play } from '../lib/sound';
import { setProgress, useProgress } from '../lib/store';

const change = (part: Partial<Audio>) => setProgress((p) => changeAudio(p, part));

/** Knopf im Kopf. Öffnet die Regler für Musik und Geräusche. */
export default function SoundMenu() {
  const saved = useProgress().audio;
  const a = saved ?? { ...FIRST_AUDIO, on: false };
  return (
    <>
      <button type="button" popoverTarget="ton">Ton {a.on ? 'an' : 'aus'}</button>
      <div id="ton" popover="auto" className="sound-menu" role="dialog" aria-label="Ton einstellen">
        <button type="button" className="btn small" onClick={() => { change({ on: !a.on }); play('klick'); }}>{a.on ? 'Ton ausschalten' : 'Ton einschalten'}</button>
        <label>Musik<input type="range" min={0} max={100} step={5} disabled={!a.on} value={a.music} onChange={(e) => change({ music: Number(e.target.value) })} /></label>
        <label>Geräusche<input type="range" min={0} max={100} step={5} disabled={!a.on} value={a.effects} onChange={(e) => change({ effects: Number(e.target.value) })} onPointerUp={() => play('richtig')} onKeyUp={() => play('richtig')} /></label>
        <p>Musik läuft auf der Karte und bei den Bossen. In den Aufgaben ist sie aus, damit du dich konzentrieren kannst.</p>
      </div>
    </>
  );
}
