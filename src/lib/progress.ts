import { CHOICES, FIRST_LOOK, HATS, JEWELS, type Look } from './hero-art';
import { COATS, ITEMS, type Coat } from './pet-art';

/**
 * Fortschritt, Punkte und Abzeichen.
 * Gespeichert wird nur, was die Person getan hat. Punkte, Abzeichen und Spielteile
 * werden daraus berechnet, damit sie nie widersprüchlich sein können.
 */
export interface TaskMeta { id: string; title: string; world: number; hours: number; steps: number }

export interface Progress {
  version: 1;
  /** Fassung des Kurses, zu der die Schritte gehören. Ältere Stände rechnet `toSixWorlds` um. */
  course: 2;
  name: string;
  /** `null`, solange noch niemand gewählt hat, ob mit oder ohne Ton gespielt wird */
  audio: Audio | null;
  steps: Record<string, number[]>;
  quiz: Record<string, { solved: boolean; firstTry: boolean }>;
  done: Record<string, string>;
  theory: Record<string, string>;
  /** Gewonnene Bossrunden, nach Nummer der Welt */
  boss: Record<string, string>;
  /** Lerntage als JJJJ-MM-TT, aufsteigend */
  days: string[];
  pet: Pet | null;
  /** Aussehen der eigenen Figur. `null`, solange nichts angepasst wurde. */
  look: Look | null;
}

/** Lautstärken von 0 bis 100 */
export interface Audio { on: boolean; music: number; effects: number }
export const FIRST_AUDIO: Audio = { on: true, music: 60, effects: 75 };

/** Das Haustier. Verfügbare Fische, Freundschaft und Fundstücke werden berechnet, siehe `fishLeft`, `friendship` und `ownsItem`. */
export interface Pet {
  name: string;
  coat: Coat;
  /** Getragenes Fundstück: Nummer der Welt, 0 für keines */
  item: number;
  /** Bisher verfütterte Fische */
  fed: number;
  /** Sitzt es in Aufgaben und Bossrunden daneben? */
  along: boolean;
}
export const PET_NAME = 'Pixel';

export const POINTS = { perHour: 100, firstTry: 25, topic: 10, boss: 50 };

export const emptyProgress = (): Progress => ({
  version: 1, course: 2, name: '', audio: null, steps: {}, quiz: {}, done: {}, theory: {}, boss: {}, days: [], pet: null, look: null,
});

export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Liest gespeicherte Daten, aus dem Browser oder vom Server. Unbrauchbare Teile fallen weg. */
export function parseProgress(raw: unknown): Progress | null {
  if (!isRecord(raw) || raw.version !== 1) return null;
  const p = emptyProgress();
  const strings = (v: unknown) =>
    Object.fromEntries(Object.entries(isRecord(v) ? v : {}).filter((e): e is [string, string] => typeof e[1] === 'string'));
  if (typeof raw.name === 'string') p.name = raw.name.slice(0, 20);
  p.audio = parseAudio(raw.audio) ?? (raw.sound === true ? FIRST_AUDIO : null); // `sound` hiess der Schalter früher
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
  p.pet = parsePet(raw.pet);
  p.look = parseLook(raw.look);
  return raw.course === 2 ? p : toSixWorlds(p);
}

function parseAudio(raw: unknown): Audio | null {
  if (!isRecord(raw)) return null;
  const level = (v: unknown, other: number) => (typeof v === 'number' && v >= 0 && v <= 100 ? v : other);
  return { on: raw.on === true, music: level(raw.music, FIRST_AUDIO.music), effects: level(raw.effects, FIRST_AUDIO.effects) };
}
export const changeAudio = (p: Progress, change: Partial<Audio>): Progress => ({ ...p, audio: { ...(p.audio ?? FIRST_AUDIO), ...change } });
function parsePet(raw: unknown): Pet | null {
  if (!isRecord(raw)) return null;
  const count = (v: unknown) => (Number.isInteger(v) && (v as number) > 0 ? (v as number) : 0);
  const item = count(raw.item);
  return {
    name: petName(typeof raw.name === 'string' ? raw.name : ''),
    coat: typeof raw.coat === 'string' && Object.hasOwn(COATS, raw.coat) ? (raw.coat as Coat) : 'honig',
    item: item <= ITEMS.length ? item : 0, fed: count(raw.fed), along: raw.along !== false,
  };
}
/** Unbekannte Angaben fallen auf das erste Aussehen zurück. */
function parseLook(raw: unknown): Look | null {
  if (!isRecord(raw)) return null;
  const picks = Object.entries(CHOICES).map(([key, list]) => [key, typeof raw[key] === 'string' && Object.hasOwn(list, raw[key]) ? raw[key] : FIRST_LOOK[key as keyof Look]]);
  const jewels = Array.isArray(raw.jewels) ? [...new Set(raw.jewels)].filter((id) => typeof id === 'string' && Object.hasOwn(JEWELS, id)) : [];
  return { ...(Object.fromEntries(picks) as Look), jewels: jewels as Look['jewels'] };
}
export const changeLook = (p: Progress, change: Partial<Look>): Progress => ({ ...p, look: { ...(p.look ?? FIRST_LOOK), ...change } });
/** Besondere Hüte liegen erst nach so vielen Aufgaben im Schrank. */
export const hatNeeds = (id: Look['hat']): number => (HATS[id] as { tasks?: number }).tasks ?? 0;
export const ownsHat = (p: Progress, id: Look['hat']) => Object.keys(p.done).length >= hatNeeds(id);
export const petName = (name: string) => name.trim().slice(0, 14) || PET_NAME;

/** Schritte, die beim Umbau auf sechs Welten in eine andere Aufgabe gewandert sind: alt nach neu */
const MOVED: Record<string, string[]> = {
  '1-2': ['1-2:0', '1-2:1', '1-1:2'],
  '1-1': ['1-1:0', '1-1:1', ''],
  '2-3': ['2-3:0', '3-4:0', '2-3:1', '2-7:0 2-7:1'],
  '2-5': ['2-5:0', '2-5:2'],
  '2-6': ['2-6:0', '2-6:1', '2-6:2', '2-6:4'],
  '3-2': ['3-2:0', '3-2:1', '2-4:2', '3-2:3'],
  '3-3': ['3-3:0', '3-6:0 3-3:1', '3-6:1', '3-6:2 3-3:2 3-3:3', '3-2:2'],
  '3-4': ['3-4:1', '3-4:2', '3-4:3'],
  '3-5': ['', '', '2-6:3'],
  '4-2': ['2-5:1', '4-2:0', '4-2:1', '4-2:2'],
};
/** Aufgaben, die geteilt wurden: Wer die alte geschafft hat, hat beide neuen geschafft. */
const SPLIT = { '2-3': '2-7', '3-3': '3-6' };

/** Spielstände aus der Zeit mit fünf Levels. Nichts Geschafftes geht verloren. */
function toSixWorlds(p: Progress): Progress {
  const steps: Record<string, number[]> = {};
  const add = (id: string, n: number) => { if (!steps[id]?.includes(n)) steps[id] = [...(steps[id] ?? []), n].sort((a, b) => a - b); };
  for (const [id, list] of Object.entries(p.steps)) {
    for (const n of list) {
      if (!MOVED[id]) add(id, n);
      else for (const to of (MOVED[id][n] ?? '').split(' ').filter(Boolean)) { const [task, step] = to.split(':'); add(task, Number(step)); }
    }
  }
  const done = { ...p.done };
  const quiz = { ...p.quiz };
  for (const [from, to] of Object.entries(SPLIT)) {
    if (done[from] && !done[to]) { done[to] = done[from]; if (quiz[from]) quiz[to] = quiz[from]; }
  }
  return { ...p, steps, done, quiz };
}

/** Vereint zwei Spielstände, zum Beispiel von zwei Geräten. Nichts Geschafftes geht verloren. */
export function mergeProgress(mine: Progress, theirs: Progress): Progress {
  const early = (a: Record<string, string>, b: Record<string, string>) => {
    const out = { ...b };
    for (const [k, v] of Object.entries(a)) if (!out[k] || v < out[k]) out[k] = v;
    return out;
  };
  const steps = { ...theirs.steps };
  for (const [id, list] of Object.entries(mine.steps)) steps[id] = [...new Set([...(steps[id] ?? []), ...list])].sort((a, b) => a - b);
  const quiz = { ...theirs.quiz };
  for (const [id, q] of Object.entries(mine.quiz)) if (!quiz[id]?.solved) quiz[id] = q;
  return {
    ...mine, name: mine.name || theirs.name, steps, quiz,
    done: early(mine.done, theirs.done), theory: early(mine.theory, theirs.theory), boss: early(mine.boss, theirs.boss),
    days: [...new Set([...mine.days, ...theirs.days])].sort(),
    pet: mine.pet && theirs.pet ? { ...mine.pet, fed: Math.max(mine.pet.fed, theirs.pet.fed) } : mine.pet ?? theirs.pet,
    look: mine.look ?? theirs.look,
    audio: mine.audio ?? theirs.audio,
  };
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

/** Eine Aufgabe bringt einen Fisch, ein Boss zwei. */
export const FISH = { task: 1, boss: 2 };
export const fishLeft = (p: Progress) =>
  Math.max(0, Object.keys(p.done).length * FISH.task + Object.keys(p.boss).length * FISH.boss - (p.pet?.fed ?? 0));

export function feedPet(p: Progress): Progress {
  return p.pet && fishLeft(p) > 0 ? { ...p, pet: { ...p.pet, fed: p.pet.fed + 1 } } : p;
}
export const changePet = (p: Progress, change: Partial<Pet>): Progress => (p.pet ? { ...p, pet: { ...p.pet, ...change } } : p);
export const ownsItem = (p: Progress, item: number) => !!p.boss[item];

/** Stufen der Freundschaft nach verfütterten Fischen. Im ganzen Kurs gibt es 38. */
export const FRIENDSHIP = [
  { from: 0, name: 'Neugierig', trick: null },
  { from: 2, name: 'Zutraulich', trick: { id: 'sprung', name: 'Hochspringen' } },
  { from: 8, name: 'Gute Freunde', trick: { id: 'rolle', name: 'Purzelbaum' } },
  { from: 18, name: 'Beste Freunde', trick: { id: 'ball', name: 'Pong spielen' } },
  { from: 32, name: 'Unzertrennlich', trick: { id: 'tanz', name: 'Siegestanz' } },
] as const;
export const friendship = (pet: Pet) => FRIENDSHIP.reduce((n, s, i) => (pet.fed >= s.from ? i : n), 0);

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

/** Teile des Spiels unter «Mein Pong», in der Reihenfolge des Kurses. Jede Aufgabe bringt genau ein Teil. */
export const PARTS = [
  { id: 'power', task: '0-1', name: 'Strom', text: 'Der Bildschirm geht an und sagt Hallo.' },
  { id: 'bars', task: '0-2', name: 'Farben', text: 'Fünf Farbbalken leuchten auf.' },
  { id: 'title', task: '0-3', name: 'Titel', text: 'Der Schriftzug PONG erscheint.' },
  { id: 'stars', task: '0-4', name: 'Sterne', text: 'Eine ganze Liste von Sternen im Hintergrund.' },
  { id: 'tube', task: '1-2', name: 'Bildröhre', text: 'Feine Zeilen wie bei einem alten Fernseher.' },
  { id: 'border', task: '3-6', name: 'Wände', text: 'Oben und unten bekommt das Feld eine Wand.' },
  { id: 'field', task: '1-3', name: 'Mittellinie', text: 'Das Feld ist in zwei Seiten geteilt.' },
  { id: 'plan', task: '1-1', name: 'Umrisse', text: 'Ball und Schläger sind als Plan eingezeichnet.' },
  { id: 'figures', task: '2-1', name: 'Ball und Schläger', text: 'Aus den Umrissen werden echte Figuren.' },
  { id: 'serve', task: '2-2', name: 'Anstoss', text: 'Der Ball startet aus der Mitte.' },
  { id: 'names', task: '3-1', name: 'Namen', text: 'Auf dem Feld steht, wer spielt.' },
  { id: 'glow', task: '3-3', name: 'Leuchten', text: 'Alles auf dem Feld leuchtet.' },
  { id: 'bounce', task: '2-3', name: 'Abprallen', text: 'Der Ball prallt an allen vier Seiten ab.' },
  { id: 'trail', task: '3-2', name: 'Ballspur', text: 'Der Ball zieht eine Spur hinter sich her.' },
  { id: 'path', task: '1-5', name: 'Flugbahn', text: 'Du siehst, wohin der Ball fliegen wird.' },
  { id: 'keys', task: '3-4', name: 'Steuerung', text: 'Beide Schläger lassen sich bewegen, links und rechts.' },
  { id: 'flash', task: '2-7', name: 'Treffer', text: 'Die Schläger halten den Ball auf und blitzen dabei.' },
  { id: 'score', task: '2-4', name: 'Punkte', text: 'Tore werden gezählt, und jemand kann gewinnen.' },
  { id: 'rally', task: '1-4', name: 'Ballwechsel', text: 'Das Spiel zählt, wie oft ihr den Ball zurückspielt.' },
  { id: 'menu', task: '4-1', name: 'Menü', text: 'Dein Pong bekommt ein richtiges Startmenü.' },
  { id: 'computer', task: '2-5', name: 'Computergegner', text: 'Du wählst 1 oder 2 Spieler. Allein spielst du gegen den Computer.' },
  { id: 'options', task: '4-2', name: 'Einstellungen', text: 'Du wählst Tempo und Punkte bis zum Sieg.' },
  { id: 'spin', task: '2-6', name: 'Winkel', text: 'Triffst du am Rand des Schlägers, fliegt der Ball steiler.' },
  { id: 'pause', task: '4-3', name: 'Pausentaste', text: 'Mit P hältst du das Spiel an.' },
  { id: 'themes', task: '4-4', name: 'Farbwelten', text: 'Du wählst, wie dein Pong aussieht.' },
  { id: 'fireworks', task: '4-5', name: 'Feuerwerk', text: 'Nach dem Sieg wird gefeiert.' },
] as const;

export type PartId = (typeof PARTS)[number]['id'];
export const unlockedParts = (p: Progress): PartId[] => PARTS.filter((x) => p.done[x.task]).map((x) => x.id);

export interface Badge { id: string; name: string; text: string; earned: (p: Progress, tasks: TaskMeta[], topicCount: number) => boolean }

const boss = (world: number, name: string, text: string): Badge => ({ id: `boss${world}`, name, text, earned: (p) => !!p.boss[world] });

export const BADGES: Badge[] = [
  { id: 'start', name: 'Münze eingeworfen', text: 'Erste Aufgabe geschafft', earned: (p, t) => t.some((x) => p.done[x.id]) },
  { id: 'day0', name: 'Aufgewärmt', text: 'Alle Aufgaben in Welt 1 geschafft', earned: (p, t) => t.some((x) => x.world === 1) && t.every((x) => x.world !== 1 || p.done[x.id]) },
  { id: 'class', name: 'Baumeister', text: 'Erste eigene Klassen gebaut', earned: (p) => !!p.done['2-1'] },
  { id: 'ball', name: 'Er fliegt!', text: 'Der Ball bewegt sich im Browser', earned: (p) => !!p.done['3-2'] },
  boss(1, 'Fehlerfrei', 'Den Tippfehler besiegt'),
  boss(2, 'Feldmeister', 'Den Pixelfresser besiegt'),
  boss(3, 'Taktgeber', 'Den Doppelwecker besiegt'),
  boss(4, 'Schiedsrichter', 'Den Klebeball besiegt'),
  boss(5, 'Regie', 'Den Blechkopf besiegt'),
  boss(6, 'Pong-Profi', 'Den Endgegner besiegt'),
  { id: 'sharp', name: 'Volltreffer', text: '5 Tests beim ersten Versuch gelöst', earned: (p) => Object.values(p.quiz).filter((q) => q.firstTry).length >= 5 },
  { id: 'streak', name: 'Dranbleiber', text: 'An 3 Tagen gelernt', earned: (p) => p.days.length >= 3 },
  { id: 'web', name: 'Webwerkstatt', text: 'Alle Übungen zu HTML und CSS gelöst', earned: (p) => LAB_TOPICS.every((id) => p.theory[id]) },
  { id: 'theory', name: 'Nachschlagewerk', text: 'Alle Theorie-Themen verstanden', earned: (p, _t, n) => n > 0 && Object.keys(p.theory).length >= n },
];
