import { F, klemm, misch, sanft } from '../buehne.js';

const PLAN = ['public class Paddle', '{', '    public int Y { get; set; }', '    public int Speed { get; set; }', '}'];
const BAUEN = ['Paddle left = new Paddle();', 'Paddle right = new Paddle();', '', 'left.Y = 200;', 'right.Y = 50;'];
const TUN = ['public void MoveDown()', '{', '    Y += Speed;', '}'];

function haus(b, x, y, s, farbe) {
  const { c } = b; c.lineWidth = 6; c.strokeStyle = F.tinte; c.lineJoin = 'round'; b.form(x - s / 2, y - s * 0.2, s, s * 0.7, 6); c.fillStyle = farbe; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(x - s * 0.62, y - s * 0.2); c.lineTo(x, y - s * 0.68); c.lineTo(x + s * 0.62, y - s * 0.2); c.closePath(); c.fillStyle = '#7b4a3a'; c.fill(); c.stroke();
  c.fillStyle = '#fff'; b.form(x - s * 0.34, y, s * 0.24, s * 0.22, 4); c.fill(); c.stroke(); c.fillStyle = F.tinte; b.form(x + s * 0.08, y + s * 0.08, s * 0.22, s * 0.42, 4); c.fill();
}
/** Umriss eines Hauses auf Blaupapier */
function hausplan(b, x, y, s) { const { c } = b; b.bauplan(x - s * 0.8, y - s * 0.85, s * 1.6, s * 1.55, ''); c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineJoin = 'round'; b.form(x - s / 2, y - s * 0.2, s, s * 0.7, 6); c.stroke(); c.beginPath(); c.moveTo(x - s * 0.62, y - s * 0.2); c.lineTo(x, y - s * 0.68); c.lineTo(x + s * 0.62, y - s * 0.2); c.closePath(); c.stroke(); b.form(x - s * 0.34, y, s * 0.24, s * 0.22, 4); c.stroke(); b.form(x + s * 0.08, y + s * 0.08, s * 0.22, s * 0.42, 4); c.stroke(); }

export default {
  id: '0-3', titel: 'Klasse und Objekt', vorschau: [1, 1.95],
  szenen: [
    { titel: 'Was zusammengehört',
      zeilen: [{ t: 'Ein Ball hat eine Position und ein Tempo. Bei zwei Bällen sind das schon vier Variablen.' }, { t: 'Bei zehn Bällen verlierst du den Überblick. Besser packst du zusammen, was zusammengehört.' }],
      toene: [[0.2, 'plopp'], [[0, 2], 'plopp'], [1, 'plopp'], [[1, 2], 'wusch']],
      zeichne(b, { t, auf }) {
        const viele = auf(1, 0.6), pack = sanft(auf([1, 2], 1.2)), namen = ['x1', 'speed1', 'x2', 'speed2'];
        b.blass(1 - viele, () => namen.forEach((n, i) => b.pop(i < 2 ? auf(0.2 + i * 0.15, 0.4) : auf([0, 2], 0.4 + i * 0.1), 300 + i * 440, 560, () => b.schachtel(300 + i * 440, 600, 300, { name: n, wert: [10, 4, 400, 7][i] }))));
        b.blass(1 - viele, () => { b.ball(520, 250, 70, { zu: b.blinzelt(t) }); b.pop(auf([0, 2], 0.4), 1400, 250, () => b.ball(1400, 250, 70, { zu: b.blinzelt(t, 1) })); });
        b.blass(viele, () => { for (let i = 0; i < 20; i++) { const x = 190 + (i % 7) * 257, y = 240 + Math.floor(i / 7) * 235, n = i >> 1; const zx = misch(x, 960, pack), zy = misch(y, 470, pack); b.blass(1 - pack * 0.95, () => b.schachtel(zx, zy, 170, { name: i % 2 ? `speed${n + 1}` : `x${n + 1}`, wert: 3 + ((i * 7) % 9) })); } });
        b.pop(auf(1.72, 0.5), 960, 480, () => { b.karte(690, 230, 540, 480); b.ball(960, 370, 80, { zu: b.blinzelt(t) }); b.text('Position', 960, 520, { g: 56, mitte: true }); b.text('Tempo', 960, 610, { g: 56, mitte: true }); });
      } },
    { titel: 'Ein Plan, viele Häuser',
      zeilen: [{ t: 'Denk an ein Haus. Zuerst zeichnet jemand einen Bauplan. Darin wohnen kann noch niemand.' }, { t: 'Aber nach diesem einen Plan kannst du viele Häuser bauen. Jedes steht an einem anderen Ort und hat eine eigene Farbe.' }, { t: 'In C# heisst der Bauplan «Klasse». Und jedes gebaute Haus heisst «Objekt».' }],
      toene: [[[0, 2], 'plopp'], [1.2, 'plopp'], [1.32, 'plopp'], [1.44, 'plopp'], [2, 'ding'], [[2, 2], 'ding']],
      zeichne(b, { auf }) {
        b.pop(auf([0, 2], 0.6), 440, 440, () => hausplan(b, 440, 460, 330)); b.pfeil(760, 460, 900, 460, auf(1.1, 0.5));
        [[1080, 340, F.pink], [1370, 540, F.gelb], [1660, 340, F.gruen]].forEach(([x, y, f], i) => b.pop(auf(1.2 + i * 0.12, 0.5), x, y, () => haus(b, x, y, 230, f)));
        b.pop(auf(2.2, 0.5), 440, 800, () => b.schild('Klasse', 440, 800, { farbe: F.blau, schrift: '#fff', g: 64 })); b.pop(auf(2.8, 0.5), 1370, 800, () => b.schild('Objekte', 1370, 800, { g: 64 }));
      } },
    { titel: 'Der Bauplan: class',
      zeilen: [{ t: 'So sieht ein Bauplan im Code aus, hier für einen Schläger. «class Paddle» gibt ihm den Namen.' }, { t: 'Jede Zeile darin sagt, was ein Schläger hat: eine Position «Y» und ein Tempo «Speed».', s: 'Jede Zeile darin sagt, was ein Schläger hat: eine Position Y, und ein Tempo, Speed.' }, { t: '«get» heisst: Man darf den Wert lesen. «set» heisst: Man darf ihn ändern.' }],
      toene: [[0.1, 'tippen'], [1.4, 'plopp'], [1.75, 'plopp'], [2, 'plopp'], [[2, 2], 'plopp']],
      zeichne(b, { auf }) {
        const g = b.anteil(PLAN, 2), m = 1 - auf(2, 0.3);
        b.code(110, 170, 1040, 530, { datei: 'Paddle.cs', g: 46, zeilen: PLAN, tippen: auf(1, 0.01) > 0 ? misch(g, 1, auf(1.25, 1.8)) : g * auf(0.05, 1.4), cursor: auf(2, 0.01) <= 0, marke: [{ zeile: 0, wort: 'class Paddle', p: auf([0, 2], 0.4) * (1 - auf(1, 0.3)) }, { zeile: 2, wort: 'Y', p: auf(1.55, 0.3) * m }, { zeile: 3, wort: 'Speed', p: auf(1.85, 0.3) * m }, ...[2, 3].flatMap((z) => [{ zeile: z, wort: 'get;', p: auf(2, 0.4), farbe: F.gruen }, { zeile: z, wort: 'set;', p: auf([2, 2], 0.4), farbe: F.orange }])] });
        b.pop(auf([0, 2], 0.6), 1490, 430, () => { b.bauplan(1230, 170, 520, 530, 'Paddle', []); b.c.setLineDash([16, 12]); b.c.strokeStyle = '#fff'; b.c.lineWidth = 6; b.form(1465, 280, 50, 190, 12); b.c.stroke(); b.c.setLineDash([]); b.pop(auf(1.5, 0.4), 1490, 540, () => b.text('Y', 1490, 540, { g: 56, farbe: '#fff', mitte: true, code: true })); b.pop(auf(1.8, 0.4), 1490, 625, () => b.text('Speed', 1490, 625, { g: 56, farbe: '#fff', mitte: true, code: true })); });
        b.pop(auf(2, 0.4), 420, 790, () => b.schild('get = lesen', 420, 790, { farbe: F.gruen, schrift: '#fff', g: 52 })); b.pop(auf([2, 2], 0.4), 900, 790, () => b.schild('set = ändern', 900, 790, { farbe: F.orange, schrift: '#fff', g: 52 }));
      } },
    { titel: 'Bauen mit new',
      zeilen: [{ t: 'Jetzt wird gebaut. Das Wort dafür ist «new». Zweimal «new» macht zwei Schläger.' }, { t: 'Mit dem Punkt sagst du, welchen du meinst. «left.Y» ist das Y vom linken Schläger.', s: 'Mit dem Punkt sagst du, welchen du meinst. Left Punkt Y ist das Y vom linken Schläger.' }, { t: 'Änderst du den linken, bleibt der rechte, wo er ist. Jedes Objekt hat seine eigenen Werte.' }],
      toene: [[[0, 2], 'tippen'], [0.75, 'plopp'], [0.88, 'plopp'], [1, 'tippen'], [2, 'plopp']],
      zeichne(b, { t, auf }) {
        const g3 = b.anteil(BAUEN, 3), anders = sanft(auf(2.05, 0.8)), yl = Math.round(misch(200, 350, anders)), code = BAUEN.map((z) => z.replace('200', String(anders > 0 ? 350 : 200)));
        b.code(90, 150, 900, 560, { datei: 'Program.cs', g: 48, zeilen: code, tippen: auf(1, 0.01) > 0 ? misch(g3, 1, auf(1.05, 1.4)) : g3 * auf(0.15, 2), marke: [{ zeile: 0, wort: 'new', p: auf([0, 3], 0.3) * (1 - auf(1, 0.3)) }, { zeile: 1, wort: 'new', p: auf([0, 3], 0.6) * (1 - auf(1, 0.3)) }, { zeile: 3, wort: 'left.Y', p: auf([1, 2], 0.4) }] });
        b.feld(1050, 150, 760, 560); const y = (v) => 150 + 100 + v * 0.9, d1 = auf(0.75, 0.5), d2 = auf(0.88, 0.5), gesetzt = sanft(auf(1.1, 0.8));
        b.pop(d1, 1130, 340, () => { const py = misch(y(0), y(yl), gesetzt); b.schlaeger(1130, py, 180, F.pink, { blick: [1, 0], zu: b.blinzelt(t) }); b.text('left', 1180, py - 40, { g: 40, farbe: '#fff', code: true }); if (gesetzt > 0) b.text(`Y ${Math.round(yl * gesetzt)}`, 1180, py + 14, { g: 40, farbe: F.gelb, code: true }); });
        b.pop(d2, 1730, 340, () => { const py = misch(y(0), y(50), gesetzt); b.schlaeger(1730, py, 180, F.gruen, { blick: [-1, 0], zu: b.blinzelt(t, 1) }); b.text('right', 1680, py - 40, { g: 40, farbe: '#fff', code: true, rechts: true }); if (gesetzt > 0) b.text(`Y ${Math.round(50 * gesetzt)}`, 1680, py + 14, { g: 40, farbe: F.gelb, code: true, rechts: true }); });
        b.pop(auf([2, 2], 0.5), 960, 800, () => b.schild('Jedes Objekt hat eigene Werte', 960, 800, { g: 54 }));
      } },
    { titel: 'Ein Objekt kann auch etwas tun',
      zeilen: [{ t: 'Eine Klasse kann auch Methoden haben. Dann weiss jedes Objekt selbst, wie etwas geht.' }, { t: '«MoveDown» zählt das Tempo zum Y dazu. Plus-Gleich heisst: Nimm den alten Wert und zähl etwas dazu.', s: 'Move Down zählt das Tempo zum Y dazu. Plus gleich heißt: Nimm den alten Wert, und zähl etwas dazu.' }, { t: 'Rufst du «left.MoveDown()» auf, rutscht der linke Schläger ein Stück nach unten.', s: 'Rufst du left Punkt Move Down auf, rutscht der linke Schläger ein Stück nach unten.' }],
      toene: [[0.05, 'tippen'], [[1, 2], 'plopp'], [2, 'tippen'], [2.55, 'plopp']],
      zeichne(b, { t, auf }) {
        const m = sanft(auf(2.55, 0.7)), y = misch(200, 250, m);
        b.code(90, 140, 900, 420, { datei: 'Paddle.cs', g: 50, abstand: 1.5, zeilen: TUN, tippen: auf(0.05, 2), marke: [{ zeile: 0, wort: 'MoveDown', p: auf(1, 0.4) * (1 - auf([1, 2], 0.3)) }, { zeile: 2, wort: '+=', p: auf([1, 2], 0.4) * (1 - auf(2, 0.3)) }] });
        b.pop(auf(1.65, 0.5), 540, 650, () => { const w = [['200', '#fff', F.tinte, 'alt'], ['+', null], ['50', F.gelb, F.tinte, 'Tempo'], ['=', null], ['250', F.gruen, '#fff', 'neu']]; w.forEach(([s, f, tf, u], i) => { const x = 170 + i * 185; if (f) { b.karte(x - 75, 600, 150, 100, { farbe: f, schatten: false }); b.text(u, x, 735, { g: 34, mitte: true }); } b.text(s, x, 652, { g: 56, mitte: true, farbe: tf ?? F.tinte, dicke: 700 }); }); });
        b.schieb(auf(2, 0.5), 0, 60, () => b.code(90, 765, 900, 110, { g: 46, abstand: 1, zeilen: ['left.MoveDown();'], tippen: auf(2.05, 1), marke: [] }));
        b.feld(1050, 140, 760, 640); const py = 150 + 40 + y * 0.9 + m * 60; b.schlaeger(1130, py, 180, F.pink, { blick: [1, m > 0 && m < 1 ? 1 : 0], zu: b.blinzelt(t) }); b.text('left', 1180, py - 40, { g: 40, farbe: '#fff', code: true }); b.text(`Y ${Math.round(y)}`, 1180, py + 14, { g: 40, farbe: F.gelb, code: true });
        b.schlaeger(1730, 300, 180, F.gruen, { blick: [-1, 0], zu: b.blinzelt(t, 1) }); b.text('right', 1680, 260, { g: 40, farbe: '#fff', code: true, rechts: true }); b.text('Y 50', 1680, 314, { g: 40, farbe: F.gelb, code: true, rechts: true });
      } },
    { titel: 'Plan und Objekt verwechselt',
      zeilen: [{ t: 'Ein häufiger Fehler: Du schreibst «Paddle.Y» statt «left.Y». Der Bauplan selbst hat aber keinen Wert. Frag immer ein gebautes Objekt.', s: 'Ein häufiger Fehler: Du schreibst Paddle Punkt Y statt left Punkt Y. Der Bauplan selbst hat aber keinen Wert. Frag immer ein gebautes Objekt.' }],
      toene: [[0.2, 'falsch'], [[0, 3], 'ding']],
      zeichne(b, { t, auf }) {
        const gut = auf([0, 3], 0.4) > 0;
        b.code(110, 150, 1100, 230, { datei: 'Program.cs', g: 52, zeilen: [gut ? 'Console.WriteLine(left.Y);' : 'Console.WriteLine(Paddle.Y);'], marke: [{ zeile: 0, wort: gut ? 'left.Y' : 'Paddle.Y', p: gut ? 1 : auf(0.15, 0.4), farbe: gut ? F.gruen : F.rot }] });
        b.terminal(110, 450, 1100, 330, gut ? [{ t: 'dotnet run', ein: true }, { t: '200', farbe: F.mint }] : [{ t: 'dotnet run', ein: true }, { t: 'error CS0120: "Paddle.Y"', farbe: '#ff8fa0', p: auf(0.3, 0.3) }, { t: 'Objektverweis erforderlich', farbe: '#ff8fa0', p: auf(0.33, 0.3) }], { g: 46 });
        if (!gut) b.pop(auf([0, 2], 0.5), 1530, 460, () => { b.bauplan(1300, 190, 460, 520, 'Paddle', []); b.text('Y = ?', 1530, 460, { g: 80, farbe: '#fff', mitte: true, code: true }); }); else { b.karte(1300, 190, 460, 520, { farbe: F.nacht }); b.schlaeger(1430, 450, 260, F.pink, { blick: [1, 0], zu: b.blinzelt(t) }); b.text('Y = 200', 1500, 450, { g: 50, farbe: F.gelb, code: true }); }
      } },
    { titel: 'Kleine Frage',
      zeilen: [{ t: 'Kleine Frage: Du brauchst fünf Schläger. Wie viele Klassen schreibst du?', pause: 3 }, { t: 'Nur eine. Ein Bauplan reicht für alle. Gebaut wird fünfmal mit «new».' }],
      toene: [[0.3, 'plopp'], [1, 'ding'], [[1, 3], 'plopp']],
      zeichne(b, { t, auf }) {
        const l = auf(1, 0.5); [F.pink, F.gruen, F.blau, '#8a4fd0', F.orange].forEach((f, i) => b.pop(auf(0.25 + i * 0.05, 0.4), 960 + i * 180, 400, () => { b.schlaeger(960 + i * 180, 400, 330, f, { blick: [-1, 0], zu: b.blinzelt(t, i) }); b.pop(auf([1, 3], 0.4 + i * 0.25), 960 + i * 180, 650, () => b.schild('new', 960 + i * 180, 650, { g: 42, code: true })); }));
        if (l > 0) b.pop(l, 470, 430, () => b.bauplan(250, 200, 440, 460, 'Paddle', ['Y', 'Speed'], { g: 56 })); else b.text('?', 470, 420, { g: 330, mitte: true, dicke: 700, farbe: F.blau });
        b.ball(960, 800 - Math.abs(Math.sin(t * 3)) * 16 * (l > 0 ? 0 : 1), 60, { laune: l > 0 ? 'froh' : 'staunt', blick: [0, -1], zu: b.blinzelt(t) }); if (l <= 0) b.warten(auf(0.999, 3.2), 1180, 800);
      } },
    { titel: 'Alles auf einen Blick',
      zeilen: [{ t: 'Also: Die Klasse ist der Bauplan. «new» baut ein Objekt. Und jedes Objekt hat eigene Werte.' }],
      toene: [[0.05, 'plopp'], [[0, 2], 'plopp'], [[0, 3], 'plopp']],
      zeichne(b, { auf }) { b.blick([[auf(0.03, 0.5), 'Klasse: der Bauplan', (x) => hausplan(b, x, 410, 200)], [auf([0, 2], 0.5), 'new baut ein Objekt', (x) => { haus(b, x, 440, 220, F.gelb); b.schild('new', x + 130, 270, { g: 44, code: true, farbe: F.blau, schrift: '#fff' }); }], [auf([0, 3], 0.5), 'Eigene Werte', (x) => { b.schlaeger(x - 90, 370, 230, F.pink); b.schlaeger(x + 90, 370, 230, F.gruen); b.text('200', x - 90, 540, { g: 52, mitte: true, code: true }); b.text('50', x + 90, 540, { g: 52, mitte: true, code: true }); }]]); } },
    { titel: '',
      zeilen: [{ t: 'Jetzt bist du dran: Zeichne den Bauplan für einen Ball, baue zwei davon und bring dem Ball das Fliegen bei. Viel Spass!' }],
      toene: [[0, 'ding'], [[0, 2], 'ding']],
      zeichne(b, { t, auf }) { b.dran(t, auf, () => { b.bauplan(560, 340, 340, 340, 'Ball', ['?', '?'], { g: 50 }); b.pfeil(930, 510, 1040, 510, auf(0.4, 0.4)); b.pop(auf(0.45, 0.4), 1200, 420, () => b.ball(1200, 420, 65, { zu: b.blinzelt(t, 1) })); b.pop(auf(0.55, 0.4), 1200, 600, () => b.ball(1200 + 60 * sanft(auf(0.7, 1)), 600, 65, { blick: [1, 0] })); }); } },
  ],
};
