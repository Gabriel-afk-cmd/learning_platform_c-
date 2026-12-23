---
title: Responsive Design
tag: Handy und Computer
group: HTML, CSS und Browser
order: 21
short: Eine Seite, die auf jede Bildschirmbreite passt.
scene:
  type: branch
  cond: "Fenster schmaler als 600px?"
  yes: untereinander
  no: nebeneinander
analogy: "Wie Wasser in einem Glas: Der Inhalt bleibt gleich, er nimmt nur die Form des Bildschirms an."
merke: "Ohne die Zeile mit <code>viewport</code> tut das Handy so, als wäre es ein breiter Bildschirm, und zeigt alles winzig."
lab:
  task: Auf dem Handy sollen die zwei Karten untereinander stehen. Wechsle die Breite der Vorschau.
  widths: true
  start: |
    <style>
      .cards { display: flex; gap: 12px; }
      .cards div { flex: 1; padding: 16px; background: #dfe7ff; }
    </style>
    <div class="cards">
      <div>1 Spieler</div>
      <div>2 Spieler</div>
    </div>
  checks:
    - { t: "Bei 360 Pixeln untereinander (<code>column</code>)", sel: .cards, prop: flexDirection, is: column, at: 360 }
    - { t: "Bei 700 Pixeln nebeneinander (<code>row</code>)", sel: .cards, prop: flexDirection, is: row, at: 700 }
  solution: |
    <style>
      .cards { display: flex; gap: 12px; }
      .cards div { flex: 1; padding: 16px; background: #dfe7ff; }
      @media (max-width: 600px) {
        .cards { flex-direction: column; }
      }
    </style>
    <div class="cards">
      <div>1 Spieler</div>
      <div>2 Spieler</div>
    </div>
---

Zwei Dinge gehören dazu. Im `<head>` steht diese Zeile, in der Blazor-Vorlage ist sie schon da:

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
```

Und mit einer **Media Query** gelten CSS-Regeln nur unter einer Bedingung:

```css
@media (max-width: 600px) {
  .menu { flex-direction: column; }
}
```

Dein Spielfeld hat eine feste Grösse von 800 × 500. Das ist für dieses Projekt richtig, weil das Model mit diesen Zahlen rechnet. Menü und Anleitung können sich trotzdem anpassen.
