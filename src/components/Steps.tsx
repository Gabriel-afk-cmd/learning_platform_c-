import { toggleStep } from '../lib/progress';
import { beep } from '../lib/sound';
import { setProgress, useProgress } from '../lib/store';

export default function Steps({ taskId, steps }: { taskId: string; steps: string[] }) {
  const progress = useProgress();
  const ticked = progress.steps[taskId] ?? [];
  const locked = !!progress.done[taskId];
  return (
    <>
      <ol className="steps">
        {steps.map((text, i) => (
          <li key={i}>
            <label>
              <input
                type="checkbox"
                checked={locked || ticked.includes(i)}
                disabled={locked}
                onChange={() => { beep([ticked.includes(i) ? 330 : 520]); setProgress((p) => toggleStep(p, taskId, i, new Date())); }}
              />
              <span dangerouslySetInnerHTML={{ __html: text }} />
            </label>
          </li>
        ))}
      </ol>
      <p className="steps-count" role="status">{locked ? steps.length : ticked.length} von {steps.length} Schritten erledigt</p>
    </>
  );
}
