import { useEffect, useRef, useState } from 'react';
import { BADGES, PARTS, canFinish, finishTask, ownsHat, points, taskPoints, type TaskMeta } from '../lib/progress';
import { HATS, type Look } from '../lib/hero-art';
import { WIN, beep } from '../lib/sound';
import { tellPet } from '../lib/pet';
import PetReward from './PetReward';
import PongGame from './PongGame';
import { getProgress, setProgress, useProgress } from '../lib/store';

interface Props { task: TaskMeta; tasks: TaskMeta[]; topicCount: number; homeUrl: string; nextUrl: string; nextTitle: string }
interface Reward { points: number; total: number; badges: string[]; hat?: string }

const HAT_IDS = Object.keys(HATS) as Look['hat'][];
const COLORS = ['#ffd23f', '#7ed063', '#ffffff', '#4fb4d8', '#e4483f'];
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
      hat: HAT_IDS.filter((id) => !ownsHat(before, id) && ownsHat(after, id)).map((id) => HATS[id].name)[0],
    });
    beep(WIN);
    tellPet('finish');
  }

  const todo = [
    missingSteps > 0 && (missingSteps === 1 ? 'noch 1 Schritt erledigen' : `noch ${missingSteps} Schritte erledigen`),
    !progress.quiz[task.id]?.solved && 'die Fragen lösen',
  ].filter(Boolean).join(' und ');

  return (
    <div className="finish">
      {done ? (
        <>
          <p><b>{part?.name} ist eingebaut.</b> Du hast dafür {taskPoints(progress, task)} Punkte bekommen.</p>
          <div className="row">
            <a className="btn big" href={nextUrl}>Weiter: {nextTitle}</a>
          </div>
        </>
      ) : (
        <>
          <p role="status">{ready ? `Alles erledigt. Bau das neue Teil in dein Pong ein${part ? `: ${part.name}` : ''}.` : `Damit du das neue Teil einbauen kannst, musst du ${todo}.`}</p>
          <button type="button" className="btn big" disabled={!ready} onClick={finish}>Teil einbauen</button>
        </>
      )}

      <dialog ref={dialog} className="reward" aria-labelledby="reward-title">
        {reward && (
          <>
            <div className="bits" aria-hidden="true">
              {BITS.map((b, i) => <i key={i} style={{ left: `${b.left}%`, width: b.size, height: b.size, background: b.color, animationDelay: `${b.delay}s`, animationDuration: `${b.time}s` }} />)}
            </div>
            <h2 id="reward-title">{part ? `Du hast «${part.name}» gefunden!` : 'Geschafft!'}</h2>
            {part && <p className="reward-part">{part.text}</p>}
            <PongGame bare />
            <p><b>+{reward.points} Punkte</b>, zusammen {reward.total}.{reward.badges.map((id) => ` Neues Abzeichen: ${BADGES.find((x) => x.id === id)!.name}.`)}{reward.hat && ` Neu in der Garderobe: ${reward.hat}.`}</p>
            <PetReward />
            <div className="row">
              <a className="btn" href={homeUrl}>Weiter auf der Karte</a>
            </div>
            <button type="button" className="close" onClick={() => dialog.current?.close()}>Hier bleiben</button>
          </>
        )}
      </dialog>
    </div>
  );
}
