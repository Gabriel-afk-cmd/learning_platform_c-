import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PARTS, taskShare, type TaskMeta } from '../lib/progress';
import { play, setMusic } from '../lib/sound';
import { useProgress } from '../lib/store';
import { petSeat } from '../lib/pet';
import { PetSprite } from './PetSprite';
import { Figure, Monster } from './sprites';
import Cinema, { type Show, type Visit } from './Cinema';
import CinemaSwitch from './CinemaSwitch';
import SoundOffer from './SoundOffer';
import { CINEMA, CINEMA_TEST, type CinemaPlace } from '../config';
import { KINO, KINO_SMALL, KINOS, MAP, WORLDS, worldOpen } from '../lib/worlds';

type Item = TaskMeta & { url: string };
interface Stop { id: string; world: number; title: string; url: string; at: [number, number]; done: boolean; boss: boolean; task?: Item }

/** Wo die Figur zuletzt stand. So läuft sie nach einer Aufgabe sichtbar weiter. */
const FIGURE = 'pong-quest-figur';
const readFigure = () => { try { return localStorage.getItem(FIGURE); } catch { return null; } };
/** Gewählte Variante in der Testversion */
const PLACE = 'pong-quest-kino-test';
const px = (n: number, of: number) => `${(n / of) * 100}%`;
const place = ([x, y]: [number, number]) => ({ left: px(x, MAP.width), top: px(y, MAP.height) });

export default function WorldMap({ tasks, shows, images, bossUrl, gameUrl, petUrl, lookUrl }: { tasks: Item[]; shows: Show[]; images: string; bossUrl: string; gameUrl: string; petUrl: string; lookUrl: string }) {
  const p = useProgress();
  const view = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [figure, setFigure] = useState<string | null>(null);
  /** Erst nach dem Laden wird bewegt, sonst würden bei jedem Besuch alle Wolken nochmals wegziehen */
  const [moving, setMoving] = useState(false);

  const [cinema, setCinema] = useState<CinemaPlace>(CINEMA);
  const [visit, setVisit] = useState<Visit>({ count: 0, start: null, world: null });
  const toCinema = (world: number, start: string | null = null, place = cinema) => setVisit((v) => ({ count: v.count + 1, start, world: place === 'inseln' ? world : null }));
  const hasFilm = (id: string) => shows.some((s) => s.id === id && s.film);

  const stops: Stop[] = WORLDS.flatMap((w) => {
    const own = w.tasks.map((id, i): Stop => {
      const task = tasks.find((t) => t.id === id)!;
      return { id, world: w.nr, title: task.title, url: task.url, at: w.spots[i], done: !!p.done[id], boss: false, task };
    });
    return [...own, { id: `boss-${w.nr}`, world: w.nr, title: `Boss: ${w.boss}`, url: `${bossUrl}${w.nr}/`, at: w.spots[own.length], done: !!p.boss[w.nr], boss: true }];
  });
  const next = stops.find((s) => !s.done);
  const here = next ?? stops[stops.length - 1];
  const shown = picked ?? here.id;
  const finished = !next && !picked;
  const stop = stops.find((s) => s.id === shown);
  const world = WORLDS.find((w) => w.nr === (stop?.world ?? Number(shown.replace('welt-', ''))))!;

  // Zuerst am alten Platz erscheinen, dann loslaufen
  useLayoutEffect(() => {
    const old = readFigure();
    setFigure(old && stops.some((s) => s.id === old) ? old : here.id);
    const t = setTimeout(() => {
      setMoving(true);
      if (old === `boss-${here.world - 1}`) play('wolken');
      setFigure(here.id);
      try { localStorage.setItem(FIGURE, here.id); } catch { /* nur eine Zugabe */ }
    }, 500);
    return () => clearTimeout(t);
  }, [here.id]);

  // Die Karte zeigt immer zuerst die Stelle, an der es weitergeht
  useEffect(() => {
    const box = view.current;
    if (!box) return;
    box.scrollTo({ left: here.at[0] - box.clientWidth / 2, top: here.at[1] - box.clientHeight / 2 });
  }, [here.id]);

  useEffect(() => {
    let place = CINEMA;
    if (CINEMA_TEST) { try { place = localStorage.getItem(PLACE) === 'inseln' ? 'inseln' : 'meer'; } catch { /* bleibt bei A */ } }
    setCinema(place);
    // Der Link «Mehr Videos im Kino» aus einer Aufgabe führt direkt in den Saal
    const world = Number(/^#kino-([1-6])$/.exec(location.hash)?.[1]);
    if (!world) return;
    toCinema(world, null, place);
    history.replaceState(null, '', location.pathname + location.search);
  }, []);

  const share = stop?.task ? taskShare(p, stop.task) : 0;
  const part = stop?.task && PARTS.find((x) => x.task === stop.id);
  const started = Object.keys(p.done).length > 0 || Object.keys(p.steps).length > 0;
  const status = !stop ? `${world.goal} Der Weg öffnet sich nach dem Boss von Welt ${world.nr - 1}.`
    : finished ? 'Du hast alle sechs Welten geschafft und jeden Boss besiegt. Dein Pong ist komplett.'
    : stop.boss ? (stop.done ? 'Besiegt! Du kannst jederzeit nochmals antreten.' : `Fünf Fragen warten. Verlieren kannst du nicht${world.nr < WORLDS.length ? ', und der Sieg öffnet die nächste Brücke' : ''}.`)
    : stop.done ? `Geschafft. Gefunden: ${part?.name}.`
    : share > 0 ? `Du bist mittendrin: Schritt ${Math.min((p.steps[stop.id]?.length ?? 0) + 1, stop.task!.steps)} von ${stop.task!.steps}.`
    : `Dauert etwa ${stop.task!.hours} ${stop.task!.hours === 1 ? 'Stunde' : 'Stunden'}${hasFilm(stop.id) ? ', mit Video' : ''}. Hier findest du: ${part?.name}.`;
  const action = !stop ? '' : finished ? 'Pong spielen' : stop.done ? (stop.boss ? 'Nochmals antreten' : 'Wiederholen') : stop.boss ? 'Zum Boss' : share > 0 ? 'Weiterspielen' : started ? 'Aufgabe starten' : 'Los geht’s';
  const spot = stops.find((s) => s.id === (figure ?? here.id))!;
  // Eine neue Welt bleibt unter Wolken, bis die Figur losläuft
  const clear = (nr: number) => worldOpen(nr, p) && !(nr === here.world && spot.id === `boss-${nr - 1}`);

  return (
    <div className="world">
      <div className="map-tools">
        <a className="btn quiet small wardrobe" href={lookUrl}>{figure !== null && <Figure look={p.look} crop="kopf" />}Garderobe{figure !== null && !p.look && <em>Neu</em>}</a>
        {cinema === 'meer' && <button type="button" className="btn quiet small to-cinema" onClick={() => { play('klick'); toCinema(world.nr); }}>Kino</button>}
      </div>
      <SoundOffer />
      <div className="world-view" ref={view}>
        <div className={moving ? 'world-map moving' : 'world-map'} style={{ width: MAP.width, height: MAP.height }}>
          <img src={`${images}basis.png`} width={MAP.width} height={MAP.height} alt="" />
          {WORLDS.filter((w) => w.nr > 1).map((w) => <img key={w.nr} className={clear(w.nr) ? 'fog gone' : 'fog'} src={`${images}nebel-${w.nr}.png`} width={MAP.width} height={MAP.height} alt="" />)}
          <img className="sky" src={`${images}wolken.png`} width={MAP.width} height={MAP.height} alt="" />
          {cinema === 'meer' && <button type="button" className="map-cinema" style={{ left: KINO.x, top: KINO.y }} aria-label="Kino: alle Videos ansehen" onClick={() => { play('klick'); toCinema(world.nr); }}><img src={`${images}kino.png`} width={KINO.width} height={KINO.height} alt="" /></button>}
          {figure !== null && (
            <a className="map-pet" href={petUrl} style={place(petSeat(spot.at, stops.map((s) => s.at)))} aria-label={p.pet ? `${p.pet.name}, dein Haustier, besuchen` : 'Eine Kiste raschelt. Nachschauen'}>
              {p.pet ? <PetSprite pet={p.pet} /> : <><b aria-hidden="true">Miau?</b><PetSprite pose="kiste" /></>}
            </a>
          )}
          <ol>
            {WORLDS.map((w) => (
              <li key={w.nr}>
                {worldOpen(w.nr, p)
                  ? <h2 className="world-label" style={place(w.label)}>{w.nr} {w.name}</h2>
                  : <h2><button type="button" className="world-label" style={place(w.label)} aria-pressed={shown === `welt-${w.nr}`} onClick={() => setPicked(`welt-${w.nr}`)}>{w.nr} {w.name}</button></h2>}
                {cinema === 'inseln' && worldOpen(w.nr, p) && (
                  <button type="button" className="map-cinema small" style={{ left: KINOS[w.nr - 1][0], top: KINOS[w.nr - 1][1] }} aria-label={`Kino: Videos zur Insel ${w.name}`} onClick={() => { play('klick'); toCinema(w.nr); }}>
                    <img src={`${images}kino-klein.png`} width={KINO_SMALL.width} height={KINO_SMALL.height} alt="" />
                  </button>
                )}
                {worldOpen(w.nr, p) && (
                  <ol>
                    {stops.filter((s) => s.world === w.nr).map((s, i) => (
                      <li key={s.id}>
                        <button
                          type="button" style={place(s.at)} aria-pressed={stop?.id === s.id}
                          className={`spot${s.done ? ' done' : ''}${s.id === next?.id ? ' next' : ''}${s.boss ? ' boss' : ''}${hasFilm(s.id) ? ' film' : ''}`}
                          aria-label={`${s.boss ? '' : `Aufgabe ${i + 1}: `}${s.title}${s.done ? ', geschafft' : s.id === next?.id ? ', hier geht es weiter' : ''}${hasFilm(s.id) ? ', mit Video' : ''}`}
                          onClick={() => { play('klick'); setPicked(s.id); setMusic('karte', { world: w.nr, sea: true }); }}
                        >{s.done ? '✓' : s.boss ? <Monster nr={w.nr} /> : i + 1}</button>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            ))}
          </ol>
          <span className="figure" style={place(spot.at)} aria-hidden="true"><Figure look={p.look} /></span>
        </div>
      </div>
      <section className="world-panel" aria-live="polite">
        <div>
          <p>{finished ? 'Alle Welten' : `Welt ${world.nr}: ${world.name}`}</p>
          <h2>{finished ? 'Geschafft!' : stop ? stop.title : 'Noch unter Wolken'}</h2>
          <p>{status}</p>
        </div>
        <div className="world-go">
          {!finished && stop && hasFilm(stop.id) && <button type="button" className="btn quiet" onClick={() => { play('klick'); toCinema(stop.world, stop.id); }}>Video ansehen</button>}
          {stop && <a className="btn big" href={finished ? gameUrl : stop.url}>{action}</a>}
        </div>
      </section>
      <Cinema shows={shows} visit={visit} suggest={here.id} />
      {CINEMA_TEST && <CinemaSwitch place={cinema} change={(place) => { play('klick'); setCinema(place); try { localStorage.setItem(PLACE, place); } catch { /* gilt nur bis zum Neuladen */ } }} />}
    </div>
  );
}
