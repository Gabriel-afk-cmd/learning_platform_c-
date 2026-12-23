---
title: Text formatieren
tag: Text
group: HTML, CSS und Browser
order: 17
short: Wichtiges hervorheben, mit Elementen statt mit Farben.
scene:
  type: table
  head: [Element, Bedeutung]
  rows:
    - ["<strong>", wichtig]
    - ["<em>", betont]
    - ["<mark>", markiert]
    - ["<small>", Nebensache]
  hi: 0
analogy: "Wie beim Vorlesen: Mit <code>strong</code> sprichst du ein Wort laut, mit <code>em</code> betonst du es."
merke: "<code>strong</code> und <code>em</code> haben eine Bedeutung, <code>b</code> und <code>i</code> ändern nur das Aussehen."
lab:
  task: Hebe in der Anleitung das Wichtigste hervor.
  start: |
    <h2>Anleitung</h2>
    <p>Wer zuerst 5 Punkte hat, gewinnt.</p>
    <p>Links spielt mit W und S.</p>
  checks:
    - { t: "Etwas Wichtiges in <code>&lt;strong&gt;</code>", sel: "p strong:not(:empty)" }
    - { t: "Die zwei Tasten je in <code>&lt;kbd&gt;</code>", sel: "p kbd:not(:empty)", count: 2 }
  solution: |
    <h2>Anleitung</h2>
    <p>Wer zuerst <strong>5 Punkte</strong> hat, gewinnt.</p>
    <p>Links spielt mit <kbd>W</kbd> und <kbd>S</kbd>.</p>
---

Überschriften gehen von `<h1>` (am wichtigsten) bis `<h6>`. Nimm sie nach ihrer Bedeutung, nicht nach der Grösse. Die Grösse änderst du mit CSS.

```html
<p><strong>Links gewinnt!</strong> Das war <em>knapp</em>.</p>
<p>Drücke <kbd>W</kbd>, um nach oben zu gehen.</p>
```

`<kbd>` steht für eine Taste und passt gut in die Anleitung deines Spiels.
