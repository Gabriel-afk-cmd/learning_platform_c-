import { goalDone, type MissionGoal } from '../lib/progress';
import { useProgress } from '../lib/store';

/** Kurzfassung der Ziele auf der Startseite */
export default function Mission({ goals, href }: { goals: MissionGoal[]; href: string }) {
  const p = useProgress();
  const reached = goals.filter((g) => goalDone(p, g) === g.tasks.length).length;
  return (
    <section className="mission" aria-labelledby="auftrag">
      <header>
        <h2 id="auftrag">Dein Auftrag</h2>
        <p>Es geht nicht darum, schnell fertig zu sein, sondern möglichst viel zu lernen.</p>
        <p className="level-count">{reached} von {goals.length} Zielen erreicht</p>
        <a className="btn" href={href}>Auftrag ansehen</a>
      </header>
      {[...new Set(goals.map((g) => g.part))].map((part) => (
        <div key={part}>
          <h3>{part}</h3>
          <ul>{goals.filter((g) => g.part === part).map((g) => <li key={g.id}><a href={`${href}#${g.id}`}>{g.text}</a><Meter goal={g} /></li>)}</ul>
        </div>
      ))}
    </section>
  );
}

export function Meter({ goal }: { goal: MissionGoal }) {
  const p = useProgress();
  const n = goalDone(p, goal);
  return (
    <span className="meter">
      <span aria-hidden="true">{goal.tasks.map((t, i) => <i key={t} className={i < n ? 'on' : undefined} />)}</span>
      <small>{n === goal.tasks.length ? 'Erreicht' : `${n} von ${goal.tasks.length} Aufgaben`}</small>
    </span>
  );
}
