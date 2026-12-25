import { useRef, useState } from 'react';
import { BADGES, emptyProgress, parseProgress, points, streak, type TaskMeta } from '../lib/progress';
import { canSave, setProgress, useProgress } from '../lib/store';
import { SYNC } from '../lib/sync';

interface Goal { text: string; task: string }

export default function Profile({ tasks, topicCount, goals }: { tasks: TaskMeta[]; topicCount: number; goals: Goal[] }) {
  const p = useProgress();
  const file = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState('');
  const [asking, setAsking] = useState(false);
  const done = tasks.filter((t) => p.done[t.id]).length;

  function save() {
    const href = URL.createObjectURL(new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href, download: 'pong-quest-fortschritt.json' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
    setNote('Sicherung gespeichert. Du findest sie bei deinen Downloads.');
  }
  async function load(f: File) {
    let data = null;
    try { data = parseProgress(JSON.parse(await f.text())); } catch { /* unten gemeldet */ }
    if (!data) return setNote(`«${f.name}» ist keine Sicherung von Pong Quest. Wähle die Datei pong-quest-fortschritt.json.`);
    setProgress(() => data);
    setNote('Fortschritt geladen.');
  }

  return (
    <>
      <section className="sheet">
        {SYNC ? <h2>Dein Stand</h2> : (
          <>
            <h2>Dein Name</h2>
            <label className="field">So begrüsst dich die Seite. Der Name bleibt in diesem Browser.
              <input type="text" maxLength={20} autoComplete="off" value={p.name} onChange={(e) => setProgress((x) => ({ ...x, name: e.target.value }))} />
            </label>
          </>
        )}
        <p className="tally"><span><b>{points(p, tasks)}</b> Punkte</span><span><b>{done}</b> von {tasks.length} Aufgaben</span><span><b>{Object.keys(p.theory).length}</b> von {topicCount} Themen</span><span><b>{streak(p, new Date())}</b> Lerntage in Folge</span></p>
      </section>
      <section>
        <h2>Abzeichen</h2>
        <ul className="badges">
          {BADGES.map((b) => {
            const got = b.earned(p, tasks, topicCount);
            return <li key={b.id} className={got ? 'got' : undefined}><b>{b.name}</b><span>{b.text}</span><em>{got ? 'Erreicht' : 'Noch offen'}</em></li>;
          })}
        </ul>
      </section>
      <section className="sheet">
        <h2>Das kann dein Pong am Schluss</h2>
        <ul className="goals">{goals.map((g) => <li key={g.text} className={p.done[g.task] ? 'got' : undefined}>{g.text}<span className="sr">{p.done[g.task] ? ' (geschafft)' : ' (noch offen)'}</span></li>)}</ul>
      </section>
      <section className="sheet">
        <h2>Fortschritt sichern</h2>
        <p>{SYNC ? 'Dein Fortschritt wird unter deinem Konto auf dem Server gespeichert und ist auf jedem deiner Geräte da.' : 'Dein Fortschritt liegt nur in diesem Browser. Mit einer Sicherung nimmst du ihn auf ein anderes Gerät mit.'}</p>
        {!canSave() && <p className="warn">Dieser Browser erlaubt das Speichern nicht. Lade eine Sicherung herunter, bevor du die Seite schliesst.</p>}
        <div className="row">
          <button type="button" className="btn" onClick={save}>Sicherung herunterladen</button>
          <button type="button" className="btn quiet" onClick={() => file.current?.click()}>Sicherung laden</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void load(f); e.target.value = ''; }} />
          {!asking && <button type="button" className="btn quiet" onClick={() => setAsking(true)}>Von vorn anfangen</button>}
        </div>
        {asking && (
          <div className="warn">
            <p>Wirklich alles löschen? Punkte, Abzeichen und dein Spiel gehen verloren{p.pet && `, und ${p.pet.name} zieht aus`}.</p>
            <div className="row">
              <button type="button" className="btn quiet" onClick={() => setAsking(false)}>Abbrechen</button>
              <button type="button" className="btn" onClick={() => { setProgress(emptyProgress); setAsking(false); setNote('Alles zurückgesetzt.'); }}>Alles löschen</button>
            </div>
          </div>
        )}
        <p role="status">{note}</p>
      </section>
    </>
  );
}
