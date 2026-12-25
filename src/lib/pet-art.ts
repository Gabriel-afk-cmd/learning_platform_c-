/**
 * Das Haustier als Pixelbild. Ein Zeichen ist ein Pixel, ein Punkt ist leer:
 * o = Umriss, a = Fell, b = Flecken, w = heller Bauch, k = dunkel, g = Augen, p = Rosa, c = Halsband, y = Ballanhänger
 */
export const COATS = {
  honig: { name: 'Honig', a: '#f2a65a', b: '#b8602f', w: '#fff3dc', g: '#2f9e83' },
  nacht: { name: 'Mitternacht', a: '#5d5a94', b: '#37346b', w: '#d9d6f5', g: '#ffd23f' },
  schnee: { name: 'Schnee', a: '#f4f7fb', b: '#8fa9c7', w: '#ffffff', g: '#4fb4d8' },
  minze: { name: 'Minze', a: '#8fd6b4', b: '#3f9c86', w: '#f0fff6', g: '#e4483f' },
} as const;
export type Coat = keyof typeof COATS;

const COMMON: Record<string, string> = { o: '#14233f', k: '#14233f', p: '#ff9db5', c: '#c93a4a', y: '#ffd23f', x: '#d79a12', h: '#fff', r: '#e4483f', s: '#4fb4d8', d: '#7046b5', l: '#9b6be0', m: '#b9c7da', n: '#2f9e53', e: '#d9a566', f: '#a87440', t: '#f3dcae' };

const SIT = `
.oo..........oo.
.oao........obo.
.oapo......opbo.
.oappoooooopbbo.
.oaaaaabbbbbbbo.
oaaaaaaabbbbbbbo
oaaaaaaaabbbbbbo
oaaaaaaaabbbbbbo
oaaaaaaaaabbbbbo
oaaaaawppwaaabbo
.oaaawwwwwwaaao.
..oaawwwwwwaao..
...occccccccoo..
...oaawyywaaao..
..oaaawxxwaaaao.
..oaaawwwwaaaao.
..oaaaawwaaaabo.
..oowwoaaowwobo.
...oooooooooooo.`;
/** Augen und Mund liegen über dem Gesicht: x, y und Zeilen */
export type Layer = [x: number, y: number, rows: string];
export const FACES = {
  wach: [[3, 6, 'hk\nkk\ngk'], [11, 6, 'hk\nkk\ngk'], [7, 10, 'kk']],
  zu: [[3, 7, 'kkk'], [10, 7, 'kkk'], [7, 10, 'kk']],
  froh: [[2, 6, '.kk.\nk..k'], [10, 6, '.kk.\nk..k'], [6, 10, 'kppk\n.kk.']],
  staunt: [[3, 5, 'khk\nkkk\nkkk\nggg'], [10, 5, 'khk\nkkk\nkkk\nggg'], [7, 10, 'kk\nkk']],
} satisfies Record<string, Layer[]>;
export type Face = keyof typeof FACES;

export const TAILS: Layer[] = [
  [14, 8, '..oo..\n.obbo.\n.obbo.\n..oaao\n..oaao\n.oaao.\noaao..\naao...\nao....'],
  [14, 8, '......\n...oo.\n..obbo\n..obbo\n..oaao\n.oaao.\noaao..\naao...\nao....'],
];

const LOAF = `
..oo......................
.oaao...oo................
.oapoooobbo...............
.oaaaabbpbo..oooooo.......
oaaaaaabbbbooaaaaaaoo.....
oaaaaaaabbboaaabbaaaaoo...
okkaakkkbbboaaabbbaabbao..
oaawpaaaabboaaaabbaabbaao.
.oawwwwaaaocaaaaaaaaaaaaao
..oooooooocaaabbbbbaaaaaao
.obbbaaaabbbaaaaaabbaaaao.
..oooooooooooooooooooooo..`;

/** Karton, aus dem zwei Ohren und Augen schauen */
const BOX = `
......oo......oo......
......oao....obo......
......oapoooopbo......
.....oaaaaabbbbbo.....
.....oahkaabbhkbo.....
.....oakkaabbkkbo.....
.ooooooooooooooooooooo
oeeeeeeeeeeeeeeeeeeeeo
offffffffffffffffffffo
.oeeeeeeettteeeeeeeeo.
.oeeeeeeettteeeeeeeeo.
.oeeeeeeeeeeeeeeeeeeo.
.oeeoooeeeeeeeeeeeeeo.
.oeeoeoeeeeeeeeeeeeeo.
.offfffffffffffffffFo.
.oooooooooooooooooooo.`.replace('F', 'f');

/** Ein Fundstück pro Boss, nach Nummer der Welt */
export const ITEMS: { name: string; layers: Layer[] }[] = [
  { name: 'Schleife', layers: [[9, -1, 'oo...oo\norrorro\norrrrro\norrorro\noo...oo']] },
  { name: 'Blume', layers: [[1, -1, '..ooo..\n.ohhho.\nohhyhho\nohyyyho\nohhyhho\n.ohhho.\n..ooo..']] },
  { name: 'Schlafmütze', layers: [[3, -5, '....oooo...\n..oosssooo.\n.osssssoohho\n.ossdsssohho\nosssssdsooo.\nosdssssso...\nosssssssso..\nohhhhhhhho..\nohhhhhhhho..\n.oooooooo...']] },
  { name: 'Stirnband', layers: [[0, 4, '.onnnnnnnnnnnno...\nonnhhnnnhhnnnnnooo\n...........ooonnno\n.............onno.']] },
  { name: 'Antenne', layers: [[4, -5, '...oo...\n..orro..\n..orro..\n...oo...\n...mm...\n...mm...\n..ommo..\n.ommmmo.\nommmmmmo\noooooooo']] },
  { name: 'Krone', layers: [[3, -3, 'oo..oo..oo\noyooyyooyo\noyyyyyyyyo\noyryysyyro\noxxxxxxxxo\noooooooooo']] },
];

export interface Run { x: number; y: number; w: number; c: string }
/** Fasst waagrechte Stücke gleicher Farbe zusammen, sonst entstehen Fugen zwischen den Pixeln. */
export function runs([x, y, rows]: Layer, coat: Coat): Run[] {
  const fill: Record<string, string> = { ...COMMON, ...COATS[coat] };
  return rows.split('\n').flatMap((row, i) => [...row.matchAll(/([^.])\1*/g)].map((m) => ({ x: x + m.index, y: y + i, w: m[0].length, c: fill[m[1]] })));
}
export const BODY: Layer = [0, 0, SIT.trim()];
export const SLEEP: Layer = [0, 0, LOAF.trim()];
export const CRATE: Layer = [0, 0, BOX.trim()];
