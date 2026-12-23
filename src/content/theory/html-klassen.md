---
title: HTML-Klassen
tag: class="…"
group: HTML, CSS und Browser
order: 19
short: Ein Name, mit dem du mehrere Elemente gleich gestaltest.
scene:
  type: code
  file: Zwei Schläger, eine Regel
  lines:
    - '<div class="paddle left"></div>'
    - '<div class="paddle right"></div>'
    - ".paddle { width: 15px; height: 100px; }"
  hi: [2]
analogy: "Wie ein Trikot: Alle mit demselben Trikot gehören zum selben Team und sehen gleich aus."
warn: "<b>Nicht verwechseln:</b> Eine HTML-Klasse ist nur ein Name für CSS. Eine C#-Klasse ist ein Bauplan für Objekte. Die zwei haben nichts miteinander zu tun."
merke: "Im HTML ohne Punkt, im CSS mit Punkt: <code>class=\"paddle\"</code> und <code>.paddle</code>."
lab:
  task: Beide Schläger sollen gleich gross sein. Nur ihre Farbe ist verschieden.
  start: |
    <style>
      .left  { background: hotpink; }
      .right { background: seagreen; }
    </style>
    <div class="left"></div>
    <br>
    <div class="right"></div>
  checks:
    - { t: "Beide Elemente haben zusätzlich die Klasse <code>paddle</code>", sel: ".paddle.left, .paddle.right", count: 2 }
    - { t: "<code>.paddle</code> ist 15px breit", sel: .paddle, prop: width, is: 15px }
    - { t: "<code>.paddle</code> ist 100px hoch", sel: .paddle, prop: height, is: 100px }
  solution: |
    <style>
      .paddle { width: 15px; height: 100px; }
      .left  { background: hotpink; }
      .right { background: seagreen; }
    </style>
    <div class="paddle left"></div>
    <br>
    <div class="paddle right"></div>
---

Ein Element kann mehrere Klassen haben, getrennt durch Leerzeichen. So steht das Gemeinsame an einer einzigen Stelle: Willst du beide Schläger höher machen, änderst du eine Zahl.

Neben `class` gibt es `id`. Eine `id` darf pro Seite nur einmal vorkommen, und im CSS schreibst du sie mit `#`. Für das Aussehen nimmst du fast immer Klassen.
