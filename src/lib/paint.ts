/** Zeichnet das Pong der Startseite. Jedes Teil aus `PARTS` hat hier sein Aussehen. */
import { BALL, FIELD, LEFT_X, PADDLE, RIGHT_X, newGame, type Game } from './game';
import type { PartId } from './progress';

export interface Theme { bg: string; line: string; ball: string; left: string; right: string; text: string }
export const THEMES: Record<string, Theme> = {
  Röhre: { bg: '#10292b', line: '#5f9c93', ball: '#ffb02e', left: '#ff7d6b', right: '#63d6b0', text: '#eafff4' },
  Nacht: { bg: '#1b1a45', line: '#6d6bc0', ball: '#ffd13b', left: '#ff77b7', right: '#7fb0ff', text: '#f3f4ff' },
  Wüste: { bg: '#4a1f14', line: '#b8704a', ball: '#fff0c2', left: '#ffc533', right: '#ff8a4c', text: '#fff0dd' },
  Kreide: { bg: '#1d3b2a', line: '#8fb39b', ball: '#ffffff', left: '#ffffff', right: '#ffffff', text: '#ffffff' },
};
export const BASE = THEMES['Röhre'];
const BARS = ['#d9412b', '#f08a24', '#f5be2e', '#2f9e83', '#3b7fc4'];
const STARS = Array.from({ length: 46 }, (_, i) => ({ x: (i * 137.5) % 800, y: 20 + ((i * 89.3) % 460), r: 2 + (i % 3) }));

export interface View { parts: ReadonlySet<PartId>; theme?: Theme; idle?: boolean; names?: [string, string] }

/** Ecken der Flugbahn bis zum Rand: Mitte des Balls, Abpraller oben oder unten, Ende */
function flightPath({ ball }: Game): [number, number][] {
  let x = ball.x + BALL / 2, y = ball.y + BALL / 2, vy = ball.vy;
  const path: [number, number][] = [[x, y]];
  for (let i = 0; i < 4 && ball.vx !== 0; i++) {
    const toSide = ((ball.vx > 0 ? FIELD.width : 0) - x) / ball.vx;
    const toWall = vy === 0 ? Infinity : ((vy > 0 ? FIELD.height - BALL / 2 : BALL / 2) - y) / vy;
    const time = Math.min(toSide, toWall);
    x += ball.vx * time; y += vy * time;
    path.push([x, y]);
    if (toSide <= toWall) break;
    vy = -vy;
  }
  return path;
}

export function paint(ctx: CanvasRenderingContext2D, g: Game, { parts, theme: t = BASE, idle = false, names = ['Du', 'Computer'] }: View) {
  const { width: W, height: H } = FIELD;
  const has = (id: PartId) => parts.has(id);
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.setLineDash([]);
  ctx.fillStyle = has('power') ? t.bg : '#0b1516';
  ctx.fillRect(0, 0, W, H);
  if (!has('power')) return;
  const text = (s: string, x: number, y: number, size: number, color = t.text) => {
    ctx.font = `400 ${size}px "Jersey 10", monospace`;
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.fillText(s, x, y);
  };

  if (has('stars')) { ctx.fillStyle = t.text; ctx.globalAlpha = 0.45; for (const s of STARS) ctx.fillRect(s.x, s.y, s.r, s.r); ctx.globalAlpha = 1; }
  ctx.fillStyle = t.line;
  if (has('border')) { ctx.fillRect(0, 0, W, 8); ctx.fillRect(0, H - 8, W, 8); }
  if (has('field')) for (let y = 20; y < H - 16; y += 40) ctx.fillRect(397, y, 6, 22);

  if (idle && !has('figures')) {
    const y = has('plan') ? 180 : 250;
    text(has('title') ? 'PONG' : 'HALLO', W / 2, y, has('title') ? 200 : 130);
    if (has('bars')) BARS.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(250 + i * 60, y + 26, 60, 22); });
  } else {
    if (has('score')) { text(String(g.scoreLeft), 300, 96, 100); text(String(g.scoreRight), 500, 96, 100); }
    if (has('names')) { text(names[0], 300, 132, 34, t.line); text(names[1], 500, 132, 34, t.line); }
    if (idle && has('title') && !g.winner) {
      text('PONG', W / 2, 400, 120);
      if (has('bars')) BARS.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(310 + i * 36, 414, 36, 12); });
    }
    if (has('rally') && g.rally > 0) text(`${g.rally} mal gespielt`, W / 2, 478, 34, t.line);
  }

  if (has('path') && !g.winner) {
    ctx.strokeStyle = t.ball; ctx.globalAlpha = 0.5; ctx.lineWidth = 3; ctx.setLineDash([10, 14]);
    ctx.beginPath(); for (const [x, y] of flightPath(g)) ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
  }
  const box = (color: string, x: number, y: number, w: number, h: number) => {
    if (has('glow')) { ctx.shadowColor = color; ctx.shadowBlur = 26; }
    if (has('figures')) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
    else { ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.setLineDash([9, 7]); ctx.strokeRect(x, y, w, h); ctx.setLineDash([]); }
    ctx.shadowBlur = 0;
  };
  if (has('figures') || has('plan')) {
    if (has('trail')) { ctx.fillStyle = t.ball; g.trail.forEach((p, i) => { ctx.globalAlpha = (0.5 * i) / g.trail.length; ctx.fillRect(p.x, p.y, BALL, BALL); }); ctx.globalAlpha = 1; }
    const flash = (side: 'left' | 'right') => has('flash') && g.flash[side] > 0;
    box(flash('left') ? '#ffffff' : t.left, LEFT_X - (flash('left') ? 4 : 0), g.left, PADDLE.width + (flash('left') ? 8 : 0), PADDLE.height);
    box(flash('right') ? '#ffffff' : t.right, RIGHT_X - (flash('right') ? 4 : 0), g.right, PADDLE.width + (flash('right') ? 8 : 0), PADDLE.height);
    box(t.ball, g.ball.x, g.ball.y, BALL, BALL);
  }
  if (has('tube')) { ctx.fillStyle = 'rgb(0 0 0 / .2)'; for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2); }
}

/** Feuerwerk aus eckigen Funken. `time` in Sekunden seit dem Sieg. */
export function fireworks(ctx: CanvasRenderingContext2D, time: number) {
  for (let r = 0; r < 5; r++) {
    const age = time - r * 0.35;
    if (age < 0 || age > 1.2) continue;
    const cx = 150 + ((r * 233) % 520), cy = 120 + ((r * 97) % 170);
    ctx.fillStyle = BARS[r];
    ctx.globalAlpha = 1 - age / 1.2;
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; ctx.fillRect(cx + Math.cos(a) * age * 170, cy + Math.sin(a) * age * 170 + age * age * 60, 12, 12); }
  }
  ctx.globalAlpha = 1;
}

/** Standbild mit dem neuen Teil. Was sich nur bewegt, wird mit Pfeilen und Beschriftungen gezeigt. */
export function poster(ctx: CanvasRenderingContext2D, before: readonly PartId[], part: PartId) {
  const g = newGame(6);
  const parts = new Set<PartId>([...before, part]);
  if (part === 'trail') { g.ball = { ...g.ball, x: 520, y: 180 }; g.trail = Array.from({ length: 10 }, (_, i) => ({ x: 320 + i * 20, y: 300 - i * 12 })); }
  if (part === 'flash') { g.flash.left = 5; g.ball.x = 45; g.ball.y = 240; }
  if (part === 'score' || part === 'names' || part === 'menu') { g.scoreLeft = 3; g.scoreRight = 1; }
  if (part === 'rally') g.rally = 7;
  const still = !['score', 'names', 'trail', 'flash', 'rally', 'menu', 'serve', 'bounce', 'computer', 'spin', 'keys', 'path'].includes(part);
  paint(ctx, g, { parts, idle: still, theme: part === 'themes' ? THEMES.Nacht : BASE });

  ctx.strokeStyle = BASE.ball; ctx.fillStyle = BASE.text; ctx.lineWidth = 6;
  const line = (...p: number[]) => { ctx.beginPath(); for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.stroke(); };
  const say = (s: string, x: number, y: number, size = 64) => {
    ctx.font = `400 ${size}px "Jersey 10", monospace`; ctx.textAlign = 'center';
    const w = ctx.measureText(s).width + 36;
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - w / 2, y - size * 0.72, w, size); ctx.fillStyle = '#14233f'; ctx.fillText(s, x, y);
  };
  if (part === 'serve') line(430, 250, 600, 250, 570, 225, 600, 250, 570, 275);
  if (part === 'bounce') line(400, 250, 540, 20, 750, 240, 540, 480);
  if (part === 'spin') { line(45, 210, 260, 70); line(45, 250, 300, 250); line(45, 290, 260, 430); }
  if (part === 'computer') say('Computer', 610, 270);
  if (part === 'keys') { say('W', 120, 220, 80); say('S', 120, 340, 80); say('↑', 680, 220, 80); say('↓', 680, 340, 80); }
  if (part === 'menu') { say('Start', 400, 260); say('Einstellungen', 400, 350); }
  if (part === 'options') { say('Tempo: schnell', 400, 210); say('Punkte: 10', 400, 300); }
  if (part === 'pause') say('Pause', 400, 270, 110);
  if (part === 'fireworks') { fireworks(ctx, 1); fireworks(ctx, 1.4); }
}
