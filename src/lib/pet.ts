import type { Point } from './worlds';

/** Was gerade passiert ist. Alle sichtbaren Haustiere der Seite reagieren darauf. */
export type PetEvent = 'step' | 'right' | 'wrong' | 'tip' | 'solution' | 'finish' | 'fish' | 'stroke';
const EVENT = 'pong-quest-haustier';

export const tellPet = (what: PetEvent) => { window.dispatchEvent(new CustomEvent(EVENT, { detail: what })); };
export function onPet(cb: (what: PetEvent) => void) {
  const listen = (e: Event) => cb((e as CustomEvent<PetEvent>).detail);
  window.addEventListener(EVENT, listen);
  return () => window.removeEventListener(EVENT, listen);
}

/** Sprüche in den Aufgaben. Sie loben den Fortschritt und drängen nie. */
export const LINES: Record<PetEvent, string[]> = {
  step: ['Miau! Ein Schritt weiter.', 'Das hast du gebaut!', 'Pfote drauf!', 'Weiter so!'],
  right: ['Genau!', 'Miau, richtig!', 'Du kannst das.'],
  wrong: ['Fast. Schau nochmals hin.', 'Hm, etwas anderes?', 'Macht nichts, probier weiter.'],
  tip: ['Gute Idee, ein Tipp hilft.', 'Lass uns zusammen schauen.'],
  solution: ['Lies sie Zeile für Zeile.', 'Tippe sie selbst ab, dann bleibt sie.'],
  finish: ['Eingebaut! Purrr.'],
  fish: ['Mjam!'],
  stroke: ['Purrr.', 'Mrrr …', 'Miau!'],
};

/** Mögliche Plätze neben der Figur: linke obere Ecke des Tiers (40 × 50), gemessen ab der Mitte des Punkts */
const SEATS: Point[] = [[-62, -74], [22, -74], [-72, -30], [32, -30]];
/** Wählt auf der Karte den Platz, an dem das Haustier die anderen Punkte am wenigsten verdeckt. */
export function petSeat([x, y]: Point, stops: Point[]): Point {
  const overlap = ([dx, dy]: Point) => stops.reduce((sum, [sx, sy]) => {
    if (sx === x && sy === y) return sum;
    const w = Math.min(sx + 28, x + dx + 40) - Math.max(sx - 28, x + dx);
    const h = Math.min(sy + 28, y + dy + 50) - Math.max(sy - 28, y + dy);
    return sum + Math.max(0, w) * Math.max(0, h);
  }, 0);
  const best = SEATS.reduce((a, b) => (overlap(b) < overlap(a) ? b : a));
  return [x + best[0], y + best[1]];
}
