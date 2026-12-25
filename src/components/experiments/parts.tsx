import { useEffect, useRef } from 'react';
import { FIELD } from '../../lib/game';

/** Code mit den aktuellen Werten. Zeilen in `hi` laufen gerade. */
export function Code({ lines, hi = [] }: { lines: string[]; hi?: number[] }) {
  return <pre className="x-code"><code>{lines.map((l, i) => <span key={i} className={hi.includes(i) ? 'hi' : undefined}>{l || ' '}{'\n'}</span>)}</code></pre>;
}
export function Out({ lines, title = 'Terminal' }: { lines: string[]; title?: string }) {
  return <div className="x-out" role="status"><b>{title}</b><pre>{lines.join('\n') || ' '}</pre></div>;
}
export function Step({ label, value, set, min, max, by = 1 }: { label: string; value: number; set: (n: number) => void; min: number; max: number; by?: number }) {
  return (
    <div className="x-step" role="group" aria-label={label}>
      <span>{label}</span>
      <button type="button" aria-label={`${label} kleiner`} disabled={value <= min} onClick={() => set(value - by)}>−</button>
      <b aria-live="polite">{value}</b>
      <button type="button" aria-label={`${label} grösser`} disabled={value >= max} onClick={() => set(value + by)}>+</button>
    </div>
  );
}
export function Slide({ label, value, set, max, min = 0, by = 10 }: { label: string; value: number; set: (n: number) => void; max: number; min?: number; by?: number }) {
  return <label className="x-slide"><span>{label}</span><input type="range" min={min} max={max} step={by} value={value} onChange={(e) => set(Number(e.target.value))} /><b>{value}</b></label>;
}
/** Auswahl aus wenigen Möglichkeiten */
export function Pick<T extends string | number>({ label, value, set, options }: { label: string; value: T; set: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="x-pick" role="group" aria-label={label}>
      <span>{label}</span>
      {options.map(([v, name]) => <button key={v} type="button" className="btn quiet small" aria-pressed={v === value} onClick={() => set(v)}>{name}</button>)}
    </div>
  );
}

export interface Box { x: number; y: number; w?: number; h?: number; kind?: 'ball' | 'paddle' | 'hit' }
/** Spielfeld mit den Massen aus dem Kurs. `view` zeigt nur einen Ausschnitt. */
export function Court({ boxes, label, view = { x: 0, y: 0, w: FIELD.width, h: FIELD.height } }: { boxes: Box[]; label: string; view?: { x: number; y: number; w: number; h: number } }) {
  return (
    <svg className="x-court" viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} role="img" aria-label={label}>
      {boxes.map(({ x, y, w = 20, h = 20, kind = 'ball' }, i) => <rect key={i} x={x} y={y} width={w} height={h} className={kind} />)}
    </svg>
  );
}

/** Ruft `tick` alle `ms` Millisekunden auf, solange `on` stimmt. Startet nie von selbst. */
export function useTicks(on: boolean, ms: number, tick: () => void) {
  const latest = useRef(tick);
  useEffect(() => { latest.current = tick; });
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => latest.current(), ms);
    return () => clearInterval(t);
  }, [on, ms]);
}
