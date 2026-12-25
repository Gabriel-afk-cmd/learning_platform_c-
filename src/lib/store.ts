import { useSyncExternalStore } from 'react';
import { emptyProgress, parseProgress, type Progress } from './progress';

const KEY = 'pong-quest-v1';
/** Ereignis nach jeder Änderung in diesem Tab */
export const CHANGE = 'pong-quest-change';
const EMPTY = emptyProgress();

let cache: { raw: string | null; value: Progress } | undefined;
/** Ersatz, wenn der Browser das Speichern verbietet (z. B. strenger privater Modus) */
let memory: string | null = null;
let blocked = false;

function readRaw(): string | null {
  if (blocked) return memory;
  try { return localStorage.getItem(KEY); } catch { blocked = true; return memory; }
}

export function getProgress(): Progress {
  const raw = readRaw();
  if (cache && cache.raw === raw) return cache.value;
  let value = EMPTY;
  if (raw) { try { value = parseProgress(JSON.parse(raw)) ?? EMPTY; } catch { value = EMPTY; } }
  cache = { raw, value };
  return value;
}

export function setProgress(change: (p: Progress) => Progress): Progress {
  const next = change(getProgress());
  const raw = JSON.stringify(next);
  memory = raw;
  if (!blocked) { try { localStorage.setItem(KEY, raw); } catch { blocked = true; } }
  window.dispatchEvent(new Event(CHANGE));
  return next;
}

/** Entfernt den Fortschritt aus diesem Browser. */
export function clearProgress() {
  memory = null;
  if (!blocked) { try { localStorage.removeItem(KEY); } catch { blocked = true; } }
  window.dispatchEvent(new Event(CHANGE));
}

export const canSave = () => { if (typeof window === 'undefined') return true; readRaw(); return !blocked; };

/** Ruft `cb` bei jeder Änderung auf, auch aus einem anderen Tab. */
export function onProgress(cb: () => void) {
  window.addEventListener(CHANGE, cb);
  window.addEventListener('storage', cb);
  return () => { window.removeEventListener(CHANGE, cb); window.removeEventListener('storage', cb); };
}

export const useProgress = () => useSyncExternalStore(onProgress, getProgress, () => EMPTY);
