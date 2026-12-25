import { useEffect, useRef, useState } from 'react';
import type { Question } from '../lib/scenes';
import { POINTS, winBoss } from '../lib/progress';
import { hurry, play, setMusic } from '../lib/sound';
import { setProgress, useProgress } from '../lib/store';
import PetReward from './PetReward';
import { PetSprite } from './PetSprite';
import { Figure, Monster } from './sprites';

const ROUND = 5;
function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; }
  return a;
}
const draw = (all: Question[]) => shuffle(all).slice(0, ROUND).map((q) => ({ ...q, options: shuffle(q.options) }));

/** Bossrunde: Jede richtige Antwort schlägt den Ball am Boss vorbei. Falsche Fragen kommen am Schluss nochmals. */
export default function Boss({ world, name, taunt, questions, mapUrl, nextName }: { world: number; name: string; taunt: string; questions: Question[]; mapUrl: string; nextName?: string }) {
  const p = useProgress();
  const [queue, setQueue] = useState<Question[] | null>(null);
  const [hits, setHits] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const q = queue?.[0];
  const right = q && pick !== null && q.options[pick].ok === true;
  const won = hits === ROUND && pick === null;

  useEffect(() => { if (queue) head.current?.focus({ preventScroll: true }); }, [queue, won]);

  function start() { setHits(0); setPick(null); setQueue(draw(questions)); play('monster'); setMusic('boss', { world }); }
  function answer(i: number) {
    if (!q || pick !== null) return;
    setPick(i);
    const ok = q.options[i].ok === true;
    if (ok) setHits(hits + 1);
    play(ok ? 'treffer' : 'abgewehrt');
    if (ok && hits + 1 === ROUND - 1) hurry();
  }
  function go() {
    if (!queue || !q) return;
    const rest = queue.slice(1);
    setPick(null);
    setQueue(right ? rest : [...rest, { ...q, options: shuffle(q.options) }]);
    if (right && rest.length === 0) { setProgress((x) => winBoss(x, world, new Date())); play('besiegt'); play('sieg', 0.7); setMusic('karte', { later: 5 }); }
  }

  const ball = !queue || won ? 'mid' : pick === null ? 'mid' : right ? 'hit' : 'back';
  return (
    <div className="boss-round">
      <div className="arena" role="img" aria-label={`Du spielst gegen den Boss. Er hat noch ${ROUND - hits} von ${ROUND} Leben.`}>
        <span className="arena-me"><Figure look={p.look} /></span>
        {p.pet?.along && <span className={`arena-pet${right || won ? ' hop' : ''}`}><PetSprite pet={p.pet} face={right || won ? 'froh' : pick !== null ? 'staunt' : 'wach'} /></span>}
        <i className={`arena-ball ${ball}`} />
        <span className={`arena-boss${won ? ' out' : right ? ' ouch' : ''}`}><Monster nr={world} /></span>
        <span className="lives">{Array.from({ length: ROUND }, (_, i) => <i key={i} className={i < ROUND - hits ? 'on' : undefined} />)}</span>
      </div>

      {!queue && (
        <div className="boss-text">
          <p className="lead">{taunt} Beantworte fünf Fragen richtig, dann ist er besiegt.</p>
          <p>Liegst du falsch, kommt die Frage am Schluss nochmals. Du kannst nicht verlieren.</p>
          <button type="button" className="btn big" onClick={start}>{p.boss[world] ? 'Nochmals antreten' : 'Kampf starten'}</button>
        </div>
      )}
      {won && (
        <div className="boss-text">
          <h2 ref={head} tabIndex={-1}>{name} ist besiegt!</h2>
          <p className="lead">{nextName ? `Die Wolken über «${nextName}» verziehen sich.` : 'Das war der letzte Boss. Du hast Pong von Anfang bis Schluss selbst gebaut.'} Dafür gibt es {POINTS.boss} Punkte.</p>
          <PetReward world={world} />
          <div className="row"><a className="btn big" href={mapUrl}>Weiter auf der Karte</a><button type="button" className="btn quiet" onClick={start}>Nochmals antreten</button></div>
        </div>
      )}
      {q && (
        <div className="boss-text">
          <h2 ref={head} tabIndex={-1} dangerouslySetInnerHTML={{ __html: q.q }} />
          {q.code && <pre className="boss-code"><code>{q.code}</code></pre>}
          <div className="answers">
            {q.options.map((o, i) => (
              <button key={i} type="button" aria-disabled={pick !== null} className={`answer ${pick === i ? (o.ok ? 'ok' : 'no') : pick !== null && o.ok ? 'ok' : ''}`} onClick={() => answer(i)}>
                <span dangerouslySetInnerHTML={{ __html: o.t }} />{pick !== null && (o.ok ? <em>Richtig</em> : pick === i && <em>Falsch</em>)}
              </button>
            ))}
          </div>
          <p className={`why ${pick === null ? '' : right ? 'ok' : 'no'}`} role="status">{pick !== null && <span dangerouslySetInnerHTML={{ __html: q.options[pick].why }} />}</p>
          {pick !== null && <button type="button" className="btn" onClick={go}>{!right ? 'Weiter, sie kommt nochmals' : hits === ROUND ? 'Letzter Schlag' : 'Nächste Frage'}</button>}
        </div>
      )}
    </div>
  );
}
