import { F, klemm, misch, sanft } from '../buehne.js';

const TEILE = [['Model', F.gruen], ['ViewModel', F.gelb], ['View', F.blau]];
const X = [380, 960, 1540];

/** Die drei Bilder der Analogie, Mitte bei x, y */
function spiel(b, x, y, s, t) { const { c } = b; c.save(); c.translate(x, y); c.scale(s, s); b.form(-220, -150, 440, 300, 14); c.fillStyle = '#3aa35c'; c.fill(); c.lineWidth = 5; c.strokeStyle = F.tinte; c.stroke(); c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(0, -150); c.lineTo(0, 150); c.stroke(); c.beginPath(); c.arc(0, 0, 55, 0, 7); c.stroke(); for (const d of [-1, 1]) { c.strokeRect(d > 0 ? 150 : -220, -65, 70, 130); } const p = Math.sin(t * 1.7); b.schlaeger(-120, 40 * p, 90, F.pink); b.schlaeger(120, -40 * p, 90, F.blau); c.fillStyle = '#fff'; c.beginPath(); c.arc(p * 85, Math.sin(t * 2.9) * 60, 15, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = F.tinte; c.stroke(); c.restore(); }
function regie(b, x, y, s, t) { const { c } = b; c.save(); c.translate(x, y); c.scale(s, s); b.karte(-220, -150, 440, 300, { farbe: '#39435f' }); for (let i = 0; i < 3; i++) { b.form(-190 + i * 130, -125, 118, 80, 6); c.fillStyle = ['#3aa35c', F.nacht, '#3aa35c'][i]; c.fill(); } b.text('3 : 1', -1, -84, { g: 36, farbe: '#fff', mitte: true, dicke: 700 }); b.form(-190, 45, 380, 85, 8); c.fillStyle = '#c3cdd3'; c.fill(); for (let i = 0; i < 7; i++) { c.fillStyle = [F.rot, F.gelb, F.gruen][(i + Math.floor(t * 2)) % 3]; c.beginPath(); c.arc(-160 + i * 53, 88, 15, 0, 7); c.fill(); } b.ball(0, 5, 44, { blick: [Math.sin(t * 1.5), -0.6], zu: b.blinzelt(t) }); c.restore(); }
function schirm(b, x, y, s, t, farbe = F.orange) { const { c } = b; c.save(); c.translate(x, y); c.scale(s, s); b.karte(-220, -150, 440, 280, { farbe: '#161d30' }); b.form(-200, -130, 400, 240, 6); c.fillStyle = '#3aa35c'; c.fill(); b.schild('3 : 1', 0, -90, { g: 40, farbe: '#fff' }); const p = Math.sin(t * 1.7); c.fillStyle = farbe; c.beginPath(); c.arc(p * 100, 25 + Math.sin(t * 2.9) * 40, 22, 0, 7); c.fill(); c.fillStyle = '#161d30'; b.form(-60, 135, 120, 18, 4); c.fill(); c.restore(); }
const BILD = [spiel, regie, schirm];
const teil = (b, i, y, p, unter, hell = false) => b.pop(p, X[i], y, () => { b.karte(X[i] - 225, y - 75, 450, 150, { farbe: TEILE[i][1], rand: hell ? F.pink : F.tinte, dicke: hell ? 11 : 5 }); b.text(TEILE[i][0], X[i], y - (unter ? 20 : 0), { g: 60, mitte: true, dicke: 700, farbe: i === 1 ? F.tinte : '#fff' }); if (unter) b.text(unter, X[i], y + 38, { g: 38, mitte: true, farbe: i === 1 ? F.tinte : '#fff' }); });

export default {
  id: '1-1', titel: 'MVVM verstehen', vorschau: [2, 3.6],
  szenen: [
    { titel: 'Wer macht was?',
      zeilen: [{ t: 'Dein Feld steht. Aber der Ball liegt still. Denn niemand rechnet, und niemand sagt weiter, wo er jetzt ist.' }, { t: 'Du könntest alles in eine einzige Datei schreiben. Am Anfang geht das gut. Später findest du nichts mehr.' }],
      toene: [[[0, 2], 'plopp'], [1, 'tippen'], [[1, 3], 'falsch']],
      zeichne(b, { t, auf }) {
        const um = auf(1, 0.5); b.blass(1 - um, () => { b.feld(410, 160, 1100, 600, { links: 0, rechts: 0 }); b.schlaeger(480, 470, 190, F.pink, { blick: [1, 0], zu: b.blinzelt(t, 1) }); b.schlaeger(1440, 470, 190, F.gruen, { blick: [-1, 0], zu: b.blinzelt(t, 2) }); b.ball(960, 500, 60, { laune: 'neutral', zu: auf([0, 2], 0.3) > 0 || b.blinzelt(t) }); if (auf([0, 2], 0.3) > 0) b.text('z Z z'.slice(0, 1 + (Math.floor(t * 2) % 5)), 1040, 400, { g: 60, farbe: '#fff' }); });
        b.blass(um, () => { const n = Math.floor(misch(5, 40, klemm(auf([1, 2], 3.5)))), woerter = ['Ball', 'Tasten', 'Farbe', 'Punkte', 'Regeln', 'Text', 'Tempo', 'Menü'], farben = [F.orange, F.gelb, F.blau, F.gruen, F.pink, F.hellblau, F.mint, '#fff']; b.karte(330, 150, 1260, 650, { farbe: F.nacht }); b.text('Alles.cs', 960, 205, { g: 48, code: true, farbe: '#fff', mitte: true }); for (let i = 0; i < n; i++) { const k = (i * 5) % 8; b.schild(woerter[k], 450 + (i % 7) * 170 + (i % 3) * 8, 285 + Math.floor(i / 7) * 82, { g: 34, farbe: farben[k], schrift: [2, 3, 4].includes(k) ? '#fff' : F.tinte }); } b.pop(auf([1, 3], 0.4), 960, 480, () => b.schild('Wo ist die Regel?', 960, 480, { g: 84, farbe: F.rot, schrift: '#fff' })); });
      } },
    { titel: 'Wie Fussball im Fernsehen',
      zeilen: [{ t: 'Denk an ein Fussballspiel im Fernsehen. Da arbeiten drei zusammen: das Spiel, die Regie und der Bildschirm.' }, { t: 'Auf dem Rasen wird gespielt. Dort gelten die Regeln, und dort fallen die Tore. Ob jemand zuschaut, ist dem Spiel egal.' }, { t: 'Die Regie schaut dem Spiel zu und bereitet alles vor: Sie blendet zum Beispiel den Punktestand ein.' }, { t: 'Und der Bildschirm zeigt nur, was er bekommt. Er entscheidet nichts.' }],
      toene: [[0.62, 'plopp'], [0.74, 'plopp'], [0.88, 'plopp'], [1, 'ding'], [2, 'ding'], [3, 'ding']],
      zeichne(b, { t, auf }) {
        const akt = auf(3, 0.01) > 0 ? 2 : auf(2, 0.01) > 0 ? 1 : auf(1, 0.01) > 0 ? 0 : -1;
        b.blass(1 - auf([0, 2], 0.4), () => b.pop(auf(0.12, 0.5), 960, 450, () => schirm(b, 960, 460, 2, t)));
        BILD.forEach((f, i) => b.pop(auf([0.6, 0.72, 0.86][i], 0.5), X[i], 390, () => { if (akt === i) { b.form(X[i] - 262, 205, 524, 380, 24); b.c.fillStyle = F.gelb; b.c.fill(); } b.blass(akt < 0 || akt === i ? 1 : 0.45, () => { f(b, X[i], 390, 1.08, t); b.text(['Spiel', 'Regie', 'Bildschirm'][i], X[i], 640, { g: 58, mitte: true, dicke: 700 }); }); }));
        ['Hier gelten die Regeln', 'Bereitet vor', 'Zeigt nur an'].forEach((s, i) => b.pop(auf([[1, 2], 2.3, 3.1][i], 0.5), X[i], 760, () => b.schild(s, X[i], 760, { g: 46, farbe: TEILE[i][1], schrift: i === 1 ? F.tinte : '#fff' })));
      } },
    { titel: 'Dein Programm in drei Teilen',
      zeilen: [{ t: 'Genau so teilst du dein Programm auf. Das heisst «M V V M»: Model, View, ViewModel.', s: 'Genau so teilst du dein Programm auf. Das heißt M V V M: Model, View, View Model.' }, { t: 'Das «Model» ist das Spiel. Es rechnet und kennt die Regeln.' }, { t: 'Das «ViewModel» ist die Regie. Es startet das Spiel und macht aus Zahlen einen fertigen Text für die Anzeige.', s: 'Das View Model ist die Regie. Es startet das Spiel und macht aus Zahlen einen fertigen Text für die Anzeige.' }, { t: 'Und die «View» ist der Bildschirm. Sie zeigt an und meldet, welche Tasten du drückst.' }],
      toene: [[[0, 2], 'ding'], [1, 'plopp'], [2, 'plopp'], [[2, 2], 'plopp'], [3, 'plopp'], [3.8, 'plopp']],
      zeichne(b, { t, auf }) {
        const da = auf(1, 0.4); b.blass(1 - da, () => b.pop(auf([0, 2], 0.5), 960, 440, () => { [['M', 430], ['V', 750], ['V', 1130], ['M', 1430]].forEach(([s, x], i) => b.text(s, x, 400, { g: 330, mitte: true, dicke: 700, farbe: [F.gruen, F.blau, '#c98a00', '#c98a00'][i] })); [['Model', 430, 0.55, 0], ['View', 750, 0.7, 2], ['ViewModel', 1280, 0.84, 1]].forEach(([s, x, a, i]) => b.pop(auf(a, 0.4), x, 670, () => b.schild(s, x, 670, { g: 60, farbe: TEILE[i][1], schrift: i === 1 ? F.tinte : '#fff' }))); }));
        [1, 2, 3].forEach((l, i) => { b.blass(auf(l, 0.4), () => { BILD[i](b, X[i], 300, 0.85, t); }); teil(b, i, 540, auf(l, 0.5), ['rechnet', 'bereitet vor', 'zeigt an'][i]); });
        b.pop(auf([1, 2], 0.5), X[0], 760, () => { b.schild('100 + 4 = 104', X[0], 760, { g: 46, farbe: '#fff' }); }); b.pop(auf([2, 2], 0.5), X[1], 760, () => { b.ball0(X[1] - 190, 760, 40, 3); b.ball0(X[1] - 95, 760, 40, 1); b.pfeil(X[1] - 40, 760, X[1] + 40, 760); b.schild('"3 : 1"', X[1] + 150, 760, { g: 42, code: true }); }); b.pop(auf(3.7, 0.5), X[2], 760, () => { b.taste(X[2] - 70, 755, 100, 'W', Math.sin(t * 6) > 0 ? 1 : 0); b.taste(X[2] + 70, 755, 100, 'S', 0); });
      } },
    { titel: 'Ein Tastendruck unterwegs',
      zeilen: [{ t: 'Schauen wir einem Tastendruck zu. Du drückst W. Die View merkt es und meldet es dem ViewModel.', s: 'Schauen wir einem Tastendruck zu. Du drückst W. Die View merkt es und meldet es dem View Model.' }, { t: 'Das ViewModel sagt dem Model: Schläger nach oben. Das Model rechnet die neue Position aus.', s: 'Das View Model sagt dem Model: Schläger nach oben. Das Model rechnet die neue Position aus.' }, { t: 'Danach geht es zurück: Das ViewModel meldet, dass sich etwas geändert hat, und die View zeichnet neu.', s: 'Danach geht es zurück: Das View Model meldet, dass sich etwas geändert hat, und die View zeichnet neu.' }],
      toene: [[[0, 2], 'plopp'], [0.8, 'wusch'], [1.1, 'wusch'], [[1, 2], 'plopp'], [2.1, 'wusch'], [2.6, 'wusch'], [2.88, 'ding']],
      zeichne(b, { t, auf }) {
        const w1 = sanft(auf(0.78, 1)), w2 = sanft(auf(1.12, 1)), r = auf([1, 2], 0.5), z1 = sanft(auf(2.02, 0.9)), z2 = sanft(auf(2.5, 1)), neu = sanft(auf(2.85, 0.6)), wo = z2 > 0 ? 2 : z1 > 0 ? 1 : r > 0 || w2 > 0 ? 0 : w1 > 0 ? 1 : 2;
        [0, 1, 2].forEach((i) => teil(b, i, 270, 1, null, wo === i)); for (const x of [670, 1250]) { b.pfeil(x + 50, 245, x - 55, 245, 1, { farbe: '#8fa8a2', dicke: 7 }); b.pfeil(x - 50, 300, x + 55, 300, 1, { farbe: '#8fa8a2', dicke: 7 }); }
        const px = z1 > 0 ? misch(X[0], X[1], z1) + (X[2] - X[1]) * z2 : misch(X[2], X[1], w1) - (X[1] - X[0]) * w2, unter = z1 > 0 || r > 0.6; b.pop(auf(0.72, 0.4) * (1 - neu), px, 420, () => { if (unter) b.schild('Y = 196', px, 425, { g: 44, code: true }); else if (w2 > 0) b.schild('nach oben!', px, 425, { g: 44, farbe: F.pink, schrift: '#fff' }); else b.taste(px, 425, 84, 'W', 0); });
        b.pop(auf([0, 2], 0.4), 1540, 800, () => b.taste(1540, 815, 120, 'W', auf([0, 2], 0.3) * (1 - auf([0, 3], 0.3)))); b.feld(1330, 500, 420, 240); b.schlaeger(1370, misch(640, 600, neu), 90, F.pink, { blick: [1, 0], zu: b.blinzelt(t) }); b.schlaeger(1710, 620, 90, F.gruen); b.ball(1540, 620, 22);
        b.pop(r, X[0], 620, () => { b.karte(X[0] - 225, 530, 450, 190); b.text('200 − 4 = 196', X[0], 595, { g: 54, mitte: true, code: true, dicke: 700 }); b.text('neue Position', X[0], 670, { g: 42, mitte: true }); });
      } },
    { titel: 'Eine Regel am falschen Ort',
      zeilen: [{ t: 'Ein häufiger Fehler: In der View steht plötzlich eine Spielregel. Das Programm läuft trotzdem. Aber suchst du die Regel später, ist sie nicht dort, wo du sie erwartest.' }],
      toene: [[0.2, 'plopp'], [[0, 3], 'falsch'], [0.93, 'ding']],
      zeichne(b, { t, auf }) {
        [0, 1, 2].forEach((i) => { b.ordner(X[i], 420, 420, TEILE[i][0], i === 0 ? '#7fd9bd' : i === 1 ? F.gelb : '#9dbbff'); }); const h = sanft(auf(0.93, 0.6)), x = misch(X[2], X[0], h); b.schieb(auf(0.18, 0.5), 0, -160, () => { b.schild('Regel: Sieg bei 5', x, 640 - Math.sin(Math.PI * h) * 90, { g: 44, farbe: h >= 1 ? F.gruen : F.rot, schrift: '#fff' }); });
        const such = auf([0, 3], 0.4); b.pop(such, 960, 790, () => { const bx = misch(960, X[0], sanft(auf(0.62, 0.8))); b.ball(bx, 800, 60, { laune: h >= 1 ? 'froh' : 'staunt', blick: [0, -1], zu: b.blinzelt(t) }); if (h < 1) b.text('?', bx + 100, 780, { g: 100, mitte: true, dicke: 700, farbe: F.pink }); });
      } },
    { titel: 'Kleine Frage',
      zeilen: [{ t: 'Kleine Frage: Der Ball soll blau statt orange sein. Welchen Teil änderst du?', pause: 3 }, { t: 'Nur die View. Das Spiel rechnet genau gleich weiter, egal welche Farbe der Ball hat.' }],
      toene: [[0.35, 'plopp'], [1, 'ding']],
      zeichne(b, { t, auf }) {
        const l = auf(1, 0.5); b.pop(auf(0.3, 0.5), 960, 290, () => { b.c.fillStyle = F.orange; b.c.beginPath(); b.c.arc(780, 280, 95, 0, 7); b.c.fill(); b.pfeil(900, 280, 1020, 280); b.c.fillStyle = F.blau; b.c.beginPath(); b.c.arc(1140, 280, 95, 0, 7); b.c.fill(); });
        [0, 1, 2].forEach((i) => b.blass(l > 0 && i < 2 ? misch(1, 0.35, l) : 1, () => teil(b, i, 540, auf([0, 2], 0.4 + i * 0.1), null, l > 0 && i === 2))); b.ball(960, 800 - Math.abs(Math.sin(t * 3)) * 16 * (l > 0 ? 0 : 1), 60, { laune: l > 0 ? 'froh' : 'staunt', blick: [l > 0 ? 1 : 0, -1], zu: b.blinzelt(t) }); if (l <= 0) b.warten(auf(0.999, 3.2), 1180, 800);
      } },
    { titel: 'Alles auf einen Blick',
      zeilen: [{ t: 'Also: Das Model rechnet. Das ViewModel vermittelt. Und die View zeigt an.', s: 'Also: Das Model rechnet. Das View Model vermittelt. Und die View zeigt an.' }],
      toene: [[0.05, 'plopp'], [[0, 2], 'plopp'], [[0, 3], 'plopp']],
      zeichne(b, { t, auf }) { b.blick([[auf(0.03, 0.5), 'Model: rechnet', (x) => spiel(b, x, 395, 0.95, t)], [auf([0, 2], 0.5), 'ViewModel: vermittelt', (x) => regie(b, x, 395, 0.95, t)], [auf([0, 3], 0.5), 'View: zeigt an', (x) => schirm(b, x, 395, 0.95, t)]]); } },
    { titel: '',
      zeilen: [{ t: 'Jetzt bist du dran: Sortiere dein Pong und leg einen Ort für jeden Teil an. Viel Spass!' }],
      toene: [[0, 'ding'], [[0, 2], 'ding']],
      zeichne(b, { t, auf }) { b.dran(t, auf, () => { b.ordner(740, 520, 330, 'Models', '#7fd9bd'); b.pop(auf(0.5, 0.5), 1180, 520, () => b.ordner(1180, 520, 330, 'ViewModels')); }); } },
  ],
};
