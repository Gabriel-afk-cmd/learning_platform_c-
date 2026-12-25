import { useState } from 'react';
import { BADGES, emptyProgress, points, streak, type TaskMeta } from '../lib/progress';
import { canSave, setProgress, useProgress } from '../lib/store';
import { SYNC } from '../lib/sync';

interface Goal { text: string; task: string }

export default function Profile({ tasks, topicCount, goals }: { tasks: TaskMeta[]; topicCount: number; goals: Goal[] }) {
  const p = useProgress();
  const [note, setNote] = useState('');
  const [asking, setAsking] = useState(false);
  const done = tasks.filter((t) => p.done[t.id]).length;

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
        <h2>Dein Fortschritt</h2>
        <p>{SYNC ? 'Dein Fortschritt wird automatisch in deinem Konto gespeichert und ist auf jedem deiner Geräte da.' : 'Dein Fortschritt wird automatisch in diesem Browser gespeichert.'}</p>
        {!SYNC && !canSave() && <p className="warn">Dieser Browser erlaubt das Speichern nicht. Dein Fortschritt geht verloren, sobald du die Seite wechselst. Nimm einen anderen Browser oder schalte den privaten Modus aus.</p>}
        {!asking && <div className="row"><button type="button" className="btn quiet" onClick={() => setAsking(true)}>Von vorn anfangen</button></div>}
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
