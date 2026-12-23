import { goalDone, type MissionGoal } from '../lib/progress';
import { useProgress } from '../lib/store';

export default function GoalMeter({ goal }: { goal: MissionGoal }) {
  const n = goalDone(useProgress(), goal);
  return (
    <span className="meter">
      <span aria-hidden="true">{goal.tasks.map((t, i) => <i key={t} className={i < n ? 'on' : undefined} />)}</span>
      <small>{n === goal.tasks.length ? 'Erreicht' : `${n} von ${goal.tasks.length} Aufgaben`}</small>
    </span>
  );
}
