import { POINTS, toggleTopic } from '../lib/progress';
import { beep } from '../lib/sound';
import { setProgress, useProgress } from '../lib/store';

export default function TopicDone({ id }: { id: string }) {
  const on = !!useProgress().theory[id];
  return (
    <button type="button" className={`btn${on ? ' quiet' : ''}`} aria-pressed={on} onClick={() => { if (!on) beep([520, 780]); setProgress((p) => toggleTopic(p, id, new Date())); }}>
      {on ? 'Verstanden ✓' : `Verstanden (+${POINTS.topic} Punkte)`}
    </button>
  );
}
