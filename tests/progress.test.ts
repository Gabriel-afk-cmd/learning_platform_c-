import { describe, expect, it } from 'vitest';
import { BADGES, canFinish, emptyProgress, finishTask, parseProgress, points, solveQuiz, streak, toggleStep, toggleTopic, unlockedParts, winBoss, type TaskMeta } from '../src/lib/progress';
import { worldOpen } from '../src/lib/worlds';

const now = new Date(2026, 11, 23, 12);
const task: TaskMeta = { id: '1-1', title: 'A', day: 1, hours: 2, steps: 2 };
const tasks = [task, { ...task, id: '1-2', hours: 1 }];
const ready = () => solveQuiz(toggleStep(toggleStep(emptyProgress(), '1-1', 0, now), '1-1', 1, now), '1-1', true, now);

describe('Aufgabe abschliessen', () => {
  it('braucht alle Schritte und den gelösten Test', () => {
    const steps = toggleStep(emptyProgress(), '1-1', 0, now);
    expect(canFinish(steps, task)).toBe(false);
    expect(finishTask(steps, task, now).done).toEqual({});
    expect(canFinish(ready(), task)).toBe(true);
  });
  it('gibt Punkte nur einmal, mit Bonus für den ersten Versuch', () => {
    const once = finishTask(ready(), task, now);
    expect(points(once, tasks)).toBe(225);
    expect(finishTask(once, task, now)).toBe(once);
  });
  it('lässt den ersten Versuch nicht nachträglich verbessern', () => {
    const p = solveQuiz(emptyProgress(), '1-1', false, now);
    expect(solveQuiz(p, '1-1', true, now).quiz['1-1'].firstTry).toBe(false);
  });
  it('schaltet Spielteil und Abzeichen frei', () => {
    const p = finishTask(ready(), task, now);
    expect(unlockedParts(p)).toEqual(['border']);
    expect(BADGES.filter((b) => b.earned(p, tasks, 15)).map((b) => b.id)).toEqual(['start']);
  });
});

describe('Lerntage', () => {
  const on = (...days: string[]) => ({ ...emptyProgress(), days });
  it('verzeiht einen ausgelassenen Tag, aber nicht zwei', () => {
    expect(streak(on('2026-12-20', '2026-12-21', '2026-12-23'), now)).toBe(3);
    expect(streak(on('2026-12-19', '2026-12-22', '2026-12-23'), now)).toBe(2);
    expect(streak(on('2026-12-20'), now)).toBe(0);
  });
});

describe('Sicherung', () => {
  it('überlebt Speichern und Laden', () => {
    const p = toggleTopic(finishTask(ready(), task, now), 'klasse', now);
    expect(parseProgress(JSON.parse(JSON.stringify(p)))).toEqual(p);
  });
  it('weist fremde Dateien ab und lässt kaputte Teile weg', () => {
    expect(parseProgress({ hallo: 1 })).toBeNull();
    expect(parseProgress([])).toBeNull();
    const p = parseProgress({ version: 1, name: 5, done: { '1-1': 3 }, steps: { a: 'x', b: [1, 'y'] }, days: ['gestern'] })!;
    expect(p).toEqual({ ...emptyProgress(), steps: { b: [1] } });
  });
});

describe('Bossrunde', () => {
  it('öffnet die nächste Welt und zählt nur einmal', () => {
    const won = winBoss(emptyProgress(), 1, now);
    expect(worldOpen(2, {})).toBe(false);
    expect(worldOpen(2, won.boss)).toBe(true);
    expect(worldOpen(3, won.boss)).toBe(false);
    expect(winBoss(won, 1, now)).toBe(won);
    expect(points(won, tasks)).toBe(50);
  });
  it('lädt einen alten Spielstand ohne Bosse', () => {
    const { boss: _, ...old } = finishTask(ready(), task, now);
    expect(parseProgress(old)).toEqual({ ...old, boss: {} });
  });
});
