#!/usr/bin/env node
/**
 * Baut ein Lernvideo aus tools/video/filme/<id>.js und einer Stimme.
 *
 *   node tools/video/film.mjs text <id>        Sprechtext für ElevenLabs ausgeben
 *   node tools/video/film.mjs ton <id>         Stimme zerlegen, Zeitplan und Tonspur bauen
 *   node tools/video/film.mjs bogen <id>       Übersicht mit einem Bild pro Zeile und Szenenwechsel
 *   node tools/video/film.mjs bild <id> <sek>  Ein einzelnes Bild in voller Grösse
 *   node tools/video/film.mjs rendern <id>     Video und Vorschaubild nach public/videos/
 *
 * Die Stimme liegt in $VIDEO_ORDNER/<id>/stimme.mp3 (nicht im Repo).
 * Braucht ffmpeg und Playwright mit Chromium. Siehe tools/video/README.md.
 */
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HIER = dirname(fileURLToPath(import.meta.url)), REPO = join(HIER, '../..');
const [befehl, id, wert] = process.argv.slice(2);
if (!['text', 'ton', 'bogen', 'bild', 'rendern'].includes(befehl) || !/^\d-\d+$/.test(id ?? '')) { console.error('Aufruf: node tools/video/film.mjs text|ton|bogen|bild|rendern <id>   (id wie 0-1)'); process.exit(1); }

const FPS = 30, RATE = 48000;
const BAU = join(HIER, '.bau', id), STIMME = join(process.env.VIDEO_ORDNER ?? '/mnt/project-files/videos', id, 'stimme.mp3');
const PLAN = join(BAU, 'plan.json'), TON = join(BAU, 'ton.wav');
const quelle = join(HIER, 'filme', `${id}.js`);
const film = (await import(pathToFileURL(quelle))).default;
const zeilen = film.szenen.flatMap((s, i) => s.zeilen.map((z) => ({ ...z, szene: i })));
const ff = (args, opt = {}) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { maxBuffer: 2 ** 30, ...opt });
mkdirSync(BAU, { recursive: true });

// ---------------------------------------------------------------- Sprechtext

/** Gesprochen wird der Untertitel ohne «», mit «C Sharp» und mit ß, damit die Stimme lange Vokale trifft. «else» würde sonst wie der Vorname gelesen. `s` ersetzt das ganz. */
function sprich(t) { return t.replace(/[«»]/g, '').replace(/C#/g, 'C Sharp').replace(/\belse\b/g, 'Els').replace(/\b(h|H)eiss/g, '$1eiß').replace(/\b(w|W)eiss/g, '$1eiß').replace(/\b(g|G)r([oö])ss/g, '$1r$2ß').replace(/Spass/g, 'Spaß').replace(/Fuss/g, 'Fuß').replace(/\b(a|A)uss(en|er)/g, '$1uß$2'); }
if (befehl === 'text') {
  const text = zeilen.map((z) => z.s ?? sprich(z.t)).join(' <break time="1.5s" />\n\n');
  console.log(text); console.error(`\n${zeilen.length} Zeilen, ${text.length} Zeichen, etwa ${Math.round(text.length / 2 / 10) * 10} Credits`);
}

// ------------------------------------------------------------------- Tonspur

/** Stille Stellen als [von, bis] in Sekunden */
function pausen(pcm) {
  const f = RATE / 100, still = []; let ab = -1;
  for (let i = 0; i <= pcm.length / f; i++) {
    let m = 0; for (let j = i * f; j < Math.min(pcm.length, (i + 1) * f); j++) m = Math.max(m, Math.abs(pcm[j]));
    if (m < 0.0065 && i < pcm.length / f - 1) { if (ab < 0) ab = i; } else if (ab >= 0) { if (i - ab >= 18) still.push([ab / 100, i / 100]); ab = -1; }
  }
  return still;
}

/** Kleine Geräusche, gerechnet statt aufgenommen. Leise, damit die Stimme vorne bleibt. */
const GERAEUSCHE = {
  plopp: [0.16, (t) => Math.sin(2 * Math.PI * (420 * t + 900 * t * t)) * Math.exp(-t * 28) * 0.16],
  ding: [0.9, (t) => (Math.sin(2 * Math.PI * 880 * t) + 0.5 * Math.sin(2 * Math.PI * 1318.5 * t) * (t > 0.09 ? 1 : 0)) * Math.exp(-t * 5.5) * 0.1],
  falsch: [0.4, (t) => Math.sign(Math.sin(2 * Math.PI * (t < 0.16 ? 196 : 147) * t)) * Math.exp(-t * 7) * 0.045],
  tippen: [0.9, (t) => { const k = t % 0.085; return Math.sin(t * 91234.5) * Math.sin(t * 53211.7) * Math.exp(-k * 260) * 0.07; }],
  wusch: [0.5, (t) => { const h = Math.sin((Math.PI * t) / 0.5) ** 2; return Math.sin(t * 7411.3 + 9 * Math.sin(t * 3127.1)) * Math.sin(t * 2113.7) * h * 0.035; }],
};

function ton() {
  if (!existsSync(STIMME)) throw new Error(`Stimme fehlt: ${STIMME}`);
  const roh = ff(['-i', STIMME, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-']);
  const pcm = new Float32Array(roh.buffer, roh.byteOffset, roh.length / 4), still = pausen(pcm);
  // Zwischen zwei Zeilen steht im Sprechtext eine Pause von 1.5 s. Dazu kommt die natürliche Pause am Satzende.
  let gross = still.filter(([a, b]) => b - a > 1.3 && a > 0.3 && b < pcm.length / RATE - 0.3);
  // Manchmal macht die Stimme auch mitten in einer Zeile eine lange Pause. Sie fällt weg, wenn sie deutlich kürzer ist als alle anderen.
  const laenge = ([a, b]) => b - a, sortiert = [...gross].sort((x, y) => laenge(y) - laenge(x)), n = zeilen.length - 1;
  if (gross.length > n && laenge(sortiert[n - 1]) > laenge(sortiert[n]) * 1.08) gross = gross.filter((g) => laenge(g) >= laenge(sortiert[n - 1]));
  if (gross.length !== zeilen.length - 1) throw new Error(`Die Stimme hat ${gross.length + 1} Teile, der Film ${zeilen.length} Zeilen. Grosse Pausen enden bei ${gross.map((g) => g[1].toFixed(1)).join(', ')}`);
  const teile = zeilen.map((_, i) => [i ? gross[i - 1][1] : still[0]?.[0] === 0 ? still[0][1] : 0, i < gross.length ? gross[i][0] : pcm.length / RATE]);

  let t = 0.7; const plan = { szenen: film.szenen.map(() => ({ zeilen: [] })), untertitel: [] }, setzen = [];
  zeilen.forEach((z, i) => {
    const [a, b] = teile[i], dauer = b - a, s = plan.szenen[z.szene];
    // Satzanfänge: die Sprechpause, die am nächsten bei der erwarteten Stelle liegt
    const saetze = z.t.split(/(?<=[.!?]»?) (?=[«A-ZÄÖÜ0-9])/), innen = still.filter(([x, y]) => x > a + 0.3 && y < b - 0.3), ab = [0]; let n = 0;
    for (const satz of saetze.slice(0, -1)) { n += satz.length + 1; const soll = (n / z.t.length) * dauer; const p = innen.map(([x, y]) => [Math.abs((x + y) / 2 - a - soll) - (y - x) * 2, y - a - 0.05]).filter((x) => x[1] > ab.at(-1) + 0.3).sort((x, y) => x[0] - y[0])[0]; ab.push(p ? p[1] : soll); }
    s.zeilen.push({ von: t, bis: t + dauer, saetze: ab.map((x) => t + x) });
    const letzte = zeilen[i + 1]?.szene !== z.szene, luecke = (z.pause ?? 0) + (letzte ? 1 : 0.6);
    saetze.forEach((satz, k) => plan.untertitel.push({ t: satz, von: t + ab[k] - 0.05, bis: k < saetze.length - 1 ? t + ab[k + 1] - 0.05 : t + dauer + Math.min(luecke - 0.15, 0.6) }));
    setzen.push([a, dauer, t]); t += dauer + luecke;
    // Der Szenenwechsel liegt in der Lücke, auf ganzen Bildern
    if (letzte) { s.bis = i === zeilen.length - 1 ? Math.ceil((t + 1.5) * FPS) / FPS : Math.round((t - 0.65) * FPS) / FPS; if (plan.szenen[z.szene + 1]) plan.szenen[z.szene + 1].von = s.bis; }
  });
  plan.szenen[0].von = 0; plan.dauer = plan.szenen.at(-1).bis;

  const aus = new Float32Array(Math.round(plan.dauer * RATE));
  for (const [a, d, bei] of setzen) { const v = Math.max(0, Math.round((a - 0.04) * RATE)), l = Math.round((d + 0.12) * RATE), z0 = Math.round((bei - 0.04) * RATE), r = RATE * 0.02; for (let j = 0; j < l && v + j < pcm.length; j++) aus[z0 + j] += pcm[v + j] * Math.min(1, j / r, (l - j) / r); }
  const geraeusch = (art, bei) => { const g = GERAEUSCHE[art]; if (!g) throw new Error(`Geräusch «${art}» gibt es nicht`); const z0 = Math.round(bei * RATE); for (let j = 0; j < g[0] * RATE && z0 + j < aus.length; j++) aus[z0 + j] += g[1](j / RATE) * Math.min(1, (g[0] * RATE - j) / 500); };
  film.szenen.forEach((s, i) => { if (i) geraeusch('wusch', plan.szenen[i].von); for (const [z, art] of s.toene ?? []) geraeusch(art, beginn(plan.szenen[i], z)); });
  ff(['-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', '-', join(BAU, 'mix.wav')], { input: Buffer.from(aus.buffer) });
  // Gleiche Lautstärke wie die anderen Videos: zuerst messen, dann gleichmässig anheben
  const ziel = 'loudnorm=I=-16:TP=-1.5:LRA=11', mess = spawnText(['-hide_banner', '-i', join(BAU, 'mix.wav'), '-af', `${ziel}:print_format=json`, '-f', 'null', '-']), m = JSON.parse(mess.slice(mess.lastIndexOf('{'), mess.lastIndexOf('}') + 1));
  ff(['-i', join(BAU, 'mix.wav'), '-af', `${ziel}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`, '-ar', String(RATE), TON]);
  writeFileSync(PLAN, JSON.stringify(plan, null, 1));
  console.log(`${zeilen.length} Zeilen, ${plan.dauer.toFixed(1)} s, Zeitplan und Tonspur in ${BAU}`);
}
/** Gleiche Zeitangabe wie in den Szenen: 1.5 = Mitte der Zeile 1, [1, 2] = zweiter Satz der Zeile 1 */
function beginn(s, z) { if (Array.isArray(z)) return s.zeilen[z[0]].saetze[z[1] - 1]; const l = s.zeilen[Math.floor(z)]; return l.von + (z % 1) * (l.bis - l.von); }
function spawnText(args) { return execFileSync('sh', ['-c', 'exec ffmpeg "$@" 2>&1', 'sh', ...args], { encoding: 'utf8' }); }

// -------------------------------------------------------------------- Bilder

const TYP = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
async function browser(anzahl) {
  const server = createServer((q, a) => { const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p === '/' || p === '\\') return a.setHeader('content-type', 'text/html').end('<!doctype html><canvas></canvas>'); try { const d = readFileSync(join(REPO, p)); a.setHeader('content-type', TYP[extname(p)] ?? 'application/octet-stream').end(d); } catch { a.writeHead(404).end(); } });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch();
  const plan = JSON.parse(readFileSync(PLAN, 'utf8'));
  const seiten = await Promise.all(Array.from({ length: anzahl }, async () => {
    const s = await b.newPage(); s.on('pageerror', (e) => { console.error(e.message); }); await s.goto(`http://127.0.0.1:${server.address().port}/`);
    await s.evaluate(async ([id, plan]) => {
      const schrift = (name, datei, weight) => new FontFace(name, `url(/node_modules/@fontsource/${datei})`, { weight }).load().then((f) => document.fonts.add(f));
      await Promise.all([...[400, 500, 600, 700].map((d) => schrift('Fredoka', `fredoka/files/fredoka-latin-${d}-normal.woff2`, String(d))), ...[400, 700].map((d) => schrift('JetBrains Mono', `jetbrains-mono/files/jetbrains-mono-latin-${d}-normal.woff2`, String(d)))]);
      const { buehne, bild } = await import('/tools/video/buehne.js'), film = (await import(`/tools/video/filme/${id}.js`)).default;
      const c = document.querySelector('canvas'); c.width = 1920; c.height = 1080; const b = buehne(c.getContext('2d', { alpha: false }));
      window.zeig = (t, ohne) => bild(b, film, ohne ? { ...plan, untertitel: [] } : plan, t);
      window.foto = (t, breite = 1920, q = 0.93, ohne = false) => { window.zeig(t, ohne); let k = c; if (breite !== 1920) { k = document.createElement('canvas'); k.width = breite; k.height = (breite * 9) / 16; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, k.width, k.height); } return k.toDataURL('image/jpeg', q).slice(23); };
    }, [id, plan]);
    return s;
  }));
  return { plan, seiten, zu: async () => { await b.close(); server.close(); } };
}

async function bogen() {
  const { plan, seiten: [s], zu } = await browser(1), zeiten = [];
  plan.szenen.forEach((z, i) => { if (i) zeiten.push([z.von + 0.22, `Wechsel ${i}`]); z.zeilen.forEach((l, k) => { const spaeter = l.bis + 0.1; if (l.bis - l.von > 4.5) zeiten.push([l.von + (l.bis - l.von) * 0.5, `${i}.${k} halb`]); zeiten.push([spaeter, `${i}.${k}`]); }); });
  const data = await s.evaluate((zeiten) => { const sp = 6, w = 480, h = 270, k = document.createElement('canvas'); k.width = sp * w; k.height = Math.ceil(zeiten.length / sp) * (h + 26); const x = k.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, k.width, k.height); x.imageSmoothingQuality = 'high'; zeiten.forEach(([t, name], i) => { window.zeig(t); const px = (i % sp) * w, py = Math.floor(i / sp) * (h + 26); x.drawImage(document.querySelector('canvas'), px, py + 24, w - 4, h); x.fillStyle = '#000'; x.font = '18px sans-serif'; x.fillText(`${name}  (${t.toFixed(1)} s)`, px + 6, py + 18); }); return k.toDataURL('image/jpeg', 0.9).slice(23); }, zeiten);
  await zu(); const ziel = join(BAU, 'bogen.jpg'); writeFileSync(ziel, Buffer.from(data, 'base64')); console.log(`${zeiten.length} Bilder: ${ziel}`);
}

async function rendern() {
  const anzahl = Math.min(4, cpus().length), { plan, seiten, zu } = await browser(anzahl);
  // Vor `export default` stehen gemeinsame Helfer: Ändern sie sich, wird alles neu gerechnet, sonst nur die betroffene Szene
  const gemeinsam = readFileSync(join(HIER, 'buehne.js'), 'utf8') + readFileSync(quelle, 'utf8').split('export default')[0], start = Date.now();
  const stuecke = plan.szenen.map((s, i) => {
    const rel = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round((v - s.von) * 1000) : v)), art = (n) => film.szenen[n] ? `${film.szenen[n].titel}${film.szenen[n].zeichne}` : '';
    const hash = createHash('sha1').update([gemeinsam, art(i), art(i - 1), rel([s, i ? plan.szenen[i - 1] : 0, plan.untertitel.filter((u) => u.bis > s.von && u.von < s.bis)])].join('|')).digest('hex').slice(0, 12);
    return { von: Math.round(s.von * FPS), bis: Math.round(s.bis * FPS), datei: join(BAU, `szene-${i}-${hash}.mp4`), i };
  });
  const offen = stuecke.filter((s) => !existsSync(s.datei)).sort((a, b) => b.bis - b.von - a.bis + a.von); console.log(`${offen.length} von ${stuecke.length} Szenen rechnen`);
  await Promise.all(seiten.map(async (seite) => {
    for (let s; (s = offen.shift());) {
      const teil = s.datei.replace('.mp4', '.teil.mp4'), p = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-tune', 'animation', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-threads', '1', teil], { stdio: ['pipe', 'inherit', 'inherit'] });
      const fertig = new Promise((ok, nein) => p.on('close', (c) => (c ? nein(new Error(`ffmpeg ${c}`)) : ok())));
      for (let f = s.von; f < s.bis; f += 10) for (const d of await seite.evaluate(([a, b, fps]) => Array.from({ length: b - a }, (_, i) => window.foto((a + i) / fps + 0.0001)), [f, Math.min(s.bis, f + 10), FPS])) if (!p.stdin.write(Buffer.from(d, 'base64'))) await new Promise((ok) => p.stdin.once('drain', ok));
      p.stdin.end(); await fertig; execFileSync('mv', [teil, s.datei]); console.log(`Szene ${s.i} fertig nach ${Math.round((Date.now() - start) / 1000)} s`);
    }
  }));
  const v = film.vorschau ?? [0, 0.5], poster = await seiten[0].evaluate((t) => window.foto(t, 1280, 0.88, true), beginn(plan.szenen[v[0]], v[1])); await zu();
  const ziel = join(REPO, 'public/videos', id); writeFileSync(`${ziel}.jpg`, Buffer.from(poster, 'base64'));
  writeFileSync(join(BAU, 'liste.txt'), stuecke.map((s) => `file '${s.datei}'`).join('\n'));
  ff(['-f', 'concat', '-safe', '0', '-i', join(BAU, 'liste.txt'), '-i', TON, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', `${ziel}.mp4`]);
  console.log(`${ziel}.mp4`);
}

if (befehl === 'ton') ton();
if (befehl === 'bogen') await bogen();
if (befehl === 'rendern') await rendern();
if (befehl === 'bild') { const { seiten: [s], zu } = await browser(1); const ziel = join(BAU, `bild-${wert}.jpg`); writeFileSync(ziel, Buffer.from(await s.evaluate((t) => window.foto(t), Number(wert)), 'base64')); await zu(); console.log(ziel); }
