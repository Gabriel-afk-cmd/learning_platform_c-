import { nextTask, type TaskMeta } from '../lib/progress';
import { useProgress } from '../lib/store';

export default function NextUp({ tasks, profileUrl }: { tasks: (TaskMeta & { url: string })[]; profileUrl: string }) {
  const p = useProgress();
  const started = Object.keys(p.done).length > 0 || Object.keys(p.steps).length > 0;
  const next = nextTask(p, tasks) as (TaskMeta & { url: string }) | undefined;
  if (!next) return <div className="next-up"><p>Alle Aufgaben geschafft. Dein Pong gehört dir!</p><a className="btn big" href={profileUrl}>Abzeichen ansehen</a></div>;
  return (
    <div className="next-up">
      <p>{p.name ? `Hallo ${p.name}! ` : ''}{started ? `Als Nächstes: ${next.title}` : `Du startest mit «${next.title}».`}</p>
      <a className="btn big" href={next.url}>{started ? 'Weiterlernen' : 'Los geht’s'}</a>
    </div>
  );
}
