import { useEffect, useRef, useState } from 'react';
import { PARTS, taskShare, type TaskMeta } from '../lib/progress';
import { useProgress } from '../lib/store';
import { MAP, WORLDS, worldOpen } from '../lib/worlds';

type Item = TaskMeta & { url: string; video: boolean };
interface Stop { id: string; world: number; title: string; url: string; at: [number, number]; done: boolean; boss: boolean; task?: Item }

/** Wo die Figur zuletzt stand. So läuft sie nach einer Aufgabe sichtbar weiter. */
const FIGURE = 'pong-quest-figur';
const readFigure = () => { try { return localStorage.getItem(FIGURE); } catch { return null; } };
const px = (n: number, of: number) => `${(n / of) * 100}%`;
const place = ([x, y]: [number, number]) => ({ left: px(x, MAP.width), top: px(y, MAP.height) });

export default function WorldMap({ tasks, images, bossUrl }: { tasks: Item[]; images: string; bossUrl: string }) {
  const p = useProgress();
  const view = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [figure, setFigure] = useState<string | null>(null);

  const stops: Stop[] = WORLDS.flatMap((w) => {
    const own = w.tasks.map((id, i): Stop => {
      const task = tasks.find((t) => t.id === id)!;
      return { id, world: w.nr, title: task.title, url: task.url, at: w.spots[i], done: !!p.done[id], boss: false, task };
    });
    return w.boss ? [...own, { id: `boss-${w.nr}`, world: w.nr, title: `Boss: ${w.boss}`, url: `${bossUrl}${w.nr}/`, at: w.spots[own.length], done: !!p.boss[w.nr], boss: true }] : own;
  });
  const next = stops.find((s) => !s.done);
  const here = next ?? stops[stops.length - 1];
  // Ist alles Spielbare geschafft, zeigt das Fenster die nächste Welt
  const shown = picked ?? (next ? next.id : `welt-${Math.min(here.world + 1, WORLDS.length)}`);
  const stop = stops.find((s) => s.id === shown);
  const world = WORLDS.find((w) => w.nr === (stop?.world ?? Number(shown.replace('welt-', ''))))!;

  // Zuerst am alten Platz erscheinen, dann loslaufen
  useEffect(() => {
    const old = readFigure();
    setFigure(old && stops.some((s) => s.id === old) ? old : here.id);
    const t = setTimeout(() => {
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

  const share = stop?.task ? taskShare(p, stop.task) : 0;
  const part = stop?.task && PARTS.find((x) => x.task === stop.id);
  const started = Object.keys(p.done).length > 0 || Object.keys(p.steps).length > 0;
  const status = !stop ? (worldOpen(world.nr, p.boss) ? `Die Brücke ist offen. ${world.goal} Diese Welt wird gerade gebaut.` : `${world.goal} Der Weg öffnet sich nach dem Boss von Welt ${world.nr - 1}.`)
    : stop.boss ? (stop.done ? 'Besiegt! Du kannst jederzeit nochmals antreten.' : `Fünf Fragen aus Welt ${stop.world}. Verlieren kannst du nicht, und der Sieg öffnet die nächste Brücke.`)
    : stop.done ? `Geschafft. Gefunden: ${part?.name}.`
    : share > 0 ? `Du bist mittendrin: Schritt ${Math.min((p.steps[stop.id]?.length ?? 0) + 1, stop.task!.steps)} von ${stop.task!.steps}.`
    : `Dauert etwa ${stop.task!.hours} ${stop.task!.hours === 1 ? 'Stunde' : 'Stunden'}${stop.task!.video ? ', mit Video' : ''}. Hier findest du: ${part?.name}.`;
  const action = !stop ? null : stop.done ? (stop.boss ? 'Nochmals antreten' : 'Wiederholen') : stop.boss ? 'Zum Boss' : share > 0 ? 'Weiterspielen' : started ? 'Aufgabe starten' : 'Los geht’s';
  const spot = stops.find((s) => s.id === (figure ?? here.id))!;

  return (
    <div className="world">
      <div className="world-view" ref={view}>
        <div className="world-map" style={{ width: MAP.width, height: MAP.height }}>
          <img src={`${images}basis.png`} width={MAP.width} height={MAP.height} alt="" />
          {WORLDS.filter((w) => w.nr > 1).map((w) => <img key={w.nr} className={worldOpen(w.nr, p.boss) ? 'fog gone' : 'fog'} src={`${images}nebel-${w.nr}.png`} width={MAP.width} height={MAP.height} alt="" />)}
          <img className="sky" src={`${images}wolken.png`} width={MAP.width} height={MAP.height} alt="" />
          <ol>
            {WORLDS.map((w) => (
              <li key={w.nr}>
                {w.tasks.length > 0
                  ? <h2 className="world-label" style={place(w.label)}>{w.nr} {w.name}</h2>
                  : <h2><button type="button" className="world-label" style={place(w.label)} aria-pressed={shown === `welt-${w.nr}`} onClick={() => setPicked(`welt-${w.nr}`)}>{w.nr} {w.name}</button></h2>}
                {w.tasks.length > 0 && (
                  <ol>
                    {stops.filter((s) => s.world === w.nr).map((s, i) => (
                      <li key={s.id}>
                        <button
                          type="button" style={place(s.at)} aria-pressed={stop?.id === s.id}
                          className={`spot${s.done ? ' done' : ''}${s.id === next?.id ? ' next' : ''}${s.boss ? ' boss' : ''}`}
                          aria-label={`${s.boss ? '' : `Aufgabe ${i + 1}: `}${s.title}${s.done ? ', geschafft' : s.id === next?.id ? ', hier geht es weiter' : ''}`}
                          onClick={() => setPicked(s.id)}
                        >{s.done ? '✓' : s.boss ? <Monster /> : i + 1}</button>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            ))}
          </ol>
          <span className="figure" style={place(spot.at)} aria-hidden="true"><Figure /></span>
        </div>
      </div>
      <section className="world-panel" aria-live="polite">
        <div>
          <p>Welt {world.nr}: {world.name}</p>
          <h2>{stop ? stop.title : worldOpen(world.nr, p.boss) ? 'Neue Welt entdeckt' : 'Noch unter Wolken'}</h2>
          <p>{status}</p>
        </div>
        {stop && <a className="btn big" href={stop.url}>{action}</a>}
      </section>
    </div>
  );
}

/** Pong-Ball mit Beinen */
export function Figure() {
  return (
    <svg viewBox="0 0 12 14" shapeRendering="crispEdges">
      <path fill="#14233f" d="M2 0h8v1h1v1h1v7h-1v1h-1v1H2v-1H1V9H0V2h1V1h1zM2 11h3v3H2zM7 11h3v3H7z" />
      <path fill="#ffd23f" d="M2 1h8v1h1v7h-1v1H2V9H1V2h1z" />
      <path fill="#d79a12" d="M2 9h8v1H2zM10 3h1v6h-1z" />
      <path fill="#14233f" d="M4 3h1v3H4zM7 3h1v3H7zM5 7h2v1H5z" />
    </svg>
  );
}
/** Der Tippfehler: ein roter Strichpunkt, der Ärger macht */
export function Monster() {
  return (
    <svg className="monster" viewBox="0 0 12 14" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#14233f" d="M1 0h2v1h1v1h4V1h1V0h2v3h1v6h-1v1H9v2H8v1H7v1H3v-1h1v-1h1v-2H1V9H0V3h1z" />
      <path fill="#e4483f" d="M2 1h1v1h1v1h4V2h1V1h1v2h1v6h-1H1V3h1z" />
      <path fill="#fff" d="M2 4h3v3H2zM7 4h3v3H7z" /><path fill="#14233f" d="M4 5h1v2H4zM7 5h1v2H7zM4 8h4v1H4z" />
    </svg>
  );
}
