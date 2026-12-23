---
title: UML → C# übersetzen
tag: Klassendiagramm
group: Vom UML-Diagramm zum Code
order: 15
short: Ein Kasten im Diagramm wird zu einer Klasse im Code.
scene:
  type: uml
  boxes:
    - name: GameEngine
      attrs:
        - "- settings: GameSettings"
        - "+ ScoreLeft: int"
        - "+ IsGameOver: bool"
      methods:
        - "+ ResetBall(): void"
        - "+ HasWinner(): bool"
      c: model
  labels: []
merke: "Der wichtigste Unterschied: In UML steht der Typ <b>hinten</b> (<code>ScoreLeft: int</code>), in C# <b>vorne</b> (<code>int ScoreLeft</code>)."
---

<p>Ein Kasten im Klassendiagramm hat drei Teile: <b>Name</b>, <b>Attribute</b> und <b>Methoden</b>. Jeder Teil hat eine feste Entsprechung in C#.</p>

<table class="mini"><tr><th>UML</th><th>C#</th><th>Beispiel</th></tr><tr><td><code>+</code></td><td><code>public</code></td><td><code>+ ScoreLeft</code> → <code>public int ScoreLeft</code></td></tr><tr><td><code>-</code></td><td><code>private</code></td><td><code>- settings</code> → <code>private … settings</code></td></tr><tr><td><code>name: Typ</code></td><td><code>Typ name</code></td><td><code>ScoreLeft: int</code> → <code>int ScoreLeft</code></td></tr><tr><td><code>methode(p: Typ): Rückgabe</code></td><td><code>Rückgabe Methode(Typ p)</code></td><td><code>HasWinner(): bool</code> → <code>bool HasWinner()</code></td></tr><tr><td>Pfeil A → B</td><td>A hat ein Feld vom Typ B</td><td>PongViewModel → GameEngine: <code>private GameEngine engine</code></td></tr><tr><td>gestrichelt, Dreieck ▷</td><td><code>: Interface</code></td><td><code>class PongViewModel : IDisposable</code></td></tr><tr><td>unterstrichen</td><td><code>static</code> / <code>const</code></td><td><code>FieldWidth</code> → <code>public const double FieldWidth</code></td></tr></table>

```csharp
public class GameEngine
{
    private readonly GameSettings settings;
    public int ScoreLeft { get; private set; }
    public bool IsGameOver { get; private set; }

    public GameEngine(GameSettings settings)
    {
        this.settings = settings;
    }

    public void ResetBall() { /* ... */ }

    public bool HasWinner()
    {
        return ScoreLeft >= settings.MaxScore;
    }
}
```
