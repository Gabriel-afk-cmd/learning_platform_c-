---
title: Variable und Datentyp
tag: Speicherplatz
group: Grundlagen
order: 1
short: Ein Speicherplatz mit Namen und festem Typ.
scene:
  type: boxes
  items:
    - name: scoreLeft
      kind: int
      value: "3"
    - name: ballX
      kind: double
      value: "392.5"
    - name: isGameOver
      kind: bool
      value: "false"
    - name: winner
      kind: string
      value: '"Links"'
warn: "<b>Achtung:</b> Teilst du zwei <code>int</code>, schneidet C# den Rest ab: <code>7 / 2</code> ergibt <code>3</code>. Mit einer Kommazahl stimmt es: <code>7.0 / 2</code> ergibt <code>3.5</code>."
merke: "Gross- und Kleinschreibung zählt: <code>score</code> und <code>Score</code> sind zwei verschiedene Namen."
---

<p>Eine <b>Variable</b> ist ein Speicherplatz mit Namen. Der <b>Datentyp</b> legt fest, welche Art von Wert hineinpasst – C# prüft das schon beim Erstellen des Projekts.</p>

<table class="mini"><tr><th>Typ</th><th>Für</th><th>Beispiel im Pong</th></tr><tr><td><code>int</code></td><td>ganze Zahlen</td><td>Punkte: 3</td></tr><tr><td><code>double</code></td><td>Kommazahlen</td><td>Position: 392.5</td></tr><tr><td><code>bool</code></td><td>wahr / falsch</td><td>IsGameOver: true</td></tr><tr><td><code>string</code></td><td>Text</td><td>Gewinner: "Links"</td></tr></table>

```csharp
int scoreLeft = 0;            // ganze Zahl
double ballX = 392.5;         // Kommazahl – mit Punkt, nicht mit Komma!
bool isGameOver = false;      // true oder false
string winner = "Links";      // Text steht in Anführungszeichen

var settings = new GameSettings();   // var: C# erkennt den Typ selbst

scoreLeft = scoreLeft + 1;    // Wert ändern
scoreLeft++;                  // Kurzform für «+ 1»
```
