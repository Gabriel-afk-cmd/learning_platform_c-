import { useMemo } from 'react';
import { BODY, COATS, CRATE, FACES, ITEMS, SLEEP, TAILS, petColors, type Coat, type Face } from '../lib/pet-art';
import { runs, type Layer } from '../lib/pixels';

interface Props { pet?: { coat: Coat; item: number }; face?: Face; pose?: 'sitzt' | 'schlaeft' | 'kiste' }

/** Zeichnet das Haustier. Die Breite bestimmt das CSS der Umgebung. */
export function PetSprite({ pet = { coat: 'honig', item: 0 }, face = 'wach', pose = 'sitzt' }: Props) {
  const { coat, item } = pet;
  const draw = useMemo(() => (layers: Layer[]) => layers.flatMap((l) => runs(l, petColors(coat))).map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height="1" fill={r.c} />), [coat]);
  if (pose === 'kiste') return <svg className="pet-svg" viewBox="0 0 22 16" shapeRendering="crispEdges" aria-hidden="true">{draw([CRATE])}</svg>;
  if (pose === 'schlaeft') return <svg className="pet-svg" viewBox="0 0 26 12" shapeRendering="crispEdges" aria-hidden="true">{draw([SLEEP])}</svg>;
  return (
    <svg className="pet-svg" viewBox="0 -6 20 25" shapeRendering="crispEdges" aria-hidden="true">
      <g className="tail-a">{draw([TAILS[0]])}</g>
      <g className="tail-b">{draw([TAILS[1]])}</g>
      {draw([BODY])}
      <g className={face === 'wach' ? 'eyes-open' : undefined}>{draw(FACES[face])}</g>
      {face === 'wach' && <g className="eyes-shut">{draw(FACES.zu)}</g>}
      {item > 0 && draw(ITEMS[item - 1].layers)}
    </svg>
  );
}
export const COAT_IDS = Object.keys(COATS) as Coat[];
