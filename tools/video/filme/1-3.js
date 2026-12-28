import { F, klemm, misch, sanft } from '../buehne.js';

/** Spielfeld im richtigen Verhältnis: 1 Pixel im Spiel = s Pixel im Bild */
const feld = (b, x, y, s) => b.feld(x, y, 800 * s, 500 * s);
const blatt = (b, x, y, w, h, titel, erste = 190, schritt = 90) => { const { c } = b; b.karte(x, y, w, h, { farbe: '#fffdf2', r: 8 }); c.strokeStyle = '#c9d8ea'; c.lineWidth = 3; for (let i = y + erste; i < y + h - 20; i += schritt) { c.beginPath(); c.moveTo(x + 40, i); c.lineTo(x + w - 40, i); c.stroke(); } b.text(titel, x + w / 2, y + 62, { g: 54, mitte: true, dicke: 700 }); };

export default {
  id: '1-3', titel: 'Feste Werte und Regeln', vorschau: [2, 2.95],
  szenen: [
    { titel: 'Zuerst die Regeln',
      zeilen: [{ t: 'Zwei spielen zusammen, aber beide kennen andere Regeln. Das gibt Streit.' }, { t: 'Deinem Programm geht es ähnlich. Was du nicht festlegst, kann es nicht wissen. Darum schreibst du die Regeln auf, bevor du programmierst.' }],
      toene: [[0.35, 'plopp'], [0.5, 'plopp'], [[0, 2], 'falsch'], [[1, 2], 'plopp'], [[1, 3], 'ding']],
      zeichne(b, { t, auf }) {
        const um = auf(1, 0.5), str = auf([0, 2], 0.3); b.blass(1 - um, () => { const w = str > 0 ? Math.sin(t * 26) * 7 : 0; b.schlaeger(430 + w, 560, 380, F.pink, { blick: [1, 0], zu: b.blinzelt(t) }); b.schlaeger(1490 - w, 560, 380, F.gruen, { blick: [-1, 0], zu: b.blinzelt(t, 1) }); b.pop(auf(0.3, 0.4), 700, 260, () => b.schild('Bis 5 Punkte!', 690, 260, { g: 60 })); b.pop(auf(0.5, 0.4), 1230, 400, () => b.schild('Nein, bis 10!', 1230, 400, { g: 60 })); });
        b.blass(um, () => { b.computer(560, 440, 560, { laune: auf([1, 3], 0.1) > 0 ? 'froh' : 'staunt', blick: [1, 0], zu: b.blinzelt(t) }); b.pop(auf([1, 2], 0.4) * (1 - auf([1, 3], 0.3)), 1320, 420, () => b.text('?', 1320, 420, { g: 420, mitte: true, dicke: 700, farbe: F.pink })); b.pop(auf([1, 3], 0.5), 1370, 450, () => { blatt(b, 1060, 160, 620, 620, 'Regeln'); [0, 1, 2, 3].forEach((i) => b.haken(1140, 312 + i * 90, 44, auf(0.999, 0.01) * auf([1, 3], 0.7 + i * 0.5))); }); });
      } },
    { titel: 'Wie bei einem Brettspiel',
      zeilen: [{ t: 'Mach es wie bei einem Brettspiel. In der Schachtel liegt ein Blatt: So gross ist das Feld, so bewegt man sich, so gewinnt man.' }],
      toene: [[[0, 2], 'plopp'], [0.6, 'plopp'], [0.75, 'plopp'], [0.88, 'plopp']],
      zeichne(b, { auf }) {
        const h = sanft(auf([0, 2], 0.9)), { c } = b; b.pop(auf(0.05, 0.5), 520, 520, () => { b.karte(200, 380, 640, 400, { farbe: F.pink }); b.karte(170, 330, 700, 110, { farbe: '#b01263' }); b.text('Brettspiel', 520, 590, { g: 100, mitte: true, dicke: 700, farbe: '#fff' }); });
        b.blass(h * 2, () => { c.save(); c.translate(misch(-560, 0, h), misch(220, 0, h)); blatt(b, 1050, 140, 700, 690, 'Spielregeln', 250, 160); [['So gross ist das Feld', 0.6], ['So bewegt man sich', 0.75], ['So gewinnt man', 0.88]].forEach(([s, a], i) => b.schieb(auf(a, 0.4), 60, 0, () => { b.ball0(1140, 330 + i * 160, 42, i + 1); b.text(s, 1210, 332 + i * 160, { g: 50 }); })); c.restore(); });
      } },
    { titel: 'Das Feld',
      zeilen: [{ t: 'Fang mit dem Feld an. Es ist 800 breit und 500 hoch. Diese Zahlen kennst du aus deinem CSS.', s: 'Fang mit dem Feld an. Es ist achthundert breit und fünfhundert hoch. Diese Zahlen kennst du aus deinem CSS.' }, { t: 'Der Punkt null null liegt oben links. X zählt nach rechts, Y zählt nach unten. In der Mathe zählt Y nach oben, darum verwechselt man es leicht.' }, { t: 'Ein Ball bei X 500 und Y 350 liegt also rechts von der Mitte und eher unten.', s: 'Ein Ball bei X fünfhundert und Y dreihundertfünfzig liegt also rechts von der Mitte und eher unten.' }],
      toene: [[[0, 2], 'plopp'], [0.55, 'plopp'], [1, 'ding'], [[1, 2], 'plopp'], [1.45, 'plopp'], [2.1, 'plopp'], [2.4, 'plopp']],
      zeichne(b, { t, auf }) {
        const s = 1.25, x0 = 460, y0 = 180; b.pop(auf(0.1, 0.5), 960, 490, () => feld(b, x0, y0, s));
        const m = 1 - auf(1, 0.4); b.blass(m, () => { b.pfeil(960, 850, 1455, 850, auf([0, 2], 0.5)); b.pfeil(960, 850, 465, 850, auf([0, 2], 0.5)); b.pop(auf([0, 2], 0.5), 960, 848, () => b.schild('800', 960, 848, { g: 46 })); b.pfeil(1530, 490, 1530, 800, auf(0.55, 0.5)); b.pfeil(1530, 490, 1530, 185, auf(0.55, 0.5)); b.pop(auf(0.55, 0.5), 1530, 490, () => b.schild('500', 1530, 490, { g: 46 })); });
        b.pop(auf(1, 0.4), x0, y0, () => { b.c.fillStyle = F.pink; b.c.beginPath(); b.c.arc(x0, y0, 22, 0, 7); b.c.fill(); b.schild('0, 0', 330, 180, { farbe: F.pink, schrift: '#fff', g: 52 }); });
        b.pfeil(x0 + 40, y0 + 45, x0 + 400, y0 + 45, auf([1, 2], 0.6), { farbe: F.gelb, dicke: 12 }); b.pop(auf([1, 2], 0.5), x0 + 460, y0 + 45, () => b.text('X', x0 + 450, y0 + 48, { g: 64, farbe: F.gelb, mitte: true, dicke: 700 })); b.pfeil(x0 + 45, y0 + 80, x0 + 45, y0 + 400, auf(1.45, 0.6), { farbe: F.mint, dicke: 12 }); b.pop(auf(1.45, 0.5), x0 + 45, y0 + 460, () => b.text('Y', x0 + 45, y0 + 455, { g: 64, farbe: F.mint, mitte: true, dicke: 700 }));
        b.pop(auf([1, 3], 0.4) * (1 - auf(2, 0.3)), 1220, 540, () => { b.karte(1010, 370, 420, 380); b.text('Mathe', 1220, 430, { g: 48, mitte: true }); b.pfeil(1100, 690, 1360, 690, 1, { farbe: F.orange }); b.pfeil(1100, 690, 1100, 490, 1, { farbe: F.blau }); b.text('Y nach oben', 1140, 580, { g: 40 }); });
        const bx = auf(2.1, 0.8), by = auf(2.4, 0.8), px = x0 + 500 * s * sanft(bx), py = y0 + 350 * s * sanft(by); if (auf(2, 0.1) > 0) { b.c.setLineDash([14, 12]); b.c.lineWidth = 5; b.c.strokeStyle = F.gelb; b.c.beginPath(); b.c.moveTo(px, y0); b.c.lineTo(px, py); b.c.stroke(); b.c.strokeStyle = F.mint; b.c.beginPath(); b.c.moveTo(x0, py); b.c.lineTo(px, py); b.c.stroke(); b.c.setLineDash([]); b.pop(auf(2, 0.4), px, py, () => b.ball(px, py, 40, { zu: b.blinzelt(t) })); b.pop(auf(2.45, 0.5), 1260, 700, () => b.schild('X 500, Y 350', px + 200, py + 70, { g: 44 })); }
      } },
    { titel: 'Was sich ändert und was bleibt',
      zeilen: [{ t: 'Manche Werte ändern sich ständig, zum Beispiel die Position des Balls. Das sind Variablen.' }, { t: 'Andere bleiben das ganze Spiel gleich, zum Beispiel die Breite des Felds. Dafür gibt es Konstanten. In C# schreibst du «const» davor.', s: 'Andere bleiben das ganze Spiel gleich, zum Beispiel die Breite des Felds. Dafür gibt es Konstanten. In C Sharp schreibst du Const davor.' }, { t: 'Eine Konstante ist wie eine Schachtel, die du zuklebst. Will später jemand den Wert ändern, meldet der Computer einen Fehler. So geht nichts aus Versehen kaputt.' }],
      toene: [[0.1, 'plopp'], [1, 'plopp'], [[1, 3], 'tippen'], [2.12, 'plopp'], [[2, 2], 'falsch'], [[2, 3], 'ding']],
      zeichne(b, { t, auf }) {
        const { c } = b, zu = auf(2.12, 0.6), feh = auf([2, 2], 0.4), wert = 100 + (Math.floor(t * 3) % 20) * 20;
        b.pop(auf(0.1, 0.5), 480, 400, () => { b.schachtel(480, 420, 380, { name: 'ballX', wert }); }); b.pop(auf([0, 2], 0.4), 480, 640, () => b.schild('Variable', 480, 640, { farbe: F.gruen, schrift: '#fff', g: 58 }));
        b.pop(auf(1, 0.5), 1360, 400, () => { b.schachtel(1360, 420, 380, { name: 'Width', wert: zu > 0.5 ? undefined : 800, deckel: 1 - sanft(zu) }); if (zu > 0) b.blass(zu, () => { c.fillStyle = F.pink; b.form(1150, 285, 420, 40, 4); c.fill(); b.form(1335, 285, 50, 100, 4); c.fill(); }); }); b.pop(auf([1, 2], 0.4), 1360, 640, () => b.schild('Konstante', 1360, 640, { farbe: F.pink, schrift: '#fff', g: 58 }));
        b.schieb(auf([1, 3], 0.4), 0, 60, () => b.code(130, 720, 1660, 130, { g: 50, abstand: 1.25, zeilen: [feh > 0 ? 'Width = 900;   // Fehler: Width ist const' : 'const int Width = 800;'], tippen: feh > 0 ? 1 : auf([1, 3], 1.2), marke: feh > 0 ? [{ zeile: 0, wort: '= 900', farbe: F.rot, p: feh }] : [{ zeile: 0, wort: 'const', p: auf(1.9, 0.3) }] }));
      } },
    { titel: 'Was passiert, wenn …?',
      zeilen: [{ t: 'Für die Regeln hilft dir eine Frage: Was passiert, wenn? Geh jede Situation einzeln durch.' }, { t: 'Was passiert, wenn der Ball oben ankommt? Was, wenn er links hinausfliegt? Und was, wenn beide gleichzeitig eine Taste drücken?' }, { t: 'Schreib zu jeder Frage einen kurzen Satz. Aus diesen Sätzen wird später dein Code: Aus «wenn» wird ein «if».' }],
      toene: [[0.5, 'plopp'], [1, 'plopp'], [[1, 2], 'plopp'], [[1, 3], 'plopp'], [2.1, 'tippen'], [2.8, 'ding']],
      zeichne(b, { t, auf }) {
        const code = auf(2, 0.4), a = auf([1, 2], 0.01) <= 0 ? 0 : auf([1, 3], 0.01) <= 0 ? 1 : 2; b.pop(auf(0.45, 0.5) * (1 - auf(1, 0.3)), 960, 450, () => b.text('Was, wenn?', 960, 450, { g: 180, mitte: true, dicke: 700, farbe: F.blau }));
        b.blass(auf(1, 0.4) * (1 - code), () => { b.feld(410, 150, 1100, 560); const q = a === 0 ? sanft(auf(1, 1.6)) : a === 1 ? sanft(auf([1, 2], 1.6)) : 0; const x = a === 0 ? misch(700, 1000, q) : a === 1 ? misch(900, 440, q) : 960, y = a === 0 ? misch(560, 200, q) : a === 1 ? misch(300, 520, q) : 430; b.schlaeger(480, 300, 180, F.pink, { blick: [1, 0] }); b.schlaeger(1440, 430, 180, F.gruen, { blick: [-1, 0] }); b.ball(x, y, 44, { laune: q > 0.9 ? 'staunt' : 'froh', zu: b.blinzelt(t) }); if (a === 2) { const d = Math.sin(t * 6) > 0 ? 1 : 0; b.taste(780, 580, 130, 'W', d); b.taste(1140, 580, 130, 'auf', d); } b.schild(['oben ankommt?', 'links hinausfliegt?', 'beide drücken?'][a], 960, 790, { g: 58 }); });
        b.blass(code, () => { blatt(b, 160, 160, 760, 380, 'Regel'); b.text('Wenn du eine 6 würfelst,', 210, 320, { g: 52, dicke: 500 }); b.text('darfst du nochmals.', 210, 410, { g: 52, dicke: 500 }); if (auf(2.75, 0.4) > 0) { b.blass(auf(2.75, 0.4), () => { b.c.strokeStyle = F.pink; b.c.lineWidth = 7; b.form(198, 285, b.breite('Wenn', 52, { dicke: 500 }) + 24, 72, 10); b.c.stroke(); }); } b.pfeil(950, 350, 1050, 350, auf([2, 2], 0.5)); b.schieb(auf([2, 2], 0.5), 100, 0, () => b.code(1080, 160, 720, 380, { datei: 'später', g: 44, abstand: 1.4, zeilen: ['if (dice == 6)', '{', '    // nochmals', '}'], marke: [{ zeile: 0, wort: 'if', p: auf(2.85, 0.4), farbe: F.pink }] })); b.ball(960, 720, 80, { zu: b.blinzelt(t), blick: [0, -1] }); });
      } },
    { titel: 'Was sieht man wann?',
      zeilen: [{ t: 'Und vergiss nicht, was man alles sieht. Geh im Kopf durch eine ganze Runde, vom Start bis nach dem Sieg. Jedes neue Bild kommt auf deine Liste.' }],
      toene: [[[0, 2], 'plopp'], [0.55, 'plopp'], [0.65, 'plopp'], [[0, 3], 'ding']],
      zeichne(b, { t, auf }) {
        [['Start', 0.3], ['?', 0.5], ['Sieg', 0.65]].forEach(([s, a], i) => { const x = 400 + i * 560; b.pop(auf(a, 0.5), x, 410, () => { b.karte(x - 220, 230, 440, 330, { farbe: F.nacht }); if (s === 'Start') { b.text('Pong', x, 340, { g: 90, mitte: true, dicke: 700, farbe: '#fff' }); b.schild('Start', x, 465, { g: 44 }); } else if (s === '?') b.text('?', x, 400, { g: 200, mitte: true, dicke: 700, farbe: F.gelb }); else { b.ball(x, 350, 60, { zu: b.blinzelt(t) }); b.text('Gewonnen!', x, 490, { g: 60, mitte: true, farbe: F.mint, dicke: 700 }); } }); if (i) b.pfeil(x - 325, 395, x - 235, 395, auf(a, 0.5)); });
        b.pop(auf([0, 3], 0.5), 960, 730, () => b.schild('Welche Bilder fehlen noch?', 960, 730, { g: 60, farbe: F.pink, schrift: '#fff' }));
      } },
    { titel: 'Kleine Frage',
      zeilen: [{ t: 'Kleine Frage: Das Feld ist 500 hoch. Wo liegt ein Punkt mit Y gleich 500?', s: 'Kleine Frage: Das Feld ist fünfhundert hoch. Wo liegt ein Punkt mit Y gleich fünfhundert?', pause: 3 }, { t: 'Ganz unten. Denn Y zählt von oben nach unten.' }],
      toene: [[0.4, 'plopp'], [1, 'ding']],
      zeichne(b, { t, auf }) {
        const l = auf(1, 0.5), p = sanft(auf(1, 0.9)); b.feld(560, 160, 800, 500); if (l > 0) { b.pfeil(640, 170, 640, misch(180, 655, p), 1, { farbe: F.mint, dicke: 12 }); b.c.strokeStyle = F.gelb; b.c.lineWidth = 10; b.c.beginPath(); b.c.moveTo(560, 160 + 500 * p); b.c.lineTo(1360, 160 + 500 * p); b.c.stroke(); b.pop(l, 1530, 640, () => b.schild('Y = 500', 1520, 655, { g: 52 })); } else { b.text('Y = 500', 960, 370, { g: 110, mitte: true, farbe: F.gelb, dicke: 700 }); b.text('?', 960, 530, { g: 150, mitte: true, farbe: '#fff', dicke: 700 }); }
        b.ball(960, 800 - Math.abs(Math.sin(t * 3)) * 16 * (l > 0 ? 0 : 1), 60, { laune: l > 0 ? 'froh' : 'staunt', blick: [0, -1], zu: b.blinzelt(t) }); if (l <= 0) b.warten(auf(0.999, 3.2), 1180, 800);
      } },
    { titel: 'Alles auf einen Blick',
      zeilen: [{ t: 'Also: Zuerst die Regeln, dann der Code. Null null liegt oben links. Und was gleich bleibt, wird eine Konstante.' }],
      toene: [[0.05, 'plopp'], [[0, 2], 'plopp'], [[0, 3], 'plopp']],
      zeichne(b, { auf }) { b.blick([[auf(0.03, 0.5), 'Zuerst die Regeln', (x) => { b.karte(x - 120, 250, 240, 310, { farbe: '#fffdf2', r: 8 }); [0, 1, 2].forEach((i) => { b.haken(x - 70, 320 + i * 85, 40, 1); b.form(x - 25, 310 + i * 85, 110, 16, 6); b.c.fillStyle = '#b4c2d6'; b.c.fill(); }); }], [auf([0, 2], 0.5), '0, 0 liegt oben links', (x) => { b.form(x - 170, 290, 340, 220, 10); b.c.fillStyle = F.nacht; b.c.fill(); b.c.fillStyle = F.pink; b.c.beginPath(); b.c.arc(x - 170, 290, 24, 0, 7); b.c.fill(); b.pfeil(x - 130, 325, x + 110, 325, 1, { farbe: F.gelb }); b.pfeil(x - 135, 330, x - 135, 480, 1, { farbe: F.mint }); }], [auf([0, 3], 0.5), 'Bleibt gleich: const', (x) => { b.schachtel(x, 440, 270, { name: 'Width', deckel: 0 }); b.c.fillStyle = F.pink; b.form(x - 150, 340, 300, 30, 4); b.c.fill(); b.form(x - 18, 340, 36, 65, 4); b.c.fill(); }]]); } },
    { titel: '',
      zeilen: [{ t: 'Jetzt bist du dran: Schreib die Regeln für dein Pong auf. Viel Spass!' }],
      toene: [[0, 'ding'], [[0, 2], 'ding']],
      zeichne(b, { t, auf }) { b.dran(t, auf, () => { b.karte(620, 320, 680, 370, { farbe: '#fffdf2', r: 8 }); b.text('Regeln für mein Pong', 960, 385, { g: 52, mitte: true, dicke: 700 }); ['Feld', 'Punkte', 'Tasten'].forEach((s, i) => { b.ball0(710, 470 + i * 80, 28, i + 1); b.text(`${s}: …`, 760, 472 + i * 80, { g: 46, dicke: 500 }); }); }); } },
  ],
};
