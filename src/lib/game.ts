/** Das kleine Pong der Startseite. Aufgebaut wie im Kurs: eine Engine mit Regeln, ohne Anzeige. */
import type { PartId } from './progress';

export const FIELD = { width: 800, height: 500 };
export const BALL = 20;
export const PADDLE = { width: 15, height: 100, margin: 20, speed: 7 };
export const LEFT_X = PADDLE.margin;
export const RIGHT_X = FIELD.width - PADDLE.margin - PADDLE.width;

export interface Game {
  ball: { x: number; y: number; vx: number; vy: number };
  left: number;
  right: number;
  leftDir: number;
  rightDir: number;
  scoreLeft: number;
  scoreRight: number;
  winner: 'Links' | 'Rechts' | null;
  /** Treffer seit dem letzten Tor */
  rally: number;
  /** Restliche Bilder, in denen ein Schläger aufblitzt */
  flash: { left: number; right: number };
  /** Letzte Ballpositionen für die Spur */
  trail: { x: number; y: number }[];
}
/** `twoPlayers` zählt erst, wenn es den Computer gibt. Vorher spielen immer zwei Personen. */
export interface Rules { parts: ReadonlySet<PartId>; twoPlayers: boolean; speed: number; maxScore: number }
export type Sound = 'wall' | 'paddle' | 'goal' | 'win';

const centre = () => ({ x: (FIELD.width - BALL) / 2, y: (FIELD.height - BALL) / 2 });
const clamp = (y: number) => Math.max(0, Math.min(FIELD.height - PADDLE.height, y));

export function newGame(speed: number): Game {
  const y = (FIELD.height - PADDLE.height) / 2;
  return { ball: { ...centre(), vx: speed, vy: speed * 0.6 }, left: y, right: y, leftDir: 0, rightDir: 0, scoreLeft: 0, scoreRight: 0, winner: null, rally: 0, flash: { left: 0, right: 0 }, trail: [] };
}

function serve(g: Game, rules: Rules, direction: number) {
  g.ball = { ...centre(), vx: rules.speed * direction, vy: rules.speed * (Math.random() < 0.5 ? -0.6 : 0.6) };
  g.rally = 0;
  g.trail = [];
}

const hits = (g: Game, px: number, py: number) =>
  g.ball.x < px + PADDLE.width && g.ball.x + BALL > px && g.ball.y < py + PADDLE.height && g.ball.y + BALL > py;

function follow(paddle: number, ballY: number, max: number) {
  const diff = ballY + BALL / 2 - (paddle + PADDLE.height / 2);
  return Math.abs(diff) < 8 ? 0 : Math.sign(diff) * Math.min(max, Math.abs(diff));
}

/** Rechnet ein Bild weiter und verändert dabei `g`. Gibt zurück, was zu hören ist. */
export function step(g: Game, rules: Rules): Sound[] {
  const { parts } = rules;
  const sounds: Sound[] = [];
  if (g.winner || !parts.has('figures')) return sounds;

  g.flash.left = Math.max(0, g.flash.left - 1);
  g.flash.right = Math.max(0, g.flash.right - 1);
  if (parts.has('keys')) g.left = clamp(g.left + g.leftDir * PADDLE.speed);
  if (!parts.has('computer') || rules.twoPlayers) g.right = clamp(g.right + g.rightDir * PADDLE.speed);
  else g.right = clamp(g.right + follow(g.right, g.ball.y, rules.speed * 0.52));

  if (!parts.has('serve')) return sounds;
  g.trail = [...g.trail.slice(-9), { x: g.ball.x, y: g.ball.y }];
  g.ball.x += g.ball.vx;
  g.ball.y += g.ball.vy;

  if (parts.has('bounce')) {
    if (g.ball.y <= 0) { g.ball.y = 0; g.ball.vy = Math.abs(g.ball.vy); sounds.push('wall'); }
    if (g.ball.y + BALL >= FIELD.height) { g.ball.y = FIELD.height - BALL; g.ball.vy = -Math.abs(g.ball.vy); sounds.push('wall'); }
    // Wie im Kurs: Bis die Schläger den Ball aufhalten, prallt er auch an den Seiten ab
    if (!parts.has('flash') && (g.ball.x <= 0 || g.ball.x + BALL >= FIELD.width)) {
      g.ball.vx = Math.abs(g.ball.vx) * (g.ball.x <= 0 ? 1 : -1);
      sounds.push('wall');
    }
  }
  if (parts.has('flash')) {
    const left = g.ball.vx < 0 && hits(g, LEFT_X, g.left);
    const right = g.ball.vx > 0 && hits(g, RIGHT_X, g.right);
    if (left || right) {
      const paddle = left ? g.left : g.right;
      const offset = (g.ball.y + BALL / 2 - (paddle + PADDLE.height / 2)) / (PADDLE.height / 2);
      g.ball.vx = Math.abs(g.ball.vx) * (left ? 1 : -1);
      if (parts.has('spin')) g.ball.vy = offset * rules.speed * 0.9;
      g.rally++;
      g.flash[left ? 'left' : 'right'] = 8;
      sounds.push('paddle');
    }
  }

  const outLeft = g.ball.x + BALL < 0;
  const outRight = g.ball.x > FIELD.width;
  if (outLeft || outRight) {
    if (parts.has('score')) {
      if (outLeft) g.scoreRight++; else g.scoreLeft++;
      sounds.push('goal');
    }
    serve(g, rules, outLeft ? -1 : 1);
    if (parts.has('score') && Math.max(g.scoreLeft, g.scoreRight) >= rules.maxScore) {
      g.winner = g.scoreLeft > g.scoreRight ? 'Links' : 'Rechts';
      sounds.push('win');
    }
  } else if (g.ball.y + BALL < 0 || g.ball.y > FIELD.height) {
    serve(g, rules, Math.sign(g.ball.vx));
  }
  return sounds;
}
