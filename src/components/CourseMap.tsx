import { nextTask, type TaskMeta } from '../lib/progress';
import { useProgress } from '../lib/store';

interface Level { day: number; title: string; short: string; goal: string }
interface Item extends TaskMeta { url: string; video: boolean }

export default function CourseMap({ levels, tasks }: { levels: Level[]; tasks: Item[] }) {
  const progress = useProgress();
  const next = nextTask(progress, tasks);
  return (
    <div className="map">
      {levels.map((l) => {
        const own = tasks.filter((t) => t.day === l.day);
        const done = own.filter((t) => progress.done[t.id]).length;
        return (
          <section key={l.day} className={`level${done === own.length ? ' cleared' : ''}`} aria-labelledby={`level-${l.day}`}>
            <header>
              <h2 id={`level-${l.day}`}>Level {l.day}: {l.short}</h2>
              <p>{l.goal}</p>
              <p className="level-count">{done === own.length ? 'Level geschafft!' : `${done} von ${own.length} Aufgaben`}</p>
            </header>
            <ol className="bricks">
              {own.map((t) => {
                const state = progress.done[t.id] ? 'done' : t.id === next?.id ? 'next' : 'open';
                return (
                  <li key={t.id}>
                    <a className={`brick ${state}`} href={t.url}>
                      <b>{t.title}</b>
                      <span>{state === 'done' ? 'Geschafft' : state === 'next' ? 'Hier geht es weiter' : `ca. ${t.hours} ${t.hours === 1 ? 'Stunde' : 'Stunden'}`}{t.video && ', mit Video'}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
