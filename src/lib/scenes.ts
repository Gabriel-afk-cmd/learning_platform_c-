/** Bildtypen für Walkthroughs und Theorie. Koordinaten im Spielfeld: 800 × 500, wie im Kurs. */
export type Tone = 'view' | 'vm' | 'model';
type Point = [number, number];

export type Scene =
  | { type: 'court'; ball?: Point; ghost?: Point[]; v?: Point; left?: number; right?: number; leftDir?: number; rightDir?: number; score?: string; guides?: boolean; marks?: { x: number; y: number; t: string }[] }
  | { type: 'code'; file: string; lines: string[]; hi: number[] }
  | { type: 'flow'; nodes: { t: string; sub?: string; c: Tone }[]; active: number; labels: string[] }
  | { type: 'window'; url: string; view: 'titel' | 'menu'; title?: string; text?: string; buttons?: string[]; selected?: number }
  | { type: 'table'; head: string[]; rows: string[][]; hi?: number }
  | { type: 'list'; title: string; items: string[] }
  | { type: 'keys'; pressed: string[]; note: string }
  | { type: 'uml'; boxes: { name: string; attrs: string[]; methods: string[]; c: Tone; hi?: string }[]; labels: string[] }
  | { type: 'blueprint'; name: string; props: string[]; objects: { t: string; v: string; c: Tone }[] }
  | { type: 'boxes'; items: { name: string; kind: string; value: string }[] }
  | { type: 'branch'; cond: string; yes: string; no: string }
  | { type: 'tree'; root: string; items: { t: string; kids: string[]; c: Tone }[] };

export interface Slide { text: string; scene: Scene }
export interface Question { q: string; code?: string; fixed?: boolean; options: { t: string; ok?: boolean; why: string }[] }
export interface Check { t: string; sel: string; count?: number; prop?: string; is?: string; not?: string[]; at?: number; linked?: boolean }
export interface LabData { task: string; start: string; solution: string; bootstrap?: boolean; widths?: boolean; checks: Check[] }

/** Kleine Experimente unter «Schauen», gebaut in src/components/experiments */
export const EXPERIMENTS = ['werte', 'entscheiden', 'baelle', 'schleife', 'feld', 'zuordnen', 'meldung', 'abprallen', 'timer', 'tasten', 'treffer', 'gegner', 'bildschirme'] as const;
export type ExperimentId = (typeof EXPERIMENTS)[number];
