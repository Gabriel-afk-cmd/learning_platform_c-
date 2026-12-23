---
title: Bootstrap
tag: Fertiges CSS
group: HTML, CSS und Browser
order: 26
short: Eine Sammlung fertiger CSS-Klassen, zum Beispiel für Schaltflächen.
scene:
  type: code
  file: MenuComponent.razor
  lines:
    - '<button class="btn btn-primary">'
    - "    2 Spieler"
    - "</button>"
  hi: [0]
analogy: "Wie Möbel zum Zusammenstecken: Du wählst fertige Teile aus und musst sie nicht selbst schreinern."
merke: "Bootstrap ist nur CSS mit abgemachten Namen. Schreibst du eine eigene Klasse dazu, kannst du alles anpassen."
lab:
  task: Gestalte das Pong-Menü nur mit Bootstrap-Klassen, ohne eigenes CSS.
  bootstrap: true
  start: |
    <div class="p-3">
      <h1>Pong</h1>
      <button>1 Spieler</button>
      <button>2 Spieler</button>
    </div>
  checks:
    - { t: "Eine Schaltfläche mit <code>btn btn-primary</code>", sel: "button.btn.btn-primary" }
    - { t: "Eine zweite mit <code>btn btn-outline-primary</code>", sel: "button.btn.btn-outline-primary" }
    - { t: "Beide in einem Element mit <code>d-grid gap-2</code>, damit sie gleich breit sind", sel: ".d-grid.gap-2 > button", count: 2 }
  solution: |
    <div class="p-3">
      <h1>Pong</h1>
      <div class="d-grid gap-2">
        <button class="btn btn-primary">1 Spieler</button>
        <button class="btn btn-outline-primary">2 Spieler</button>
      </div>
    </div>
---

Die Blazor-Vorlage bringt Bootstrap schon mit. Du musst nichts installieren und kannst die Klassen direkt benutzen. Oft brauchst du diese:

- `btn btn-primary` für die wichtigste Schaltfläche
- `btn btn-outline-primary` für die anderen
- `d-grid gap-2` für Schaltflächen untereinander, alle gleich breit
- `p-3` und `mt-3` für Abstand innen und oben
- `text-center` für zentrierten Text

Das Spielfeld gestaltest du trotzdem mit eigenem CSS. Für ein Pong-Feld hat Bootstrap keine Klassen.
