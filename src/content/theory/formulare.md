---
title: Formulare
tag: Eingaben
group: HTML, CSS und Browser
order: 22
short: Felder, Auswahl und Schaltflächen für Eingaben.
scene:
  type: window
  url: /pong
  view: menu
  title: Punkte bis zum Sieg
  buttons: ["3", "5", "10"]
  selected: 1
analogy: "Wie ein Anmeldeblatt: Neben jedem Feld steht, was hineingehört. Diese Beschriftung heisst <code>label</code>."
merke: "Kennst du alle erlaubten Werte, gib eine Auswahl statt eines leeren Felds. Dann kann niemand etwas Ungültiges eintippen."
lab:
  task: Baue die Einstellungen mit einer Auswahl für die Punkte bis zum Sieg.
  start: |
    <h2>Einstellungen</h2>
    <form>

    </form>
  checks:
    - { t: "Eine Beschriftung <code>&lt;label&gt;</code>, deren <code>for</code> gleich heisst wie die <code>id</code> der Auswahl", sel: "form label[for]", linked: true }
    - { t: "Eine Auswahl <code>&lt;select&gt;</code> mit drei <code>&lt;option&gt;</code>", sel: "form select option", count: 3 }
    - { t: "Eine Schaltfläche zum Speichern", sel: "form button:not(:empty)" }
  solution: |
    <h2>Einstellungen</h2>
    <form>
      <label for="points">Punkte bis zum Sieg</label>
      <select id="points">
        <option>3</option>
        <option>5</option>
        <option>10</option>
      </select>
      <button>Speichern</button>
    </form>
---

Die häufigsten Elemente sind `<input>` für eine Zeile Text oder eine Zahl, `<select>` für eine Auswahlliste und `<button>` für eine Aktion. Jedes Feld braucht ein `<label>`.

In Blazor verbindest du ein Feld mit `@bind` direkt mit einer Eigenschaft in C#:

```razor
<label for="points">Punkte bis zum Sieg</label>
<select id="points" @bind="maxScore">
    <option value="3">3</option>
    <option value="5">5</option>
</select>

@code {
    private int maxScore = 5;
}
```

Für Pong reichen Schaltflächen mit festen Werten. Sie brauchen kein `<form>`, nur `@onclick`.
