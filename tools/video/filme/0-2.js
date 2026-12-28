import { F, klemm, misch, sanft } from '../buehne.js';

const IF = ['int points = 5;', '', 'if (points >= 5)', '{', '    Console.WriteLine("Sieg!");', '}', 'else', '{', '    Console.WriteLine("Weiter!");', '}'];
const TOR = ['ShowGoal("Links");', 'ShowGoal("Rechts");', '', 'void ShowGoal(string name)', '{', '    Console.WriteLine($"Tor für {name}!");', '}'];
const SCHNELL = ['bool IsFast(int speed)', '{', '    return speed > 8;', '}'];

/** Maschine mit Knopf: Bild für eine Methode */
function maschine(b, x, y, name, druck, blinkt) {
  const { c } = b; b.karte(x - 250, y - 150, 500, 300, { farbe: '#c3cdd3' }); b.form(x - 210, y - 110, 420, 100, 12); c.fillStyle = F.nacht; c.fill(); b.text(name, x, y - 58, { g: 50, farbe: F.mint, mitte: true, code: true, dicke: 700 });
  c.fillStyle = '#8b1c2e'; c.beginPath(); c.arc(x, y + 78, 46, 0, 7); c.fill(); c.fillStyle = blinkt ? '#ff5a72' : F.rot; c.beginPath(); c.arc(x, y + 66 + druck * 10, 44, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = F.tinte; c.stroke();
  for (const d of [-1, 1]) { c.fillStyle = blinkt ? F.gelb : '#8a96b0'; c.beginPath(); c.arc(x + d * 150, y + 70, 18, 0, 7); c.fill(); c.stroke(); }
}

export default {
  id: '0-2', titel: 'Entscheiden mit if', vorschau: [1, 1.95],
  szenen: [
    { titel: 'Ein Programm muss entscheiden',
      zeilen: [{ t: 'Fünf Punkte, und das Spiel ist aus. Aber woher weiss dein Programm das?' }, { t: 'Es muss nach jedem Punkt eine Frage stellen. Und je nach Antwort etwas anderes tun.' }],
      toene: [[0.05, 'plopp'], [0.25, 'plopp'], [[0, 2], 'falsch'], [[1, 1], 'plopp']],
      zeichne(b, { t, auf }) {
        const p = auf(0.25, 0.1) > 0 ? 5 : auf(0.05, 0.1) > 0 ? 4 : 3, frage = auf(1.2, 0.5), x = 960 + Math.sin(t * 1.9 + 1) * 420;
        b.feld(410, 150, 1100, 560, { links: p, rechts: 2 }); b.schlaeger(470, 470 + Math.sin(t * 2) * 100, 180, F.pink, { blick: [1, 0] }); b.schlaeger(1450, 470 + Math.sin(t * 2 + 1) * 100, 180, F.gruen, { blick: [-1, 0] });
        b.ball(x, 500 + Math.sin(t * 2.6) * 110, 42, { laune: auf([0, 2], 0.1) > 0 ? 'staunt' : 'froh', zu: b.blinzelt(t) });
        b.pop(auf([0, 2], 0.4) * (1 - frage), 960, 800, () => b.schild('Ist das Spiel aus?', 960, 800, { g: 56 }));
        b.pop(frage, 960, 800, () => b.schild('Mindestens 5 Punkte?', 960, 800, { g: 56 }));
        b.pop(auf([1, 2], 0.4), 560, 800, () => b.schild('Ja: Sieg', 480, 800, { farbe: F.gruen, schrift: '#fff', g: 50 })); b.pop(auf(1.75, 0.4), 1440, 800, () => b.schild('Nein: weiter', 1460, 800, { farbe: F.pink, schrift: '#fff', g: 50 }));
      } },
    { titel: 'Eine Weggabelung',
      zeilen: [{ t: 'Stell dir eine Weggabelung vor. Auf dem Schild steht eine Frage: Regnet es?' }, { t: 'Ja, dann nimmst du den Schirm mit. Sonst gehst du ohne los. Du nimmst immer genau einen Weg.' }],
      toene: [[0.7, 'plopp'], [1, 'ding'], [[1, 2], 'plopp']],
      zeichne(b, { t, auf }) {
        const { c } = b, weg = (o) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#e8d2a0'; c.lineWidth = 90; c.beginPath(); c.moveTo(100, 500); c.lineTo(760, 500); c.lineTo(1100, o); c.lineTo(1500, o); c.stroke(); };
        weg(280); weg(720);
        // Es regnet, darum geht es nach oben
        const regen = auf(0.75, 0.5); b.blass(regen, () => { c.strokeStyle = F.blau; c.lineWidth = 6; for (let i = 0; i < 26; i++) { const x = 150 + ((i * 137) % 640), y = 140 + ((t * 420 + i * 91) % 270); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y + 26); c.stroke(); } });
        b.pop(auf(0.55, 0.5), 760, 500, () => { c.save(); c.translate(760, 500); c.rotate(Math.PI / 4); b.karte(-120, -120, 240, 240, { farbe: F.gelb }); c.restore(); b.text('Regnet', 760, 478, { g: 48, mitte: true }); b.text('es?', 760, 530, { g: 48, mitte: true }); });
        b.pop(auf(1, 0.4), 1080, 250, () => b.schild('Ja', 1010, 230, { farbe: F.gruen, schrift: '#fff', g: 50 })); b.pop(auf([1, 2], 0.4), 1010, 780, () => b.schild('Sonst', 1010, 790, { farbe: F.pink, schrift: '#fff', g: 50 }));
        const schirm = (x, y, s) => { c.fillStyle = F.pink; c.strokeStyle = F.tinte; c.lineWidth = 6; c.beginPath(); c.arc(x, y, s, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + s * 0.95); c.stroke(); };
        b.pop(auf(1.05, 0.5), 1660, 280, () => { if (auf(1.02, 2.4) < 0.9) schirm(1660, 260, 110); }); b.pop(auf([1, 2], 0.5), 1660, 720, () => { c.fillStyle = F.gelb; c.beginPath(); c.arc(1660, 720, 70, 0, 7); c.fill(); c.strokeStyle = F.gelb; c.lineWidth = 12; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; c.beginPath(); c.moveTo(1660 + Math.cos(a) * 88, 720 + Math.sin(a) * 88); c.lineTo(1660 + Math.cos(a) * 118, 720 + Math.sin(a) * 118); c.stroke(); } });
        const g = sanft(auf(1.02, 2.4)) * 3, x = g < 1 ? misch(200, 600, g) : g < 2 ? misch(600, 1100, g - 1) : misch(1100, 1420, g - 2), y = g < 1.32 ? 490 : g < 2 ? misch(490, 270, (g - 1.32) / 0.68) : 270; b.ball(x, y, 56, { blick: [1, 0], zu: b.blinzelt(t) }); if (g > 2.6) schirm(x + 30, y - 60, 90);
      } },
    { titel: 'if und else',
      zeilen: [{ t: 'In C# heisst diese Gabelung «if». Das ist Englisch für «wenn».' }, { t: 'In die runden Klammern kommt die Frage. Hier: Sind es mindestens 5 Punkte?' }, { t: 'Stimmt es, läuft der erste Block. «else» heisst «sonst»: Nur wenn es nicht stimmt, läuft der zweite.' }],
      toene: [[0.3, 'tippen'], [1, 'tippen'], [2, 'ding'], [2.65, 'plopp']],
      zeichne(b, { auf }) {
        const an = b.anteil(IF, 2), ja = auf(2, 0.4) * (1 - auf([2, 2], 0.3)), nein = auf(2.6, 0.4), zwei = nein > 0;
        const zeilen = zwei ? ['int points = 3;', ...IF.slice(1)] : IF;
        const k = b.code(110, 130, 1010, 740, { datei: 'Program.cs', g: 42, abstand: 1.46, zeilen, tippen: auf([2, 2], 0.01) > 0 ? misch(b.anteil(IF, 6), 1, auf([2, 2], 1)) : auf(2, 0.01) > 0 ? misch(b.anteil(IF, 3), b.anteil(IF, 6), auf(2, 0.7)) : auf(1, 0.01) > 0 ? misch(an + 2 / IF.join('').length, b.anteil(IF, 3), auf(1, 0.9)) : misch(0, an + 2 / IF.join('').length, auf(0, 1.6)),
          marke: [{ zeile: 2, wort: 'if', p: auf(0.5, 0.4) * (1 - auf(1, 0.3)) }, { zeile: 2, wort: 'points >= 5', p: auf(1.1, 0.4) * (1 - auf(2, 0.3)) }, { zeile: 4, wort: 'Console.WriteLine("Sieg!");', p: ja, farbe: F.gruen }, { zeile: 6, wort: 'else', p: auf([2, 2], 0.4) * (1 - nein) }, { zeile: 8, wort: 'Console.WriteLine("Weiter!");', p: nein, farbe: F.pink }] });
        b.pop(auf(0.6, 0.5) * (1 - auf(1, 0.3)), 1500, k.y(2), () => b.schild('if = wenn', 1500, k.y(2), { g: 64 }));
        b.pop(auf(1.45, 0.5), 1500, 330, () => { b.ball0(1290, 330, 60, zwei ? 3 : 5); b.schild('mindestens 5?', 1580, 330, { g: 52 }); });
        b.pop(auf(2, 0.4), 1500, 500, () => b.schild(zwei ? 'Nein' : 'Ja', 1500, 480, { farbe: zwei ? F.pink : F.gruen, schrift: '#fff', g: 60 }));
        b.pop(auf(2.1, 0.4), 1500, 700, () => b.terminal(1190, 590, 620, 210, [{ t: zwei ? 'Weiter!' : 'Sieg!', farbe: F.mint }], { g: 54 }));
      } },
    { titel: 'Vergleichen',
      zeilen: [{ t: 'Für die Frage brauchst du ein Vergleichszeichen: grösser, kleiner, oder mindestens. Das ist grösser mit einem Gleichzeichen dahinter.' }, { t: 'Pass auf bei «gleich»: Ein einzelnes Gleichzeichen legt einen Wert in die Schachtel. Zum Vergleichen brauchst du zwei.' }, { t: 'Verwechselst du sie, startet das Programm nicht. Der Computer nennt dir wieder die Zeile.' }],
      toene: [[0.28, 'plopp'], [0.42, 'plopp'], [0.55, 'plopp'], [1.4, 'plopp'], [[1, 2], 'ding'], [2, 'falsch']],
      zeichne(b, { auf }) {
        const { c } = b, um = auf(1, 0.4), feh = auf(2, 0.4);
        b.blass(1 - um, () => [['>', 'grösser als', 0.28], ['<', 'kleiner als', 0.42], ['>=', 'mindestens', 0.53]].forEach(([z, s, a], i) => { const x = 370 + i * 590; b.pop(auf(a, 0.5), x, 460, () => { b.karte(x - 250, 230, 500, 460, i === 2 && auf([0, 2], 0.1) > 0 ? { rand: F.pink, dicke: 10 } : {}); b.text(z, x, 400, { g: 190, mitte: true, code: true, dicke: 700, farbe: F.blau }); b.text(s, x, 610, { g: 56, mitte: true }); }); }));
        b.blass(um * (1 - feh), () => { b.karte(120, 170, 800, 640); b.text('=', 520, 270, { g: 170, mitte: true, code: true, dicke: 700, farbe: F.orange }); b.schachtel(520, 590, 320, { name: 'points', wert: auf(1.35, 0.1) > 0 ? 5 : undefined, p: auf(1.38, 0.8) }); b.text('Wert hineinlegen', 520, 755, { g: 48, mitte: true }); b.pop(auf([1, 2], 0.5), 1400, 490, () => { b.karte(1000, 170, 800, 640); b.text('==', 1400, 270, { g: 170, mitte: true, code: true, dicke: 700, farbe: F.blau }); b.ball0(1230, 530, 90, 5); b.text('?', 1400, 530, { g: 130, mitte: true, dicke: 700 }); b.ball0(1570, 530, 90, 5); b.text('Zwei Werte vergleichen', 1400, 755, { g: 48, mitte: true }); }); });
        b.blass(feh, () => { const gut = auf([2, 2], 0.5) > 0 && auf(2.85, 0.2) > 0; b.code(260, 190, 1400, 240, { datei: 'Program.cs', g: 64, zeilen: [gut ? 'if (points == 5)' : 'if (points = 5)'], marke: [{ zeile: 0, wort: gut ? '==' : '= 5', farbe: gut ? F.gruen : F.rot }] }); b.terminal(260, 500, 1400, 290, gut ? [{ t: 'dotnet run', ein: true }, { t: 'Sieg!', farbe: F.mint }] : [{ t: 'dotnet run', ein: true }, { t: 'Program.cs(3,5): error CS0029', farbe: '#ff8fa0', p: auf(2.3, 0.3) }], { g: 50 }); });
      } },
    { titel: 'Methoden: Code mit Namen',
      zeilen: [{ t: 'Manchen Code brauchst du immer wieder. Dafür gibt es Methoden: ein Stück Code mit einem Namen.' }, { t: 'Denk an eine Maschine mit einem Knopf. Du drückst, und sie macht ihre Arbeit.' }, { t: 'Diese hier heisst «ShowGoal». In die Klammern gibst du ihr, was sie braucht: zum Beispiel, wer das Tor gemacht hat.' }, { t: 'Rufst du sie zweimal auf, arbeitet sie zweimal. Den Code hast du aber nur einmal geschrieben.' }],
      toene: [[[0, 2], 'plopp'], [[1, 2], 'plopp'], [2, 'tippen'], [3.05, 'plopp'], [3.35, 'plopp']],
      zeichne(b, { t, auf }) {
        const da = auf([0, 2], 0.5), code = sanft(auf(2, 0.6)), x = misch(960, 1490, code), s = misch(1.25, 0.9, code), d = auf([1, 2], 0.7), d1 = auf(3.05, 0.6), d2 = auf(3.35, 0.6), blinkt = [d, d1, d2].some((v) => v > 0.2 && v < 1);
        b.blass(1 - da, () => [0, 1, 2].forEach((i) => b.pop(auf(0.03 + i * 0.1, 0.4), 370 + i * 590, 450, () => b.code(110 + i * 590, 370, 520, 170, { g: 30, abstand: 2, zeilen: ['Console.WriteLine(', '    "Tor für Links!");'] }))));
        b.pop(da, x, 380, () => { b.c.save(); b.c.translate(x, 370); b.c.scale(s, s); maschine(b, 0, 0, auf(0.8, 0.1) > 0 || code > 0 ? 'ShowGoal' : '', blinkt ? 1 : 0, blinkt); b.c.restore(); });
        b.blass(1 - code, () => b.pop(auf(1.72, 0.4), 960, 720, () => { b.pfeil(960, 580, 960, 660, 1); b.schild('Tor!', 960, 730, { g: 70 }); }));
        const n = b.anteil(TOR, 3);
        b.schieb(code, -200, 0, () => { b.code(90, 150, 1060, 560, { datei: 'Program.cs', g: 38, zeilen: TOR, tippen: 1, marke: [{ zeile: 3, wort: 'ShowGoal', p: auf(2.05, 0.4) * (1 - auf([2, 2], 0.3)) }, { zeile: 3, wort: 'string name', p: auf([2, 2], 0.4) * (1 - auf(3, 0.3)), farbe: F.orange }, { zeile: 0, p: auf(3.05, 0.2) * (1 - auf(3.33, 0.2)) }, { zeile: 1, p: auf(3.35, 0.2) * (1 - auf([3, 2], 0.3)) }, { zeile: 5, wort: 'Console.WriteLine($"Tor für {name}!");', p: auf([3, 2], 0.4), farbe: F.gruen }] }); });
        b.blass(code, () => b.terminal(1190, 580, 620, 250, [{ t: 'Tor für Links!', p: auf(3.12, 0.2), farbe: F.mint }, { t: 'Tor für Rechts!', p: auf(3.42, 0.2), farbe: F.mint }], { g: 44 }));
        b.blass(code, () => b.ball(620, 800, 46, { zu: b.blinzelt(t), blick: [0.5, -1] }));
      } },
    { titel: 'Eine Antwort zurückbekommen',
      zeilen: [{ t: 'Vor dem Namen steht, was zurückkommt. «void» heisst: nichts. Die Maschine tut einfach etwas.' }, { t: 'Steht dort «bool», bekommst du eine Antwort: «true» für ja oder «false» für nein. Mit «return» gibst du sie zurück.' }],
      toene: [[[0, 2], 'plopp'], [1, 'tippen'], [[1, 2], 'ding']],
      zeichne(b, { auf }) {
        const neu = auf(1, 0.5), arbeitet = auf([0, 3], 0.7); b.blass(1 - neu, () => b.pop(auf(0.1, 0.5), 960, 560, () => { maschine(b, 960, 560, 'ShowGoal', arbeitet > 0.2 && arbeitet < 1 ? 1 : 0, arbeitet > 0.2 && arbeitet < 1); b.pop(auf([0, 3], 0.5), 1400, 560, () => b.schild('Tor!', 1420, 560, { g: 60 })); }));
        b.pop(auf(0, 0.5), 960, 210, () => b.code(130, 130, 1660, 150, { g: 54, zeilen: ['void ShowGoal(string name)'], marke: [{ zeile: 0, wort: 'void', p: auf(0.3, 0.4) }] }));
        b.pop(auf([0, 2], 0.4), 1500, 205, () => b.schild('gibt nichts zurück', 1480, 205, { g: 44 }));
        b.schieb(neu, 0, 100, () => b.code(130, 350, 1000, 420, { datei: 'Program.cs', g: 54, abstand: 1.45, zeilen: SCHNELL, tippen: auf(1.02, 1.6), marke: [{ zeile: 0, wort: 'bool', p: auf(1.12, 0.4) * (1 - auf([1, 2], 0.3)) }, { zeile: 2, wort: 'return speed > 8;', p: auf([1, 2], 0.4), farbe: F.gruen }] }));
        b.pop(auf(1.45, 0.4), 1480, 430, () => b.schild('true = ja', 1480, 430, { farbe: F.gruen, schrift: '#fff', g: 56 })); b.pop(auf(1.6, 0.4), 1480, 560, () => b.schild('false = nein', 1480, 560, { farbe: F.pink, schrift: '#fff', g: 56 }));
        b.pop(auf([1, 2], 0.5), 1480, 710, () => b.schild('return: hier, bitte!', 1480, 710, { g: 48 }));
      } },
    { titel: 'Kleine Frage',
      zeilen: [{ t: 'Kleine Frage: Das Tempo ist genau 8. Was antwortet «IsFast»?', pause: 3 }, { t: '«false». Denn 8 ist nicht grösser als 8. Dafür bräuchtest du das Zeichen für mindestens.' }],
      toene: [[0.3, 'plopp'], [1, 'ding']],
      zeichne(b, { t, auf }) {
        const l = auf(1, 0.5);
        b.code(130, 160, 1000, 420, { datei: 'Program.cs', g: 54, abstand: 1.45, zeilen: SCHNELL, marke: [{ zeile: 2, wort: 'speed > 8', p: l }] });
        b.pop(auf(0.35, 0.5), 1480, 280, () => { b.ball0(1480, 260, 90, 8); b.text('speed', 1480, 390, { g: 48, mitte: true, code: true }); });
        b.pop(l, 1480, 510, () => b.schild('false', 1480, 510, { farbe: F.pink, schrift: '#fff', g: 76, code: true })); b.pop(auf([1, 3], 0.5), 960, 690, () => b.schild('>= heisst mindestens', 640, 690, { g: 52 }));
        b.ball(960, 800 - Math.abs(Math.sin(t * 3)) * 16 * (l > 0 ? 0 : 1), 60, { laune: l > 0 ? 'froh' : 'staunt', blick: [0, -1], zu: b.blinzelt(t) }); if (l <= 0) b.warten(auf(0.999, 3.2), 1180, 800);
      } },
    { titel: 'Alles auf einen Blick',
      zeilen: [{ t: 'Also: «if» stellt eine Frage. «else» ist der andere Weg. Und Methoden sind Code mit einem Namen.' }],
      toene: [[0.05, 'plopp'], [[0, 2], 'plopp'], [[0, 3], 'plopp']],
      zeichne(b, { auf }) { b.blick([[auf(0.03, 0.5), 'if stellt eine Frage', (x) => b.text('?', x, 390, { g: 280, mitte: true, dicke: 700, farbe: F.blau })], [auf([0, 2], 0.5), 'else ist der andere Weg', (x) => { b.pfeil(x, 540, x, 400, 1, { dicke: 16 }); b.pfeil(x, 400, x - 140, 270, 1, { dicke: 16, farbe: F.gruen }); b.pfeil(x, 400, x + 140, 270, 1, { dicke: 16, farbe: F.pink }); }], [auf([0, 3], 0.5), 'Methode: Code mit Namen', (x) => { b.c.save(); b.c.translate(x, 400); b.c.scale(0.8, 0.8); maschine(b, 0, 0, 'ShowGoal', 0, false); b.c.restore(); }]]); } },
    { titel: '',
      zeilen: [{ t: 'Jetzt bist du dran: Lass dein Programm entscheiden, wer gewinnt, und schreib deine ersten Methoden. Viel Spass!' }],
      toene: [[0, 'ding'], [[0, 2], 'ding']],
      zeichne(b, { t, auf }) { b.dran(t, auf, () => b.terminal(560, 350, 800, 330, [{ t: 'dotnet run', ein: true, p: auf(0.22, 0.6) }, { t: 'Links gewinnt!', p: auf(0.45, 0.2), farbe: F.mint }, { t: '3 : 1', p: auf(0.7, 0.2), farbe: F.gelb }], { g: 48 })); } },
  ],
};
