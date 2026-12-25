import { PARTS, unlockedParts } from '../lib/progress';
import { beep } from '../lib/sound';
import { setProgress, useProgress } from '../lib/store';

export default function Status() {
  const p = useProgress();
  return (
    <div className="status">
      <span><b>{unlockedParts(p).length}</b> von {PARTS.length} Teilen</span>
      <button type="button" aria-pressed={p.sound} onClick={() => { setProgress((x) => ({ ...x, sound: !x.sound })); beep([660, 880]); }}>Ton {p.sound ? 'an' : 'aus'}</button>
    </div>
  );
}
