import { useEffect, useRef, useState } from 'react';
import { WORLDS } from '../lib/worlds';

export interface Film { src: string; poster?: string; captions?: string }
/** Ein Video des Kurses. `film` fehlt, solange es noch nicht gedreht ist. */
export interface Show { id: string; world: number; title: string; topics: string[]; film: Film | null }
/** Ein Besuch im Kino. `count` zählt hoch, `start` läuft sofort los, `world` zeigt nur die Videos dieser Insel. */
export interface Visit { count: number; start: string | null; world: number | null }

const island = (nr: number) => `Insel ${nr}: ${WORLDS[nr - 1].name}`;

/** Der Kinosaal. Läuft in einem Fenster über der Karte, damit niemand den Platz verliert. */
export default function Cinema({ shows, visit, suggest }: { shows: Show[]; visit: Visit; suggest: string }) {
  const box = useRef<HTMLDialogElement>(null);
  const [now, setNow] = useState<{ id: string; run: boolean } | null>(null);
  const program = shows.filter((s) => visit.world === null || s.world === visit.world);
  const films = program.filter((s) => s.film);
  const film = films.find((s) => s.id === now?.id);

  const choose = (id: string) => {
    // Lief der Film schon, geht er an derselben Stelle weiter.
    if (id === now?.id) void box.current?.querySelector('video')?.play().catch(() => {});
    else setNow({ id, run: true });
    box.current?.scrollTo(0, 0);
  };
  useEffect(() => {
    if (!visit.count) return;
    if (visit.start) choose(visit.start);
    // Ohne Wunsch bleibt der letzte Film auf der Leinwand, sonst passt er zur Stelle auf der Karte.
    else if (!film && films.length > 0) setNow({ id: (films.find((s) => s.id === suggest) ?? films[0]).id, run: false });
    if (!box.current?.open) box.current?.showModal();
    box.current?.scrollTo(0, 0);
  }, [visit.count]);

  const topics = (s: Show) => <ul className="cinema-topics" aria-label="Themen">{s.topics.map((t) => <li key={t}>{t}</li>)}</ul>;
  const coming = WORLDS.map((w) => ({ w, soon: program.filter((s) => s.world === w.nr && !s.film) })).filter((x) => x.soon.length > 0);

  // Beim Schliessen nur anhalten, nicht entfernen: Die Musik wartet auf das Ereignis `pause`.
  return (
    <dialog ref={box} className="cinema" aria-labelledby="kino-titel" onClose={() => box.current?.querySelector('video')?.pause()} onClick={(e) => { if (e.target === box.current) box.current.close(); }}>
      <header><h2 id="kino-titel">{visit.world === null ? 'Kino' : `Kino: ${WORLDS[visit.world - 1].name}`}</h2><button type="button" className="btn quiet small" onClick={() => box.current?.close()}>Zur Karte</button></header>
      {film && (
        <div className="cinema-now">
          <div className="cinema-screen">
            <video key={film.id} controls playsInline preload="metadata" autoPlay={now!.run} poster={film.film!.poster} aria-label={`Video: ${film.title}`}>
              <source src={film.film!.src} type="video/mp4" />
              {film.film!.captions && <track kind="captions" src={film.film!.captions} srcLang="de" label="Deutsch" default />}
            </video>
          </div>
          <div className="cinema-title"><h3>{film.title}</h3>{visit.world === null && <p>{island(film.world)}</p>}{topics(film)}</div>
        </div>
      )}
      {films.length > 1 && (
        <section>
          <h3>Jetzt im Kino</h3>
          <ul className="cinema-films">
            {films.map((s) => (
              <li key={s.id}>
                <button type="button" aria-pressed={s.id === now?.id} onClick={() => choose(s.id)}>
                  {s.film!.poster && <img src={s.film!.poster} alt="" loading="lazy" width={1280} height={720} />}
                  <b>{s.title}</b>{visit.world === null && <span>{island(s.world)}</span>}<span>{s.topics.join(', ')}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {coming.length > 0 && (
        <section>
          <h3>Kommt noch</h3>
          {films.length === 0 && <p>Für diese Insel ist noch kein Video fertig. Das ist geplant:</p>}
          {visit.world === null
            ? <div className="cinema-soon">{coming.map(({ w, soon }) => <div key={w.nr}><h4>{island(w.nr)}</h4><ul>{soon.map((s) => <li key={s.id}>{s.title}</li>)}</ul></div>)}</div>
            : <ul className="cinema-soon">{coming[0].soon.map((s) => <li key={s.id}><h4>{s.title}</h4>{topics(s)}</li>)}</ul>}
        </section>
      )}
    </dialog>
  );
}
