/** Ein Pixelbild aus Text: x, y und Zeilen. Ein Zeichen ist ein Pixel, ein Punkt ist leer. */
export type Layer = [x: number, y: number, rows: string];
export interface Run { x: number; y: number; w: number; c: string }

/** Fasst waagrechte Stücke gleicher Farbe zusammen, sonst entstehen Fugen zwischen den Pixeln. */
export function runs([x, y, rows]: Layer, fill: Record<string, string>): Run[] {
  return rows.split('\n').flatMap((row, i) => [...row.matchAll(/([^.])\1*/g)].map((m) => ({ x: x + m.index, y: y + i, w: m[0].length, c: fill[m[1]] })));
}
