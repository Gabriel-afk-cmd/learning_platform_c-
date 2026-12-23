---
title: Layout
tag: Aufteilung
group: HTML, CSS und Browser
order: 20
short: Bereiche einer Seite anordnen, zum Beispiel mit Flexbox.
scene:
  type: tree
  root: Eine Pong-Seite
  items:
    - { t: header, kids: [Titel, Punktestand], c: view }
    - { t: main, kids: [Spielfeld], c: vm }
    - { t: footer, kids: [Tasten], c: model }
analogy: "Flexbox ist wie ein Regalbrett: Du sagst, ob die Sachen nebeneinander stehen und wie viel Platz dazwischen bleibt."
merke: "<code>display: flex</code> gehört auf das <b>Eltern</b>-Element. Es ordnet die Kinder an."
lab:
  task: Die Schaltflächen im Menü sollen untereinander stehen, mit Abstand dazwischen.
  start: |
    <style>
      .menu { }
    </style>
    <div class="menu">
      <button>1 Spieler</button>
      <button>2 Spieler</button>
      <button>Anleitung</button>
    </div>
  checks:
    - { t: "<code>.menu</code> hat <code>display: flex</code>", sel: .menu, prop: display, is: flex }
    - { t: "Die Richtung ist <code>column</code>", sel: .menu, prop: flexDirection, is: column }
    - { t: "Es gibt einen Abstand mit <code>gap</code>", sel: .menu, prop: rowGap, not: [normal, 0px] }
  solution: |
    <style>
      .menu { display: flex; flex-direction: column; gap: 12px; }
    </style>
    <div class="menu">
      <button>1 Spieler</button>
      <button>2 Spieler</button>
      <button>Anleitung</button>
    </div>
---

HTML hat Elemente, deren Name den Bereich beschreibt: `<header>`, `<nav>`, `<main>`, `<section>` und `<footer>`. Sie sehen aus wie ein `<div>`, sagen aber, was darin steht. Das hilft Suchmaschinen und Menschen mit Screenreader.

Für die Anordnung gibt es zwei Techniken:

- **Flexbox** für eine Reihe oder eine Spalte, zum Beispiel dein Menü.
- **Grid** für Zeilen und Spalten gleichzeitig.

Das Spielfeld selbst ist die Ausnahme. Dort setzt du Ball und Schläger mit `position: absolute` auf genaue Koordinaten.
