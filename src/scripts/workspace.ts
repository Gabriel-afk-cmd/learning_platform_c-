/** Steuert die Aufgabenseite: immer nur ein Teil sichtbar, Hilfe in Stufen, gemerkter Platz. */
import { toggleStep } from '../lib/progress';
import { tellPet } from '../lib/pet';
import { play } from '../lib/sound';
import { getProgress, onProgress, setProgress } from '../lib/store';

const PLACE = 'pong-quest-platz';
const root = document.querySelector<HTMLElement>('.work');

if (root) {
  const id = root.dataset.task!;
  const count = Number(root.dataset.steps);
  const all = <T extends HTMLElement>(sel: string) => [...root.querySelectorAll<T>(sel)];
  const panels = all('[data-stage]');
  const rail = root.querySelector<HTMLElement>('.rail')!;
  const steps = root.querySelector<HTMLElement>('.rail-steps')!;
  const note = root.querySelector<HTMLElement>('.rail-note')!;

  function readPlaces(): Record<string, string> {
    try { return JSON.parse(localStorage.getItem(PLACE) ?? '{}') as Record<string, string>; } catch { return {}; }
  }
  /** Der Schritt, an dem es unter «Bauen» weitergeht */
  function buildStage() {
    const ticked = getProgress().steps[id] ?? [];
    const open = Array.from({ length: count }, (_, i) => i).find((i) => !ticked.includes(i));
    return `schritt-${open ?? 0}`;
  }
  function show(stage: string, moved = true) {
    if (stage === 'bauen') stage = buildStage();
    if (stage === 'einbauen') stage = 'test'; // so hiess der letzte Teil früher
    if (!panels.some((p) => p.dataset.stage === stage)) stage = 'ansehen';
    for (const p of panels) p.hidden = p.dataset.stage !== stage;
    for (const b of rail.querySelectorAll<HTMLElement>('[data-go]')) {
      if (b.dataset.go === stage || (b.dataset.go === 'bauen' && stage.startsWith('schritt-'))) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    }
    steps.hidden = !stage.startsWith('schritt-');
    root!.querySelectorAll('video').forEach((v) => v.pause());
    try { localStorage.setItem(PLACE, JSON.stringify({ ...readPlaces(), [id]: stage })); } catch { /* der Platz ist nur eine Zugabe */ }
    if (moved) {
      // Unterkante des Titels: die Leiste selbst klebt oben und taugt nicht als Mass
      const top = root!.querySelector('h1')!.getBoundingClientRect().bottom + scrollY;
      if (scrollY > top) scrollTo({ top });
      const panel = panels.find((p) => !p.hidden)!;
      panel.tabIndex = -1;
      panel.focus({ preventScroll: true });
    }
  }

  function refresh() {
    const p = getProgress();
    const finished = !!p.done[id];
    const ticked = new Set(p.steps[id] ?? []);
    const solved = p.quiz[id]?.solved === true;
    for (let i = 0; i < count; i++) {
      const on = finished || ticked.has(i);
      rail.querySelector(`[data-go="schritt-${i}"]`)!.classList.toggle('on', on);
      const done = root!.querySelector<HTMLElement>(`[data-done="${i}"]`)!;
      done.textContent = on ? 'Weiter' : 'Erledigt';
      root!.querySelector<HTMLElement>(`[data-undo="${i}"]`)!.hidden = !ticked.has(i) || finished;
    }
    rail.querySelector('[data-go="bauen"]')!.classList.toggle('on', finished || ticked.size >= count);
    rail.querySelector('[data-go="test"]')!.classList.toggle('on', finished || solved);
  }

  root.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!el) return;
    const { go, done, undo, open } = el.dataset;
    if (go) { note.textContent = ''; show(go); }
    if (open) (document.getElementById(open) as HTMLDialogElement).showModal();
    if (undo) setProgress((p) => toggleStep(p, id, Number(undo), new Date()));
    if (done) {
      const i = Number(done);
      const p = getProgress();
      if (!p.done[id] && !(p.steps[id] ?? []).includes(i)) {
        const after = setProgress((x) => toggleStep(x, id, i, new Date()));
        const left = count - (after.steps[id]?.length ?? 0);
        note.textContent = left === 0 ? 'Alle Schritte geschafft!' : `Schritt ${i + 1} geschafft! Noch ${left}.`;
        play('muenze');
        tellPet('step');
      } else note.textContent = '';
      show(i + 1 < count ? `schritt-${i + 1}` : 'test');
    }
    if ('more' in el.dataset) {
      const box = el.closest<HTMLElement>('[data-help]')!;
      const tips = [...box.querySelectorAll<HTMLElement>('ol > li')];
      const hidden = tips.filter((t) => t.hidden);
      tellPet(hidden.length > 0 ? 'tip' : 'solution');
      if (hidden.length > 0) hidden[0].hidden = false;
      else { const s = box.querySelector<HTMLElement>('.solution')!; s.hidden = false; s.focus({ preventScroll: true }); el.hidden = true; }
      if (hidden.length === 1) el.textContent = 'Lösung zeigen';
      else if (hidden.length > 1) el.textContent = 'Noch ein Tipp';
    }
  });
  // Klick neben das Fenster schliesst es
  for (const d of all<HTMLDialogElement>('dialog.lookup')) {
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => d.querySelector('video')?.pause());
  }

  onProgress(refresh);
  refresh();
  const p = getProgress();
  const begun = (p.steps[id]?.length ?? 0) > 0;
  show(readPlaces()[id] ?? (p.done[id] || !begun ? 'ansehen' : p.steps[id].length >= count ? 'test' : 'bauen'), false);
}
