/** Die sechs Welten auf der Karte. Alle Masse in Pixeln auf der Karte (1280 × 744). */
export interface World {
  nr: number; name: string; goal: string;
  /** Aufgaben in der Reihenfolge des Wegs. Leer: Die Welt ist noch nicht gebaut. */
  tasks: string[];
  /** Punkte auf der Insel, einer pro Aufgabe und zuletzt der Boss */
  spots: [number, number][];
  label: [number, number];
  boss?: string;
}
export const MAP = { width: 1280, height: 744 };

export const WORLDS: World[] = [
  { nr: 1, name: 'Aufwärmen', goal: 'Vier kleine Programme zeigen dir, was du für Pong brauchst.', tasks: ['0-1', '0-2', '0-3', '0-4'], boss: 'Der Tippfehler',
    spots: [[84, 568], [146, 618], [214, 606], [262, 552], [250, 484]], label: [168, 420] },
  { nr: 2, name: 'Das Feld steht', goal: 'Dein Spielfeld erscheint im Browser.', tasks: [], spots: [], label: [395, 122] },
  { nr: 3, name: 'Der Ball fliegt', goal: 'Der Ball bewegt sich und prallt ab.', tasks: [], spots: [], label: [640, 716] },
  { nr: 4, name: 'Zu zweit spielen', goal: 'Zwei Personen spielen gegeneinander.', tasks: [], spots: [], label: [832, 392] },
  { nr: 5, name: 'Das ganze Spiel', goal: 'Menü, Computergegner und Einstellungen kommen dazu.', tasks: [], spots: [], label: [1040, 700] },
  { nr: 6, name: 'Meisterprüfung', goal: 'Du testest dein Spiel und erklärst es.', tasks: [], spots: [], label: [1166, 346] },
];

export const worldOf = (task: string) => WORLDS.find((w) => w.tasks.includes(task));
/** Welt 1 ist immer offen, jede weitere nach dem Boss davor. */
export const worldOpen = (nr: number, boss: Record<string, string>) => nr === 1 || !!boss[nr - 1];
