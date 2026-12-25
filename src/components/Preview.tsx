import { useEffect, useRef, useState } from 'react';
import { FIELD } from '../lib/game';
import { poster } from '../lib/paint';
import { PARTS, taskShare, type TaskMeta } from '../lib/progress';
import { useProgress } from '../lib/store';

const COLS = 8;
const ROWS = 5;
const ALL = COLS * ROWS;
const SIZE = FIELD.width / COLS;
/** Feste, gut verteilte Reihenfolge, in der die Wolken verschwinden */
const ORDER = Array.from({ length: ALL }, (_, i) => (i * 17 + 5) % ALL);
const STONE = ['#ffffff', '#eaf3fa', '#d8e6f2'];

/** Kleiner Bildschirm in der Aufgabe: Unter den Wolken steckt das neue Spielteil. Jeder Schritt schiebt Wolken weg. */
export default function Preview({ task }: { task: TaskMeta }) {
  const share = taskShare(useProgress(), task);
  const canvas = useRef<HTMLCanvasElement>(null);
  const gone = Math.round(share * ALL);
  const [shown, setShown] = useState<number | null>(null);
  const index = PARTS.findIndex((p) => p.task === task.id);

  useEffect(() => {
    if (shown === null || shown > gone || matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(gone); return; }
    if (shown === gone) return;
    const t = setTimeout(() => setShown(shown + 1), 55);
    return () => clearTimeout(t);
  }, [shown, gone]);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx || index < 0) return;
    const draw = () => {
      poster(ctx, PARTS.slice(0, index).map((p) => p.id), PARTS[index].id);
      for (const n of ORDER.slice(shown ?? gone)) {
        const x = (n % COLS) * SIZE, y = Math.floor(n / COLS) * SIZE;
        ctx.fillStyle = STONE[(n * 7) % 3];
        ctx.fillRect(x, y, SIZE, SIZE);
        ctx.fillStyle = 'rgb(255 255 255 / .6)'; ctx.fillRect(x, y, SIZE - 8, 10);
        ctx.fillStyle = 'rgb(47 90 140 / .22)'; ctx.fillRect(x, y + SIZE - 8, SIZE, 8); ctx.fillRect(x + SIZE - 8, y, 8, SIZE);
      }
    };
    draw();
    void document.fonts?.load('400 96px "Jersey 10"').then(draw);
  }, [shown, gone, index]);

  if (index < 0) return null;
  return (
    <canvas ref={canvas} className="preview" width={FIELD.width} height={FIELD.height} role="img"
      aria-label={share >= 1 ? `Neues Spielteil: ${PARTS[index].name}` : `Neues Spielteil, ${Math.round(share * 100)} Prozent freigelegt`} />
  );
}
