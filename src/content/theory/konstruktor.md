---
title: Konstruktor
tag: Startvorbereitung
group: Klassen und Objekte
order: 5
short: Richtet ein neues Objekt automatisch ein.
scene:
  type: flow
  nodes:
    - t: new
      sub: du rufst auf
      c: view
    - t: Konstruktor
      sub: richtet ein
      c: vm
    - t: Objekt
      sub: ist startklar
      c: model
  active: 1
  labels: []
analogy: "Wie die Montage direkt nach dem Kauf: Sobald das Objekt da ist, wird es einmal fertig eingerichtet."
merke: Schreibst du keinen Konstruktor, erstellt C# automatisch einen leeren – darum funktioniert <code>new Ball()</code> auch ohne. <code>this.settings</code> heisst «das Feld <i>settings</i> von diesem Objekt» und unterscheidet es vom gleichnamigen Parameter. Eine Property mit nur <code>{ get; }</code> kann nur im Konstruktor gesetzt werden.
lines:
- c: public GameEngine(…)
  t: Gleicher Name wie die Klasse, kein void davor. Daran erkennst du den Konstruktor.
- c: this.settings = settings;
  t: Links das Feld in der Klasse, rechts der Wert, der hereinkommt.
- c: new GameEngine(…)
  t: Hier läuft er, genau einmal.
---

<p>Der <b>Konstruktor</b> ist eine spezielle Methode, die automatisch läuft, wenn ein Objekt mit <code>new</code> erstellt wird. Er heisst genau wie die Klasse und hat keinen Rückgabetyp. Dort bereitest du das Objekt vor: Startwerte setzen, andere Objekte erstellen.</p>

```csharp
// So kann deine GameEngine mit Konstruktor aussehen.
// Die Version aus dem Video funktioniert auch ohne.
public class GameEngine
{
    public Ball Ball { get; }
    public Paddle PaddleLeft { get; }
    public Paddle PaddleRight { get; }
    private readonly GameSettings settings;

    // Konstruktor: gleicher Name wie die Klasse, kein Rückgabetyp
    public GameEngine(GameSettings settings)
    {
        this.settings = settings;     // Parameter im Feld speichern
        Ball = new Ball();
        PaddleLeft = new Paddle();
        PaddleRight = new Paddle();
        Reset();                      // alles in die Startposition
    }
}

// Hier läuft der Konstruktor:
var engine = new GameEngine(new GameSettings());
```
