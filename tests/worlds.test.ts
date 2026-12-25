import { describe, expect, it } from 'vitest';
import { WORLDS, worldNow } from '../src/lib/worlds';

describe('Aktuelle Welt', () => {
  const tasks = (nr: number) => Object.fromEntries(WORLDS[nr - 1].tasks.map((t) => [t, '2026']));
  it('wechselt erst, wenn auch der Boss besiegt ist', () => {
    expect(worldNow({ done: {}, boss: {} })).toBe(1);
    expect(worldNow({ done: tasks(1), boss: {} })).toBe(1);
    expect(worldNow({ done: tasks(1), boss: { 1: '2026' } })).toBe(2);
  });
  it('bleibt am Schluss in der letzten Welt', () => {
    const done = Object.assign({}, ...WORLDS.map((w) => tasks(w.nr))) as Record<string, string>;
    expect(worldNow({ done, boss: Object.fromEntries(WORLDS.map((w) => [w.nr, '2026'])) })).toBe(6);
  });
});
