import { F, klemm, misch, sanft } from '../buehne.js';

const SEITE = ['@page "/hello"', '@rendermode InteractiveServer', '', '<h1>Hallo!</h1>'];

function kueche(b, x, y, s = 1) { const { c } = b; c.save(); c.translate(x, y); c.scale(s, s); b.karte(-230, -190, 460, 380, { farbe: '#f3e3c3' }); b.form(-180, 20, 360, 130, 10); c.fillStyle = '#8a96b0'; c.fill(); c.lineWidth = 5; c.strokeStyle = F.tinte; c.stroke(); for (const d of [-90, 90]) { c.fillStyle = F.tinte; c.beginPath(); c.ellipse(d, 30, 60, 14, 0, 0, 7); c.fill(); } b.form(-150, -70, 120, 95, 12); c.fillStyle = F.rot; c.fill(); c.stroke(); b.form(-165, -84, 150, 20, 8); c.fill(); c.stroke(); c.fillStyle = '#5a657d'; b.form(40, -8, 100, 30, 10); c.fill(); c.stroke(); b.form(135, 0, 70, 12, 6); c.fill(); c.restore(); }
function tisch(b, x, y, s = 1, t = 0) { const { c } = b; c.save(); c.translate(x, y); c.scale(s, s); b.karte(-230, -190, 460, 380, { farbe: '#e4f0ff' }); c.lineWidth = 5; c.strokeStyle = F.tinte; b.form(-170, 40, 340, 26, 8); c.fillStyle = '#b9773a'; c.fill(); c.stroke(); b.form(-14, 66, 28, 90, 4); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 30, 80, 14, 0, 0, 7); c.fill(); c.stroke(); b.ball(0, -70, 58, { blick: [0, 1], zu: b.blinzelt(t, 1) }); c.restore(); }

export default {
  id: '1-2', titel: 'Ein Blazor-Projekt anlegen', vorschau: [1, 2.9],
  szenen: [
    { titel: 'Vom Terminal in den Browser',
      zeilen: [{ t: 'Bis jetzt schreibt dein Programm nur Text ins Terminal. Dein Pong soll aber im Browser laufen, mit Farben und Bewegung.' }, { t: 'Normalerweise brauchst du dafür eine zweite Programmiersprache. Mit «Blazor» kannst du bei C# bleiben.' }],
      toene: [[0.05, 'tippen'], [[0, 2], 'wusch'], [[1, 2], 'ding']],
      zeichne(b, { t, auf }) {
        const w = sanft(auf([0, 2], 0.8)); b.schieb(auf(0, 0.4), 0, 40, () => b.terminal(misch(460, 110, w), 210, misch(1000, 720, w), 470, [{ t: 'dotnet run', ein: true, p: auf(0.05, 0.6) }, { t: 'Hallo Pong!', p: auf(0.25, 0.2), farbe: F.mint }, { t: '3 : 1', p: auf(0.3, 0.2), farbe: F.mint }], { g: 46 }));
        b.pfeil(860, 445, 960, 445, auf([0, 2], 0.8));
        b.schieb(w, 300, 0, () => { b.browser(990, 180, 820, 540, 'localhost:5123/pong'); b.feld(1020, 280, 760, 410, { links: 3, rechts: 1 }); const y = Math.sin(t * 2.4) * 110; b.schlaeger(1060, 490 + y * 0.7, 120, F.pink, { blick: [1, 0] }); b.schlaeger(1740, 490 - y * 0.6, 120, F.gruen, { blick: [-1, 0] }); b.ball(1400 + Math.sin(t * 1.7) * 270, 510 + y, 30); });
        b.pop(auf([1, 2], 0.5), 960, 800, () => b.schild('Blazor: C# macht Webseiten', 960, 805, { farbe: F.blau, schrift: '#fff', g: 58 }));
      } },
    { titel: 'Wie ein Restaurant',
      zeilen: [{ t: 'Stell dir ein Restaurant vor. In der Küche wird gekocht, am Tisch wird gegessen.' }, { t: 'Die Küche ist der Server: Dort läuft dein C#. Der Tisch ist der Browser: Dort siehst du die Seite.' }, { t: 'Dazwischen läuft jemand hin und her. Drückst du eine Taste, geht die Bestellung in die Küche. Zurück kommt die geänderte Seite.' }],
      toene: [[[0, 2], 'plopp'], [0.7, 'plopp'], [1, 'ding'], [[1, 2], 'ding'], [[2, 2], 'plopp'], [[2, 3], 'plopp']],
      zeichne(b, { t, auf }) {
        b.pop(auf([0, 2], 0.5), 400, 440, () => kueche(b, 400, 420, 1.15)); b.pop(auf(0.7, 0.5), 1520, 440, () => tisch(b, 1520, 420, 1.15, t));
        b.pop(auf(1.05, 0.5), 400, 750, () => b.schild('Server: C# läuft', 400, 750, { farbe: F.pink, schrift: '#fff', g: 54 })); b.pop(auf([1, 2], 0.5), 1520, 750, () => b.schild('Browser: Seite', 1520, 750, { farbe: F.blau, schrift: '#fff', g: 54 }));
        const da = auf(2, 0.4), hin = sanft(auf([2, 2], 2)), her = sanft(auf([2, 3], 1.7)); b.pop(da, 960, 420, () => { const x = misch(1190, 730, hin) + 460 * her; b.schlaeger(x, 420, 200, F.gruen, { blick: [her > 0 ? 1 : -1, 0], zu: b.blinzelt(t) }); if (hin > 0 && her < 1 || her >= 1) { if (her > 0) { b.karte(x + 36, 330, 100, 76, { r: 8 }); b.text('Seite', x + 86, 369, { g: 32, mitte: true }); } else b.taste(x - 90, 360, 78, 'W', 0); } });
        b.pop(auf([2, 2], 0.4) * (1 - auf([2, 3], 0.3)), 960, 220, () => b.schild('Taste W gedrückt!', 960, 210, { g: 46 })); b.pop(auf([2, 3], 0.4), 960, 210, () => b.schild('Hier, die neue Seite', 960, 210, { g: 46 }));
      } },
    { titel: 'Das Projekt anlegen',
      zeilen: [{ t: 'Angelegt wird das Projekt mit einem Befehl, wie beim Aufwärmen. Nur heisst die Vorlage jetzt «blazor».' }, { t: 'Wichtig ist «--interactivity Server». Damit bleibt die Verbindung zur Küche offen. Nur so reagiert die Seite auf deine Tasten.', s: 'Wichtig ist der Zusatz: Interactivity Server. Damit bleibt die Verbindung zur Küche offen. Nur so reagiert die Seite auf deine Tasten.' }, { t: 'Nach «dotnet run» steht im Terminal eine Adresse. «localhost» heisst: Die Seite läuft auf deinem eigenen Computer.', s: 'Nach dot net run steht im Terminal eine Adresse. Localhost heißt: Die Seite läuft auf deinem eigenen Computer.' }],
      toene: [[0.1, 'tippen'], [1, 'tippen'], [2, 'tippen'], [2.35, 'ding']],
      zeichne(b, { t, auf }) {
        b.terminal(110, 150, 1700, 400, [{ t: `dotnet new blazor${auf(1, 0.01) > 0 ? ' --interactivity Server -o Pong'.slice(0, Math.ceil(auf(1.02, 1.3) * 31)) : ''}`, ein: true, p: auf(1, 0.01) > 0 ? 1 : auf(0.1, 1.2) }, { t: 'dotnet run', ein: true, p: auf(2.02, 0.7) }, { t: 'Now listening on: http://localhost:5123', p: auf(2.3, 0.3), farbe: F.mint }], { g: 50 });
        b.blass(auf(1.25, 0.4) * (1 - auf(2, 0.3)), () => { const zw = b.breite('0', 50, { code: true }), x = 110 + 36 + 60 + 18 * zw; b.c.strokeStyle = F.gelb; b.c.lineWidth = 6; b.form(x - 8, 235, 22 * zw + 16, 76, 10); b.c.stroke(); });
        const weg = auf(2, 0.4); b.blass(auf([1, 2], 0.4) * (1 - weg), () => { b.computer(520, 700, 250, { zu: b.blinzelt(t) }); b.browser(1200, 610, 330, 210, '/pong'); b.c.strokeStyle = F.gruen; b.c.lineWidth = 14; b.c.beginPath(); b.c.moveTo(670, 710); b.c.lineTo(1180, 710); b.c.stroke(); const p = (t * 0.6) % 1; b.ball(misch(690, 1160, Math.abs(p * 2 - 1)), 710, 30); b.text('bleibt offen', 925, 640, { g: 44, mitte: true }); });
        b.pop(auf([2, 2], 0.5), 960, 710, () => { b.computer(700, 700, 280, { zu: b.blinzelt(t) }); b.schild('localhost = dieser Computer', 1280, 700, { g: 50 }); });
      } },
    { titel: 'Eine eigene Seite',
      zeilen: [{ t: 'Jede Seite ist eine Datei mit der Endung «.razor». Darin mischst du HTML und C#.', s: 'Jede Seite ist eine Datei mit der Endung Punkt Razor. Darin mischst du HTML und C Sharp.' }, { t: 'In der ersten Zeile steht «@page». Das ist die Adresse, unter der man die Seite findet.', s: 'In der ersten Zeile steht Page. Das ist die Adresse, unter der man die Seite findet.' }, { t: 'Die zweite Zeile macht die Seite lebendig. Ohne sie sieht alles richtig aus, aber keine Taste funktioniert.' }, { t: 'Danach kommt der Inhalt in HTML. «h1» ist eine grosse Überschrift, mit einem Zeichen am Anfang und einem am Ende.', s: 'Danach kommt der Inhalt in HTML. H eins ist eine große Überschrift, mit einem Zeichen am Anfang und einem am Ende.' }],
      toene: [[0.1, 'plopp'], [1, 'tippen'], [2, 'tippen'], [[2, 2], 'falsch'], [[3, 2], 'tippen'], [3.55, 'ding']],
      zeichne(b, { t, auf }) {
        const a = [1, 2, 4].map((n) => b.anteil(SEITE, n)), k = auf(3, 0.01) > 0 ? misch(a[1], 1, auf([3, 2], 0.9)) : auf(2, 0.01) > 0 ? misch(a[0], a[1], auf(2, 0.9)) : a[0] * auf(1.02, 0.7);
        b.pop(auf(0.05, 0.5), 560, 430, () => b.code(90, 170, 940, 500, { datei: 'HelloPage.razor', g: 48, zeilen: SEITE, tippen: k, marke: [{ zeile: 0, wort: '"/hello"', p: auf([1, 2], 0.4) * (1 - auf(2, 0.3)) }, { zeile: 1, p: auf(2.3, 0.4) * (1 - auf(3, 0.3)) }, { zeile: 3, wort: '<h1>', p: auf(3.6, 0.3), farbe: F.gruen }, { zeile: 3, wort: '</h1>', p: auf(3.8, 0.3), farbe: F.gruen }] }));
        b.blass((1 - auf(1, 0.3)) * auf(0.1, 0.4), () => { const w = b.breite('HelloPage', 72, { code: true }); b.text('HelloPage', 200, 440, { g: 72, farbe: '#fff', code: true }); b.text('.razor', 200 + w, 440, { g: 72, farbe: F.gelb, code: true, dicke: 700 }); });
        b.pop(auf([0, 2], 0.4), 560, 780, () => { b.schild('HTML', 420, 780, { farbe: F.orange, schrift: '#fff', g: 56 }); b.text('+', 560, 780, { g: 70, mitte: true }); b.schild('C#', 680, 780, { farbe: F.blau, schrift: '#fff', g: 56 }); });
        b.pop(auf([1, 2], 0.5), 1440, 420, () => { b.browser(1090, 170, 720, 500, auf(1.6, 0.1) > 0 ? 'localhost:5123/hello' : 'localhost:5123'); b.pop(auf([3, 2], 0.5), 1450, 440, () => b.text('Hallo!', 1130, 340, { g: 90, dicke: 700 })); });
        const tot = auf([2, 2], 0.4) * (1 - auf(3, 0.3)); b.pop(auf(2.1, 0.4) * (1 - auf(3, 0.3)), 1450, 780, () => { b.taste(1330, 770, 110, 'W', Math.sin(t * 7) > 0 ? 1 : 0); b.schild(tot > 0.5 ? 'ohne Zeile 2: nichts' : 'reagiert', 1610, 780, { farbe: tot > 0.5 ? F.rot : F.gruen, schrift: '#fff', g: 38 }); });
      } },
    { titel: 'Wenn die Seite fehlt',
      zeilen: [{ t: 'Findet der Browser deine Seite nicht? Dann stimmt oft die Adresse nicht. Oder das Programm läuft noch mit dem alten Stand. Stopp es mit Ctrl und C und starte neu.', s: 'Findet der Browser deine Seite nicht? Dann stimmt oft die Adresse nicht. Oder das Programm läuft noch mit dem alten Stand. Stopp es mit Control und C, und starte neu.' }],
      toene: [[0.05, 'falsch'], [[0, 2], 'plopp'], [[0, 4], 'plopp'], [0.92, 'ding']],
      zeichne(b, { t, auf }) {
        const st = auf([0, 4], 0.4), gut = auf(0.93, 0.3) > 0;
        b.browser(110, 170, 820, 500, gut || auf([0, 3], 0.1) > 0 ? 'localhost:5123/hello' : 'localhost:5123/helo'); if (gut) b.text('Hallo!', 520, 450, { g: 110, mitte: true, dicke: 700 }); else { b.text('404', 520, 420, { g: 150, mitte: true, dicke: 700, farbe: F.rot }); b.text('Not Found', 520, 550, { g: 60, mitte: true }); }
        b.pop(auf([0, 2], 0.4) * (1 - auf([0, 3], 0.3)), 520, 770, () => b.schild('Tippfehler? «helo»', 520, 770, { g: 54 })); b.pop(auf([0, 3], 0.4), 520, 770, () => b.schild(gut ? 'Gefunden!' : 'Alter Stand?', 520, 770, { g: 54, farbe: gut ? F.gruen : F.gelb, schrift: gut ? '#fff' : F.tinte }));
        b.terminal(990, 170, 820, 330, [{ t: 'dotnet run', ein: true }, { t: '^C', p: auf(0.84, 0.1), farbe: '#ff8fa0' }, { t: 'dotnet run', ein: true, p: auf(0.88, 0.4) }], { g: 48 });
        b.pop(st, 1400, 680, () => { b.taste(1290, 680, 170, 'Ctrl', auf(0.82, 0.1)); b.text('+', 1430, 680, { g: 80, mitte: true }); b.taste(1560, 680, 170, 'C', auf(0.84, 0.1)); });
      } },
    { titel: 'Kleine Frage',
      zeilen: [{ t: 'Kleine Frage: In der ersten Zeile steht «/hello». Was tippst du im Browser hinter «localhost» und die Nummer?', s: 'Kleine Frage: In der ersten Zeile steht Schrägstrich Hello. Was tippst du im Browser hinter Localhost und die Nummer?', pause: 3 }, { t: 'Auch «/hello». Also genau das, was hinter «@page» steht.', s: 'Auch Schrägstrich Hello. Also genau das, was hinter Page steht.' }],
      toene: [[0.3, 'plopp'], [1, 'tippen'], [1.6, 'ding']],
      zeichne(b, { t, auf }) {
        const l = auf(1, 0.8); b.code(310, 150, 1300, 150, { g: 62, datei: undefined, art: 'html', zeilen: ['@page "/hello"'], marke: [{ zeile: 0, wort: '"/hello"', p: auf([1, 2], 0.4) }] });
        b.browser(310, 360, 1300, 340, `localhost:5123${l > 0 ? '/hello'.slice(0, Math.ceil(l * 6)) : ' …'}`); if (l >= 1) b.text('Hallo!', 960, 570, { g: 120, mitte: true, dicke: 700 }); else b.text('?', 960, 570, { g: 170, mitte: true, dicke: 700, farbe: F.blau });
        b.ball(960, 805 - Math.abs(Math.sin(t * 3)) * 16 * (l > 0 ? 0 : 1), 58, { laune: l > 0 ? 'froh' : 'staunt', blick: [0, -1], zu: b.blinzelt(t) }); if (l <= 0) b.warten(auf(0.999, 3.2), 1180, 800);
      } },
    { titel: 'Alles auf einen Blick',
      zeilen: [{ t: 'Also: C# läuft auf dem Server. Der Browser zeigt die Seite. Und «@page» bestimmt die Adresse.', s: 'Also: C Sharp läuft auf dem Server. Der Browser zeigt die Seite. Und Page bestimmt die Adresse.' }],
      toene: [[0.05, 'plopp'], [[0, 2], 'plopp'], [[0, 3], 'plopp']],
      zeichne(b, { t, auf }) { b.blick([[auf(0.03, 0.5), 'C# läuft auf dem Server', (x) => kueche(b, x, 400, 0.75)], [auf([0, 2], 0.5), 'Der Browser zeigt an', (x) => { b.browser(x - 190, 260, 380, 280, '/hello'); b.text('Hallo!', x, 440, { g: 70, mitte: true, dicke: 700 }); }], [auf([0, 3], 0.5), '@page: die Adresse', (x) => { b.schild('@page', x, 330, { g: 64, code: true, farbe: F.nacht, schrift: F.gelb }); b.schild('"/hello"', x, 470, { g: 56, code: true }); }]]); } },
    { titel: '',
      zeilen: [{ t: 'Jetzt bist du dran: Leg dein Pong-Projekt an und gib ihm eine eigene Seite. Viel Spass!' }],
      toene: [[0, 'ding'], [[0, 2], 'ding']],
      zeichne(b, { t, auf }) { b.dran(t, auf, () => { b.browser(560, 330, 800, 350, 'localhost:5123/pong'); b.pop(auf(0.6, 0.5), 960, 540, () => b.text('Pong', 960, 540, { g: 130, mitte: true, dicke: 700 })); }); } },
  ],
};
