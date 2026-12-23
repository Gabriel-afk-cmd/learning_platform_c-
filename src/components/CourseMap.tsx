import { useState } from 'react';
import { PARTS, nextTask, taskShare, type TaskMeta } from '../lib/progress';
import { useProgress } from '../lib/store';

interface Level { day: number; title: string; short: string; goal: string }
interface Item extends TaskMeta { url: string; video: boolean }

export default function CourseMap({ levels, tasks }: { levels: Level[]; tasks: Item[] }) {
  const progress = useProgress();
  const next = nextTask(progress, tasks);
  /** Ohne eigene Wahl ist nur das aktuelle Level offen. */
  const [chosen, setChosen] = useState<Record<number, boolean>>({});
  return (
    <div className="map">
      {levels.map((l) => {
        const own = tasks.filter((t) => t.day === l.day);
        const done = own.filter((t) => progress.done[t.id]).length;
        const open = chosen[l.day] ?? (next ? next.day === l.day : false);
        return (
          <section key={l.day} className="level">
            <h2>
              <button type="button" aria-expanded={open} aria-controls={`level-${l.day}`} onClick={() => setChosen({ ...chosen, [l.day]: !open })}>
                <span>{l.day === 0 ? l.short : `Level ${l.day}: ${l.short}`}</span>
                <small>{done === own.length ? 'Geschafft' : `${done} von ${own.length}`}</small>
              </button>
            </h2>
            <div id={`level-${l.day}`} hidden={!open}>
              <p>{l.goal}</p>
              <ol className="tasks">
                {own.map((t) => {
                  const isDone = !!progress.done[t.id];
                  const share = taskShare(progress, t);
                  const part = PARTS.find((x) => x.task === t.id);
                  return (
                    <li key={t.id} className={isDone ? 'done' : t.id === next?.id ? 'next' : undefined}>
                      <a href={t.url}>
                        <i style={{ '--share': `${share * 100}%` } as React.CSSProperties} aria-hidden="true">{isDone && '✓'}</i>
                        <b>{t.title}</b>
                        <span>{isDone ? `Eingebaut: ${part?.name}` : t.id === next?.id ? `Hier geht es weiter. Neues Teil: ${part?.name}` : `Neues Teil: ${part?.name}`}<span className="sr">{isDone ? ', geschafft' : ''}</span></span>
                        <small>{t.video ? 'mit Video, ' : ''}ca. {t.hours} Std.</small>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>
        );
      })}
    </div>
  );
}
