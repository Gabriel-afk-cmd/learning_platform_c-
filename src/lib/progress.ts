/**
 * Fortschritt, Punkte und Abzeichen.
 * Gespeichert wird nur, was die Person getan hat. Punkte, Abzeichen und Spielteile
 * werden daraus berechnet, damit sie nie widersprüchlich sein können.
 */
export interface TaskMeta { id: string; title: string; day: number; hours: number; steps: number }

export interface Progress {
  version: 1;
  name: string;
  sound: boolean;
  steps: Record<string, number[]>;
  quiz: Record<string, { solved: boolean; firstTry: boolean }>;
  done: Record<string, string>;
  theory: Record<string, string>;
  /** Gewonnene Bossrunden, nach Nummer der Welt */
  boss: Record<string, string>;
  /** Lerntage als JJJJ-MM-TT, aufsteigend */
  days: string[];
}

export const POINTS = { perHour: 100, firstTry: 25, topic: 10, boss: 50 };

export const emptyProgress = (): Progress => ({
  version: 1, name: '', sound: false, steps: {}, quiz: {}, done: {}, theory: {}, boss: {}, days: [],
});

export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Liest gespeicherte oder importierte Daten. Unbrauchbare Teile fallen weg. */
export function parseProgress(raw: unknown): Progress | null {
  if (!isRecord(raw) || raw.version !== 1) return null;
  const p = emptyProgress();
  const strings = (v: unknown) =>
    Object.fromEntries(Object.entries(isRecord(v) ? v : {}).filter((e): e is [string, string] => typeof e[1] === 'string'));
  if (typeof raw.name === 'string') p.name = raw.name.slice(0, 20);
  p.sound = raw.sound === true;
  p.done = strings(raw.done);
  p.theory = strings(raw.theory);
  p.boss = strings(raw.boss);
  for (const [id, v] of Object.entries(isRecord(raw.steps) ? raw.steps : {})) {
    if (Array.isArray(v)) p.steps[id] = v.filter((n): n is number => Number.isInteger(n));
  }
  for (const [id, v] of Object.entries(isRecord(raw.quiz) ? raw.quiz : {})) {
    if (isRecord(v)) p.quiz[id] = { solved: v.solved === true, firstTry: v.firstTry === true };
  }
  if (Array.isArray(raw.days)) {
    p.days = [...new Set(raw.days.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d)))].sort();
  }
  return p;
}

export function touchDay(p: Progress, now: Date): Progress {
  const key = dayKey(now);
  return p.days.includes(key) ? p : { ...p, days: [...p.days, key].sort() };
}

export function toggleStep(p: Progress, id: string, step: number, now: Date): Progress {
  const cur = p.steps[id] ?? [];
  const next = cur.includes(step) ? cur.filter((s) => s !== step) : [...cur, step].sort((a, b) => a - b);
  return touchDay({ ...p, steps: { ...p.steps, [id]: next } }, now);
}

export function solveQuiz(p: Progress, id: string, firstTry: boolean, now: Date): Progress {
  if (p.quiz[id]?.solved) return p;
  return touchDay({ ...p, quiz: { ...p.quiz, [id]: { solved: true, firstTry } } }, now);
}

export function canFinish(p: Progress, t: TaskMeta): boolean {
  return new Set(p.steps[t.id] ?? []).size >= t.steps && p.quiz[t.id]?.solved === true;
}

/** Wie weit eine Aufgabe ist, von 0 bis 1. Der Test zählt wie ein Schritt. */
export function taskShare(p: Progress, t: TaskMeta): number {
  if (p.done[t.id]) return 1;
  return (new Set(p.steps[t.id] ?? []).size + (p.quiz[t.id]?.solved ? 1 : 0)) / (t.steps + 1);
}

export function finishTask(p: Progress, t: TaskMeta, now: Date): Progress {
  if (p.done[t.id] || !canFinish(p, t)) return p;
  return touchDay({ ...p, done: { ...p.done, [t.id]: now.toISOString() } }, now);
}

export function toggleTopic(p: Progress, id: string, now: Date): Progress {
  const theory = { ...p.theory };
  if (theory[id]) delete theory[id];
  else theory[id] = now.toISOString();
  return touchDay({ ...p, theory }, now);
}

export function winBoss(p: Progress, world: number, now: Date): Progress {
  if (p.boss[world]) return p;
  return touchDay({ ...p, boss: { ...p.boss, [world]: now.toISOString() } }, now);
}

/** Themen mit Übung. Der Test vergleicht die Liste mit den Dateien in src/content/theory. */
export const LAB_TOPICS = ['bootstrap', 'css', 'formulare', 'html-elemente', 'html-klassen', 'layout', 'responsive', 'textformatierung'];

export interface MissionGoal { id: string; part: string; text: string; tasks: string[] }
export const goalDone = (p: Progress, g: MissionGoal) => g.tasks.filter((t) => p.done[t]).length;

export function taskPoints(p: Progress, t: TaskMeta): number {
  return t.hours * POINTS.perHour + (p.quiz[t.id]?.firstTry ? POINTS.firstTry : 0);
}

export function points(p: Progress, tasks: TaskMeta[]): number {
  const fromTasks = tasks.filter((t) => p.done[t.id]).reduce((sum, t) => sum + taskPoints(p, t), 0);
  return fromTasks + Object.keys(p.theory).length * POINTS.topic + Object.keys(p.boss).length * POINTS.boss;
}

const DAY = 86_400_000;
const toUtc = (key: string) => Date.parse(`${key}T00:00:00Z`);

/** Anzahl Lerntage in Folge. Ein einzelner ausgelassener Tag unterbricht die Serie nicht. */
export function streak(p: Progress, now: Date): number {
  let last = toUtc(dayKey(now));
  let count = 0;
  for (const key of [...p.days].reverse()) {
    const day = toUtc(key);
    if (day > last) continue;
    if (last - day > 2 * DAY) break;
    count++;
    last = day;
  }
  return count;
}

export const nextTask = (p: Progress, tasks: TaskMeta[]) => tasks.find((t) => !p.done[t.id]);

/** Teile des Spiels auf der Startseite. Jede Aufgabe bringt genau ein Teil. */
export const PARTS = [
  { id: 'power', task: '0-1', name: 'Strom', text: 'Der Bildschirm geht an und sagt Hallo.' },
  { id: 'bars', task: '0-2', name: 'Farben', text: 'Fünf Farbbalken leuchten auf.' },
  { id: 'title', task: '0-3', name: 'Titel', text: 'Der Schriftzug PONG erscheint.' },
  { id: 'stars', task: '0-4', name: 'Sterne', text: 'Eine ganze Liste von Sternen im Hintergrund.' },
  { id: 'border', task: '1-1', name: 'Wände', text: 'Oben und unten bekommt das Feld eine Wand.' },
  { id: 'tube', task: '1-2', name: 'Bildröhre', text: 'Feine Zeilen wie bei einem alten Fernseher.' },
  { id: 'field', task: '1-3', name: 'Mittellinie', text: 'Das Feld ist in zwei Seiten geteilt.' },
  { id: 'plan', task: '1-4', name: 'Umrisse', text: 'Ball und Schläger sind als Plan eingezeichnet.' },
  { id: 'path', task: '1-5', name: 'Flugbahn', text: 'Du siehst, wohin der Ball fliegen wird.' },
  { id: 'glow', task: '1-6', name: 'Leuchten', text: 'Alles auf dem Feld leuchtet.' },
  { id: 'figures', task: '2-1', name: 'Ball und Schläger', text: 'Aus den Umrissen werden echte Figuren.' },
  { id: 'serve', task: '2-2', name: 'Anstoss', text: 'Der Ball startet aus der Mitte.' },
  { id: 'bounce', task: '2-3', name: 'Abprallen', text: 'Der Ball prallt an Wänden und Schlägern ab.' },
  { id: 'score', task: '2-4', name: 'Punkte', text: 'Tore werden gezählt.' },
  { id: 'computer', task: '2-5', name: 'Computergegner', text: 'Der rechte Schläger spielt mit.' },
  { id: 'trail', task: '2-6', name: 'Ballspur', text: 'Der Ball zieht eine Spur hinter sich her.' },
  { id: 'names', task: '3-1', name: 'Namen', text: 'Über den Punkten steht, wer spielt.' },
  { id: 'flash', task: '3-2', name: 'Blitz', text: 'Der Schläger blitzt auf, wenn er trifft.' },
  { id: 'spin', task: '3-3', name: 'Winkel', text: 'Triffst du am Rand des Schlägers, fliegt der Ball steiler.' },
  { id: 'keys', task: '3-4', name: 'Steuerung', text: 'Du steuerst den linken Schläger.' },
  { id: 'rally', task: '3-5', name: 'Ballwechsel', text: 'Das Spiel zählt, wie oft ihr den Ball zurückspielt.' },
  { id: 'menu', task: '4-1', name: 'Zwei Spieler', text: 'Du wählst 1 oder 2 Spieler, und jemand kann gewinnen.' },
  { id: 'options', task: '4-2', name: 'Einstellungen', text: 'Du wählst Tempo und Punkte bis zum Sieg.' },
  { id: 'pause', task: '4-3', name: 'Pausentaste', text: 'Mit P hältst du das Spiel an.' },
  { id: 'themes', task: '4-4', name: 'Farbwelten', text: 'Du wählst, wie dein Pong aussieht.' },
  { id: 'fireworks', task: '4-5', name: 'Feuerwerk', text: 'Nach dem Sieg wird gefeiert.' },
] as const;

export type PartId = (typeof PARTS)[number]['id'];
export const unlockedParts = (p: Progress): PartId[] => PARTS.filter((x) => p.done[x.task]).map((x) => x.id);

export interface Badge { id: string; name: string; text: string; earned: (p: Progress, tasks: TaskMeta[], topicCount: number) => boolean }

const dayDone = (day: number) => (p: Progress, tasks: TaskMeta[]) => {
  const own = tasks.filter((t) => t.day === day);
  return own.length > 0 && own.every((t) => p.done[t.id]);
};

export const BADGES: Badge[] = [
  { id: 'start', name: 'Münze eingeworfen', text: 'Erste Aufgabe geschafft', earned: (p, t) => t.some((x) => p.done[x.id]) },
  { id: 'day0', name: 'Aufgewärmt', text: 'Aufwärmen abgeschlossen', earned: dayDone(0) },
  { id: 'boss1', name: 'Fehlerfrei', text: 'Den Tippfehler besiegt', earned: (p) => !!p.boss['1'] },
  { id: 'class', name: 'Baumeister', text: 'Erste eigene Klassen gebaut', earned: (p) => !!p.done['2-1'] },
  { id: 'ball', name: 'Er fliegt!', text: 'Der Ball bewegt sich im Browser', earned: (p) => !!p.done['3-3'] },
  { id: 'day1', name: 'Architekt', text: 'Level 1 abgeschlossen', earned: dayDone(1) },
  { id: 'day2', name: 'Schiedsrichter', text: 'Level 2 abgeschlossen', earned: dayDone(2) },
  { id: 'day3', name: 'Regie', text: 'Level 3 abgeschlossen', earned: dayDone(3) },
  { id: 'day4', name: 'Pong-Profi', text: 'Level 4 abgeschlossen', earned: dayDone(4) },
  { id: 'sharp', name: 'Volltreffer', text: '5 Tests beim ersten Versuch gelöst', earned: (p) => Object.values(p.quiz).filter((q) => q.firstTry).length >= 5 },
  { id: 'streak', name: 'Dranbleiber', text: 'An 3 Tagen gelernt', earned: (p) => p.days.length >= 3 },
  { id: 'web', name: 'Webwerkstatt', text: 'Alle Übungen zu HTML und CSS gelöst', earned: (p) => LAB_TOPICS.every((id) => p.theory[id]) },
  { id: 'theory', name: 'Nachschlagewerk', text: 'Alle Theorie-Themen verstanden', earned: (p, _t, n) => n > 0 && Object.keys(p.theory).length >= n },
];
