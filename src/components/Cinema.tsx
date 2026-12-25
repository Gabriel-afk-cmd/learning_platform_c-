import { useEffect, useRef, useState } from 'react';
import { WORLDS } from '../lib/worlds';

export interface Film { src: string; poster?: string; captions?: string }
export interface Seat { id: string; title: string; world: number; url: string; film: Film | null }

/**
 * Das Kino auf der Karte. Läuft in einem Fenster über der Karte, damit niemand den Platz verliert.
 * `show` zählt bei jedem Öffnen hoch, `start` nennt das Video, das sofort loslaufen soll.
 */
export default function Cinema({ tasks, show, start, suggest, open }: { tasks: Seat[]; show: number; start: string | null; suggest: string; open: (world: number) => boolean }) {
  const box = useRef<HTMLDialogElement>(null);
  const [now, setNow] = useState<{ id: string; run: boolean } | null>(null);
  const films = tasks.filter((t) => t.film);
  const film = films.find((t) => t.id === now?.id);

  useEffect(() => {
    if (!show || films.length === 0) return;
    // Ohne Wunsch bleibt der Film auf der Leinwand, der zuletzt lief, sonst passt er zur Stelle auf der Karte.
    setNow((old) => (start ? { id: start, run: true } : old ?? { id: (films.find((t) => t.id === suggest) ?? films[0]).id, run: false }));
    // Lief der gewünschte Film schon, geht er an derselben Stelle weiter.
    if (start && start === now?.id) void box.current?.querySelector('video')?.play().catch(() => {});
    if (!box.current?.open) box.current?.showModal();
    box.current?.scrollTo(0, 0);
  }, [show]);

  const choose = (id: string) => {
    if (id === now?.id) void box.current?.querySelector('video')?.play().catch(() => {});
    else setNow({ id, run: true });
    box.current?.scrollTo(0, 0);
  };
  const where = (t: Seat) => `Welt ${t.world}, Aufgabe ${WORLDS[t.world - 1].tasks.indexOf(t.id) + 1}`;

  // Beim Schliessen nur anhalten, nicht entfernen: Die Musik wartet auf das Ereignis `pause`.
  return (
    <dialog ref={box} className="cinema" aria-labelledby="kino-titel" onClose={() => box.current?.querySelector('video')?.pause()} onClick={(e) => { if (e.target === box.current) box.current.close(); }}>
      <header><h2 id="kino-titel">Kino</h2><button type="button" className="btn quiet small" onClick={() => box.current?.close()}>Zur Karte</button></header>
      {film && (
        <div className="cinema-now">
          <div className="cinema-screen">
            <video key={film.id} controls playsInline preload="metadata" autoPlay={now!.run} poster={film.film!.poster} aria-label={`Video: ${film.title}`}>
              <source src={film.film!.src} type="video/mp4" />
              {film.film!.captions && <track kind="captions" src={film.film!.captions} srcLang="de" label="Deutsch" default />}
            </video>
          </div>
          <div className="cinema-title">
            <div><h3>{film.title}</h3><p>{where(film)}{!open(film.world) && '. Dort bist du noch nicht, schauen darfst du trotzdem.'}</p></div>
            {open(film.world) && <a className="btn small" href={film.url}>Zur Aufgabe</a>}
          </div>
        </div>
      )}
      <section>
        <h3>Jetzt im Kino</h3>
        <ul className="cinema-films">
          {films.map((t) => (
            <li key={t.id}>
              <button type="button" aria-pressed={t.id === now?.id} onClick={() => choose(t.id)}>
                {t.film!.poster && <img src={t.film!.poster} alt="" loading="lazy" width={1280} height={720} />}
                <b>{t.title}</b><span>{where(t)}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      {films.length < tasks.length && (
        <section>
          <h3>Kommt noch</h3>
          <div className="cinema-soon">
            {WORLDS.map((w) => {
              const soon = tasks.filter((t) => t.world === w.nr && !t.film);
              return soon.length > 0 && <div key={w.nr}><h4>{w.nr} {w.name}</h4><ul>{soon.map((t) => <li key={t.id}>{t.title}</li>)}</ul></div>;
            })}
          </div>
        </section>
      )}
    </dialog>
  );
}
