/** Experimente der Welt 1 */
import { useState } from 'react';
import { Code, Out, Step } from './parts';

export function Values() {
  const [l, setL] = useState(3);
  const [r, setR] = useState(1);
  const [dollar, setDollar] = useState(true);
  return (
    <>
      <p>Ändere die Zahlen und schau, was im Terminal passiert. Was tut wohl das <code>$</code>?</p>
      <div className="x-tools"><Step label="scoreLeft" value={l} set={setL} min={0} max={9} /><Step label="scoreRight" value={r} set={setR} min={0} max={9} />
        <button type="button" className="btn quiet small" aria-pressed={dollar} onClick={() => setDollar(!dollar)}>{dollar ? '$ weglassen' : '$ einsetzen'}</button></div>
      <Code lines={[`int scoreLeft = ${l};`, `int scoreRight = ${r};`, '', `Console.WriteLine(${dollar ? '$' : ''}"{scoreLeft} : {scoreRight}");`]} hi={[3]} />
      <Out lines={[dollar ? `${l} : ${r}` : '{scoreLeft} : {scoreRight}']} />
    </>
  );
}
export function Decide() {
  const [s, setS] = useState(4);
  const yes = s >= 5;
  return (
    <>
      <p>Gib links noch einen Punkt. Welcher Teil läuft?</p>
      <div className="x-tools"><Step label="scoreLeft" value={s} set={setS} min={0} max={9} /></div>
      <Code lines={[`int scoreLeft = ${s};`, '', 'if (scoreLeft >= 5)', '{', '    Console.WriteLine("Links gewinnt!");', '}', 'else', '{', '    Console.WriteLine("Weiterspielen");', '}']} hi={[2, yes ? 4 : 8]} />
      <Out lines={[yes ? 'Links gewinnt!' : 'Weiterspielen']} />
    </>
  );
}
export function Balls() {
  const [xs, setXs] = useState([10, 200]);
  const move = (i: number) => setXs(xs.map((x, k) => (k === i ? Math.min(x + 40, 370) : x)));
  return (
    <>
      <p>Beide Bälle sind nach demselben Plan gebaut. Lass nur einen fliegen: Was macht der andere?</p>
      <div className="x-tools">
        <button type="button" className="btn quiet small" onClick={() => move(0)}>first.Move()</button>
        <button type="button" className="btn quiet small" onClick={() => move(1)}>second.Move()</button>
        <button type="button" className="plain" onClick={() => setXs([10, 200])}>Zurücksetzen</button>
      </div>
      <div className="x-field">{['first', 'second'].map((n, i) => <span key={n}><i style={{ left: `${(xs[i] / 400) * 100}%` }} /></span>)}</div>
      <Out lines={[`first.X = ${xs[0]}`, `second.X = ${xs[1]}`]} />
    </>
  );
}
export function Loop() {
  const [n, setN] = useState(0);
  const run: { x: number; v: number }[] = [];
  for (let i = 0, x = 0, v = 10; i < n; i++) { x += v; if (x >= 50) v = -v; run.push({ x, v }); }
  const last = run.at(-1) ?? { x: 0, v: 10 };
  return (
    <>
      <p>Lass die Schleife Runde für Runde laufen. Was passiert bei 50?</p>
      <div className="x-tools">
        <button type="button" className="btn quiet small" disabled={n === 10} onClick={() => setN(n + 1)}>Nächste Runde</button>
        <button type="button" className="plain" onClick={() => setN(0)}>Von vorn</button>
        <span>{n === 0 ? 'Noch nicht gestartet' : <>i = {n - 1}, SpeedX = <b>{last.v}</b></>}</span>
      </div>
      <div className="x-field"><span><i style={{ left: `${last.x * 1.84}%` }} /></span></div>
      <Code lines={['for (int i = 0; i < 10; i++)', '{', '    ball.Move();', '    if (ball.X >= 50)', '    {', '        ball.SpeedX = -ball.SpeedX;', '    }', '    Console.WriteLine(ball.X);', '}']} hi={n === 0 ? [] : last.x >= 50 ? [2, 5, 7] : [2, 7]} />
      <Out lines={[run.map((r) => r.x).join(' ')]} />
    </>
  );
}
