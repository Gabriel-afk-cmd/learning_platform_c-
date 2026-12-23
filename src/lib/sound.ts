import { getProgress } from './store';

let ctx: AudioContext | undefined;

/** Kurze Töne wie am Automaten. Nur hörbar, wenn der Ton eingeschaltet ist. */
export function beep(notes: number[], length = 0.08) {
  if (!getProgress().sound) return;
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    notes.forEach((freq, i) => {
      const at = ctx!.currentTime + i * length;
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      osc.type = 'square';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.05, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + length);
      osc.connect(gain).connect(ctx!.destination);
      osc.start(at);
      osc.stop(at + length);
    });
  } catch { /* Ton ist nur eine Zugabe */ }
}
export const WIN = [523, 659, 784, 1047, 784, 1047];
