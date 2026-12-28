/**
 * Zeichenwerkzeug für die Lernvideos. Läuft im Browser auf einem Canvas mit 1920 × 1080.
 * Alles hängt nur von der Zeit ab: gleiche Zeit, gleiches Bild. Kein Zufall, keine Uhr.
 * Die Untertitel liegen unten ab y = 900, die Szenen bleiben darüber.
 */
export const W = 1920, H = 1080;
export const F = {
  grund: '#dbe9e4', nacht: '#1a2238', nacht2: '#2b3658', tinte: '#161d30', weiss: '#ffffff', grau: '#8a96b0',
  gelb: '#f7cd45', orange: '#f07820', pink: '#d81b7a', gruen: '#1fae85', mint: '#5ff0c0', blau: '#2554c7', hellblau: '#8fb8ff', rot: '#d02040', haut: '#ffdfb8',
};
const RUND = 'Fredoka', CODE = 'JetBrains Mono';
export const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** Sanfter Start und Schluss */
export const sanft = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
/** Schiesst kurz über das Ziel hinaus */
export const feder = (x) => { x = klemm(x); return x === 0 || x === 1 ? x : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; };
export const misch = (a, b, x) => a + (b - a) * x;

const WORT = /(\/\/.*)|(\$?"[^"]*"?)|\b(\d+(?:\.\d+)?)\b|\b(int|double|string|bool|var|public|private|class|new|void|return|if|else|for|foreach|while|in|const|static|get|set|true|false|null|using|namespace|enum|event|this|override|async|await)\b|\b([A-Z]\w*)\b/g;
const HTML = /("[^"]*")|(<\/?\w+|\/?>)|(@\w+)|\b(\w+)(?==)/g, CSS = /(\/\*.*)|(^\s*\.\w+)|([\w-]+)(?=:)|(\b\d+(?:px|%)?)/g;
const FARBEN = { cs: [WORT, '#8a96b0', '#ffb37a', '#f7cd45', '#8fb8ff', '#6fe3c0'], html: [HTML, '#ffb37a', '#8fb8ff', '#f7cd45', '#6fe3c0'], css: [CSS, '#8a96b0', '#6fe3c0', '#8fb8ff', '#f7cd45'] };
function faerbe(zeile, art) {
  const [regel, ...farben] = FARBEN[art];
  const teile = []; let ab = 0;
  for (const m of zeile.matchAll(regel)) {
    if (m.index > ab) teile.push([zeile.slice(ab, m.index), '#e8edf8']);
    teile.push([m[0], farben[m.slice(1).findIndex(Boolean)]]);
    ab = m.index + m[0].length;
  }
  if (ab < zeile.length) teile.push([zeile.slice(ab), '#e8edf8']);
  return teile;
}

export function buehne(c) {
  const b = { c };
  /** Zeichnet mit Deckkraft und Grösse um einen Mittelpunkt. p = 0 ist unsichtbar, p = 1 fertig. */
  b.pop = (p, x, y, fn) => { if (p <= 0) return; c.save(); c.globalAlpha *= klemm(p * 2.5); const s = 0.6 + 0.4 * feder(p); c.translate(x, y); c.scale(s, s); c.translate(-x, -y); fn(); c.restore(); };
  /** Schiebt herein: dx, dy ist der Abstand am Anfang */
  b.schieb = (p, dx, dy, fn) => { if (p <= 0) return; c.save(); c.globalAlpha *= klemm(p * 2); c.translate(dx * (1 - sanft(p)), dy * (1 - sanft(p))); fn(); c.restore(); };
  b.blass = (a, fn) => { if (a <= 0) return; c.save(); c.globalAlpha *= klemm(a); fn(); c.restore(); };

  b.form = (x, y, w, h, r = 18) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  b.karte = (x, y, w, h, { farbe = F.weiss, rand = F.tinte, dicke = 5, r = 20, schatten = true } = {}) => {
    if (schatten) { c.fillStyle = 'rgb(22 29 48 / .18)'; b.form(x + 8, y + 10, w, h, r); c.fill(); }
    b.form(x, y, w, h, r); c.fillStyle = farbe; c.fill();
    if (dicke) { c.lineWidth = dicke; c.strokeStyle = rand; c.stroke(); }
  };
  // Der winzige Buchstabenabstand schaltet Ligaturen ab. Sonst würde aus >= das Zeichen ≥, das man so nicht tippen kann.
  b.schrift = (g, { code = false, dicke = 600 } = {}) => { c.font = `${code ? (dicke > 600 ? 700 : 400) : dicke} ${g}px "${code ? CODE : RUND}"`; c.letterSpacing = code ? '0.02px' : '0px'; };
  b.breite = (t, g, o) => { b.schrift(g, o); return c.measureText(t).width; };
  b.text = (t, x, y, { g = 44, farbe = F.tinte, mitte = false, rechts = false, code = false, dicke = 600 } = {}) => {
    b.schrift(g, { code, dicke }); c.fillStyle = farbe; c.textAlign = mitte ? 'center' : rechts ? 'right' : 'left'; c.textBaseline = 'middle'; c.fillText(t, x, y);
  };
  b.titel = (t) => b.text(t, 110, 68, { g: 52 });
  /** Schild mit Text, um den Mittelpunkt */
  b.schild = (t, x, y, { farbe = F.gelb, schrift = F.tinte, g = 40, code = false } = {}) => {
    const w = b.breite(t, g, { code, dicke: code ? 700 : 600 }) + g * 1.1, h = g * 1.65;
    b.form(x - w / 2, y - h / 2, w, h, 14); c.fillStyle = farbe; c.fill();
    b.text(t, x, y + 2, { g, farbe: schrift, mitte: true, code, dicke: code ? 700 : 600 });
  };
  b.pfeil = (x1, y1, x2, y2, p = 1, { farbe = F.tinte, dicke = 9 } = {}) => {
    if (p <= 0) return; p = sanft(p); const x = misch(x1, x2, p), y = misch(y1, y2, p), a = Math.atan2(y2 - y1, x2 - x1), k = dicke * 2.6;
    c.strokeStyle = c.fillStyle = farbe; c.lineWidth = dicke; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x - Math.cos(a) * k, y - Math.sin(a) * k); c.stroke();
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(a - 0.5) * k * 1.3, y - Math.sin(a - 0.5) * k * 1.3); c.lineTo(x - Math.cos(a + 0.5) * k * 1.3, y - Math.sin(a + 0.5) * k * 1.3); c.fill();
  };
  b.haken = (x, y, s, p = 1, farbe = F.gruen) => { if (p <= 0) return; c.strokeStyle = farbe; c.lineWidth = s / 4; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - s / 2, y); const q = klemm(p * 2); c.lineTo(x - s / 2 + (s / 3) * q, y + (s / 3) * q); if (p > 0.5) { const r = (p - 0.5) * 2; c.lineTo(misch(x - s / 6, x + s / 2, r), misch(y + s / 3, y - s / 2.6, r)); } c.stroke(); };

  /**
   * Codefenster. `zeilen` sind Texte. tippen: 0 bis 1 über alle Zeichen, Standard ganz da.
   * marke: [{ zeile, wort, p, farbe }] hinterlegt ein Wort, ohne `wort` die ganze Zeile.
   */
  b.code = (x, y, w, h, { datei, zeilen, g = 38, tippen = 1, marke = [], cursor = false, abstand = 1.65, art = datei?.endsWith('.css') ? 'css' : datei?.endsWith('.razor') ? 'html' : 'cs' }) => {
    b.karte(x, y, w, h, { farbe: F.nacht, dicke: 0 });
    let oben = y + 34;
    if (datei) { const bw = b.breite(datei, 28, { code: true }) + 36; b.form(x + 28, y + 22, bw, 48, 8); c.fillStyle = F.nacht2; c.fill(); b.text(datei, x + 46, y + 47, { g: 28, farbe: '#dfe6f7', code: true }); oben = y + 92; }
    b.schrift(g, { code: true }); const zw = c.measureText('0').width, zh = g * abstand, x0 = x + 46;
    const alle = zeilen.reduce((n, z) => n + z.length, 0); let rest = Math.round(alle * klemm(tippen)), ende = [x0, oben + zh / 2];
    zeilen.forEach((z, i) => {
      const cy = oben + zh * (i + 0.5);
      for (const m of marke) if (m.zeile === i && (m.p ?? 1) > 0) {
        const ab = m.wort ? z.indexOf(m.wort) : 0, len = m.wort ? m.wort.length : z.length; if (ab < 0) throw new Error(`Marke «${m.wort}» fehlt in: ${z}`);
        c.save(); c.globalAlpha *= klemm(m.p ?? 1) * 0.95; c.strokeStyle = m.farbe ?? F.gelb; c.lineWidth = 5; b.form(x0 + ab * zw - 8, cy - zh * 0.44, len * zw + 16, zh * 0.88, 8); c.stroke(); c.globalAlpha *= 0.22; c.fillStyle = m.farbe ?? F.gelb; c.fill(); c.restore();
      }
      if (rest <= 0) return;
      let s = 0;
      for (const [t, farbe] of faerbe(z, art)) { const teil = t.slice(0, Math.max(0, rest)); if (teil) b.text(teil, x0 + s * zw, cy, { g, farbe, code: true }); s += t.length; rest -= t.length; }
      ende = [x0 + (z.length + Math.min(0, rest)) * zw, cy];
    });
    if (cursor) { c.fillStyle = F.gelb; c.fillRect(ende[0] + 4, ende[1] - g * 0.6, 4, g * 1.2); }
    return { zw, zh, x0, y: (i) => oben + zh * (i + 0.5) };
  };
  /** Anteil der Zeichen in den ersten n Zeilen, für `tippen` */
  b.anteil = (zeilen, n) => zeilen.slice(0, n).join('').length / zeilen.join('').length;
  /** Terminal. zeilen: [{ t, p, ein }], ein = eingetippter Befehl (sonst Ausgabe), p = 0 bis 1 */
  b.terminal = (x, y, w, h, zeilen, { g = 38, titel = 'Terminal' } = {}) => {
    b.karte(x, y, w, h, { farbe: '#10151f', dicke: 0 });
    b.form(x, y, w, 58, [20, 20, 0, 0]); c.fillStyle = '#39435f'; c.fill();
    [F.rot, F.gelb, F.gruen].forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.arc(x + 36 + i * 34, y + 29, 10, 0, 7); c.fill(); });
    b.text(titel, x + w / 2, y + 31, { g: 28, farbe: '#dfe6f7', mitte: true });
    let i = 0;
    for (const z of zeilen) { if ((z.p ?? 1) <= 0) continue; const cy = y + 58 + g * 1.7 * (i++ + 0.75);
      if (z.ein) { b.text('>', x + 36, cy, { g, farbe: F.mint, code: true, dicke: 700 }); b.text(z.t.slice(0, Math.ceil(z.t.length * klemm(z.p ?? 1))), x + 36 + g * 1.2, cy, { g, farbe: '#ffffff', code: true }); }
      else b.blass(z.p ?? 1, () => b.text(z.t, x + 36, cy, { g, farbe: z.farbe ?? '#b9c6e4', code: true })); }
  };

  const augen = (x, y, s, { blick = [0, 0], zu = false }) => { for (const d of [-1, 1]) { if (zu) { c.strokeStyle = F.tinte; c.lineWidth = s * 0.16; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + d * s * 0.62 - s * 0.3, y); c.lineTo(x + d * s * 0.62 + s * 0.3, y); c.stroke(); continue; } c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + d * s * 0.62, y, s * 0.42, s * 0.52, 0, 0, 7); c.fill(); c.fillStyle = F.tinte; c.beginPath(); c.arc(x + d * s * 0.62 + blick[0] * s * 0.16, y + blick[1] * s * 0.2, s * 0.22, 0, 7); c.fill(); } };
  const mund = (x, y, s, laune, farbe = F.tinte) => { c.strokeStyle = c.fillStyle = farbe; c.lineWidth = s * 0.14; c.lineCap = 'round'; c.beginPath(); if (laune === 'staunt') { c.ellipse(x, y + s * 0.1, s * 0.18, s * 0.24, 0, 0, 7); c.fill(); return; } if (laune === 'neutral') { c.moveTo(x - s * 0.3, y); c.lineTo(x + s * 0.3, y); } else if (laune === 'traurig') c.arc(x, y + s * 0.4, s * 0.4, Math.PI * 1.2, Math.PI * 1.8); else c.arc(x, y - s * 0.15, s * 0.42, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); };
  /** Blinzeln: alle paar Sekunden kurz zu */
  b.blinzelt = (t, versatz = 0) => (t + versatz) % 3.7 > 3.58;
  b.ball = (x, y, r, { laune = 'froh', blick, zu } = {}) => { c.fillStyle = F.orange; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = r * 0.07; c.strokeStyle = F.tinte; c.stroke(); augen(x, y - r * 0.15, r * 0.5, { blick, zu }); mund(x, y + r * 0.38, r * 0.7, laune); };
  /** Schläger: x, y ist die Mitte */
  b.schlaeger = (x, y, h, farbe = F.pink, o = {}) => { const w = h * 0.24; b.form(x - w / 2, y - h / 2, w, h, w * 0.3); c.fillStyle = farbe; c.fill(); augen(x, y - h * 0.24, w * 0.42, o); };
  /** Bildschirm mit Gesicht. s = Breite, Mitte bei x, y */
  b.computer = (x, y, s, { laune = 'froh', blick, zu, leer = false } = {}) => { const h = s * 0.62; b.karte(x - s / 2, y - h / 2, s, h, { farbe: '#c3cdd3', r: s * 0.05 }); b.form(x - s * 0.46, y - h * 0.43, s * 0.92, h * 0.86, s * 0.025); c.fillStyle = F.nacht; c.fill(); c.fillStyle = '#a3afb8'; c.strokeStyle = F.tinte; c.lineWidth = 5; for (const [bx, by, bw, bh] of [[-0.07, 0.5, 0.14, 0.12], [-0.17, 0.61, 0.34, 0.05]]) { b.form(x + bx * s, y + by * h, bw * s, bh * h, 6); c.fill(); c.stroke(); } if (!leer) { augen(x, y - h * 0.1, s * 0.12, { blick, zu }); mund(x, y + h * 0.17, s * 0.17, laune, '#fff'); } };
  /** Spielfeld mit Mittellinie und Punktestand */
  b.feld = (x, y, w, h, { links, rechts } = {}) => { b.form(x, y, w, h, 12); c.fillStyle = F.nacht; c.fill(); c.fillStyle = '#3d4a72'; for (let j = 12; j < h - 10; j += 34) c.fillRect(x + w / 2 - 3, y + j, 6, 18); if (links !== undefined) { b.text(String(links), x + w / 2 - w * 0.1, y + h * 0.14, { g: h * 0.17, farbe: '#fff', mitte: true, dicke: 700 }); b.text(String(rechts), x + w / 2 + w * 0.1, y + h * 0.14, { g: h * 0.17, farbe: '#fff', mitte: true, dicke: 700 }); } };
  /** Schachtel als Bild für eine Variable. deckel: 0 zu, 1 offen. x, y ist die Mitte der Vorderseite. */
  b.schachtel = (x, y, w, { name, typ, wert, deckel = 1, p = 1 } = {}) => { const h = w * 0.62; c.lineWidth = 6; c.strokeStyle = F.tinte; c.lineJoin = 'round';
    c.fillStyle = '#8a5a2e'; c.beginPath(); c.moveTo(x - w / 2, y - h / 2); c.lineTo(x - w * 0.4, y - h * 0.78); c.lineTo(x + w * 0.4, y - h * 0.78); c.lineTo(x + w / 2, y - h / 2); c.closePath(); c.fill(); c.stroke();
    if (wert !== undefined && p > 0) { const wy = misch(y - h * 1.75, y - h * 0.62, sanft(p)); b.blass(p * 3, () => { c.save(); c.beginPath(); c.rect(x - w, y - h * 4, w * 2, h * 3.5); c.clip(); b.ball0(x, wy, w * 0.19, wert); c.restore(); }); }
    b.form(x - w / 2, y - h / 2, w, h, 10); c.fillStyle = '#d99a55'; c.fill(); c.stroke();
    for (const d of [-1, 1]) { c.save(); c.translate(x + (d * w) / 2, y - h / 2); c.rotate(d * misch(Math.PI, 0.7, deckel)); c.fillStyle = '#e8b06c'; b.form(d > 0 ? 0 : -w * 0.42, -10, w * 0.42, 16, 5); c.fill(); c.stroke(); c.restore(); }
    if (name) { const g = Math.min(w * 0.13, (w * 0.8) / (name.length * 0.62)); b.form(x - w * 0.43, y - h * 0.2, w * 0.86, h * 0.46, 8); c.fillStyle = '#fff'; c.fill(); b.text(name, x, y + h * 0.04, { g, mitte: true, code: true, dicke: 700 }); }
    if (typ) b.schild(typ, x, y + h * 0.5, { farbe: F.hellblau, g: w * 0.1, code: true }); };
  /** Figuren, die in mehreren Videos vorkommen */
  b.ordner = (x, y, w, name, farbe = F.gelb) => { const h = w * 0.66; c.lineWidth = 6; c.strokeStyle = F.tinte; b.form(x - w / 2, y - h * 0.62, w * 0.45, h * 0.4, 12); c.fillStyle = '#e0a92a'; c.fill(); c.stroke(); b.form(x - w / 2, y - h / 2, w, h, 14); c.fillStyle = farbe; c.fill(); c.stroke(); if (name) b.text(name, x, y + h * 0.05, { g: Math.min(w * 0.125, (w * 0.86) / (name.length * 0.62)), mitte: true, code: true, dicke: 700 }); };
  b.browser = (x, y, w, h, adresse, { farbe = '#fff' } = {}) => { b.karte(x, y, w, h, { farbe }); b.form(x + 3, y + 3, w - 6, 74, [17, 17, 0, 0]); c.fillStyle = '#d3dae6'; c.fill(); [F.rot, F.gelb, F.gruen].forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.arc(x + 36 + i * 34, y + 40, 10, 0, 7); c.fill(); }); b.form(x + 150, y + 15, w - 180, 50, 25); c.fillStyle = '#fff'; c.fill(); b.text(adresse, x + 180, y + 42, { g: 32, code: true }); };
  /** Tastaturtaste. t ist ein Buchstabe, 'auf' oder 'ab'. druck: 0 oben, 1 gedrückt */
  b.taste = (x, y, s, t, druck = 0) => { const d = 14 * (1 - druck); b.form(x - s / 2, y - s / 2 + 14, s, s, 18); c.fillStyle = F.tinte; c.fill(); b.form(x - s / 2, y - s / 2 + 14 - d, s, s, 18); c.fillStyle = druck > 0.5 ? F.gelb : '#fff'; c.fill(); c.lineWidth = 5; c.strokeStyle = F.tinte; c.stroke(); const m = y + 14 - d; if (t === 'auf') b.pfeil(x, m + s * 0.25, x, m - s * 0.25); else if (t === 'ab') b.pfeil(x, m - s * 0.25, x, m + s * 0.25); else b.text(t, x, m + 3, { g: s * 0.5, mitte: true, dicke: 700 }); };
  b.bauplan = (x, y, w, h, name, zeilen = [], { g = 40 } = {}) => { b.karte(x, y, w, h, { farbe: F.blau, rand: '#12306f' }); c.save(); b.form(x, y, w, h, 20); c.clip(); c.strokeStyle = 'rgb(255 255 255 / .13)'; c.lineWidth = 2; for (let i = 40; i < Math.max(w, h); i += 40) { c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i, y + h); c.moveTo(x, y + i); c.lineTo(x + w, y + i); c.stroke(); } c.restore(); if (name) b.text(name, x + w / 2, y + 58, { g: g * 1.25, farbe: '#fff', mitte: true, dicke: 700 }); zeilen.forEach((z, i) => b.text(z, x + w / 2, y + 140 + i * g * 1.6, { g, farbe: '#fff', mitte: true, code: true })); };
  /** Wartepunkte bei der kleinen Frage, p von 0 bis 1 */
  b.warten = (p, x, y) => { if (p > 0 && p < 1.01) for (let i = 0; i < 3; i++) { c.fillStyle = p > (i + 0.4) / 3.2 ? F.pink : '#b4c6c2'; c.beginPath(); c.arc(x + (i - 1) * 60, y, 18, 0, 7); c.fill(); } };
  /** Szene «Alles auf einen Blick»: karten = [[Fortschritt, Text, zeichne(x)]] */
  b.blick = (karten) => karten.forEach(([p, s, zeichne], i) => { const x = 370 + i * 590; b.pop(p, x, 460, () => { b.karte(x - 260, 200, 520, 520); b.text(s, x, 640, { g: Math.min(44, 470 / (s.length * 0.53)), mitte: true }); zeichne(x); }); });
  /** Schlussszene. mitte() zeichnet zwischen y = 320 und 700 */
  b.dran = (t, auf, mitte) => { b.pop(Math.max(0.3, auf(0, 0.6)), 960, 210, () => b.text('Jetzt bist du dran!', 960, 210, { g: 120, mitte: true, dicke: 700 })); b.pop(auf(0.18, 0.5), 960, 520, mitte); b.schlaeger(330, 520, 300, F.pink, { blick: [1, 0], zu: b.blinzelt(t, 1) }); b.schlaeger(1590, 520, 300, F.gruen, { blick: [-1, 0], zu: b.blinzelt(t, 2) }); b.ball(960, 825 - Math.abs(Math.sin(t * 3.2)) * 45, 58, { zu: b.blinzelt(t) }); b.text('Stimme: ElevenLabs (elevenlabs.io)', 1880, 40, { g: 24, rechts: true, farbe: '#6b7a86', dicke: 500 }); };
  /** Runder Wert */
  b.ball0 = (x, y, r, t) => { c.fillStyle = F.gelb; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = F.tinte; c.stroke(); b.text(String(t), x, y + 3, { g: r * (String(t).length > 2 ? 0.85 : 1.25), mitte: true, dicke: 700 }); };
  return b;
}

/** Bricht einen Untertitel in höchstens zwei Zeilen */
function umbruch(b, t, max) { if (b.breite(t, 42) <= max) return [t]; const w = t.split(' '); let best = null; for (let i = 1; i < w.length; i++) { const z = [w.slice(0, i).join(' '), w.slice(i).join(' ')], d = Math.max(...z.map((x) => b.breite(x, 42))); if (!best || d < best[0]) best = [d, z]; } if (best[0] > max * 1.12) throw new Error(`Untertitel zu lang für zwei Zeilen: ${t}`); return best[1]; }

/** Zeichnet den Film zur Zeit t. `plan` kommt aus film.mjs: Zeiten jeder Szene und Zeile. */
export function bild(b, film, plan, t) {
  const { c } = b;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = F.grund; c.fillRect(0, 0, W, H);
  let n = plan.szenen.findIndex((s) => t < s.bis); if (n < 0) n = plan.szenen.length - 1;
  const szene = (i, zeit) => {
    const s = plan.szenen[i];
    /** auf(1.5, 0.4): Fortschritt 0 bis 1, beginnt in der Mitte von Zeile 1 der Szene und dauert 0.4 s. auf([1, 2]) beginnt mit dem zweiten Satz der Zeile 1. */
    const auf = (z, dauer = 0.5) => { const l = s.zeilen[Array.isArray(z) ? z[0] : Math.floor(z)]; if (!l) throw new Error(`Szene ${i}: Zeile ${z} gibt es nicht`); return klemm((zeit - (Array.isArray(z) ? l.saetze[z[1] - 1] : l.von + (z % 1) * (l.bis - l.von))) / dauer); };
    c.save(); if (film.szenen[i].titel) b.titel(film.szenen[i].titel); film.szenen[i].zeichne(b, { t: zeit - s.von, auf }); c.restore();
  };
  // Szenenwechsel: Die alte Szene fährt nach links hinaus
  const u = n > 0 ? (t - plan.szenen[n].von) / 0.55 : 1;
  if (u < 1) { const x = -W * sanft(u); c.save(); c.translate(x, 0); szene(n - 1, plan.szenen[n].von - 0.001); c.restore(); c.save(); c.translate(x + W, 0); szene(n, t); c.restore(); }
  else szene(n, t);
  const z = plan.untertitel.find((x) => t >= x.von && t < x.bis);
  if (z) { const zeilen = umbruch(b, z.t, 1250), w = Math.max(...zeilen.map((x) => b.breite(x, 42))) + 80, h = zeilen.length * 56 + 34; b.form(W / 2 - w / 2, 1046 - h, w, h, 18); c.fillStyle = 'rgb(26 34 56 / .96)'; c.fill(); zeilen.forEach((x, i) => b.text(x, W / 2, 1046 - h + 17 + 56 * (i + 0.5) + 2, { g: 42, farbe: '#fff', mitte: true, dicke: 500 })); }
}
