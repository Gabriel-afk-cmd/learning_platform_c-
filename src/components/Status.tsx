import { points, streak, type TaskMeta } from '../lib/progress';
import { beep } from '../lib/sound';
import { setProgress, useProgress } from '../lib/store';

export default function Status({ tasks }: { tasks: TaskMeta[] }) {
  const p = useProgress();
  const days = streak(p, new Date());
  return (
    <div className="status">
      <span><b>{points(p, tasks)}</b> Punkte</span>
      {days > 1 && <span><b>{days}</b> Lerntage in Folge</span>}
      <button type="button" aria-pressed={p.sound} onClick={() => { setProgress((x) => ({ ...x, sound: !x.sound })); beep([660, 880]); }}>Ton {p.sound ? 'an' : 'aus'}</button>
    </div>
  );
}
