import type { Layer } from './pixels';

/**
 * Die eigene Figur. Jede Auswahl hier erscheint von selbst in der Garderobe.
 * o = Umriss, k = dunkel, h = weiss, p = Wangen, S/T = Haut hell und dunkel, H/J = Haare,
 * C/D = Oberteil, E = Hose, W = Schuhe, G/F = Schmuck, I = Augen
 */
type Color = { name: string; a: string; b: string };
export const SKINS = {
  pong: { name: 'Pong-Gelb', a: '#ffd23f', b: '#d79a12' },
  hell: { name: 'Hell', a: '#ffe0c7', b: '#eab596' },
  warm: { name: 'Warm', a: '#f3c096', b: '#d3925f' },
  oliv: { name: 'Oliv', a: '#d9a26c', b: '#b0773f' },
  braun: { name: 'Braun', a: '#a86a3d', b: '#7f4a26' },
  dunkel: { name: 'Dunkel', a: '#6f4327', b: '#4f2c17' },
  minze: { name: 'Minze', a: '#8fd6b4', b: '#56a886' },
  himmel: { name: 'Himmel', a: '#8ccbf0', b: '#5598c4' },
} satisfies Record<string, Color>;
export const DYES = {
  schwarz: { name: 'Schwarz', a: '#3a3a4c', b: '#23232f' },
  braun: { name: 'Braun', a: '#7a4a2b', b: '#56311a' },
  kastanie: { name: 'Kastanie', a: '#a8522d', b: '#7c3519' },
  blond: { name: 'Blond', a: '#f2cf72', b: '#c99a3a' },
  rot: { name: 'Rot', a: '#e8743a', b: '#b84d1d' },
  grau: { name: 'Silber', a: '#cfd6e2', b: '#98a5ba' },
  rosa: { name: 'Rosa', a: '#ff9db5', b: '#d96a88' },
  blau: { name: 'Blau', a: '#5b8def', b: '#3a62b8' },
  lila: { name: 'Lila', a: '#9b6be0', b: '#7046b5' },
  gruen: { name: 'Grün', a: '#5cbf6a', b: '#368a48' },
} satisfies Record<string, Color>;
export const CLOTH = {
  blau: { name: 'Blau', a: '#3b7fc4', b: '#27598f' },
  rot: { name: 'Rot', a: '#e4483f', b: '#ad2d2b' },
  gruen: { name: 'Grün', a: '#3fa268', b: '#28734a' },
  gelb: { name: 'Gelb', a: '#ffd23f', b: '#d79a12' },
  rosa: { name: 'Rosa', a: '#ff9db5', b: '#d96a88' },
  lila: { name: 'Lila', a: '#9b6be0', b: '#7046b5' },
  weiss: { name: 'Weiss', a: '#f4f7fb', b: '#b9c7da' },
  schwarz: { name: 'Schwarz', a: '#3a3a4c', b: '#23232f' },
} satisfies Record<string, Color>;
export const EYES = {
  dunkel: { name: 'Dunkel', a: '#14233f', b: '' },
  braun: { name: 'Braun', a: '#9a5a2c', b: '' },
  blau: { name: 'Blau', a: '#3d8fe0', b: '' },
  gruen: { name: 'Grün', a: '#2f9e53', b: '' },
} satisfies Record<string, Color>;
export const METALS = {
  gold: { name: 'Gold', a: '#ffe27a', b: '#c98a10' },
  silber: { name: 'Silber', a: '#eef3f9', b: '#8b9bb3' },
  rose: { name: 'Roségold', a: '#ffc2ae', b: '#cf7a66' },
} satisfies Record<string, Color>;

/** `back` liegt hinter dem Kopf. `tasks`: so viele Aufgaben braucht es, bis das Teil im Schrank liegt. */
interface Part { name: string; front?: Layer[]; back?: Layer[]; tasks?: number }

const CAP = '..oooooooooo..\n.oHHHHHHHHHHo.\noHHHHHHHHHHHHo\noHHHHHHHHHHHHo\n';
export const HAIR = {
  keine: { name: 'Keine' },
  kurz: { name: 'Kurz', front: [[2, -1, CAP + 'oHHJHHJHHHJHHo\noHJ.JJ.JJJ.JHo\noJ..........Jo']] },
  seite: { name: 'Scheitel', front: [[2, -1, CAP + 'oHHHHHHHHHJJHo\noHHHHHHJJJ..Ho\noHHJJJ......Jo\noHJ.........Jo\noJ............']] },
  stachel: { name: 'Stacheln', front: [[2, -4, '...o...o...o..\n..oHo.oHo.oHo.\n.oHHooHHHooHHo\n.oHHHHHHHHHHHo\noHHHHHHHHHHHHo\noHHHHHHHHHHHHo\noHJHHJHHJHHJHo\noJ.JJ.JJ.JJ.Jo']] },
  bob: { name: 'Bob', back: [[0, 1, '..oooooooooooooo..\n.oHHHHHHHHHHHHHHo.\n.oHHHHHHHHHHHHHHo.\noHHHHHHHHHHHHHHHHo\noHHHHHHHHHHHHHHHHo\noHHHHHHHHHHHHHHHHo\noHHHHHHHHHHHHHHHHo\noHHHHHHHHHHHHHHHHo\noHJHHHHHHHHHHHHJHo\noJJHHHHHHHHHHHHJJo\n.ooo..........ooo.']], front: [[2, -1, CAP + 'HHHHHHHHHHHHHH\nHJHHJHHHHJHHJH\nHJ.JJJ..JJJ.JH\nHJ..........JH\nHJ..........JH\nHJ..........JH']] },
  lang: { name: 'Lang', back: [[0, 1, '..oooooooooooooo..\n.oHHHHHHHHHHHHHHo.\n.oHHHHHHHHHHHHHHo.\noHHHHHHHHHHHHHHHHo\noHHHHHHHHHHHHHHHHo\noHHHHHHHHHHHHHHHHo\noHHHHHHHHHHHHHHHHo\noHHHHHHHHHHHHHHHHo\noHHHHHHHHHHHHHHHHo\noHHHHHHHHHHHHHHHHo\noHHHHHHHHHHHHHHHHo\noHHHHHHHHHHHHHHHHo\noHJHHHHHHHHHHHHJHo\noHJHHHHHHHHHHHHJHo\noJJHHHHHHHHHHHHJJo\n.ooJHHHHHHHHHHJoo.\n...oooooooooooo...']], front: [[2, -1, CAP + 'HHHHHHJHHHHHHH\nHHHHJJ..JHHHHH\nHHJJ......JJHH\nHJ..........JH\nHJ..........JH\nHJ..........JH']] },
  zopf: { name: 'Zopf', back: [[13, -2, '..ooo..\n.oHHHo.\noHHHHHo\noHHHHHo\n.oHHHHo\n.oHHHHo\n..oHHHo\n..oHHHo\n..oHHJo\n..oHHJo\n..oHJo.\n..oJo..\n...o...']], front: [[2, -1, CAP + 'oHHHHHHHHHJJHo\noHHHJJJJJJ..Jo\noHJ..........o']] },
  zoepfe: { name: 'Zwei Zöpfe', back: [[-2, 5, '..ooo............ooo..\n.oHHHo..........oHHHo.\noHHHHo..........oHHHHo\noHHHJo..........oJHHHo\noHHJo............oJHHo\noHHHo............oHHHo\n.oHJo............oJHo.\n.oHHo............oHHo.\n..oo..............oo..']], front: [[2, -1, CAP + 'oHHHHHJJHHHHHo\noHHHJ....JHHHo\noHJ........JHo\noJ..........Jo']] },
  dutt: { name: 'Dutt', back: [[6, -6, '.oooo.\noHHHHo\noHJHHo\noHHJHo\noHHHHo\n.oooo.']], front: [[2, -1, CAP + 'oHHHHHHHHHHHHo\noHJJJHHHHJJJHo\noJ..........Jo']] },
  locken: { name: 'Locken', back: [[-1, 0, '..ooooooooooooooo..\n.oHHHHHHHHHHHHHHHo.\noHHHHHHHHHHHHHHHHHo\noHJHHHHHHHHHHHHHJHo\n.oHHHHHHHHHHHHHHHo.\noHHHHHHHHHHHHHHHHHo\noHJHHHHHHHHHHHHHJHo\noHHHHHHHHHHHHHHHHHo\n.oHHHHHHHHHHHHHHHo.\n.oJHHHHHHHHHHHHHJo.\n..ooo.........ooo..']], front: [[1, -4, '....ooo.ooo.....\n..ooHHHoHHHooo..\n.oHHHJHHHJHHHHo.\noHHJHHHHHHHJHHHo\noHHHHHJHHHHHHJHo\n.HJHHHHHJHHHHHH.\n.HHHJHHHHHJHHJH.\n.HJJHHJJHHJJHJH.\n.HJ.JJ..JJ..JJH.\n.J............J.']] },
} satisfies Record<string, Part>;

export const TOPS = {
  shirt: { name: 'T-Shirt' },
  streifen: { name: 'Streifen', front: [[6, 13, 'hhhhhh\n......\nhhhhhh']] },
  hoodie: { name: 'Hoodie', front: [[4, 12, '.DDDDDDDD.\n.DDhCChDD.\n...hCCh...\n..DDDDDD..\n..DCCCCD..'], [3, 15, 'C'], [14, 15, 'C']] },
  latz: { name: 'Latzhose', front: [[5, 12, '.Eh..hE.\n.EE..EE.\n.EEEEEE.\n.EEGGEE.\n.EEEEEE.']] },
  kleid: { name: 'Kleid', front: [[3, 15, '..oCCCCCCo..\n.oCCCCCCCCo.\n.oDCDCCDCDo.\n..oooooooo..']] },
  pong: { name: 'Pong-Shirt', front: [[6, 13, 'h....h\nh.hh.h\nh....h']] },
} satisfies Record<string, Part>;

/** Verdeckt die Haare oben auf dem Kopf, ausser bei `open`. */
export const HATS = {
  keiner: { name: 'Nichts' },
  kappe: { name: 'Kappe', front: [[1, -3, '....oooooooo....\n..ooCCCCCCCCoo..\n.oCCCCChhCCCCCo.\noCCCCCChhCCCCCCo\noDDDDDDDDDDDDDDo\nooDDDDDDDDDDDDoo\n..oooooooooooo..']] },
  muetze: { name: 'Mütze', front: [[1, -6, '......oooo......\n......ohho......\n....oooooooo....\n..ooCDCDCDCDoo..\n.oCDCDCDCDCDCDo.\noCDCDCDCDCDCDCDo\noCDCDCDCDCDCDCDo\nohhhhhhhhhhhhhho\nohhhhhhhhhhhhhho\n.oooooooooooooo.']] },
  masche: { name: 'Masche', open: true, front: [[9, -3, 'ooo..ooo\noCCooCCo\noCDCCDCo\noCCooCCo\nooo..ooo']] },
  kopfhoerer: { name: 'Kopfhörer', open: true, tasks: 5, front: [[0, -3, '....oooooooooo....\n..ooCCCCCCCCCCoo..\n.oCCooooooooooCCo.\n.oCo..........oCo.\n.oCo..........oCo.\n.oCo..........oCo.\nooooo........ooooo\noCDDo........oDDCo\noCDDo........oDDCo\noCDDo........oDDCo\noCDDo........oDDCo\nooooo........ooooo']] },
  zauberhut: { name: 'Zauberhut', tasks: 13, front: [[0, -8, '..........ooo.....\n........ooCCCo....\n.......oCCCooo....\n......oCCCCo......\n......oCyCCCo.....\n.....oCCCCCCo.....\n.....oCCCCyCCo....\n....oCCCCCCCCo....\n...ooyyyyyyyyoo...\n.ooDDDDDDDDDDDDoo.\noDDDDDDDDDDDDDDDDo\n.oooooooooooooooo.']] },
  helm: { name: 'Weltraumhelm', tasks: 26, open: true, front: [[0, -3, '.....oooooooo.....\n...oohhhhhhhhoo...\n..ohhGGGGGGGGhho..\n.ohhG........Ghho.\n.ohG..........Gho.\nohhG..........Ghho\nohG............Gho\nohG............Gho\nohG............Gho\nohG............Gho\nohG............Gho\nohhG..........Ghho\n.ohhG........Ghho.\n.ohhhGGGGGGGGhhho.\n..oohhhhhhhhhhoo..\n....oooooooooo....']] },
} satisfies Record<string, Part & { open?: boolean }>;

/** Schmuck lässt sich kombinieren, nur eine Brille aufs Mal. */
export const JEWELS = {
  ohrringe: { name: 'Ohrringe', front: [[1, 8, 'oo............oo\nGo............oG\nGF............FG\noo............oo']] },
  kette: { name: 'Halskette', front: [[6, 12, 'G....G\n.G..G.\n..GF..']] },
  haarspange: { name: 'Haarspange', front: [[4, 1, 'oooo.\noGGFo\n.oooo']] },
  armreif: { name: 'Armreif', front: [[3, 14, 'GF........FG']] },
  brille: { name: 'Brille', front: [[3, 4, 'FFFFF..FFFFF\nF...FFFF...F\nF...F..F...F\nF...F..F...F\nFFFFF..FFFFF']] },
  sonnenbrille: { name: 'Sonnenbrille', front: [[2, 4, 'GkkkkkkkkkkkkG\n.kkkkk..kkkkk.\n.khkkk..khkkk.\n.kkkkk..kkkkk.\n..kkk....kkk..']] },
} satisfies Record<string, Part>;

const HEAD: Layer = [2, 0, `...oooooooo...
.ooSSSSSSSSoo.
.oSSSSSSSSSSo.
oSSSSSSSSSSSSo
oSSSSSSSSSSSSo
oSSSSSSSSSSSSo
oSSSSSSSSSSSSo
oSSSSSSSSSSSSo
oSSSSSSSSSSSSo
oTSSSSSSSSSSTo
.oTTSSSSSSTTo.
..oooooooooo..`];
const BODY: Layer = [2, 12, `...oCCCCCCo...
.ooCCCCCCCCoo.
.oCoCCCCCCoCo.
.oSoCCCCCCoSo.
..ooDDDDDDoo..
...oEEEEEEo...
...oEEooEEo...
..oWWWooWWWo..
..oooooooooo..`];
const FACE: Layer[] = [[5, 5, 'hk\nkk\nIk'], [11, 5, 'hk\nkk\nIk'], [4, 8, 'p........p'], [8, 9, 'kk']];

export interface Look {
  skin: keyof typeof SKINS; eyes: keyof typeof EYES;
  hair: keyof typeof HAIR; hairColor: keyof typeof DYES;
  top: keyof typeof TOPS; topColor: keyof typeof CLOTH;
  hat: keyof typeof HATS; hatColor: keyof typeof CLOTH;
  jewels: (keyof typeof JEWELS)[]; metal: keyof typeof METALS;
}
/** Ohne Auswahl ist die Figur der Pong-Ball mit Beinen. */
export const FIRST_LOOK: Look = { skin: 'pong', eyes: 'dunkel', hair: 'keine', hairColor: 'braun', top: 'shirt', topColor: 'blau', hat: 'keiner', hatColor: 'rot', jewels: [], metal: 'gold' };
export const CHOICES = { skin: SKINS, eyes: EYES, hair: HAIR, hairColor: DYES, top: TOPS, topColor: CLOTH, hat: HATS, hatColor: CLOTH, metal: METALS } as const;

/** Setzt oder entfernt ein Schmuckstück. Eine neue Brille ersetzt die alte. */
export function toggleJewel(list: Look['jewels'], id: Look['jewels'][number]): Look['jewels'] {
  if (list.includes(id)) return list.filter((x) => x !== id);
  const glasses = ['brille', 'sonnenbrille'];
  return [...(glasses.includes(id) ? list.filter((x) => !glasses.includes(x)) : list), id];
}

/** Alle Ebenen der Figur von hinten nach vorn, je mit ihren Farben */
export function heroLayers(look: Look): { layer: Layer; fill: Record<string, string>; from?: number }[] {
  const skin = SKINS[look.skin], hair = DYES[look.hairColor], top = CLOTH[look.topColor], hatColor = CLOTH[look.hatColor], metal = METALS[look.metal];
  const fill: Record<string, string> = {
    o: '#14233f', k: '#14233f', h: '#ffffff', p: '#ff8f8f', y: '#ffd23f', E: '#33486b', W: '#8a4b2a',
    S: skin.a, T: skin.b, H: hair.a, J: hair.b, C: top.a, D: top.b, G: metal.a, F: metal.b, I: EYES[look.eyes].a,
  };
  const style: Part = HAIR[look.hair], hat: Part & { open?: boolean } = HATS[look.hat], shirt: Part = TOPS[look.top];
  // Unter einem Hut schauen oben keine Haare heraus
  const from = look.hat === 'keiner' || hat.open ? undefined : 1;
  const plain = (layers: Layer[] = []) => layers.map((layer) => ({ layer, fill }));
  const hairs = (layers: Layer[] = []) => layers.map((layer) => ({ layer, fill, from }));
  // Die Haarspange braucht Haare und verschwindet unter einem Hut
  const jewels = look.jewels.filter((id) => id !== 'haarspange' || (look.hair !== 'keine' && from === undefined));
  return [
    ...hairs(style.back), ...plain([BODY]), ...plain(shirt.front), ...plain([HEAD, ...FACE]), ...hairs(style.front),
    ...jewels.flatMap((id) => plain((JEWELS[id] as Part).front)),
    ...(hat.front ?? []).map((layer) => ({ layer, fill: { ...fill, C: hatColor.a, D: hatColor.b } })),
  ];
}
