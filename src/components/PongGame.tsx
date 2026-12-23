import { useEffect, useMemo, useRef, useState } from 'react';
import { BALL, FIELD, LEFT_X, PADDLE, RIGHT_X, newGame, step, type Game } from '../lib/game';
import { PARTS, unlockedParts, type PartId } from '../lib/progress';
import { WIN, beep } from '../lib/sound';
import { useProgress } from '../lib/store';

const COLOR = { screen: '#141832', off: '#0c0f22', line: '#5a66a8', ball: '#ff8a1f', left: '#ff5fae', right: '#2ed39b', text: '#f3f7ff' };
const SPEEDS = { langsam: 4, normal: 6, schnell: 8 } as const;

function paint(ctx: CanvasRenderingContext2D, g: Game, parts: ReadonlySet<PartId>) {
  ctx.fillStyle = parts.has('power') ? COLOR.screen : COLOR.off;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  if (parts.has('field')) {
    ctx.fillStyle = COLOR.line;
    ctx.fillRect(0, 0, FIELD.width, 6);
    ctx.fillRect(0, FIELD.height - 6, FIELD.width, 6);
    for (let y = 16; y < FIELD.height - 10; y += 40) ctx.fillRect(397, y, 6, 20);
  }
  if (parts.has('score')) {
    ctx.fillStyle = COLOR.text;
    ctx.font = '400 96px "Jersey 10", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(g.scoreLeft), 300, 90);
    ctx.fillText(String(g.scoreRight), 500, 90);
  }
  if (parts.has('figures')) {
    ctx.fillStyle = COLOR.left;
    ctx.fillRect(LEFT_X, g.left, PADDLE.width, PADDLE.height);
    ctx.fillStyle = COLOR.right;
    ctx.fillRect(RIGHT_X, g.right, PADDLE.width, PADDLE.height);
    ctx.fillStyle = COLOR.ball;
    ctx.fillRect(g.ball.x, g.ball.y, BALL, BALL);
  }
}

export default function PongGame() {
  const progress = useProgress();
  const unlocked = unlockedParts(progress);
  const partKey = unlocked.join();
  const parts = useMemo(() => new Set(partKey.split(',').filter(Boolean) as PartId[]), [partKey]);

  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<Game>(newGame(SPEEDS.normal));
  const [running, setRunning] = useState(false);
  const [twoPlayers, setTwoPlayers] = useState(false);
  const [speed, setSpeed] = useState<keyof typeof SPEEDS>('normal');
  const [maxScore, setMaxScore] = useState(5);
  const [winner, setWinner] = useState<Game['winner']>(null);

  const moves = parts.has('figures') && parts.has('serve');
  const playable = moves && parts.has('keys');
  const next = PARTS.find((p) => !parts.has(p.id));

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const rules = { parts, twoPlayers, speed: SPEEDS[speed], maxScore };
    const draw = () => paint(ctx, game.current, parts);
    draw();
    void document.fonts?.load('400 96px "Jersey 10"').then(draw);
    if (!running || !moves) return;

    let frame = 0;
    let last = performance.now();
    let rest = 0;
    const loop = (now: number) => {
      rest += Math.min(now - last, 100);
      last = now;
      while (rest >= 16) {
        rest -= 16;
        for (const s of step(game.current, rules)) {
          if (s === 'win') beep(WIN);
          else beep([s === 'wall' ? 220 : s === 'paddle' ? 440 : 150], 0.06);
        }
      }
      draw();
      if (game.current.winner) { setWinner(game.current.winner); setRunning(false); return; }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [running, moves, parts, twoPlayers, speed, maxScore]);

  function restart() {
    game.current = newGame(SPEEDS[speed]);
    setWinner(null);
    setRunning(true);
    canvas.current?.focus();
  }
  function toggle() {
    if (running) return setRunning(false);
    if (winner) return restart();
    setRunning(true);
    canvas.current?.focus();
  }
  /** Neue Einstellungen gelten für ein neues Spiel. */
  function change(apply: () => void) {
    apply();
    setRunning(false);
    setWinner(null);
    game.current = newGame(SPEEDS[speed]);
  }

  function key(e: React.KeyboardEvent, down: boolean) {
    const map: Record<string, ['left' | 'right', number]> = { KeyW: ['left', -1], KeyS: ['left', 1], ArrowUp: ['right', -1], ArrowDown: ['right', 1] };
    const hit = map[e.code];
    if (!hit || !playable || !running) return;
    e.preventDefault();
    const side = hit[0] === 'right' && !twoPlayers ? 'left' : hit[0];
    const g = game.current;
    const prop = side === 'left' ? 'leftDir' : 'rightDir';
    if (down) g[prop] = hit[1];
    else if (g[prop] === hit[1]) g[prop] = 0;
  }
  function drag(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!playable || !running) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * FIELD.width;
    const y = ((e.clientY - box.top) / box.height) * FIELD.height - PADDLE.height / 2;
    const pos = Math.max(0, Math.min(FIELD.height - PADDLE.height, y));
    if (twoPlayers && x > FIELD.width / 2) game.current.right = pos;
    else game.current.left = pos;
  }
  function stop() { game.current.leftDir = 0; game.current.rightDir = 0; }

  const message = winner ? `${winner} gewinnt!` : !parts.has('power') ? 'Noch kein Strom' : null;

  return (
    <div className="cabinet" id="spiel">
      <div className="screen">
        <canvas
          ref={canvas} width={FIELD.width} height={FIELD.height} tabIndex={playable ? 0 : undefined}
          role="img" aria-label={`Dein Pong, ${unlocked.length} von ${PARTS.length} Teilen eingebaut`}
          onKeyDown={(e) => key(e, true)} onKeyUp={(e) => key(e, false)} onBlur={stop}
          onPointerDown={drag} onPointerMove={drag} className={playable && running ? 'playing' : undefined}
        />
        {message && <p className="screen-text"><b>{message}</b>{!winner && <span>Schliess die erste Aufgabe ab, dann geht der Bildschirm an.</span>}</p>}
      </div>
      <div className="panel">
        <ol className="lamps" aria-label="Spielteile">
          {PARTS.map((p) => <li key={p.id} className={parts.has(p.id) ? 'on' : undefined} title={p.name}><span className="sr">{p.name}: {parts.has(p.id) ? 'eingebaut' : 'fehlt noch'}</span></li>)}
        </ol>
        <p>{next ? <><b>{unlocked.length} von {PARTS.length} Teilen.</b> Als Nächstes: {next.name}</> : <b>Dein Pong ist komplett!</b>}</p>
        {moves && (
          <div className="controls">
            <button type="button" className="btn" onClick={toggle}>{running ? 'Pause' : winner ? 'Nochmal' : 'Spielen'}</button>
            {parts.has('menu') && (
              <label>Spieler
                <select value={twoPlayers ? 2 : 1} onChange={(e) => change(() => setTwoPlayers(e.target.value === '2'))}><option value="1">1</option><option value="2">2</option></select>
              </label>
            )}
            {parts.has('options') && (
              <>
                <label>Tempo
                  <select value={speed} onChange={(e) => { const s = e.target.value as keyof typeof SPEEDS; change(() => setSpeed(s)); game.current = newGame(SPEEDS[s]); }}>
                    {Object.keys(SPEEDS).map((s) => <option key={s}>{s}</option>)}
                  </select>
                </label>
                <label>Punkte
                  <select value={maxScore} onChange={(e) => change(() => setMaxScore(Number(e.target.value)))}>{[3, 5, 10].map((n) => <option key={n}>{n}</option>)}</select>
                </label>
              </>
            )}
          </div>
        )}
        {playable && <p className="keys-help">{twoPlayers ? 'Links: W und S. Rechts: Pfeiltasten.' : 'W und S oder Pfeiltasten.'} Am Handy ziehst du den Schläger mit dem Finger.</p>}
      </div>
    </div>
  );
}
