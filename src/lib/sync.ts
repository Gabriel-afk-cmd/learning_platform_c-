import { emptyProgress, mergeProgress, parseProgress } from './progress';
import { CHANGE, getProgress, setProgress } from './store';

/**
 * Gleicht den Fortschritt mit dem eigenen Server ab. Läuft nur, wenn die Seite mit PUBLIC_SYNC=1
 * gebaut wurde. Der Browser speichert weiterhin selbst, deshalb geht bei einem Ausfall nichts verloren.
 */
export const SYNC = import.meta.env.PUBLIC_SYNC === '1';

const URL = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/api/progress`;
const KEY = 'pong-quest-sync';
/** Letzter Stand, den Server und Browser gemeinsam haben */
interface Shared { rev: number; raw: string }
let shared: Shared = { rev: 0, raw: JSON.stringify(emptyProgress()) };

function loadShared(): Shared {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (s && typeof s.raw === 'string') shared = s; } catch { /* bleibt im Speicher */ }
  return shared;
}
function saveShared(rev: number, raw: string) {
  shared = { rev, raw };
  try { localStorage.setItem(KEY, JSON.stringify(shared)); } catch { /* bleibt im Speicher */ }
}
const localRaw = () => JSON.stringify(getProgress());

/** Übernimmt den Stand vom Server und behält, was nur hier gemacht wurde. */
function take(remote: { rev: number; data: unknown }) {
  const theirs = parseProgress(remote.data) ?? emptyProgress();
  const raw = JSON.stringify(theirs);
  const { rev, raw: last } = loadShared();
  const mine = localRaw();
  saveShared(remote.rev, raw);
  if (mine === raw) return;
  if (mine === last) setProgress(() => theirs);
  else if (remote.rev !== rev) setProgress((p) => mergeProgress(p, theirs));
}

async function push(): Promise<void> {
  for (let i = 0; i < 3; i++) {
    const { rev, raw: last } = loadShared();
    const raw = localRaw();
    if (raw === last) return;
    const res = await fetch(URL, { method: 'PUT', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: `{"rev":${rev},"data":${raw}}` });
    if (res.status === 409) take(await res.json());
    else if (res.ok) saveShared((await res.json()).rev, raw);
    else throw new Error(`Server antwortet mit ${res.status}`);
  }
}

let busy = false;
let again = false;
async function run(pull: boolean) {
  if (busy) { again = true; return; }
  busy = true;
  try {
    if (pull) {
      const res = await fetch(URL, { cache: 'no-store' });
      if (!res.ok) throw new Error(`Server antwortet mit ${res.status}`);
      take(await res.json());
    }
    await push();
  } catch (e) { console.warn('Abgleich später nochmals:', e); }
  busy = false;
  if (again) { again = false; void run(false); }
}

export function startSync() {
  if (!SYNC) return;
  let timer: ReturnType<typeof setTimeout> | undefined;
  window.addEventListener(CHANGE, () => { clearTimeout(timer); timer = setTimeout(() => void run(false), 500); });
  // Beim Verlassen der Seite sofort senden, die Anfrage läuft dank keepalive zu Ende.
  window.addEventListener('pagehide', () => { clearTimeout(timer); void run(false); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void run(true); });
  window.addEventListener('online', () => void run(true));
  void run(true);
}
