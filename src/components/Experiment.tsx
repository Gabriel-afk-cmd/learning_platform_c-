import type { ExperimentId } from '../lib/scenes';
import { Balls, Decide, Loop, Values } from './experiments/basics';
import { Bounce, Computer, Hit, Keys, Position, Screens, Signal, Sort, Timers } from './experiments/pong';

const ALL: Record<ExperimentId, () => React.JSX.Element> = {
  werte: Values, entscheiden: Decide, baelle: Balls, schleife: Loop,
  feld: Position, zuordnen: Sort, meldung: Signal, abprallen: Bounce, timer: Timers, tasten: Keys, treffer: Hit, gegner: Computer, bildschirme: Screens,
};
/** Kleines Experiment unter «Schauen»: Werte ändern und sofort sehen, was der Code macht. */
export default function Experiment({ id }: { id: ExperimentId }) {
  const Show = ALL[id];
  return <section className="experiment" aria-labelledby="experiment-title"><h2 id="experiment-title">Probier es aus</h2><Show /></section>;
}
