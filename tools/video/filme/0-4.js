import { F, klemm, misch, sanft } from '../buehne.js';

const LISTE = ['List<string> colors = new() { "Rot", "Blau", "Gelb" };'];
const EACH = ['foreach (string color in colors)', '{', '    Console.WriteLine(color);', '}'];
const FOR = ['for (int i = 0; i < 5; i++)', '{', '    Console.WriteLine(i);', '}'];
const WERTE = [['Rot', F.rot], ['Blau', F.blau], ['Gelb', F.gelb], ['Grün', F.gruen]];

/** Regal mit nummerierten Fächern. da: Fortschritt pro Fach, licht: hervorgehobenes Fach */
function regal(b, x, y, n, { fach = 230, nummer = 1, da = () => 1, licht = -1 } = {}) {
  const { c } = b, x0 = x - (n * fach) / 2; b.karte(x0 - 16, y - fach / 2 - 16, n * fach + 32, fach + 32, { farbe: '#b9773a', r: 12 });
  for (let i = 0; i < n; i++) { const cx = x0 + (i + 0.5) * fach; b.form(cx - fach / 2 + 8, y - fach / 2 + 8, fach - 16, fach - 16, 8); c.fillStyle = i === licht ? '#fff3b0' : '#5f3a1c'; c.fill(); if (i === licht) { c.lineWidth = 9; c.strokeStyle = F.gelb; c.stroke(); }
    const [t, f] = WERTE[i]; b.pop(da(i), cx, y, () => { c.fillStyle = f; c.beginPath(); c.arc(cx, y, fach * 0.33, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = F.tinte; c.stroke(); b.text(t, cx, y + 2, { g: fach * 0.17, mitte: true, dicke: 700, farbe: i === 2 ? F.tinte : '#fff' }); });
    b.blass(nummer, () => b.text(String(i), cx, y + fach / 2 + 52, { g: 56, mitte: true, code: true, dicke: 700 })); }
}

export default {
  id: '0-4', titel: 'Listen und Schleifen', vorschau: [3, 1.6],
  szenen: [
    { titel: 'Immer wieder dasselbe',
      zeilen: [{ t: 'Ein Ball, der über das Feld fliegt, macht hundertmal dasselbe: ein kleines Stück weiter, und nochmals ein Stück.' }, { t: 'Das willst du nicht hundertmal hinschreiben. Dafür gibt es Schleifen.' }],
      toene: [[0.5, 'plopp'], [1, 'tippen'], [[1, 2], 'ding']],
      zeichne(b, { t, auf }) {
        const l = auf([1, 2], 0.5), n = Math.floor(klemm(auf(1, 2)) * 11);
        b.blass(1 - l, () => { b.feld(110, 200, 900, 560); const s = Math.floor(auf(0.15, 5) * 12), x = 190 + s * 62; for (let i = 0; i < s; i++) b.blass(0.12 + (i / s) * 0.25, () => { b.c.fillStyle = F.orange; b.c.beginPath(); b.c.arc(190 + i * 62, 300 + i * 28, 38, 0, 7); b.c.fill(); }); b.ball(x, 300 + s * 28, 40, { blick: [1, 0.5], zu: b.blinzelt(t) });
          b.code(1070, 200, 740, 560, { datei: 'Program.cs', g: 40, abstand: 1.05, zeilen: Array.from({ length: Math.max(1, auf(1, 0.01) > 0 ? n : 1) }, () => 'ball.Move();') }); });
        b.pop(l, 960, 460, () => { b.c.lineWidth = 34; b.c.strokeStyle = F.pink; b.c.lineCap = 'round'; const a = t * 2.4; b.c.beginPath(); b.c.arc(960, 440, 230, a, a + 5.2); b.c.stroke(); b.text('Schleife', 960, 440, { g: 84, mitte: true, dicke: 700 }); });
      } },
    { titel: 'Eine Liste für viele Werte',
      zeilen: [{ t: 'Zuerst zu den Listen. Eine Variable ist eine Schachtel für einen Wert. Eine Liste ist ein Regal mit vielen Fächern.' }, { t: '«List<string>» heisst: In jedem Fach liegt ein Text. Die Startwerte stehen in geschweiften Klammern.', s: 'List String heißt: In jedem Fach liegt ein Text. Die Startwerte stehen in geschweiften Klammern.' }, { t: 'Die Fächer sind nummeriert, und zwar ab 0. «colors[0]» ist also das erste Fach: Rot.', s: 'Die Fächer sind nummeriert, und zwar ab Null. Colors Null ist also das erste Fach: Rot.' }, { t: 'Und «colors.Count» sagt dir, wie viele Werte es sind: drei.', s: 'Und Colors Count sagt dir, wie viele Werte es sind: drei.' }],
      toene: [[[0, 2], 'plopp'], [[0, 3], 'plopp'], [1, 'tippen'], [1.7, 'plopp'], [1.78, 'plopp'], [1.86, 'plopp'], [2.35, 'plopp'], [[2, 2], 'ding'], [3.7, 'ding']],
      zeichne(b, { auf }) {
        const r = auf([0, 3], 0.6), code = auf(1, 0.5), y = misch(480, 400, sanft(code)), null_ = auf([2, 2], 0.4) * (1 - auf(3, 0.3));
        b.pop(auf([0, 2], 0.5) * (1 - code), misch(960, 400, sanft(r)), 500, () => { const x = misch(960, 400, sanft(r)); b.schachtel(x, 520, 330, { name: 'color', wert: 'Rot' }); });
        const x = misch(1250, 960, sanft(code)); b.pop(r, x, y, () => regal(b, x, y, 3, { nummer: auf(2.3, 0.5), da: (i) => code > 0 ? auf(1.7 + i * 0.08, 0.4) : 0, licht: null_ > 0 ? 0 : -1 }));
        b.schieb(code, 0, 60, () => b.code(130, 610 + 30, 1660, 120, { g: 48, abstand: 1.05, zeilen: LISTE, tippen: auf(1.02, 2.4), marke: [{ zeile: 0, wort: 'List<string>', p: auf(1.05, 0.4) * (1 - auf([1, 2], 0.3)) }, { zeile: 0, wort: '{ "Rot", "Blau", "Gelb" }', p: auf([1, 2], 0.4) * (1 - auf(2, 0.3)) }] }));
        b.pop(null_, 730, 205, () => b.schild('colors[0]', 730, 205, { g: 56, code: true })); b.pop(auf(3.1, 0.5), 960, 205, () => b.schild('colors.Count = 3', 960, 205, { g: 56, code: true }));
        if (auf(3, 0.1) > 0) [0, 1, 2].forEach((i) => b.pop(auf(3.6 + i * 0.12, 0.3), 805 + i * 230, 285, () => b.ball0(805 + (i - 0.33) * 230, 300, 32, i + 1)));
      } },
    { titel: 'Daneben gegriffen',
      zeilen: [{ t: 'Ein Fach mit der Nummer 3 gibt es hier nicht. Greifst du trotzdem danach, bricht das Programm ab. Das passiert allen einmal.', s: 'Ein Fach mit der Nummer drei gibt es hier nicht. Greifst du trotzdem danach, bricht das Programm ab. Das passiert allen einmal.' }],
      toene: [[0.2, 'plopp'], [[0, 2], 'falsch']],
      zeichne(b, { t, auf }) {
        const f = auf([0, 2], 0.4); regal(b, 760, 290, 3); b.c.setLineDash([18, 14]); b.c.lineWidth = 7; b.c.strokeStyle = F.rot; b.form(1150, 182, 215, 215, 12); b.c.stroke(); b.c.setLineDash([]); b.text('?', 1257, 292, { g: 120, mitte: true, dicke: 700, farbe: F.rot }); b.text('3', 1257, 457, { g: 56, mitte: true, code: true, dicke: 700, farbe: F.rot });
        b.ball(1540, 290, 74, { laune: f > 0 ? 'staunt' : 'froh', blick: [-1, 0], zu: b.blinzelt(t) });
        b.terminal(260, 540, 1400, 310, [{ t: 'dotnet run', ein: true }, { t: 'Unhandled exception.', p: auf(0.45, 0.3), farbe: '#ff8fa0' }, { t: 'ArgumentOutOfRangeException', p: auf(0.5, 0.3), farbe: '#ff8fa0' }], { g: 42 });
      } },
    { titel: 'Für jedes Fach: foreach',
      zeilen: [{ t: 'Mit «foreach» gehst du das ganze Regal durch. Das heisst: für jedes.', s: 'Mit For Each gehst du das ganze Regal durch. Das heißt: für jedes.' }, { t: 'Du gibst dem aktuellen Wert einen Namen, hier «color». Der Code in den Klammern läuft dann einmal pro Fach.', s: 'Du gibst dem aktuellen Wert einen Namen, hier Color. Der Code in den Klammern läuft dann einmal pro Fach.' }, { t: 'Kommt ein neues Fach dazu, musst du an der Schleife nichts ändern.' }],
      toene: [[0.1, 'tippen'], [[1, 2], 'plopp'], [1.67, 'plopp'], [1.84, 'plopp'], [2.25, 'plopp'], [2.7, 'ding']],
      zeichne(b, { auf }) {
        const lauf = auf([1, 2], 0.01) > 0 ? (auf(1.84, 0.01) > 0 ? 2 : auf(1.67, 0.01) > 0 ? 1 : 0) : -1, neu = auf(2.2, 0.5), vier = neu > 0, rueck = auf(2, 0.01) > 0;
        regal(b, 960, 270, vier ? 4 : 3, { fach: 200, nummer: 0, licht: rueck ? (auf(2.7, 0.1) > 0 ? 3 : -1) : lauf, da: (i) => (i < 3 ? 1 : neu) });
        b.code(110, 440, 1080, 400, { datei: 'Program.cs', g: 46, abstand: 1.55, zeilen: EACH, tippen: auf(0.1, 2.2), marke: [{ zeile: 0, wort: 'foreach', p: auf([0, 2], 0.4) * (1 - auf(1, 0.3)) }, { zeile: 0, wort: 'string color', p: auf(1.1, 0.4) * (1 - auf([1, 2], 0.3)) }, { zeile: 2, wort: 'Console.WriteLine(color);', p: auf([1, 2], 0.3) * (1 - auf(2, 0.3)), farbe: F.gruen }] });
        b.terminal(1250, 440, 560, 400, WERTE.map(([n], i) => ({ t: n, farbe: F.mint, p: i === 3 ? auf(2.72, 0.2) : lauf >= i || rueck ? 1 : 0 })), { g: 46 });
      } },
    { titel: 'Eine bestimmte Anzahl: for',
      zeilen: [{ t: 'Weisst du schon, wie oft etwas passieren soll? Dann nimmst du «for».' , s: 'Weißt du schon, wie oft etwas passieren soll? Dann nimmst du eine For-Schleife.' }, { t: 'Hier stehen drei Dinge: Fang bei 0 an. Mach weiter, solange «i» kleiner als 5 ist. Und zähl jedes Mal eins dazu.', s: 'Hier stehen drei Dinge: Fang bei null an. Mach weiter, solange i kleiner als fünf ist. Und zähl jedes Mal eins dazu.' }, { t: 'Die Schleife läuft also fünfmal: 0, 1, 2, 3, 4.', s: 'Die Schleife läuft also fünfmal: null, eins, zwei, drei, vier.' }],
      toene: [[[0, 2], 'tippen'], [1.25, 'plopp'], [[1, 2], 'plopp'], [[1, 3], 'plopp'], ...[0, 1, 2, 3, 4].map((i) => [2.45 + i * 0.11, 'plopp'])],
      zeichne(b, { auf }) {
        const z = [auf(1.22, 0.4) * (1 - auf([1, 2], 0.3)), auf([1, 2], 0.4) * (1 - auf([1, 3], 0.3)), auf([1, 3], 0.4) * (1 - auf(2, 0.3))];
        b.code(110, 160, 1080, 420, { datei: 'Program.cs', g: 54, abstand: 1.5, zeilen: FOR, tippen: auf([0, 2], 1.8), marke: [{ zeile: 0, wort: 'int i = 0', p: z[0] }, { zeile: 0, wort: 'i < 5', p: z[1], farbe: F.mint }, { zeile: 0, wort: 'i++', p: z[2], farbe: F.orange }] });
        [['Start: 0', F.gelb, F.tinte, 1.22], ['Solange unter 5', F.mint, F.tinte, [1, 2]], ['Immer 1 dazu', F.orange, '#fff', [1, 3]]].forEach(([s, f, tf, a], i) => b.pop(auf(a, 0.5), 1510, 230 + i * 130, () => b.schild(s, 1510, 230 + i * 130, { farbe: f, schrift: tf, g: 54 })));
        for (let i = 0; i < 5; i++) { b.c.lineWidth = 5; b.c.strokeStyle = '#a9bfb9'; b.c.beginPath(); b.c.arc(480 + i * 240, 725, 72, 0, 7); b.c.stroke(); b.pop(auf(2.45 + i * 0.11, 0.35), 480 + i * 240, 725, () => b.ball0(480 + i * 240, 725, 72, i)); }
      } },
    { titel: 'Umdrehen an der Wand',
      zeilen: [{ t: 'In der Schleife darfst du auch entscheiden. Zum Beispiel: Ist der Ball an der Wand? Dann dreh um.' }, { t: 'Umdrehen heisst: Das Tempo bekommt ein Minus davor. Aus plus 10 wird minus 10, und der Ball fliegt zurück.', s: 'Umdrehen heißt: Das Tempo bekommt ein Minus davor. Aus plus zehn wird minus zehn, und der Ball fliegt zurück.' }],
      toene: [[0.6, 'plopp'], [1.5, 'ding']],
      zeichne(b, { t, auf }) {
        const hin = sanft(auf(0.05, 3)), um = auf(1.5, 0.01) > 0, zur = sanft(auf(1.62, 2.2)), x = misch(300, 1562, hin) - zur * 900;
        b.feld(160, 150, 1520, 470); b.c.fillStyle = F.mint; b.c.fillRect(1640, 150, 40, 470);
        b.ball(x, 385, 70, { blick: [um ? -1 : 1, 0], laune: hin >= 1 && !um ? 'staunt' : 'froh', zu: b.blinzelt(t) }); b.pfeil(x + (um ? -100 : 100), 385, x + (um ? -230 : 230), 385, hin > 0.8 && !um ? 0 : 1, { farbe: F.gelb, dicke: 14 });
        b.pop(auf(0.6, 0.4), 1300, 230, () => b.schild('An der Wand?', 1330, 225, { g: 48 }));
        b.text('Tempo', 640, 750, { g: 64, rechts: true }); b.karte(690, 675, 260, 150, { farbe: um ? F.pink : F.gruen }); b.text(um ? '−10' : '+10', 820, 752, { g: 84, mitte: true, dicke: 700, farbe: '#fff' }); b.pop(auf([1, 2], 0.4), 1230, 750, () => b.schild('Minus davor', 1230, 750, { g: 54 }));
      } },
    { titel: 'Kleine Frage',
      zeilen: [{ t: 'Kleine Frage: Im Regal liegen Rot, Blau und Gelb. Was ist «colors[2]»?', s: 'Kleine Frage: Im Regal liegen Rot, Blau und Gelb. Was ist Colors zwei?', pause: 3 }, { t: 'Gelb. Denn gezählt wird ab 0: Rot ist 0, Blau ist 1, Gelb ist 2.', s: 'Gelb. Denn gezählt wird ab null: Rot ist null, Blau ist eins, Gelb ist zwei.' }],
      toene: [[0.75, 'plopp'], [1, 'ding']],
      zeichne(b, { t, auf }) {
        const l = auf(1, 0.5); regal(b, 960, 440, 3, { fach: 260, nummer: auf(1.2, 0.5), licht: l > 0 ? 2 : -1 }); b.pop(auf(0.7, 0.5), 960, 210, () => b.schild('colors[2]', 960, 200, { g: 64, code: true }));
        b.ball(960, 805 - Math.abs(Math.sin(t * 3)) * 16 * (l > 0 ? 0 : 1), 58, { laune: l > 0 ? 'froh' : 'staunt', blick: [l > 0 ? 0.8 : 0, -1], zu: b.blinzelt(t) }); if (l <= 0) b.warten(auf(0.999, 3.2), 1180, 800);
      } },
    { titel: 'Alles auf einen Blick',
      zeilen: [{ t: 'Also: Eine Liste hält viele Werte. «foreach» geht alle durch. Und «for» wiederholt etwas so oft, wie du willst.', s: 'Also: Eine Liste hält viele Werte. For Each geht alle durch. Und eine For-Schleife wiederholt etwas so oft, wie du willst.' }],
      toene: [[0.05, 'plopp'], [[0, 2], 'plopp'], [[0, 3], 'plopp']],
      zeichne(b, { t, auf }) { b.blick([[auf(0.03, 0.5), 'Liste: viele Werte', (x) => regal(b, x, 390, 3, { fach: 145 })], [auf([0, 2], 0.5), 'foreach: alle durch', (x) => { regal(b, x, 430, 3, { fach: 145, nummer: 0, licht: Math.floor(t * 1.5) % 3 }); b.pfeil(x - 180, 290, x + 180, 290, 1, { farbe: F.pink, dicke: 14 }); }], [auf([0, 3], 0.5), 'for: so oft du willst', (x) => { b.c.lineWidth = 26; b.c.lineCap = 'round'; b.c.strokeStyle = F.pink; b.c.beginPath(); b.c.arc(x, 390, 130, t * 2, t * 2 + 5.2); b.c.stroke(); b.text('5 ×', x, 393, { g: 90, mitte: true, dicke: 700 }); }]]); } },
    { titel: '',
      zeilen: [{ t: 'Jetzt bist du dran: Leg eine Liste an, geh sie durch und lass den Ball an der Wand abprallen. Viel Spass!' }],
      toene: [[0, 'ding'], [[0, 2], 'ding']],
      zeichne(b, { t, auf }) { b.dran(t, auf, () => { b.feld(560, 350, 800, 320); b.c.fillStyle = F.mint; b.c.fillRect(1335, 350, 25, 320); const p = Math.abs(((t * 0.45) % 2) - 1); b.ball(1285 - p * 640, 510, 46, { blick: [((t * 0.45) % 2) < 1 ? 1 : -1, 0] }); }); } },
  ],
};
