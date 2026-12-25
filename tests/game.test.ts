import { describe, expect, it } from 'vitest';
import { FIELD, newGame, step, type Rules } from '../src/lib/game';
import { PARTS, type PartId } from '../src/lib/progress';

const rules = (ids: readonly PartId[] = PARTS.map((p) => p.id)): Rules => ({ parts: new Set(ids), twoPlayers: false, speed: 6, maxScore: 3 });

describe('Pong der Startseite', () => {
  it('steht still, solange der Anstoss fehlt', () => {
    const g = newGame(6);
    const x = g.ball.x;
    step(g, rules(['power', 'field', 'figures']));
    expect(g.ball.x).toBe(x);
  });
  it('prallt oben ab', () => {
    const g = newGame(6);
    g.ball = { x: 400, y: 2, vx: 3, vy: -5 };
    expect(step(g, rules())).toContain('wall');
    expect(g.ball.vy).toBe(5);
  });
  it('fliegt nach einem Treffer links immer nach rechts', () => {
    const g = newGame(6);
    g.ball = { x: 34, y: 240, vx: -6, vy: 0 };
    step(g, rules()); step(g, rules());
    expect(g.ball.vx).toBeGreaterThan(0);
  });
  it('prallt an den Seiten ab, solange die Schläger den Ball noch nicht aufhalten', () => {
    const upTo = (id: PartId) => rules(PARTS.slice(0, PARTS.findIndex((p) => p.id === id) + 1).map((p) => p.id));
    const g = newGame(6);
    g.ball = { x: 2, y: 20, vx: -6, vy: 0 };
    expect(step(g, upTo('bounce'))).toContain('wall');
    expect(g.ball.vx).toBe(6);
    g.ball = { x: -18, y: 20, vx: -6, vy: 0 };
    expect(step(g, upTo('score'))).toContain('goal');
  });
  it('zählt Tore für die Gegenseite und startet in der Mitte', () => {
    const g = newGame(6);
    g.ball = { x: -18, y: 20, vx: -6, vy: 0 };
    step(g, rules());
    expect(g.scoreRight).toBe(1);
    expect(g.ball.x).toBe((FIELD.width - 20) / 2);
  });
  it('endet bei der eingestellten Punktzahl', () => {
    const g = newGame(6);
    g.scoreLeft = 2;
    g.ball = { x: 799, y: 20, vx: 6, vy: 0 };
    expect(step(g, rules())).toContain('win');
    expect(g.winner).toBe('Links');
    expect(step(g, rules())).toEqual([]);
  });
});
