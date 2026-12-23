---
title: CSS
tag: Aussehen
group: HTML, CSS und Browser
order: 18
short: Regeln für Farbe, Grösse und Position.
scene:
  type: code
  file: Eine CSS-Regel
  lines:
    - ".ball {"
    - "  width: 20px;"
    - "  background: orange;"
    - "}"
  hi: [2]
analogy: "HTML ist das Haus, CSS ist die Einrichtung. Du kannst alles neu streichen, ohne eine Wand zu versetzen."
merke: "<code>position: absolute</code> richtet sich nach dem nächsten Eltern-Element mit einer Position. Darum bekommt das Spielfeld <code>position: relative</code>."
lab:
  task: Der Ball klebt in der Ecke und ist grau. Setze ihn ins Feld und mach ihn orange.
  start: |
    <style>
      .board { position: relative; width: 300px; height: 180px; background: #141832; }
      .ball  { width: 20px; height: 20px; background: gray; }
    </style>
    <div class="board">
      <div class="ball"></div>
    </div>
  checks:
    - { t: "Der Ball hat <code>position: absolute</code>", sel: .ball, prop: position, is: absolute }
    - { t: "Der Ball ist <code>orange</code>", sel: .ball, prop: backgroundColor, is: "rgb(255, 165, 0)" }
    - { t: "<code>left</code> ist 140px", sel: .ball, prop: left, is: 140px }
    - { t: "<code>top</code> ist 80px", sel: .ball, prop: top, is: 80px }
  solution: |
    <style>
      .board { position: relative; width: 300px; height: 180px; background: #141832; }
      .ball  { position: absolute; left: 140px; top: 80px; width: 20px; height: 20px; background: orange; }
    </style>
    <div class="board">
      <div class="ball"></div>
    </div>
---

Eine Regel besteht aus einem **Selektor** (wen betrifft es?) und **Eigenschaften** mit Werten (was ändert sich?).

CSS kann an drei Orten stehen: direkt am Element mit `style="…"`, in einem `<style>`-Block oder in einer eigenen Datei. In Blazor legst du neben `GameBoardComponent.razor` eine Datei `GameBoardComponent.razor.css` an. Ihre Regeln gelten nur für diese Komponente.

Für Pong nutzt du beides: Aussehen in der Datei, Position im `style`, weil sie sich in jedem Bild ändert.
