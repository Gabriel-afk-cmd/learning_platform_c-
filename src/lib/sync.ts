import { emptyProgress, mergeProgress, parseProgress } from './progress';
import { CHANGE, clearProgress, getProgress, setProgress } from './store';

/**
 * Gleicht den Fortschritt mit dem eigenen Server ab. Läuft nur, wenn die Seite mit PUBLIC_SYNC=1
 * gebaut wurde. Der Browser speichert weiterhin selbst, deshalb geht bei einem Ausfall nichts verloren.
 */
export const SYNC = import.meta.env.PUBLIC_SYNC === '1';

const API = '/api/progress';
const KEY = 'pong-quest-sync';
/** Letzter Stand, den Server und Browser gemeinsam haben */
interface Shared { rev: number; raw: string; user?: string }
const nothing = (): Shared => ({ rev: 0, raw: JSON.stringify(emptyProgress()) });
let shared = nothing();

function loadShared(): Shared {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (s && typeof s.raw === 'string') shared = s; } catch { /* bleibt im Speicher */ }
  return shared;
}
function saveShared(rev: number, raw: string, user?: string) {
  shared = { rev, raw, user };
  try { localStorage.setItem(KEY, JSON.stringify(shared)); } catch { /* bleibt im Speicher */ }
}
const localRaw = () => JSON.stringify(getProgress());

/** Übernimmt den Stand vom Server und behält, was nur hier gemacht wurde. */
function take(remote: { rev: number; data: unknown; user: string }) {
  // Vorher war hier ein anderes Konto angemeldet: Dessen Stand gehört nicht in dieses.
  const before = loadShared().user;
  if (before && before !== remote.user) { shared = nothing(); saveShared(0, shared.raw); clearProgress(); }
  const theirs = parseProgress(remote.data) ?? emptyProgress();
  const raw = JSON.stringify(theirs);
  const { rev, raw: last } = loadShared();
  const mine = localRaw();
  saveShared(remote.rev, raw, remote.user);
  if (mine === raw) return;
  if (mine === last) setProgress(() => theirs);
  else if (remote.rev !== rev) setProgress((p) => mergeProgress(p, theirs));
}

async function push(): Promise<void> {
  for (let i = 0; i < 3; i++) {
    const { rev, raw: last, user } = loadShared();
    if (!user) return; // Zuerst muss der Server sagen, welches Konto angemeldet ist.
    const raw = localRaw();
    if (raw === last) return;
    const res = await fetch(API, { method: 'PUT', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: `{"rev":${rev},"user":${JSON.stringify(user)},"data":${raw}}` });
    if (res.status === 409) take(await res.json());
    else if (res.ok) saveShared((await res.json()).rev, raw, user);
    else if (res.status === 401) return toLogin();
    else throw new Error(`Server antwortet mit ${res.status}`);
  }
}

/** Die Anmeldung ist abgelaufen. Der Stand bleibt im Browser und wird nach dem Login gesendet. */
function toLogin() { location.assign(`/login/?weiter=${encodeURIComponent(location.pathname)}`); }

/** Meldet ab. Der Stand verlässt den Browser erst, wenn der Server ihn hat. */
export async function leave() {
  try { await push(); } catch { /* unten geprüft */ }
  if (localRaw() !== loadShared().raw && !confirm('Dein letzter Fortschritt ist noch nicht auf dem Server. Trotzdem abmelden und ihn verlieren?')) return;
  const res = await fetch('/api/auth/sign-out', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => null);
  if (!res?.ok) return alert('Abmelden hat nicht geklappt. Prüfe deine Internetverbindung.');
  leaving = true;
  clearProgress();
  try { localStorage.removeItem(KEY); } catch { /* war nie gespeichert */ }
  location.assign('/login/');
}

let leaving = false;
let busy = false;
let again = false;
async function run(pull: boolean) {
  if (leaving) return;
  if (busy) { again = true; return; }
  busy = true;
  try {
    if (pull) {
      const res = await fetch(API, { cache: 'no-store' });
      if (res.status === 401) return toLogin();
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
