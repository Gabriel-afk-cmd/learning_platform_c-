import { useMemo } from 'react';
import { FIRST_LOOK, heroLayers, type Look } from '../lib/hero-art';
import { runs } from '../lib/pixels';

const CROPS = { ganz: '-2 -8 22 30', kopf: '-1 -4 20 17', gesicht: '1 -2 16 16' };
/** Die eigene Figur, ganz oder nur der Kopf. `look` ist leer, solange nichts angepasst wurde. */
export function Figure({ look, crop = 'ganz' }: { look: Look | null; crop?: keyof typeof CROPS }) {
  const pixels = useMemo(() => heroLayers(look ?? FIRST_LOOK).flatMap(({ layer, fill, from }) => runs(layer, fill).filter((r) => from === undefined || r.y >= from)), [look]);
  return <svg className="hero" viewBox={CROPS[crop]} shapeRendering="crispEdges" aria-hidden="true">{pixels.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height="1" fill={r.c} />)}</svg>;
}

const INK = '#14233f';
/**
 * Die Bosse als Pixelbilder. Gezeichnet ist nur die linke Hälfte, die rechte wird gespiegelt.
 * o = Umriss, a = Farbe, b = Schatten, w = weiss, k = dunkel, r = Zusatzfarbe
 */
const BOSSES: { a: string; b: string; r: string; rows: string }[] = [
  { a: '#e4483f', b: '#b5302c', r: '#fff', rows: '.oo.... .oao... oaaaooo oaaaaaa oaawwaa oaawkaa oaawkaa oaaaaaa oaaaakk oaaaaaa .obbbbb ..oooob ....obb ...oooo' }, // Tippfehler
  { a: '#9b6be0', b: '#7046b5', r: '#ff9db5', rows: '..ooooo .oaaaaa oaaaaaa oawwwaa oawkkaa oawkkaa oaaaaaa okkkkkk okwkwkw okrrrrr okwkwkw oakkkkk obbbbbb oo.oo.o' }, // Pixelfresser
  { a: '#ff8a4c', b: '#c65a24', r: '#ffd23f', rows: '.ooo... orrro.o orroooa orooaaa .oaawww .oawwww oaawkkw oaawwkw oaawwww oaawwkk .oawkww .obaaww oobbbaa oo.oooo' }, // Doppelwecker
  { a: '#6fd64f', b: '#3f9c3c', r: '#d6ffb0', rows: '...oooo ..oaaaa .oarraa .oaraaa oaaaaaa oaawwaa oaawkaa oaawkaa oaaaaaa oaakkkk oaaakrr obaaaaa oabbaob ob.oo.o' }, // Klebeball
  { a: '#b9c7da', b: '#7b8dab', r: '#ff5a4f', rows: '......r ......o .oooooo oaaaaaa oabbbbb oabrrbb oabrrbb oabbbbb oaaaaaa oawkwkw oaaaaaa .oooooo oobbbbb oo.ooo.' }, // Blechkopf
  { a: '#c2304b', b: '#7d1a38', r: '#ffd23f', rows: 'r..r..r rr.rr.r rrrrrrr orrkrrr oaaaaaa ookaaaa oawokaa oawwkaa oaaaaaa oakkkkk oakwkwk oaakkkk obbbbbb ooo.ooo' }, // Endgegner
];
export function Monster({ nr }: { nr: number }) {
  const { rows, ...color } = BOSSES[nr - 1];
  const fill: Record<string, string> = { ...color, o: INK, k: INK, w: '#fff' };
  // Waagrechte Stücke gleicher Farbe zusammenfassen, sonst entstehen Fugen zwischen den Pixeln
  const runs = rows.split(' ').flatMap((half, y) => {
    const row = half + [...half].reverse().join('');
    return [...row.matchAll(/([^.])\1*/g)].map((m) => ({ x: m.index, y, w: m[0].length, c: fill[m[1]] }));
  });
  return <svg className="monster" viewBox="0 0 14 14" shapeRendering="crispEdges" aria-hidden="true">{runs.map((r) => <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height="1" fill={r.c} />)}</svg>;
}
