---
title: Canvas
tag: Zeichenfläche
group: HTML, CSS und Browser
order: 24
short: Eine leere Fläche, auf die du mit JavaScript zeichnest.
scene:
  type: court
  ball: [400, 100]
  left: 200
  right: 200
  marks:
    - { x: 400, y: 200, t: "fillRect(400, 100, 20, 20)" }
analogy: "Das DOM ist eine Pinnwand: Du verschiebst einzelne Zettel. Canvas ist ein Blatt Papier: Für jede Bewegung malst du das ganze Bild neu."
warn: "<b>Für dein Pong brauchst du Canvas nicht.</b> Es verlangt JavaScript, und das macht das Projekt schwieriger. Mit <code>div</code>s und CSS bleibst du bei C#."
merke: "Auch auf dem Canvas ist (0, 0) oben links, und Y wird nach unten grösser."
---

`<canvas>` ist am Anfang leer. Gezeichnet wird mit JavaScript über einen *Kontext*:

```html
<canvas id="field" width="800" height="500"></canvas>
<script>
  const ctx = document.getElementById('field').getContext('2d');
  ctx.fillStyle = 'orange';
  ctx.fillRect(400, 100, 20, 20);   // x, y, Breite, Höhe
</script>
```

Canvas lohnt sich, wenn sehr viele Dinge gleichzeitig gezeichnet werden, zum Beispiel Hunderte Funken. Das kleine Pong auf der Startseite dieser Plattform ist so gemacht. Dein Pong hat nur einen Ball und zwei Schläger, dafür reichen `div`s.
