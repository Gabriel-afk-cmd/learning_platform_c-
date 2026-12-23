import { useEffect, useRef, useState } from 'react';
import { BADGES, PARTS, canFinish, finishTask, points, taskPoints, type TaskMeta } from '../lib/progress';
import { WIN, beep } from '../lib/sound';
import { getProgress, setProgress, useProgress } from '../lib/store';

interface Props { task: TaskMeta; tasks: TaskMeta[]; topicCount: number; homeUrl: string; nextUrl?: string; nextTitle?: string }
interface Reward { points: number; total: number; badges: string[] }

const COLORS = ['#ffd13b', '#ff8a1f', '#ff5fae', '#2ed39b', '#7fa6ff'];
/** Feste Verteilung, damit die Pixel den ganzen Bildschirm füllen */
const BITS = Array.from({ length: 46 }, (_, i) => ({
  left: (i * 61.8) % 100, delay: ((i * 37) % 60) / 100, size: 8 + (i % 4) * 4, color: COLORS[i % COLORS.length], time: 1.6 + ((i * 23) % 90) / 100,
}));

export default function Finish({ task, tasks, topicCount, homeUrl, nextUrl, nextTitle }: Props) {
  const progress = useProgress();
  const dialog = useRef<HTMLDialogElement>(null);
  const [reward, setReward] = useState<Reward | null>(null);
  const done = !!progress.done[task.id];
  const ready = canFinish(progress, task);
  const missingSteps = task.steps - (progress.steps[task.id]?.length ?? 0);
  const part = PARTS.find((p) => p.task === task.id);

  useEffect(() => { if (reward && !dialog.current?.open) dialog.current?.showModal(); }, [reward]);

  function finish() {
    const before = getProgress();
    const had = new Set(BADGES.filter((b) => b.earned(before, tasks, topicCount)).map((b) => b.id));
    const after = setProgress((p) => finishTask(p, task, new Date()));
    if (!after.done[task.id]) return;
    setReward({
      points: taskPoints(after, task),
      total: points(after, tasks),
      badges: BADGES.filter((b) => !had.has(b.id) && b.earned(after, tasks, topicCount)).map((b) => b.id),
    });
    beep(WIN);
  }

  const todo = [
    missingSteps > 0 && (missingSteps === 1 ? 'noch 1 Schritt abhaken' : `noch ${missingSteps} Schritte abhaken`),
    !progress.quiz[task.id]?.solved && 'den Test lösen',
  ].filter(Boolean).join(' und ');

  return (
    <div className="finish">
      {done ? (
        <>
          <p><b>Aufgabe geschafft.</b> Du hast dafür {taskPoints(progress, task)} Punkte bekommen.</p>
          <div className="row">
            {nextUrl ? <a className="btn big" href={nextUrl}>Weiter: {nextTitle}</a> : <a className="btn big" href={homeUrl}>Zur Übersicht</a>}
          </div>
        </>
      ) : (
        <>
          <p role="status">{ready ? 'Alles erledigt. Hol dir deine Punkte!' : `Zum Abschliessen musst du ${todo}.`}</p>
          <button type="button" className="btn big" disabled={!ready} onClick={finish}>Aufgabe abschliessen</button>
        </>
      )}

      <dialog ref={dialog} className="reward" aria-labelledby="reward-title">
        {reward && (
          <>
            <div className="bits" aria-hidden="true">
              {BITS.map((b, i) => <i key={i} style={{ left: `${b.left}%`, width: b.size, height: b.size, background: b.color, animationDelay: `${b.delay}s`, animationDuration: `${b.time}s` }} />)}
            </div>
            <h2 id="reward-title">{progress.name ? `Stark, ${progress.name}!` : 'Geschafft!'}</h2>
            <p className="reward-points">+{reward.points}</p>
            <p>Punkte für «{task.title}». Du hast jetzt {reward.total}.</p>
            {part && <div className="reward-part"><b>Neues Spielteil: {part.name}</b><span>{part.text}</span></div>}
            {reward.badges.map((id) => {
              const b = BADGES.find((x) => x.id === id)!;
              return <div key={id} className="reward-part badge"><b>Abzeichen: {b.name}</b><span>{b.text}</span></div>;
            })}
            <div className="row">
              {part && <a className="btn quiet" href={`${homeUrl}#spiel`}>Im Spiel ansehen</a>}
              {nextUrl ? <a className="btn" href={nextUrl}>Nächste Aufgabe</a> : <a className="btn" href={homeUrl}>Zur Übersicht</a>}
            </div>
            <button type="button" className="close" onClick={() => dialog.current?.close()}>Schliessen</button>
          </>
        )}
      </dialog>
    </div>
  );
}
