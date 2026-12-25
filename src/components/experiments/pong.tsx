/** Experimente ab Welt 2, alle mit Zahlen und Namen aus dem Pong im Kurs */
import { useState } from 'react';
import { BALL, FIELD, PADDLE, RIGHT_X } from '../../lib/game';
import { Code, Court, Out, Pick, Slide, Step, useTicks, type Box } from './parts';

export function Position() {
  const [left, setLeft] = useState(390);
  const [top, setTop] = useState(240);
  const inCorner = left === 780 && top === 480;
  return (
    <>
      <p>Bring den Ball genau in die Ecke unten rechts. Welche Zahlen brauchst du?</p>
      <div className="x-tools"><Slide label="left" value={left} set={setLeft} max={800} /><Slide label="top" value={top} set={setTop} max={500} /></div>
      <Court label={`Der Ball liegt bei left ${left}, top ${top}`} boxes={[{ x: left, y: top }, { x: 20, y: 200, w: 15, h: 100, kind: 'paddle' }, { x: 765, y: 200, w: 15, h: 100, kind: 'paddle' }]} />
      <Code lines={['<div class="ball"', `     style="left:${left}px; top:${top}px">`, '</div>']} hi={[1]} />
      <p role="status">{inCorner ? <b>Genau. Das Feld ist 800 × 500, der Ball selbst ist 20 breit und 20 hoch.</b> : left > 780 || top > 480 ? 'Jetzt ragt der Ball aus dem Feld hinaus.' : 'left zählt von links, top von oben.'}</p>
    </>
  );
}

const PARTS = ['Model', 'ViewModel', 'View'] as const;
const THINGS: { t: string; part: (typeof PARTS)[number]; why: string }[] = [
  { t: 'Der Ball prallt an der Wand ab', part: 'Model', why: 'Das ist eine Spielregel.' },
  { t: 'Der Ball ist gelb', part: 'View', why: 'Farben sind Aussehen. Den Regeln ist die Farbe egal.' },
  { t: 'Aus 3 und 1 wird der Text «3 : 1»', part: 'ViewModel', why: 'Es bereitet Werte für die Anzeige vor.' },
  { t: 'Bei 5 Punkten ist das Spiel fertig', part: 'Model', why: 'Wer wann gewinnt, ist eine Spielregel.' },
  { t: 'Melden: «Es gibt ein neues Bild»', part: 'ViewModel', why: 'Es sagt der Anzeige Bescheid, dass sich etwas geändert hat.' },
  { t: 'Eine Schaltfläche mit dem Text «Start»', part: 'View', why: 'Alles, was man sieht und anklickt, gehört zur View.' },
];
export function Sort() {
  const [n, setN] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const thing = THINGS[n];
  const right = pick === thing?.part;
  if (!thing) return <><p role="status"><b>Alle sechs sind am richtigen Ort.</b> Regeln ins Model, Aussehen in die View, alles dazwischen ins ViewModel.</p><div className="x-tools"><button type="button" className="btn quiet small" onClick={() => { setN(0); setPick(null); }}>Nochmals</button></div></>;
  return (
    <>
      <p>Wohin gehört das? {n + 1} von {THINGS.length}</p>
      <p className="x-card">{thing.t}</p>
      <div className="x-tools">{PARTS.map((x) => <button key={x} type="button" className="btn quiet small" aria-pressed={pick === x} disabled={right && pick !== x} onClick={() => setPick(x)}>{x}</button>)}</div>
      <p role="status">{pick === null ? 'Wähl einen der drei Teile.' : right ? <><b>Genau.</b> {thing.why}</> : `Nicht ins ${pick === 'View' ? 'Sichtbare, also nicht in die View' : pick}. Geht es um eine Regel, ums Aussehen oder ums Weitersagen?`}</p>
      {right && <div className="x-tools"><button type="button" className="btn small" onClick={() => { setN(n + 1); setPick(null); }}>Weiter</button></div>}
    </>
  );
}

export function Signal() {
  const [on, setOn] = useState(true);
  const [x, setX] = useState(390);
  const [seen, setSeen] = useState(390);
  const move = () => { const next = x >= 740 ? 40 : x + 50; setX(next); if (on) setSeen(next); };
  return (
    <>
      <p>Beweg den Ball. Melde dann das Spielfeld ab und beweg ihn nochmals. Was siehst du noch?</p>
      <div className="x-tools">
        <button type="button" className="btn quiet small" onClick={move}>Ball bewegen</button>
        <button type="button" className="btn quiet small" aria-pressed={on} onClick={() => { setOn(!on); if (!on) setSeen(x); }}>{on ? 'Spielfeld abmelden' : 'Spielfeld anmelden'}</button>
      </div>
      <Court label={`Das Spielfeld zeigt den Ball bei ${seen}`} boxes={[{ x: seen, y: 240 }]} />
      <Out title="Was die Teile wissen" lines={[`ViewModel: BallX = ${x}`, `Spielfeld: zeigt ${seen}`]} />
      <p role="status">{on ? 'Das Spielfeld hört zu. Bei jeder Meldung zeichnet es sich neu.' : x === seen ? 'Das Spielfeld hört nicht mehr zu.' : 'Der Ball ist weitergeflogen, aber niemand hat es dem Spielfeld gesagt.'}</p>
    </>
  );
}

export function Bounce() {
  const start = { x: 200, y: 330, vx: 4, vy: 6 };
  const [rule, setRule] = useState(true);
  const [run, setRun] = useState(false);
  const [b, setB] = useState(start);
  const gone = b.y > FIELD.height + 40;
  useTicks(run && !gone, 16, () => setB(({ x, y, vx, vy }) => {
    const nx = x + vx, ny = y + vy;
    return { x: nx, y: ny, vx: nx <= 0 || nx + BALL >= FIELD.width ? -vx : vx, vy: rule && (ny <= 0 || ny + BALL >= FIELD.height) ? -vy : vy };
  }));
  return (
    <>
      <p>Lass den Ball fliegen. Schalte dann das if aus und starte nochmals.</p>
      <div className="x-tools">
        <button type="button" className="btn quiet small" onClick={() => { if (gone || !run) setB(start); setRun(gone || !run); }}>{run && !gone ? 'Anhalten' : 'Starten'}</button>
        <button type="button" className="btn quiet small" aria-pressed={rule} onClick={() => { setRule(!rule); setB(start); }}>{rule ? 'if ausschalten' : 'if einschalten'}</button>
        <span>SpeedY = <b>{b.vy}</b></span>
      </div>
      <Court label="Spielfeld mit fliegendem Ball" boxes={[{ x: b.x, y: b.y }]} />
      <Code lines={['Ball.PositionX += Ball.SpeedX;', 'Ball.PositionY += Ball.SpeedY;', '', ...(rule ? ['if (Ball.PositionY <= 0 || Ball.PositionY + Ball.Height >= 500)', '{', '    Ball.SpeedY = -Ball.SpeedY;', '}'] : ['// Hier fehlt das if'])]} hi={rule ? [5] : [3]} />
      <p role="status">{gone ? <b>Ohne das if fliegt der Ball einfach aus dem Feld.</b> : rule ? 'Am Rand bekommt SpeedY ein anderes Vorzeichen.' : 'Niemand prüft mehr, ob der Ball am Rand ist.'}</p>
    </>
  );
}

export function Timers() {
  const [ms, setMs] = useState(16);
  const [count, setCount] = useState(1);
  const [run, setRun] = useState(false);
  const [b, setB] = useState({ x: 0, v: 4 });
  useTicks(run, ms, () => setB(({ x, v }) => {
    for (let i = 0; i < count; i++) { x += v; if (x <= 0 || x >= 780) v = -v; }
    return { x, v };
  }));
  return (
    <>
      <p>Der Ball rückt bei jedem Klingeln 4 Pixel weiter. Was passiert bei 200 ms? Und was, wenn zwei Timer laufen?</p>
      <div className="x-tools">
        <button type="button" className="btn quiet small" onClick={() => setRun(!run)}>{run ? 'Anhalten' : 'Starten'}</button>
        <Pick label="Klingelt alle" value={ms} set={setMs} options={[[16, '16 ms'], [50, '50 ms'], [200, '200 ms']]} />
        <Step label="Timer" value={count} set={setCount} min={1} max={3} />
      </div>
      <Court label="Ball, der hin und her fliegt" view={{ x: 0, y: 200, w: 800, h: 100 }} boxes={[{ x: b.x, y: 240 }]} />
      <Out title="Pro Sekunde" lines={[`${Math.round(1000 / ms) * count} Bilder, ${Math.round(1000 / ms) * count * 4} Pixel`]} />
      <p role="status">{count > 1 ? 'Das passiert, wenn du bei einem neuen Spiel den alten Timer vergisst: Der Ball wird immer schneller.' : ms === 200 ? 'Nur fünf Bilder pro Sekunde. Der Ball ruckelt.' : 'Die Bilder folgen so schnell, dass es fliessend aussieht.'}</p>
    </>
  );
}

export function Keys() {
  const [dir, setDir] = useState(0);
  const [release, setRelease] = useState(true);
  const [y, setY] = useState(200);
  useTicks(dir !== 0, 16, () => setY((v) => Math.min(Math.max(v + dir * 6, 0), FIELD.height - PADDLE.height)));
  const hold = (d: number) => ({
    onPointerDown: () => setDir(d), onPointerUp: () => { if (release) setDir(0); }, onPointerLeave: () => { if (release) setDir(0); },
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setDir(d); } },
    onKeyUp: () => { if (release) setDir(0); }, onBlur: () => { if (release) setDir(0); },
  });
  return (
    <>
      <p>Halte W oder S gedrückt. Lass dann KeyUp weg und versuch es nochmals.</p>
      <div className="x-tools">
        <button type="button" className="x-key" aria-label="W gedrückt halten" {...hold(-1)}>W</button>
        <button type="button" className="x-key" aria-label="S gedrückt halten" {...hold(1)}>S</button>
        <button type="button" className="btn quiet small" aria-pressed={release} onClick={() => { setRelease(!release); setDir(0); }}>{release ? 'KeyUp weglassen' : 'KeyUp einsetzen'}</button>
      </div>
      <Court label={`Der linke Schläger steht bei ${y}`} boxes={[{ x: 20, y, w: 15, h: 100, kind: 'paddle' }, { x: 390, y: 240 }]} />
      <Out title="Im Model" lines={[`PaddleLeft.SpeedY = ${dir * 6}`, `PaddleLeft.PositionY = ${y}`]} />
      <p role="status">{!release && dir !== 0 ? 'Die Taste ist schon lange losgelassen, aber niemand hat das Tempo auf 0 gestellt.' : 'Drücken setzt das Tempo, Loslassen stellt es auf 0.'}</p>
    </>
  );
}

export function Hit() {
  const [x, setX] = useState(80);
  const [y, setY] = useState(160);
  const p = { x: 20, y: 200, w: PADDLE.width, h: PADDLE.height };
  const checks: [string, string, boolean][] = [
    ['Ball.PositionX < p.PositionX + p.Width', `${x} < ${p.x + p.w}`, x < p.x + p.w],
    ['Ball.PositionX + Ball.Width > p.PositionX', `${x + BALL} > ${p.x}`, x + BALL > p.x],
    ['Ball.PositionY < p.PositionY + p.Height', `${y} < ${p.y + p.h}`, y < p.y + p.h],
    ['Ball.PositionY + Ball.Height > p.PositionY', `${y + BALL} > ${p.y}`, y + BALL > p.y],
  ];
  const hit = checks.every((c) => c[2]);
  return (
    <>
      <p>Schieb den Ball auf den Schläger. Wann stimmen alle vier Vergleiche?</p>
      <div className="x-tools"><Slide label="Ball X" value={x} set={setX} max={140} by={5} /><Slide label="Ball Y" value={y} set={setY} min={150} max={330} by={5} /></div>
      <Court label={hit ? 'Der Ball trifft den Schläger' : 'Der Ball trifft den Schläger nicht'} view={{ x: -40, y: 145, w: 440, h: 210 }} boxes={[{ ...p, kind: 'paddle' }, { x, y, kind: hit ? 'hit' : 'ball' }]} />
      <ul className="x-checks">{checks.map(([code, nums, ok]) => <li key={code} className={ok ? 'ok' : 'no'}><b>{ok ? 'Ja' : 'Nein'}</b><code>{code}</code><span>{nums}</span></li>)}</ul>
      <p role="status">{hit ? <b>Alle vier stimmen: getroffen!</b> : 'Stimmt nur einer nicht, liegt der Ball daneben.'}</p>
    </>
  );
}

interface Duel { x: number; y: number; vx: number; vy: number; paddle: number }
/** Ein Bild: Links kommt immer alles zurück, rechts spielt der Computer. `hit` ist nur am rechten Rand gesetzt. */
function duel(d: Duel, speed: number): { next: Duel; hit?: boolean } {
  const middle = d.paddle + PADDLE.height / 2;
  const paddle = Math.min(Math.max(d.paddle + (d.y < middle ? -speed : speed), 0), FIELD.height - PADDLE.height);
  const x = d.x + d.vx, y = d.y + d.vy;
  const vy = y <= 0 || y + BALL >= FIELD.height ? -d.vy : d.vy;
  if (x + BALL < RIGHT_X || d.vx < 0) return { next: { x, y, vy, paddle, vx: x <= PADDLE.margin + PADDLE.width ? Math.abs(d.vx) : d.vx } };
  const hit = y < paddle + PADDLE.height && y + BALL > paddle;
  return { next: { x: RIGHT_X - BALL, y, vy, paddle, vx: -Math.abs(d.vx) }, hit };
}
const SERVE: Duel = { x: 390, y: 240, vx: 4, vy: 2, paddle: 200 };
/** Lässt den Computer 100 Bälle spielen und zählt, wie viele er erwischt. */
function hundred(speed: number) {
  let d = SERVE, played = 0, held = 0;
  while (played < 100) { const r = duel(d, speed); d = r.next; if (r.hit !== undefined) { played++; if (r.hit) held++; } }
  return held;
}
export function Computer() {
  const [speed, setSpeed] = useState(1.5);
  const [run, setRun] = useState(false);
  const [d, setD] = useState(SERVE);
  const held = hundred(speed);
  useTicks(run, 16, () => setD((x) => duel(duel(x, speed).next, speed).next));
  const boxes: Box[] = [{ x: d.x, y: d.y }, { x: RIGHT_X, y: d.paddle, w: PADDLE.width, h: PADDLE.height, kind: 'paddle' }];
  return (
    <>
      <p>Der Ball steigt und fällt mit Tempo 2. Wie schnell muss der Computer sein, damit er schlagbar bleibt?</p>
      <div className="x-tools"><Step label="Tempo Computer" value={speed} set={setSpeed} min={0} max={3} by={0.5} /><button type="button" className="btn quiet small" onClick={() => setRun(!run)}>{run ? 'Anhalten' : 'Zuschauen'}</button></div>
      <Court label="Der Computer verfolgt den Ball" boxes={boxes} />
      <p role="status">Von 100 Bällen erwischt er <b>{held}</b>. {held === 100 ? 'So kannst du nie gewinnen.' : held < 40 ? 'So ist es langweilig einfach.' : 'So hast du eine Chance.'}</p>
    </>
  );
}

const SCREENS: Record<string, { text: string; buttons: [string, string, string][] }> = {
  Menu: { text: 'PONG', buttons: [['2 Spieler', 'StartGame(true)', 'Game'], ['Einstellungen', 'OpenSettings()', 'Settings'], ['Anleitung', 'OpenInstructions()', 'Instructions']] },
  Game: { text: '4 : 4', buttons: [['Tor für links', 'IsGameOver ist true', 'GameOver']] },
  GameOver: { text: 'Links gewinnt!', buttons: [['Nochmal', 'RestartGame()', 'Game'], ['Zum Menü', 'OpenMenu()', 'Menu']] },
  Settings: { text: 'Punkte bis zum Sieg', buttons: [['Zurück', 'OpenMenu()', 'Menu']] },
  Instructions: { text: 'W und S bewegen den Schläger', buttons: [['Zurück', 'OpenMenu()', 'Menu']] },
};
export function Screens() {
  const [now, setNow] = useState('Menu');
  const [log, setLog] = useState<string[]>([]);
  const [been, setBeen] = useState(['Menu']);
  const go = (call: string, to: string) => { setNow(to); setLog([...log, `${call}, dann CurrentScreen = Screen.${to}`].slice(-3)); if (!been.includes(to)) setBeen([...been, to]); };
  const { text, buttons } = SCREENS[now];
  return (
    <>
      <p>So funktioniert dein Pong am Schluss. Klick dich durch und besuch alle fünf Bildschirme.</p>
      <div className="x-screen"><b>{text}</b><div className="x-tools">{buttons.map(([name, call, to]) => <button key={name} type="button" className="btn small" onClick={() => go(call, to)}>{name}</button>)}</div></div>
      <ul className="x-states" aria-label="Bildschirme">{Object.keys(SCREENS).map((s) => <li key={s} aria-current={s === now ? 'true' : undefined} className={been.includes(s) ? 'been' : undefined}>{s}</li>)}</ul>
      <Out title="Im ViewModel" lines={log.length ? log : ['CurrentScreen = Screen.Menu']} />
      {been.length === 5 && <p role="status"><b>Alle fünf gefunden.</b> Es ist immer genau einer aktiv, und nur das ViewModel wechselt ihn.</p>}
    </>
  );
}
