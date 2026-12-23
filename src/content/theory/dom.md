---
title: DOM
tag: Baum
group: HTML, CSS und Browser
order: 23
short: So speichert der Browser deine Seite, als Baum aus Elementen.
scene:
  type: tree
  root: 'div class="board"'
  items:
    - { t: div.ball, kids: ["left: 390px"], c: vm }
    - { t: div.paddle, kids: ["top: 200px"], c: view }
    - { t: div.score, kids: ["3 : 1"], c: model }
analogy: "Ein Stammbaum: Das Spielfeld ist das Eltern-Element, Ball und Schläger sind seine Kinder."
merke: "Das HTML ist der Text, den du schreibst. Das DOM ist das, was der Browser daraus macht, und es kann sich ständig ändern."
---

Der Browser liest dein HTML und baut daraus das **DOM** (Document Object Model). Ändert sich etwas im DOM, siehst du es sofort auf dem Bildschirm.

Ohne Blazor würdest du das mit JavaScript selbst machen:

```js
document.querySelector('.ball').style.left = '400px';
```

**Blazor nimmt dir das ab.** Nach `StateHasChanged()` vergleicht es das alte mit dem neuen Bild und ändert im DOM nur, was anders ist. Beim Ball sind das meistens nur `left` und `top`.

**Probier es aus:** Öffne dein Spiel, drücke `F12` und wähle «Elemente». Während der Ball fliegt, siehst du, wie sich sein `style` laufend ändert.
