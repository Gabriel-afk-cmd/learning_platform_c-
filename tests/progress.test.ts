import { describe, expect, it } from 'vitest';
import { BADGES, FIRST_AUDIO, canFinish, changeAudio, changeLook, emptyProgress, feedPet, finishTask, fishLeft, friendship, mergeProgress, ownsHat, parseProgress, points, solveQuiz, streak, toggleStep, toggleTopic, unlockedParts, winBoss, type TaskMeta } from '../src/lib/progress';
import { FIRST_LOOK, toggleJewel } from '../src/lib/hero-art';
import { worldOpen } from '../src/lib/worlds';

const now = new Date(2026, 11, 23, 12);
const task: TaskMeta = { id: '1-1', title: 'A', world: 2, hours: 2, steps: 2 };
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
    expect(unlockedParts(p)).toEqual(['plan']);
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

describe('Gespeicherter Stand', () => {
  it('überlebt Speichern und Laden', () => {
    const p = toggleTopic(finishTask(ready(), task, now), 'klasse', now);
    expect(parseProgress(JSON.parse(JSON.stringify(p)))).toEqual(p);
  });
  it('weist fremde Daten ab und lässt kaputte Teile weg', () => {
    expect(parseProgress({ hallo: 1 })).toBeNull();
    expect(parseProgress([])).toBeNull();
    const p = parseProgress({ version: 1, course: 2, name: 5, done: { '1-1': 3 }, steps: { a: 'x', b: [1, 'y'] }, days: ['gestern'] })!;
    expect(p).toEqual({ ...emptyProgress(), steps: { b: [1] } });
  });
});

describe('Bossrunde', () => {
  it('öffnet die nächste Welt und zählt nur einmal', () => {
    const won = winBoss(emptyProgress(), 1, now);
    expect(worldOpen(2, emptyProgress())).toBe(false);
    expect(worldOpen(2, won)).toBe(true);
    expect(worldOpen(3, won)).toBe(false);
    expect(winBoss(won, 1, now)).toBe(won);
    expect(points(won, tasks)).toBe(50);
  });
  it('lädt einen alten Spielstand ohne Bosse', () => {
    const { boss: _, ...old } = finishTask(ready(), task, now);
    expect(parseProgress(old)).toEqual({ ...old, boss: {} });
  });
});

describe('Spielstand aus der Zeit mit fünf Levels', () => {
  const old = (x: object) => parseProgress({ version: 1, ...x })!;
  it('zählt geteilte Aufgaben als ganz geschafft', () => {
    const p = old({ done: { '2-3': '2026-12-23', '3-3': '2026-12-24', '1-6': '2026-12-23' }, quiz: { '2-3': { solved: true, firstTry: true } } });
    expect(p.done).toMatchObject({ '2-3': '2026-12-23', '2-7': '2026-12-23', '3-3': '2026-12-24', '3-6': '2026-12-24' });
    expect(p.quiz['2-7']).toEqual({ solved: true, firstTry: true });
    expect(worldOpen(4, p)).toBe(true);
    expect(worldOpen(5, p)).toBe(false);
  });
  it('nimmt einzelne Schritte in die neue Aufgabe mit', () => {
    const p = old({ steps: { '0-3': [0, 1], '1-2': [0, 2], '2-3': [0, 1, 3], '3-4': [0], '3-3': [4] } });
    expect(p.steps).toEqual({ '0-3': [0, 1], '1-2': [0], '1-1': [2], '2-3': [0], '3-4': [0, 1], '2-7': [0, 1], '3-2': [2] });
  });
  it('rechnet nur einmal um', () => {
    const p = old({ steps: { '3-4': [0] } });
    expect(parseProgress(JSON.parse(JSON.stringify(p)))).toEqual(p);
  });
});

describe('Zwei Geräte', () => {
  it('werden vereint, ohne etwas zu verlieren', () => {
    const a = { ...emptyProgress(), steps: { x: [0, 2] }, done: { x: '2026-12-24' }, days: ['2026-12-24'], quiz: { x: { solved: true, firstTry: true } } };
    const b = { ...emptyProgress(), name: 'B', steps: { x: [1], y: [0] }, done: { x: '2026-12-23' }, days: ['2026-12-23'], quiz: { x: { solved: false, firstTry: false } } };
    expect(mergeProgress(a, b)).toMatchObject({ name: 'B', steps: { x: [0, 1, 2], y: [0] }, done: { x: '2026-12-23' }, days: ['2026-12-23', '2026-12-24'], quiz: { x: { solved: true, firstTry: true } } });
  });
});

describe('Haustier', () => {
  const pet = { name: 'Mia', coat: 'nacht' as const, item: 0, fed: 0, along: true };
  it('frisst nur verdiente Fische und wird dabei zutraulicher', () => {
    let p = winBoss({ ...finishTask(ready(), task, now), pet }, 1, now);
    expect(fishLeft(p)).toBe(3);
    for (let i = 0; i < 5; i++) p = feedPet(p);
    expect(p.pet!.fed).toBe(3);
    expect(friendship(p.pet!)).toBe(1);
    expect(feedPet(emptyProgress())).toEqual(emptyProgress());
  });
  it('überlebt Speichern und Laden, kaputte Angaben werden ersetzt', () => {
    const p = { ...emptyProgress(), pet: { ...pet, item: 2, fed: 4, along: false } };
    expect(parseProgress(JSON.parse(JSON.stringify(p)))).toEqual(p);
    expect(parseProgress({ version: 1, course: 2, pet: { name: '  ', coat: 'toString', item: 99, fed: -1 } })!.pet).toEqual({ name: 'Pixel', coat: 'honig', item: 0, fed: 0, along: true });
    expect(parseProgress({ version: 1, course: 2 })!.pet).toBeNull();
  });
  it('bleibt beim Vereinen zweier Geräte erhalten', () => {
    const here = { ...emptyProgress(), pet: { ...pet, fed: 2 } };
    expect(mergeProgress(emptyProgress(), here).pet).toEqual(here.pet);
    expect(mergeProgress(here, { ...here, pet: { ...pet, name: 'Alt', fed: 5 } }).pet).toEqual({ ...pet, fed: 5 });
  });
});

describe('Eigene Figur', () => {
  it('überlebt Speichern und Laden, unbekannte Teile fallen zurück', () => {
    const p = changeLook(emptyProgress(), { hair: 'lang', jewels: ['kette', 'brille'] });
    expect(parseProgress(JSON.parse(JSON.stringify(p)))).toEqual(p);
    expect(parseProgress({ version: 1, course: 2, look: { hair: 'toString', skin: 'braun', jewels: ['kette', 'kette', 4, 'valueOf'] } })!.look).toEqual({ ...FIRST_LOOK, skin: 'braun', jewels: ['kette'] });
    expect(parseProgress({ version: 1, course: 2 })!.look).toBeNull();
  });
  it('trägt nur eine Brille und bekommt Hüte für geschaffte Aufgaben', () => {
    expect(toggleJewel(['kette', 'brille'], 'sonnenbrille')).toEqual(['kette', 'sonnenbrille']);
    expect(toggleJewel(['kette'], 'kette')).toEqual([]);
    const done = Object.fromEntries(Array.from({ length: 5 }, (_, i) => [`x${i}`, '2026']));
    expect(ownsHat(emptyProgress(), 'kopfhoerer')).toBe(false);
    expect(ownsHat({ ...emptyProgress(), done }, 'kopfhoerer')).toBe(true);
    expect(ownsHat({ ...emptyProgress(), done }, 'helm')).toBe(false);
  });
  it('bleibt beim Vereinen zweier Geräte erhalten', () => {
    const p = changeLook(emptyProgress(), { hair: 'bob' });
    expect(mergeProgress(emptyProgress(), p).look).toEqual(p.look);
  });
});

describe('Ton', () => {
  it('merkt sich Lautstärken und weist unmögliche ab', () => {
    const p = changeAudio(emptyProgress(), { music: 20 });
    expect(parseProgress(JSON.parse(JSON.stringify(p)))!.audio).toEqual({ ...FIRST_AUDIO, music: 20 });
    expect(parseProgress({ version: 1, course: 2, audio: { on: true, music: 900, effects: 'laut' } })!.audio).toEqual(FIRST_AUDIO);
  });
  it('übernimmt den alten Schalter und fragt sonst zuerst', () => {
    expect(parseProgress({ version: 1, course: 2, sound: true })!.audio).toEqual(FIRST_AUDIO);
    expect(parseProgress({ version: 1, course: 2, sound: false })!.audio).toBeNull();
  });
  it('behält beim Vereinen die Einstellung dieses Geräts', () => {
    const quiet = changeAudio(emptyProgress(), { on: false });
    expect(mergeProgress(quiet, changeAudio(emptyProgress(), {})).audio).toEqual(quiet.audio);
    expect(mergeProgress(emptyProgress(), quiet).audio).toEqual(quiet.audio);
  });
});
