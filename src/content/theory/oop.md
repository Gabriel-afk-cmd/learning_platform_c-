---
title: Objektorientierung (OOP)
tag: Denkweise
group: Klassen und Objekte
order: 5.5
short: Ein Programm aus Objekten, die je eine Aufgabe haben.
scene:
  type: tree
  root: Dein Pong als Objekte
  items:
    - { t: GameEngine, kids: [kennt die Regeln], c: model }
    - { t: Ball, kids: [Position, Tempo], c: model }
    - { t: Paddle, kids: [Position, Grösse], c: model }
analogy: "Eine Band: Schlagzeug, Bass und Gitarre spielen je ihren Teil. Niemand muss wissen, wie die anderen ihr Instrument stimmen."
warn: "<b>Vererbung ist für Pong freiwillig.</b> Zwei eigene Klassen Ball und Paddle ohne gemeinsame Basis sind völlig in Ordnung."
merke: "Eine Klasse, eine Aufgabe. Brauchst du beim Beschreiben ein «und», sind es vielleicht zwei Klassen."
---

Objektorientiert heisst: Daten und die Methoden, die mit ihnen arbeiten, gehören zusammen in ein Objekt. Vier Begriffe begegnen dir dabei oft:

- **Kapselung:** Ein Objekt schützt seine Daten. `ScoreLeft` kann jeder lesen, aber nur die GameEngine ändern.
- **Abstraktion:** Du benutzt etwas, ohne das Innere zu kennen. Das ViewModel ruft `CalculateNextStep()` auf und muss die Kollisionen nicht verstehen.
- **Vererbung:** Eine Klasse übernimmt alles von einer anderen.
- **Polymorphie:** Verschiedene Klassen reagieren auf denselben Aufruf je auf ihre Art.

So sehen die letzten zwei im Code aus:

```csharp
public abstract class GameObject
{
    public double PositionX { get; set; }
    public double PositionY { get; set; }
    public abstract void Move();
}

public class Ball : GameObject      // Ball erbt PositionX und PositionY
{
    public double SpeedX { get; set; }
    public override void Move() => PositionX += SpeedX;
}

public class Paddle : GameObject    // gleicher Aufruf, anderes Verhalten
{
    public double SpeedY { get; set; }
    public override void Move() => PositionY += SpeedY;
}
```
