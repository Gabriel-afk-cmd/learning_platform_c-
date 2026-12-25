import type { Progress } from './progress';

/** Punkt auf der Karte: x, y */
export type Point = [number, number];
/** Die sechs Welten auf der Karte. Alle Masse in Pixeln auf der Karte (1280 × 744). */
export interface World {
  nr: number; name: string; goal: string;
  /** Hinweis bei der ersten Aufgabe, HTML erlaubt */
  tip: string;
  /** Aufgaben in der Reihenfolge des Wegs. Diese Liste bestimmt die Reihenfolge im ganzen Kurs. */
  tasks: string[];
  /** Punkte auf der Insel, einer pro Aufgabe und zuletzt der Boss. Den Weg dazwischen zeichnet tools/karte.py. */
  spots: [number, number][];
  label: [number, number];
  boss: string;
  /** Einleitung auf der Bossseite */
  taunt: string;
}
export const MAP = { width: 1280, height: 744 };
/** Die Kinoinsel im Meer: linke obere Ecke und Grösse von kino.png */
export const KINO = { x: 0, y: 192, width: 208, height: 200 };
/** Die kleinen Kinos auf den Inseln: linke obere Ecke pro Welt, und die Grösse von kino-klein.png */
export const KINOS: Point[] = [[130, 508], [418, 220], [588, 508], [788, 294], [996, 454], [1022, 122]];
export const KINO_SMALL = { width: 88, height: 80 };

export const WORLDS: World[] = [
  { nr: 1, name: 'Aufwärmen', goal: 'Vier kleine Programme zeigen dir, was du für Pong brauchst.',
    tip: 'Tippe den Code selbst ab, statt ihn zu kopieren. So merkst du dir die Schreibweise viel schneller.',
    tasks: ['0-1', '0-2', '0-3', '0-4'], spots: [[84, 568], [146, 618], [214, 606], [262, 552], [250, 484]], label: [168, 420],
    boss: 'Der Tippfehler', taunt: 'Er schleicht sich in jeden Code ein.' },
  { nr: 2, name: 'Das Feld steht', goal: 'Dein Spielfeld erscheint im Browser.',
    tip: 'Du brauchst noch nichts über Webseiten zu wissen. Neue Wörter kannst du bei jedem Schritt nachlesen.',
    tasks: ['1-2', '3-6', '1-3', '1-1'], spots: [[320, 328], [272, 268], [336, 224], [394, 284], [458, 326]], label: [395, 122],
    boss: 'Der Pixelfresser', taunt: 'Er frisst alles, was keine Grösse und keinen Platz hat.' },
  { nr: 3, name: 'Der Ball fliegt', goal: 'Der Ball bewegt sich und prallt ab.',
    tip: 'Hier entstehen viele kleine Klassen. Zu sehen ist der Ball in der zweitletzten Aufgabe, dafür fliegt er dann richtig.',
    tasks: ['2-1', '2-2', '3-1', '3-3', '2-3', '3-2', '1-5'],
    spots: [[536, 472], [496, 528], [528, 588], [592, 612], [656, 620], [720, 592], [752, 536], [712, 464]], label: [640, 716],
    boss: 'Der Doppelwecker', taunt: 'Er lässt zwei Timer gleichzeitig laufen und bringt jedes Spiel durcheinander.' },
  { nr: 4, name: 'Zu zweit spielen', goal: 'Zwei Personen spielen gegeneinander.',
    tip: 'Ab jetzt kannst du nach fast jedem Schritt etwas ausprobieren. Hol dir für den Schluss jemanden zum Mitspielen.',
    tasks: ['3-4', '2-7', '2-4', '1-4'], spots: [[760, 316], [728, 248], [796, 262], [856, 264], [904, 312]], label: [826, 98],
    boss: 'Der Klebeball', taunt: 'Er klebt an jedem Schläger und lässt nicht mehr los.' },
  { nr: 5, name: 'Das ganze Spiel', goal: 'Menü, Computergegner und Einstellungen kommen dazu.',
    tip: 'Wenn es zu viel wird, nimm zuerst die einfachen Varianten auf der Seite «Hilfe».',
    tasks: ['4-1', '2-5', '4-2'], spots: [[960, 528], [1016, 568], [1080, 560], [1128, 504]], label: [1040, 700],
    boss: 'Der Blechkopf', taunt: 'Er folgt jedem Ball, aber er ist eine Spur zu langsam.' },
  { nr: 6, name: 'Meisterprüfung', goal: 'Du testest dein Spiel und erklärst es.',
    tip: 'Neuer Code kommt fast keiner mehr dazu. Jetzt zeigst du, dass du dein Spiel verstehst.',
    tasks: ['2-6', '4-3', '4-4', '4-5'], spots: [[1144, 280], [1072, 236], [1140, 216], [1212, 236], [1160, 152]], label: [1166, 40],
    boss: 'Der Endgegner', taunt: 'Er stellt Fragen aus allen sechs Welten.' },
];

export const worldOf = (task: string) => WORLDS.find((w) => w.tasks.includes(task))!;
/** Die Welt, in der es weitergeht. Ist alles geschafft, bleibt es bei der letzten. */
export const worldNow = (p: Pick<Progress, 'boss' | 'done'>) =>
  (WORLDS.find((w) => !p.boss[w.nr] || w.tasks.some((t) => !p.done[t])) ?? WORLDS[WORLDS.length - 1]).nr;
/** Welt 1 ist immer offen, jede weitere nach dem Boss davor oder wenn dort schon etwas geschafft ist. */
export const worldOpen = (nr: number, p: Pick<Progress, 'boss' | 'done'>) =>
  nr === 1 || !!p.boss[nr - 1] || WORLDS.some((w) => w.nr >= nr && w.tasks.some((t) => p.done[t]));
