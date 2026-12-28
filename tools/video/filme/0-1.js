import { F, klemm, misch, sanft } from '../buehne.js';

const REZEPT = ['Wasser kochen', 'Salz dazugeben', 'Pasta hinein', '9 Minuten warten'];
const HALLO = 'Console.WriteLine("Hallo Pong!");';

/** Editor und Terminal kommen mehrmals vor */
const ordner = (b, x, y, w, name) => { const { c } = b, h = w * 0.66; c.lineWidth = 6; c.strokeStyle = F.tinte; b.form(x - w / 2, y - h * 0.62, w * 0.45, h * 0.4, 12); c.fillStyle = '#e0a92a'; c.fill(); c.stroke(); b.form(x - w / 2, y - h / 2, w, h, 14); c.fillStyle = F.gelb; c.fill(); c.stroke(); if (name) b.text(name, x, y + h * 0.05, { g: w * 0.125, mitte: true, code: true, dicke: 700 }); };

export default {
  id: '0-1', titel: 'Dein erstes Programm', vorschau: [6, 3.98],
  szenen: [
    { titel: 'Was ist ein Programm?',
      zeilen: [
        { t: 'Dein Computer kann unglaublich schnell rechnen. Aber von allein macht er gar nichts.' },
        { t: 'Er wartet, bis du ihm sagst, was er tun soll. Genau das ist ein Programm.' },
      ],
      toene: [[[0, 1], 'tippen'], [[1, 2], 'ding']],
      zeichne(b, { t, auf }) {
        const halt = auf([0, 2], 0.3), sagt = auf(1.3, 0.5), programm = auf([1, 2], 0.6), x = misch(960, 560, sanft(auf(1, 0.7)));
        b.pop(auf(0, 0.01), x, 460, () => b.computer(x, 460, 620, { laune: programm > 0 ? 'froh' : halt >= 1 ? 'neutral' : 'froh', blick: sagt > 0 ? [1, 0] : halt >= 1 ? [Math.sin(t * 1.4), 0] : [0, 0], zu: b.blinzelt(t) }));
        // Rechnungen fliegen vorbei, bis der Computer nichts mehr zu tun hat
        b.blass(1 - halt, () => { for (let i = 0; i < 14; i++) { const n = Math.floor(t * 9) + i * 7, a = 7 + ((n * 37) % 91), c = 3 + ((n * 53) % 88), y = 180 + (i % 7) * 95; b.text(`${a} × ${c} = ${a * c}`, i < 7 ? 330 : 1590, y, { g: 38, mitte: true, code: true, farbe: i % 2 ? F.blau : F.grau }); } });
        if (halt > 0 && sagt <= 0) b.text('z Z z'.slice(0, 1 + Math.floor(t * 2) % 5), 1300, 260, { g: 70, farbe: F.grau });
        b.pop(sagt, 1330, 440, () => { b.karte(1030, 250, 620, 380); ['Schreib «Hallo».', 'Merk dir 3 Punkte.', 'Zeig sie an.'].forEach((s, i) => b.schieb(auf(1.35 + i * 0.13, 0.35), 40, 0, () => { b.ball0(1095, 325 + i * 112, 30, i + 1); b.text(s, 1150, 327 + i * 112, { g: 46 }); })); });
        b.pop(programm, 1340, 730, () => b.schild('ein Programm', 1340, 730, { g: 58 }));
      } },

    { titel: 'Wie ein Rezept',
      zeilen: [
        { t: 'Ein Programm ist wie ein Rezept: eine Liste von Anweisungen.' },
        { t: 'Der Computer liest sie von oben nach unten, eine nach der anderen. Er überspringt nichts, und er rät nie.' },
      ],
      toene: [[0.1, 'plopp'], [0.6, 'plopp'], [[1, 2], 'plopp']],
      zeichne(b, { t, auf }) {
        const lauf = klemm(auf(1, 5.2) * 1.05) * 4, akt = auf(1, 0.1) > 0 ? Math.min(3, Math.floor(lauf)) : -1;
        b.pop(auf(0, 0.5), 500, 450, () => { b.karte(190, 170, 620, 560, { farbe: '#fff8e4' }); b.text('Rezept', 500, 230, { g: 48, mitte: true }); REZEPT.forEach((s, i) => { if (akt === i) { b.form(220, 292 + i * 104, 560, 84, 14); b.c.fillStyle = F.gelb; b.c.fill(); } b.text(`${i + 1}.  ${s}`, 250, 336 + i * 104, { g: 44, dicke: 500 }); }); });
        b.pop(auf(0.5, 0.5), 1290, 450, () => b.code(930, 170, 740, 560, { datei: 'Program.cs', g: 46, abstand: 104 / 46, zeilen: ['Anweisung 1;', 'Anweisung 2;', 'Anweisung 3;', 'Anweisung 4;'], marke: akt >= 0 ? [{ zeile: akt }] : [] }));
        if (akt >= 0) { const y = 336 + Math.min(3, lauf) * 104 - (lauf % 1) * 12; b.ball(1770, y, 46, { blick: [-1, 0], zu: b.blinzelt(t) }); }
        b.pop(auf([1, 2], 0.5), 640, 805, () => b.schild('Nichts überspringen', 640, 805, { farbe: F.gruen, schrift: '#fff' }));
        b.pop(auf(1.82, 0.5), 1290, 805, () => b.schild('Nie raten', 1290, 805, { farbe: F.pink, schrift: '#fff' }));
      } },

    { titel: 'Zwei Orte: Editor und Terminal',
      zeilen: [
        { t: 'Du arbeitest an zwei Orten. Im Editor schreibst du den Code.' },
        { t: 'Im Terminal startest du ihn. Dort tippst du Befehle, statt zu klicken.' },
      ],
      toene: [[[0, 2], 'tippen'], [[1, 1], 'plopp'], [[1, 2], 'tippen']],
      zeichne(b, { auf }) {
        const an = auf([0, 2], 0.5), zwei = auf(1, 0.5);
        b.pop(auf(0, 0.5), 500, 480, () => { b.code(110, 270, 800, 440, { datei: 'Program.cs', g: 34, zeilen: [HALLO], tippen: auf([0, 2], 2), cursor: an > 0 }); });
        b.pop(auf(0.12, 0.5), 1420, 480, () => b.terminal(1010, 270, 800, 440, [{ t: 'dotnet run', ein: true, p: auf([1, 2], 1) }, { t: 'Hallo Pong!', p: auf(1.8, 0.2), farbe: F.mint }]));
        b.pop(an, 510, 190, () => b.schild('Editor: schreiben', 510, 190, { farbe: F.blau, schrift: '#fff', g: 46 }));
        b.pop(zwei, 1410, 190, () => b.schild('Terminal: starten', 1410, 190, { farbe: F.pink, schrift: '#fff', g: 46 }));
        b.pfeil(860, 790, 1090, 790, zwei, { farbe: F.tinte });
      } },

    { titel: 'Dein erstes Projekt',
      zeilen: [
        { t: 'Zuerst brauchst du ein Projekt. Das ist ein Ordner mit allem, was zu deinem Programm gehört.' },
        { t: '«dotnet new console» macht diesen Ordner für dich. Mit «-o» gibst du ihm einen Namen.', s: 'Dot net new console macht diesen Ordner für dich. Mit minus o gibst du ihm einen Namen.' },
        { t: 'Mit «cd» gehst du in den Ordner hinein. Und «dotnet run» startet das Programm.', s: 'Mit C D gehst du in den Ordner hinein. Und dot net run startet das Programm.' },
        { t: 'Schon steht da: «Hello, World!» Dein erstes Programm läuft.', s: 'Schon steht da: Hello, World! Dein erstes Programm läuft.' },
      ],
      toene: [[[0, 2], 'plopp'], [1, 'tippen'], [[1, 2], 'tippen'], [2, 'tippen'], [[2, 2], 'tippen'], [3.3, 'ding']],
      zeichne(b, { t, auf }) {
        const name = auf([1, 2], 0.5), rein = auf(2.2, 0.6), sieg = auf([3, 1], 0.6);
        b.pop(auf(0.1, 0.5), 420, 470, () => ordner(b, 420, 470, 460, name > 0.3 ? 'Aufwaermen' : ''));
        b.blass(1 - auf(1, 0.3), () => ['Code', 'Bilder', 'Einstellungen'].forEach((s, i) => { const p = auf(0.45 + i * 0.12, 0.6); b.schieb(p, 260, 0, () => { b.karte(980, 215 + i * 180, 560, 130); b.text(s, 1260, 282 + i * 180, { g: 58, mitte: true }); }); }));
        b.blass(1 - auf(1, 0.3), () => b.pfeil(920, 470, 710, 470, auf(0.8, 0.5)));
        b.pop(auf(1, 0.45), 1270, 430, () => b.terminal(760, 180, 1040, 500, [
          { t: `dotnet new console${name > 0 ? ' -o Aufwaermen'.slice(0, Math.ceil(name * 14)) : ''}`, ein: true, p: name > 0 ? 1 : auf(1.05, 1.3) },
          { t: 'cd Aufwaermen', ein: true, p: auf(2, 0.8) }, { t: 'dotnet run', ein: true, p: auf([2, 2], 0.8) }, { t: 'Hello, World!', p: auf(3.25, 0.2), farbe: F.mint }], { g: 40 }));
        if (rein > 0) b.ball(misch(130, 420, sanft(rein)), 700 - Math.sin(Math.PI * rein) * 60 + (rein >= 1 ? Math.abs(Math.sin(t * 4)) * -14 * (sieg > 0 ? 2 : 0) : 0), 62, { blick: [1, -0.5], laune: sieg > 0 ? 'froh' : 'staunt', zu: b.blinzelt(t) });
        b.pop(auf([3, 2], 0.5), 1270, 770, () => b.schild('Es läuft!', 1270, 770, { farbe: F.gruen, schrift: '#fff', g: 56 }));
      } },

    { titel: 'Etwas ausgeben',
      zeilen: [
        { t: 'Jetzt soll es etwas Eigenes sagen. Dafür gibt es «Console.WriteLine». Das heisst: Schreib eine Zeile.', s: 'Jetzt soll es etwas Eigenes sagen. Dafür gibt es Console Write Line. Das heißt: Schreib eine Zeile.' },
        { t: 'In die Klammern kommt der Text, und zwar in Anführungszeichen. So weiss C#: Das ist Text und kein Befehl.', s: 'In die Klammern kommt der Text, und zwar in Anführungszeichen. So weiß C Sharp: Das ist Text und kein Befehl.' },
        { t: 'Und am Schluss der Strichpunkt. Er ist wie der Punkt am Ende eines Satzes.' },
      ],
      toene: [[[0, 2], 'tippen'], [1, 'tippen'], [2, 'plopp'], [[2, 2], 'plopp']],
      zeichne(b, { t, auf }) {
        const teile = [17, 18, 31, 33], n = auf(2, 0.1) > 0 ? 33 : auf(1, 0.1) > 0 ? Math.round(misch(17, 32, auf(1, 1.6))) : Math.round(17 * auf([0, 2], 1.3));
        const zeigt = [auf([0, 3], 0.4) * (1 - auf(1, 0.3)), auf(1.4, 0.4) * (1 - auf(2, 0.3)), auf(2, 0.4)];
        const k = b.code(150, 250, 1620, 250, { datei: 'Program.cs', g: 70, abstand: 1.5, zeilen: [HALLO], tippen: n / HALLO.length, cursor: true, marke: [{ zeile: 0, wort: 'Console.WriteLine', p: zeigt[0] }, { zeile: 0, wort: '"Hallo Pong!"', p: zeigt[1], farbe: F.orange }, { zeile: 0, wort: ';', p: zeigt[2] }] });
        const mitte = [k.x0 + 8.5 * k.zw, k.x0 + (teile[1] + 6.5) * k.zw, k.x0 + 32.5 * k.zw], text = ['«Schreib eine Zeile»', 'Text, kein Befehl', 'wie der Punkt am Satzende'], farbe = [F.gelb, F.orange, F.gelb];
        text.forEach((s, i) => { const x = Math.min(mitte[i], 1500); b.pop(zeigt[i], x, 660, () => { b.pfeil(mitte[i], 610, mitte[i], 515); b.schild(s, x, 660, { farbe: farbe[i], g: 50 }); }); });
        b.pop(auf([2, 2], 0.5), 560, 660, () => { b.karte(200, 590, 720, 140); b.text('Ich gehe nach Hause', 250, 662, { g: 56, dicke: 500 }); const p = auf(2.75, 0.4); b.pop(p, 803, 676, () => { b.c.fillStyle = F.pink; b.c.beginPath(); b.c.arc(803, 678, 12, 0, 7); b.c.fill(); }); });
        b.ball(960, 820, 48, { zu: b.blinzelt(t), blick: [0, -1] });
      } },

    { titel: 'Wenn der Strichpunkt fehlt',
      zeilen: [{ t: 'Vergisst du ihn, startet das Programm nicht. Das passiert allen. Der Computer nennt dir die Zeile, und du flickst sie.' }],
      toene: [[0.2, 'falsch'], [[0, 3], 'plopp'], [0.88, 'ding']],
      zeichne(b, { t, auf }) {
        const fehler = auf(0.18, 0.4), wo = auf([0, 3], 0.5), neu = auf(0.86, 0.4), ganz = neu > 0;
        const k = b.code(150, 140, 1130, 260, { datei: 'Program.cs', g: 50, zeilen: [ganz ? HALLO : HALLO.slice(0, -1)], marke: ganz ? [{ zeile: 0, wort: ';', p: neu, farbe: F.gruen }] : [] });
        if (!ganz) b.blass(wo, () => { b.c.strokeStyle = F.rot; b.c.lineWidth = 6; b.form(k.x0 + 32 * k.zw + 2, k.y(0) - 36, 40, 72, 8); b.c.stroke(); });
        b.terminal(150, 460, 1130, 330, [{ t: 'dotnet run', ein: true, p: 1 }, ganz ? { t: 'Hallo Pong!', p: neu, farbe: F.mint } : { t: 'Program.cs(1,33): error CS1002: ; erwartet', p: fehler, farbe: '#ff8fa0' }], { g: 38 });
        if (!ganz) b.pop(wo, 420, 720, () => { b.schild('Zeile 1, Zeichen 33', 480, 735, { farbe: F.gelb, g: 38 }); b.pfeil(480, 698, 480, 660, 1, { dicke: 7 }); });
        b.computer(1580, 420, 420, { laune: ganz ? 'froh' : fehler > 0 ? 'staunt' : 'neutral', blick: [-1, 0.3], zu: b.blinzelt(t) });
        b.pop(auf([0, 2], 0.4), 1580, 690, () => b.schild('Passiert allen!', 1580, 690, { farbe: F.pink, schrift: '#fff', g: 44 }));
      } },

    { titel: 'Variablen merken sich Werte',
      zeilen: [
        { t: 'Ein Spiel muss sich auch etwas merken, zum Beispiel den Punktestand. Dafür gibt es Variablen.' },
        { t: 'Eine Variable ist wie eine Schachtel mit einem Namen darauf.' },
        { t: '«int» heisst: In diese Schachtel kommt eine ganze Zahl. Sie heisst «scoreLeft», und hinein kommt die 3.', s: 'Int heißt: In diese Schachtel kommt eine ganze Zahl. Sie heißt Score Left, und hinein kommt die Drei.' },
        { t: 'Für die rechte Seite machst du eine zweite Schachtel: «scoreRight», mit einer 1.', s: 'Für die rechte Seite machst du eine zweite Schachtel: Score Right, mit einer Eins.' },
      ],
      toene: [[0.5, 'ding'], [1, 'plopp'], [2, 'tippen'], [2.85, 'plopp'], [3, 'tippen'], [3.85, 'plopp']],
      zeichne(b, { t, auf }) {
        const weg = sanft(auf(1, 0.6)), drei = 3, zwei = sanft(auf(3, 0.6));
        b.blass(1 - weg, () => { b.feld(410, 170, 1100, 600, { links: 3, rechts: 1 }); const x = 960 + Math.sin(t * 1.8) * 440, y = 520 + Math.sin(t * 2.7) * 130; b.schlaeger(470, 520 + Math.sin(t * 2.7 - 0.3) * 110, 190, F.pink, { blick: [1, 0] }); b.schlaeger(1450, 520 + Math.sin(t * 2.7 + 0.4) * 110, 190, F.gruen, { blick: [-1, 0] }); b.ball(x, y, 40, { zu: b.blinzelt(t) }); b.blass(auf(0.45, 0.4), () => { b.c.strokeStyle = F.gelb; b.c.lineWidth = 9; b.form(790, 190, 340, 130, 20); b.c.stroke(); }); });
        const x1 = misch(960, 560, zwei);
        b.pop(auf(1, 0.6), x1, 420, () => b.schachtel(x1, 420, 420, { name: auf(1.6, 0.1) > 0 ? 'scoreLeft' : '', typ: auf(2, 0.2) > 0 ? 'int' : undefined, wert: auf(2.72, 0.1) > 0 ? drei : undefined, p: auf(2.74, 0.8) }));
        b.pop(auf(3, 0.6), 1360, 420, () => b.schachtel(1360, 420, 420, { name: auf(3.45, 0.1) > 0 ? 'scoreRight' : '', typ: 'int', wert: auf(3.75, 0.1) > 0 ? 1 : undefined, p: auf(3.77, 0.8) }));
        b.schieb(auf(2, 0.5), 0, 80, () => b.code(510, 640, 900, 210, { g: 50, zeilen: ['int scoreLeft = 3;', 'int scoreRight = 1;'], tippen: auf(3, 0.01) > 0 ? misch(18, 37, auf(3.3, 1.8)) / 37 : misch(0, 18, Math.max(auf(2, 0.4) * 0.2, 0.2 + auf(2.5, 1.8) * 0.8) * (auf(2, 0.01) > 0 ? 1 : 0)) / 37 }));
      } },

    { titel: 'Werte im Text',
      zeilen: [
        { t: 'Und wie kommen die Zahlen in den Text? Mit einem Dollarzeichen vor dem Text und geschweiften Klammern darin.' },
        { t: 'C# schaut in die Schachtel, nimmt den Wert heraus und setzt ihn ein. Auf dem Bildschirm steht: 3 : 1.', s: 'C Sharp schaut in die Schachtel, nimmt den Wert heraus und setzt ihn ein. Auf dem Bildschirm steht: drei zu eins.' },
      ],
      toene: [[[0, 2], 'plopp'], [0.8, 'plopp'], [1.35, 'plopp'], [[1, 2], 'ding']],
      zeichne(b, { auf }) {
        const dollar = auf([0, 2], 0.4), kl = auf(0.74, 0.4), flug = sanft(auf(1.25, 1.1)), da = auf([1, 2], 0.3);
        const k = b.code(130, 420, 1660, 170, { g: 52, zeilen: ['Console.WriteLine($"{scoreLeft} : {scoreRight}");'], tippen: Math.max(0.02, auf(0.02, 1.8)), marke: [{ zeile: 0, wort: '$', p: dollar * (1 - kl) }, { zeile: 0, wort: '{scoreLeft}', p: kl }, { zeile: 0, wort: '{scoreRight}', p: kl }] });
        const xa = k.x0 + 25.5 * k.zw, xb = k.x0 + 40 * k.zw;
        b.schachtel(xa, 300, 250, { name: 'scoreLeft', wert: 3 }); b.schachtel(xb, 300, 250, { name: 'scoreRight', wert: 1 });
        b.terminal(780, 650, 800, 200, [{ t: '3 : 1', p: da, farbe: F.mint }], { g: 62 });
        // Eine Kopie fliegt: Der Wert bleibt in der Schachtel
        if (flug > 0 && da < 1) b.blass(1 - da, () => { b.ball0(misch(xa, 860, flug), misch(210, 780, flug) - Math.sin(Math.PI * flug) * 60, 42, 3); b.ball0(misch(xb, 1010, flug), misch(210, 780, flug) - Math.sin(Math.PI * flug) * 60, 42, 1); });
        b.pop(dollar, 430, 750, () => b.schild('$ = Werte einsetzen', 430, 750, { g: 50 }));
      } },

    { titel: 'Kleine Frage',
      zeilen: [
        { t: 'Kleine Frage: Was steht da, wenn du das Dollarzeichen vergisst?', pause: 3 },
        { t: 'Dann steht der Name da, samt Klammern, und nicht die Zahl. Ohne Dollarzeichen ist alles nur gewöhnlicher Text.' },
      ],
      toene: [[0.3, 'plopp'], [1, 'ding']],
      zeichne(b, { t, auf }) {
        const loesung = auf(1, 0.5), warten = auf(0.999, 3.2);
        b.code(130, 190, 1660, 170, { g: 52, zeilen: ['Console.WriteLine("{scoreLeft} : {scoreRight}");'], marke: [{ zeile: 0, wort: '"{scoreLeft} : {scoreRight}"', p: auf([1, 2], 0.4), farbe: F.orange }] });
        b.terminal(430, 430, 1060, 230, [{ t: loesung > 0 ? '{scoreLeft} : {scoreRight}' : '?', p: loesung > 0 ? loesung : 1, farbe: loesung > 0 ? '#ffb37a' : F.gelb }], { g: 56 });
        b.ball(960, 780 - Math.abs(Math.sin(t * 3)) * 16 * (loesung > 0 ? 0 : 1), 64, { laune: loesung > 0 ? 'froh' : 'staunt', blick: loesung > 0 ? [0, -1] : [Math.sin(t * 2), -1], zu: b.blinzelt(t) });
        if (warten > 0 && loesung <= 0) for (let i = 0; i < 3; i++) { b.c.fillStyle = warten > (i + 0.4) / 3.2 ? F.pink : '#b4c6c2'; b.c.beginPath(); b.c.arc(1160 + i * 60, 790, 18, 0, 7); b.c.fill(); }
        b.pop(auf([1, 2], 0.5), 960 + 480, 780, () => b.schild('nur Text', 1440, 780, { farbe: F.orange, schrift: '#fff', g: 50 }));
      } },

    { titel: 'Alles auf einen Blick',
      zeilen: [{ t: 'Also: Anweisungen laufen von oben nach unten. Jede endet mit einem Strichpunkt. Und Variablen merken sich Werte.' }],
      toene: [[0.02, 'plopp'], [[0, 2], 'plopp'], [[0, 3], 'plopp']],
      zeichne(b, { auf }) {
        [[auf(0.02, 0.5), 'Von oben nach unten'], [auf([0, 2], 0.5), 'Strichpunkt am Schluss'], [auf([0, 3], 0.5), 'Variablen merken Werte']].forEach(([p, s], i) => { const x = 370 + i * 590; b.pop(p, x, 460, () => {
          b.karte(x - 260, 200, 520, 520); b.text(s, x, 640, { g: 40, mitte: true });
          if (i === 0) { for (let j = 0; j < 4; j++) { b.form(x - 150, 265 + j * 72, 240 - (j % 2) * 60, 40, 8); b.c.fillStyle = j === 0 ? F.gelb : '#ccd6e6'; b.c.fill(); } b.pfeil(x + 150, 270, x + 150, 520); }
          if (i === 1) b.text(';', x, 375, { g: 260, mitte: true, code: true, dicke: 700, farbe: F.pink });
          if (i === 2) b.schachtel(x, 455, 270, { name: 'scoreLeft', wert: 3 });
        }); });
      } },

    { titel: '',
      zeilen: [{ t: 'Jetzt bist du dran: Lass dein Programm Hallo sagen, und zeig deinen ersten Punktestand. Viel Spass!', s: 'Jetzt bist du dran: Lass dein Programm Hallo sagen, und zeig deinen ersten Punktestand. Viel Spaß!' }],
      toene: [[0, 'ding'], [[0, 2], 'ding']],
      zeichne(b, { t, auf }) {
        b.pop(Math.max(0.3, auf(0, 0.6)), 960, 210, () => b.text('Jetzt bist du dran!', 960, 210, { g: 120, mitte: true, dicke: 700 }));
        b.pop(auf(0.22, 0.5), 960, 520, () => b.terminal(560, 350, 800, 330, [{ t: 'dotnet run', ein: true, p: auf(0.25, 0.6) }, { t: 'Hallo Pong!', p: auf(0.42, 0.2), farbe: F.mint }, { t: '3 : 1', p: auf(0.72, 0.2), farbe: F.gelb }], { g: 48 }));
        const h = Math.abs(Math.sin(t * 3.2)) * 45;
        b.schlaeger(330, 520, 300, F.pink, { blick: [1, 0], zu: b.blinzelt(t, 1) }); b.schlaeger(1590, 520, 300, F.gruen, { blick: [-1, 0], zu: b.blinzelt(t, 2) });
        b.ball(960, 825 - h, 58, { zu: b.blinzelt(t) });
        b.text('Stimme: ElevenLabs (elevenlabs.io)', 1880, 40, { g: 24, rechts: true, farbe: '#6b7a86', dicke: 500 });
      } },
  ],
};
