---
title: Property (Eigenschaft)
tag: kontrollierter Zugriff
group: Was in einer Klasse steckt
order: 7
short: "Ein Wert mit Regeln: Wer darf lesen, wer ändern?"
scene:
  type: table
  head:
    - ScoreLeft
    - lesen (get)
    - ändern (set)
  rows:
    - - GameEngine
      - ja
      - ja
    - - ViewModel
      - ja
      - nein
    - - View
      - über das ViewModel
      - nein
  hi: 0
analogy: "Das Feld ist der Raum, die Property die Tür mit Regeln: Manche dürfen nur hineinschauen, andere auch etwas verändern."
merke: "Mit <code>private set</code> schützt du wichtige Werte: Die View kann den Punktestand anzeigen, aber nicht verändern. Berechnete Properties mit <code>=&gt;</code> sind ideal fürs ViewModel."
lines:
- c: get
  t: Den Wert lesen.
- c: set
  t: Den Wert ändern.
- c: private set
  t: Ändern darf nur die eigene Klasse.
- c: => …;
  t: Kein gespeicherter Wert, sondern eine Rechnung. Sie läuft bei jedem Lesen neu.
---

<p>Eine <b>Property</b> sieht von aussen aus wie ein Feld, regelt aber mit <code>get</code> (lesen) und <code>set</code> (schreiben), wer was darf. Für Werte, auf die andere Klassen zugreifen, nimmt man in C# Properties.</p>

```csharp
// Lesen und schreiben (z. B. im Einstellungen-Bildschirm)
public int MaxScore { get; set; } = 5;

// Alle dürfen lesen – ändern darf nur die eigene Klasse
public int ScoreLeft { get; private set; }

// Berechnet: wird bei jedem Lesen neu ausgerechnet
public string ScoreDisplayText => $"{engine.ScoreLeft} : {engine.ScoreRight}";
public int BallX => (int)Math.Round(engine.Ball.PositionX);
```
