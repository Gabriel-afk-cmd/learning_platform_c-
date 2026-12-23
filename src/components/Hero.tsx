import { nextTask, taskShare, type TaskMeta } from '../lib/progress';
import { useProgress } from '../lib/store';

type Item = TaskMeta & { url: string };

/** Begrüssung und der eine Knopf, der weiterführt */
export default function Hero({ tasks, profileUrl }: { tasks: Item[]; profileUrl: string }) {
  const p = useProgress();
  const next = nextTask(p, tasks) as Item | undefined;
  const started = Object.keys(p.done).length > 0 || Object.keys(p.steps).length > 0;
  if (!next) return <div className="go"><p>Alle Aufgaben geschafft. Dein Pong gehört dir!</p><a className="btn big" href={profileUrl}>Abzeichen ansehen</a></div>;
  const steps = p.steps[next.id]?.length ?? 0;
  return (
    <div className="go">
      <p>{started
        ? <>{p.name ? `Hallo ${p.name}! ` : ''}{taskShare(p, next) > 0 ? `Du bist mitten in «${next.title}», ${steps} von ${next.steps} Schritten sind erledigt.` : `Als Nächstes kommt «${next.title}».`}</>
        : 'Du programmierst dein eigenes Spiel, Schritt für Schritt. Mit jeder Aufgabe wächst auch dieses Pong hier, bis du darauf spielen kannst.'}</p>
      <a className="btn big" href={next.url}>{started ? 'Weiterlernen' : 'Los geht’s'}</a>
    </div>
  );
}
