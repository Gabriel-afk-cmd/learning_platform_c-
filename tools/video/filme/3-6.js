import { F, klemm, misch, sanft } from '../buehne.js';

const HTML = ['<div class="wall">', '    <div class="note"></div>', '</div>'];
const CSS = ['.note {', '    width: 200px;', '    height: 140px;', '    background: gold;', '}'];
const ORT = ['.wall { position: relative; }', '.note { position: absolute;', '        left: 300px;', '        top: 120px; }'];

/** Pinnwand mit Rahmen, dazu ein Zettel mit Stecknadel */
const wand = (b, x, y, w, h) => { const { c } = b; b.karte(x, y, w, h, { farbe: '#d8a86a', rand: '#7b4a2a', dicke: 14, r: 10 }); c.fillStyle = 'rgb(123 74 42 / .22)'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(x + 20 + ((i * 0.618) % 1) * (w - 40), y + 20 + ((i * 0.7549 + i * i * 0.013) % 1) * (h - 40), 4, 0, 7); c.fill(); } };
const zettel = (b, x, y, w, h, t, farbe = F.gelb) => { const { c } = b; b.karte(x, y, w, h, { farbe, dicke: 4, r: 4 }); if (t) b.text(t, x + w / 2, y + h * 0.56, { g: Math.min(h * 0.32, (w * 0.85) / (t.length * 0.55)), mitte: true }); c.fillStyle = F.rot; c.beginPath(); c.arc(x + w / 2, y + 10, 13, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = F.tinte; c.stroke(); };
const mass = (b, x1, y1, x2, y2, t, p, tx, ty) => { if (p <= 0) return; b.pfeil(x1, y1, x2, y2, p, { farbe: F.blau, dicke: 9 }); b.pop(p, tx, ty, () => b.schild(t, tx, ty, { farbe: F.blau, schrift: '#fff', g: 38, code: true })); };

export default {
  id: '3-6', titel: 'Ein Spielfeld zeichnen', vorschau: [4, 1.95],
  szenen: [
    { titel: 'Alles sind Kästen',
      zeilen: [{ t: 'Ein Spielfeld, ein Punktestand, ein Ball und zwei Schläger. Für den Browser sind das einfach fünf Kästen.' }, { t: 'Du sagst ihm zwei Dinge: Welche Kästen gibt es? Und wie sehen sie aus?' }],
      toene: [[[0, 2], 'plopp'], [1.45, 'plopp'], [1.75, 'plopp']],
      zeichne(b, { t, auf }) {
        const k = sanft(auf([0, 2], 0.8)), { c } = b; b.blass(1 - k, () => { b.feld(460, 150, 1000, 560, { links: 0, rechts: 0 }); b.schlaeger(530, 430, 190, F.pink, { blick: [1, 0] }); b.schlaeger(1390, 430, 190, F.gruen, { blick: [-1, 0] }); b.ball(960, 460, 46, { zu: b.blinzelt(t) }); });
        b.blass(k, () => { const kasten = (x, y, w, h, n, f) => { b.form(x, y, w, h, 4); c.fillStyle = f; c.fill(); c.lineWidth = 6; c.strokeStyle = F.gelb; c.stroke(); b.ball0(x + (w > 500 ? 0 : w / 2), y - (w > 500 ? 0 : 38), 30, n); }; kasten(460, 150, 1000, 560, 1, F.nacht); kasten(820, 230, 280, 90, 2, '#2b3658'); b.text('0 : 0', 960, 277, { g: 60, farbe: '#fff', mitte: true }); kasten(915, 440, 90, 90, 3, F.orange); kasten(505, 380, 48, 200, 4, '#fff'); kasten(1367, 380, 48, 200, 5, '#fff'); });
        b.pop(auf(1.45, 0.5), 640, 800, () => b.schild('Welche gibt es?', 640, 800, { farbe: F.orange, schrift: '#fff', g: 54 })); b.pop(auf(1.75, 0.5), 1280, 800, () => b.schild('Wie sehen sie aus?', 1280, 800, { farbe: F.blau, schrift: '#fff', g: 54 }));
      } },
    { titel: 'Wie eine Pinnwand',
      zeilen: [{ t: 'Denk an eine Pinnwand. Zuerst hängst du die Wand auf. Dann steckst du Zettel daran.' }, { t: 'HTML sagt, welche Zettel es gibt. CSS sagt, wie gross sie sind, welche Farbe sie haben und wo sie hängen.' }],
      toene: [[[0, 2], 'plopp'], [[0, 3], 'plopp'], [0.88, 'plopp'], [1, 'ding'], [[1, 2], 'ding']],
      zeichne(b, { auf }) {
        const css = auf([1, 2], 0.8), s = sanft(css); b.pop(auf([0, 2], 0.6), 640, 450, () => wand(b, 150, 160, 980, 590));
        b.schieb(auf([0, 3], 0.5), 0, -140, () => zettel(b, misch(300, 230, s), misch(330, 230, s), misch(220, 340, s), misch(160, 230, s), 'Zettel', css > 0.5 ? '#7fd6ff' : '#fff')); b.schieb(auf(0.88, 0.5), 0, -140, () => zettel(b, misch(700, 800, s), misch(330, 500, s), misch(220, 250, s), misch(160, 180, s), 'Zettel', css > 0.5 ? F.gelb : '#fff'));
        b.pop(auf(1, 0.5), 1490, 330, () => { b.karte(1210, 200, 560, 230, { farbe: F.orange }); b.text('HTML', 1490, 270, { g: 72, mitte: true, farbe: '#fff', dicke: 700 }); b.text('Was gibt es?', 1490, 365, { g: 50, mitte: true, farbe: '#fff' }); });
        b.pop(auf([1, 2], 0.5), 1490, 620, () => { b.karte(1210, 490, 560, 230, { farbe: F.blau }); b.text('CSS', 1490, 560, { g: 72, mitte: true, farbe: '#fff', dicke: 700 }); b.text('Wie sieht es aus?', 1490, 655, { g: 50, mitte: true, farbe: '#fff' }); });
      } },
    { titel: 'HTML: Welche Kästen gibt es?',
      zeilen: [{ t: 'Ein Kasten heisst in HTML «div». Er hat einen Anfang und ein Ende.', s: 'Ein Kasten heißt in HTML Div. Er hat einen Anfang und ein Ende.' }, { t: 'Was dazwischen steht, liegt im Kasten. So kommt der Zettel an die Pinnwand.' }, { t: 'Mit «class» gibst du dem Kasten einen Namen. Über diesen Namen findet ihn das CSS.' }],
      toene: [[0.1, 'tippen'], [1, 'tippen'], [1.7, 'plopp'], [2, 'plopp']],
      zeichne(b, { auf }) {
        const zei = auf(1, 0.01) > 0, z = zei ? HTML : [HTML[0], '', HTML[2]], m = 1 - auf(1, 0.3);
        b.code(110, 210, 1020, 440, { datei: 'Pinnwand.razor', g: 50, abstand: 1.9, zeilen: z, tippen: zei ? 1 : auf(0.1, 1.6), marke: [{ zeile: 0, wort: '<div', p: auf([0, 2], 0.3) * m }, { zeile: 2, wort: '</div>', p: auf(0.85, 0.3) * m }, ...(zei ? [{ zeile: 1, wort: '<div class="note"></div>', p: auf(1.05, 0.4) * (1 - auf(2, 0.3)), farbe: F.gruen }, { zeile: 0, wort: 'class="wall"', p: auf(2, 0.4) }, { zeile: 1, wort: 'class="note"', p: auf(2.15, 0.4) }] : [])] });
        b.pop(auf(0.35, 0.5), 1490, 430, () => wand(b, 1210, 210, 560, 440)); b.schieb(auf(1.7, 0.5), 0, -120, () => zettel(b, 1390, 340, 200, 160, ''));
        b.pop(auf(2.2, 0.4), 1330, 740, () => b.schild('wall', 1330, 740, { g: 54, code: true })); b.pop(auf(2.3, 0.4), 1600, 740, () => b.schild('note', 1600, 740, { g: 54, code: true }));
      } },
    { titel: 'CSS: Wie sehen sie aus?',
      zeilen: [{ t: 'In CSS schreibst du einen Punkt und den Namen. In den geschweiften Klammern steht, wie der Kasten aussieht.' }, { t: 'Breite, Höhe, Farbe. Ohne Höhe und Farbe siehst du von einem leeren Kasten nichts.' }],
      toene: [[0.1, 'tippen'], [1, 'plopp'], [1.12, 'plopp'], [1.24, 'plopp'], [[1, 2], 'falsch']],
      zeichne(b, { t, auf }) {
        const ohne = auf([1, 4], 0.01) > 0 || auf([1, 2], 0.01) > 0; const w = [auf(1, 0.5), auf(1.12, 0.5), auf(1.24, 0.5)], weg = auf([1, 2], 0.5) * (auf(1.93, 0.01) > 0 ? 0 : 1);
        b.code(110, 170, 900, 560, { datei: 'Pinnwand.razor.css', g: 52, zeilen: weg > 0.5 ? [CSS[0], CSS[1], CSS[4]] : CSS, tippen: auf(1, 0.01) > 0 ? 1 : misch(b.anteil(CSS, 1) * auf(0.1, 0.8), 1, auf([0, 2], 2.6)), marke: [{ zeile: 0, wort: '.note', p: auf(0.25, 0.4) * (1 - auf([0, 2], 0.3)) }, ...(weg > 0.5 ? [] : w).map((p, i) => ({ zeile: i + 1, wort: CSS[i + 1].trim(), p: p * (1 - weg), farbe: F.gruen }))] });
        wand(b, 1100, 170, 700, 560); const br = misch(420, 330, sanft(w[0])), ho = misch(6, 230, sanft(w[1])); b.blass(1 - weg, () => { if (w[1] > 0) { b.karte(1210, 300, br, ho, { farbe: w[2] > 0.4 ? F.gelb : 'rgb(255 255 255 / .01)', dicke: 5, r: 4, schatten: w[2] > 0.4 }); } });
        if (w[0] > 0) b.blass(1 - weg, () => mass(b, 1210, 265, 1210 + br, 265, 'width', w[0], 1375, 215)); if (w[1] > 0) b.blass(1 - weg, () => mass(b, 1575, 300, 1575, 300 + ho, 'height', w[1], 1690, 420));
        b.pop(weg, 1450, 450, () => b.schild('Wo ist er?', 1450, 450, { farbe: F.rot, schrift: '#fff', g: 60 })); b.ball(960, 805, 52, { laune: weg > 0.5 ? 'staunt' : 'froh', blick: [1, -0.6], zu: b.blinzelt(t) });
      } },
    { titel: 'Wo hängt der Zettel?',
      zeilen: [{ t: 'Jetzt zum Ort. Die Wand bekommt «position: relative», der Zettel «position: absolute».', s: 'Jetzt zum Ort. Die Wand bekommt Position Relative, der Zettel Position Absolute.' }, { t: 'Das heisst: Der Zettel richtet sich nach der Wand. «left» zählt vom linken Rand, «top» vom oberen.', s: 'Das heißt: Der Zettel richtet sich nach der Wand. Left zählt vom linken Rand, Top vom oberen.' }, { t: 'Der Nullpunkt ist oben links. Je grösser «top», desto weiter unten hängt der Zettel.', s: 'Der Nullpunkt ist oben links. Je größer Top, desto weiter unten hängt der Zettel.' }],
      toene: [[0.25, 'tippen'], [[1, 3], 'plopp'], [1.8, 'plopp'], [2, 'ding'], [[2, 2], 'wusch']],
      zeichne(b, { auf }) {
        const tief = sanft(auf(2.55, 1.2)), top = Math.round(misch(120, 300, tief)), l = sanft(auf(1.6, 0.8)), o = sanft(auf(1.8, 0.8)), zeilen = ORT.map((z) => z.replace('120', String(top)));
        b.code(90, 170, 880, 520, { datei: 'Pinnwand.razor.css', g: 46, abstand: 1.85, zeilen, tippen: auf(1, 0.01) > 0 ? misch(b.anteil(ORT, 2), 1, auf([1, 2], 1.2)) : b.anteil(ORT, 2) * auf(0.2, 2.4), marke: [{ zeile: 0, wort: 'relative', p: auf(0.55, 0.3) * (1 - auf(1, 0.3)) }, { zeile: 1, wort: 'absolute', p: auf(0.85, 0.3) * (1 - auf(1, 0.3)) }, { zeile: 2, wort: 'left: 300px', p: auf(1.6, 0.3) * (1 - auf(2, 0.3)) }, { zeile: 3, wort: `top: ${top}px`, p: auf(1.8, 0.3) }] });
        wand(b, 1040, 170, 770, 620); const x = 1040 + 300 * l, y = 170 + top * o; zettel(b, x, y, 200, 140, '');
        if (l > 0) mass(b, 1048, y + 70, x, y + 70, 'left', auf(1.6, 0.6), 1190, y + 130); if (o > 0) mass(b, x + 100, 178, x + 100, y, 'top', auf(1.8, 0.6), x + 210, misch(170, y, 0.5));
        b.pop(auf(2, 0.4), 1040, 170, () => { b.c.fillStyle = F.pink; b.c.beginPath(); b.c.arc(1040, 170, 22, 0, 7); b.c.fill(); b.schild('0, 0', 1150, 225, { farbe: F.pink, schrift: '#fff', g: 40 }); });
      } },
    { titel: 'Von der Wand gerutscht',
      zeilen: [{ t: 'Fehlt «relative» bei der Wand, sucht sich der Zettel einen anderen Rand, meistens den der ganzen Seite. Dann hängt er plötzlich daneben.', s: 'Fehlt Relative bei der Wand, sucht sich der Zettel einen anderen Rand, meistens den der ganzen Seite. Dann hängt er plötzlich daneben.' }],
      toene: [[0.1, 'plopp'], [[0, 2], 'falsch']],
      zeichne(b, { t, auf }) {
        const f = sanft(auf(0.55, 0.9)); b.code(90, 190, 760, 200, { g: 46, art: 'css', zeilen: [auf(0.1, 0.1) > 0 ? '.wall { }' : ORT[0]], marke: auf(0.1, 0.1) > 0 ? [{ zeile: 0, wort: '{ }', farbe: F.rot }] : [], abstand: 2.6 });
        b.browser(920, 160, 880, 640, 'localhost:5123/pinnwand'); wand(b, 1220, 390, 520, 360); zettel(b, misch(1420, 1000, f), misch(500, 300, f), 170, 120, '');
        if (f > 0) { mass(b, 926, 360, 1000, 360, 'left', auf([0, 2], 0.4), 1000, 470); b.pfeil(1085, 242, 1085, 298, auf([0, 2], 0.4), { farbe: F.blau }); }
        b.ball(470, 640, 90, { laune: f > 0.3 ? 'staunt' : 'froh', blick: [1, -0.3], zu: b.blinzelt(t) });
      } },
    { titel: 'Ein Baustein zum Einsetzen',
      zeilen: [{ t: 'Die fertige Pinnwand ist eine Komponente: ein Baustein mit eigenem Namen. Auf deiner Seite setzt du ihn mit einer einzigen Zeile ein.' }],
      toene: [[0.15, 'plopp'], [[0, 2], 'tippen'], [0.85, 'ding']],
      zeichne(b, { auf }) {
        const da = auf(0.85, 0.5); b.pop(auf(0.12, 0.5) * (1 - auf([0, 2], 0.3)), 480, 450, () => { b.karte(180, 200, 600, 500, { farbe: '#fff' }); wand(b, 230, 250, 500, 300); zettel(b, 400, 320, 150, 110, ''); b.text('Pinnwand', 480, 630, { g: 60, mitte: true, code: true, dicke: 700 }); });
        b.schieb(auf([0, 2], 0.5), -80, 0, () => b.code(110, 230, 780, 400, { datei: 'HelloPage.razor', g: 52, zeilen: ['<h1>Hallo!</h1>', '', '<Pinnwand />'], tippen: misch(0.55, 1, auf(0.62, 1)), marke: [{ zeile: 2, wort: '<Pinnwand />', p: auf(0.8, 0.3) }] }));
        b.browser(970, 170, 840, 620, 'localhost:5123/hello'); b.text('Hallo!', 1010, 310, { g: 76, dicke: 700 }); b.pop(da, 1390, 560, () => { wand(b, 1040, 390, 700, 350); zettel(b, 1290, 470, 180, 130, ''); });
      } },
    { titel: 'Kleine Frage',
      zeilen: [{ t: 'Kleine Frage: Die Wand ist 800 breit, der Zettel 200. Bei welchem «left» hängt er ganz rechts?', s: 'Kleine Frage: Die Wand ist achthundert breit, der Zettel zweihundert. Bei welchem Left hängt er ganz rechts?', pause: 3 }, { t: 'Bei 600. Denn «left» meint die linke Kante des Zettels, und er braucht selbst 200 Platz.', s: 'Bei sechshundert. Denn Left meint die linke Kante des Zettels, und er braucht selbst zweihundert Platz.' }],
      toene: [[0.2, 'plopp'], [1, 'ding']],
      zeichne(b, { t, auf }) {
        const l = auf(1, 0.5), p = sanft(auf(1, 0.9)); wand(b, 360, 260, 1200, 390); const x = 360 + 900 * p; zettel(b, x, 370, 300, 180, ''); b.text('200', x + 150, 475, { g: 60, mitte: true, dicke: 700 });
        b.pfeil(960, 215, 1550, 215, auf(0.2, 0.5)); b.pfeil(960, 215, 370, 215, auf(0.2, 0.5)); b.pop(auf(0.2, 0.5), 960, 205, () => b.schild('800', 960, 205, { g: 48 })); if (l > 0) mass(b, 368, 600, x, 600, 'left = 600', auf(1.05, 0.6), 760, 550);
        b.ball(960, 800 - Math.abs(Math.sin(t * 3)) * 16 * (l > 0 ? 0 : 1), 60, { laune: l > 0 ? 'froh' : 'staunt', blick: [l > 0 ? 1 : 0, -1], zu: b.blinzelt(t) }); if (l <= 0) b.warten(auf(0.999, 3.2), 1180, 800);
      } },
    { titel: 'Alles auf einen Blick',
      zeilen: [{ t: 'Also: HTML sagt, was es gibt. CSS sagt, wie es aussieht. Und gezählt wird ab der Ecke oben links.' }],
      toene: [[0.05, 'plopp'], [[0, 2], 'plopp'], [[0, 3], 'plopp']],
      zeichne(b, { auf }) { b.blick([[auf(0.03, 0.5), 'HTML: Was gibt es?', (x) => b.text('<div>', x, 400, { g: 110, mitte: true, code: true, dicke: 700, farbe: F.orange })], [auf([0, 2], 0.5), 'CSS: Wie sieht es aus?', (x) => { [[F.pink, 60], [F.gelb, 110], [F.blau, 160]].forEach(([f, h], i) => b.karte(x - 180 + i * 125, 490 - h * 1.3, 105, h * 1.3, { farbe: f, schatten: false })); }], [auf([0, 3], 0.5), 'Ab oben links', (x) => { b.pfeil(x - 160, 280, x + 170, 280, 1, { dicke: 14, farbe: F.blau }); b.pfeil(x - 160, 280, x - 160, 540, 1, { dicke: 14, farbe: F.blau }); b.schild('0, 0', x - 60, 350, { farbe: F.pink, schrift: '#fff', g: 48 }); }]]); } },
    { titel: '',
      zeilen: [{ t: 'Jetzt bist du dran: Bau dein Spielfeld und schieb den Ball in die Ecken. Viel Spass!' }],
      toene: [[0, 'ding'], [[0, 2], 'ding']],
      zeichne(b, { t, auf }) { b.dran(t, auf, () => { b.feld(560, 340, 800, 340, { links: 0, rechts: 0 }); b.schlaeger(600, 510, 110, F.pink); b.schlaeger(1320, 510, 110, F.gruen); const e = [[960, 510], [1325, 375], [595, 645], [960, 510]], s = klemm(auf(0.45, 3.2)) * 3, i = Math.min(2, Math.floor(s)), q = sanft((s - i) * 1.5); b.ball(misch(e[i][0], e[i + 1][0], q), misch(e[i][1], e[i + 1][1], q), 30); }); } },
  ],
};
