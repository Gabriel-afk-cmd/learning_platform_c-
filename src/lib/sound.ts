import type { Audio } from './progress';
import { getProgress, onProgress } from './store';
import { worldNow } from './worlds';

/**
 * Geräusche und Musik. Alles läuft über einen AudioContext: Geräusche liegen zusammen in `effekte.mp3`
 * und werden dort herausgeschnitten, Musik läuft als Schleife. `ton.json` sagt, wo was liegt.
 * Fehlen die Dateien, piepst es wie früher, und die Musik bleibt aus.
 */
export type Sfx = keyof typeof BEEPS;
/**
 * Jede Welt hat eigene Stücke: `karte-3.mp3` gehört zu Welt 3. Fehlt eines, läuft das ohne Nummer.
 * `aufgabe` ist die ruhige Fassung der Kartenmusik, zum Arbeiten und Nachlesen.
 */
export type Track = 'karte' | 'boss' | 'aufgabe';

/** Ersatztöne in Hertz, falls `effekte.mp3` fehlt */
const BEEPS = {
  klick: [660], richtig: [660, 880], falsch: [220, 180], muenze: [523, 784], fund: [523, 659, 784, 1047, 784, 1047],
  treffer: [440, 880], abgewehrt: [220, 180], monster: [110, 90], besiegt: [330, 220, 110], sieg: [523, 659, 784, 1047, 784, 1047],
  schlaeger: [440], wand: [220], tor: [150], miau: [523, 440], schnurren: [180, 160, 180], fressen: [330, 392, 523],
  kiste: [523, 659, 784], stoff: [660, 880], wolken: [392, 523, 659],
};
/** Diese klingen jedes Mal leicht anders, sonst nervt die Wiederholung. */
const VARIED: Sfx[] = ['schlaeger', 'wand', 'treffer', 'miau', 'klick', 'stoff'];

/** Alle Angaben in Sekunden. Bei Musik läuft die Schleife von `start` bis `end`, davor und danach ist Reserve für das MP3-Format. */
interface Cut { start: number; end: number }
interface Plan { effekte: Record<Sfx, Cut>; musik: Record<string, Cut> }

const FADE = 0.6;
const PLACE = 'pong-quest-musik';
/** So lange nach dem Seitenwechsel geht die Musik an derselben Stelle weiter. */
const RESUME = 15_000;
/** In den Aufgaben läuft die Musik so lange weiter, auch wenn der Editor die Seite verdeckt. */
const COVERED = 20 * 60_000;

let ctx: AudioContext | undefined;
let plan: Promise<Plan | null> | undefined;
const files = new Map<string, Promise<AudioBuffer | null>>();
let effects: GainNode;
let music: GainNode;

const settings = (): Audio => getProgress().audio ?? { on: false, music: 0, effects: 0 };
// Das Ohr hört Lautstärke nicht linear. Im Quadrat fühlt sich der Regler gleichmässig an.
const loud = (percent: number) => (percent / 100) ** 2;
const folder = () => document.documentElement.dataset.ton ?? '/ton/';

function context(): AudioContext {
  if (ctx) return ctx;
  ctx = new AudioContext();
  effects = ctx.createGain();
  music = ctx.createGain();
  effects.connect(ctx.destination);
  music.connect(ctx.destination);
  applyVolume();
  return ctx;
}
function applyVolume() {
  if (!ctx) return;
  const a = settings();
  effects.gain.setTargetAtTime(a.on ? loud(a.effects) : 0, ctx.currentTime, 0.03);
  music.gain.setTargetAtTime(a.on ? loud(a.music) : 0, ctx.currentTime, 0.03);
}

const loadPlan = () => (plan ??= fetch(`${folder()}ton.json`).then((r) => (r.ok ? (r.json() as Promise<Plan>) : null)).catch(() => null));
function load(name: string): Promise<AudioBuffer | null> {
  let file = files.get(name);
  if (!file) {
    file = fetch(`${folder()}${name}.mp3`)
      .then(async (r) => (r.ok ? await context().decodeAudioData(await r.arrayBuffer()) : null))
      .catch(() => null);
    files.set(name, file);
  }
  return file;
}

function beep(notes: number[]) {
  const c = context();
  notes.forEach((freq, i) => {
    const at = c.currentTime + i * 0.08;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.08);
    osc.connect(gain).connect(effects);
    osc.start(at);
    osc.stop(at + 0.08);
  });
}

/** Spielt ein Geräusch, auf Wunsch erst nach `delay` Sekunden. Ohne eingeschalteten Ton passiert nichts. */
export function play(name: Sfx, delay = 0) {
  if (!settings().on) return;
  const asked = performance.now();
  void (async () => {
    const c = context();
    void c.resume();
    const [cuts, buffer] = await Promise.all([loadPlan(), load('effekte')]);
    const cut = cuts?.effekte[name];
    if (!cut || !buffer) return beep(BEEPS[name]);
    // Beim ersten Mal lädt die Datei noch. Ein Geräusch, das zu spät kommt, wirkt falsch.
    if (performance.now() - asked > 600) return;
    const src = c.createBufferSource();
    src.buffer = buffer;
    if (VARIED.includes(name)) src.playbackRate.value = 0.95 + Math.random() * 0.1;
    src.connect(effects);
    src.start(c.currentTime + delay, cut.start, cut.end - cut.start);
  })().catch(() => { /* Ton ist nur eine Zugabe */ });
}

/** Ein laufendes Stück. `began` ist der Zeitpunkt, an dem es bei gleichem Tempo am Anfang gestanden wäre. */
interface Playing { src: AudioBufferSourceNode; gain: GainNode; cut: Cut; began: number; rate: number }
let wanted: { track: Track; world: number; sea: boolean } | null = null;
/** `file` ist der Name der Datei, die wirklich läuft */
let current: { file: string; layers: Playing[] } | null = null;
let turn = 0;
/** Solange ein Video läuft, schweigt die Musik. */
let film = false;
let choice = 0;

const position = (p: Playing) => {
  const length = p.cut.end - p.cut.start;
  return (((context().currentTime - p.began) * p.rate) % length + length) % length;
};

function layer(buffer: AudioBuffer, cut: Cut, volume: number, from: number): Playing {
  const c = context();
  const src = c.createBufferSource();
  const gain = c.createGain();
  src.buffer = buffer;
  src.loop = true;
  src.loopStart = cut.start;
  src.loopEnd = cut.end;
  gain.gain.setValueAtTime(0, c.currentTime);
  gain.gain.linearRampToValueAtTime(volume, c.currentTime + FADE);
  src.connect(gain).connect(music);
  src.start(0, cut.start + from);
  return { src, gain, cut, began: c.currentTime - from, rate: 1 };
}
function fadeOut(seconds: number) {
  if (!current || !ctx) return;
  for (const { src, gain } of current.layers) {
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(0, ctx.currentTime, seconds / 4);
    src.stop(ctx.currentTime + seconds);
  }
  current = null;
}

/** Bringt das, was läuft, auf den Stand von `wanted` und den Einstellungen. */
async function update() {
  const mine = ++turn;
  const a = settings();
  const next = wanted && !film && a.on && a.music > 0 ? wanted : null;
  if (!next) { savePlace(); return fadeOut(FADE); }
  const cuts = await loadPlan();
  if (mine !== turn || !cuts) return;
  const own = `${next.track}-${next.world}`;
  const file = cuts.musik[own] ? own : next.track;
  if (current?.file === file) return;
  const [buffer, sea] = await Promise.all([load(file), next.sea ? load('meer') : null]);
  if (mine !== turn || !buffer) return;
  fadeOut(FADE);
  const cut = cuts.musik[file];
  const from = readPlace(file) % (cut.end - cut.start);
  current = { file, layers: [layer(buffer, cut, 1, from)] };
  if (sea) current.layers.push(layer(sea, cuts.musik.meer, 0.5, 0));
}

/** Wählt die Musik der Seite. Ohne `world` gilt die Welt, in der es weitergeht. `null` macht sie aus, `later` wartet so viele Sekunden, etwa bis eine Fanfare vorbei ist. */
export function setMusic(track: Track | null, { world, sea = false, later = 0 }: { world?: number; sea?: boolean; later?: number } = {}) {
  const next = track && { track, world: world ?? worldNow(getProgress()), sea };
  const mine = ++choice;
  if (!later) { wanted = next; void update(); return; }
  wanted = null;
  void update();
  setTimeout(() => { if (mine === choice) { wanted = next; void update(); } }, later * 1000);
}
/** Einen Halbton höher und schneller, für den letzten Treffer gegen einen Boss */
export function hurry() {
  if (!current || !ctx) return;
  for (const p of current.layers) {
    p.began = ctx.currentTime - position(p) / 1.06;
    p.rate = 1.06;
    p.src.playbackRate.setTargetAtTime(1.06, ctx.currentTime, 0.1);
  }
}

function readPlace(file: string): number {
  try {
    const s = JSON.parse(sessionStorage.getItem(PLACE) ?? 'null') as { file: string; at: number; when: number } | null;
    return s && s.file === file && Date.now() - s.when < RESUME ? s.at : 0;
  } catch { return 0; }
}
function savePlace() {
  if (!current) return;
  try { sessionStorage.setItem(PLACE, JSON.stringify({ file: current.file, at: position(current.layers[0]), when: Date.now() })); } catch { /* fängt dann vorne an */ }
}

/** Läuft auf jeder Seite einmal, siehe Base.astro. */
export function startSound() {
  const { musik, welt } = document.documentElement.dataset;
  if (musik) wanted = { track: musik === 'aufgabe' ? 'aufgabe' : 'karte', world: Number(welt) || worldNow(getProgress()), sea: musik === 'meer' };
  const refresh = () => {
    applyVolume();
    // Ohne Ton wird gar nichts geladen
    if (settings().on) { void load('effekte'); void loadPlan(); }
    void update();
  };
  onProgress(refresh);
  if (settings().on) refresh();
  // Browser erlauben Ton erst nach einer Berührung. Je nach Browser gilt die von der Seite davor noch.
  const wake = () => { if (settings().on && !document.hidden) void context().resume(); };
  for (const sign of ['pointerdown', 'keydown']) window.addEventListener(sign, wake, { passive: true });
  // Im Hintergrund ist Ruhe. Nur wer an einer Aufgabe sitzt, hört noch eine Weile weiter.
  let quiet: ReturnType<typeof setTimeout> | undefined;
  document.addEventListener('visibilitychange', () => {
    clearTimeout(quiet);
    if (!document.hidden) wake();
    else if (musik === 'aufgabe') quiet = setTimeout(() => void ctx?.suspend(), COVERED);
    else void ctx?.suspend();
  });
  // Diese Ereignisse steigen nicht auf, darum `capture`
  for (const sign of ['play', 'pause', 'ended']) document.addEventListener(sign, () => {
    film = [...document.querySelectorAll('video')].some((v) => !v.paused && !v.ended);
    void update();
  }, { capture: true });
  window.addEventListener('pagehide', savePlace);
}
