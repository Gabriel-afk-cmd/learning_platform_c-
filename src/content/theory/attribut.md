---
title: Attribut (Feld)
tag: Daten im Objekt
group: Was in einer Klasse steckt
order: 6
short: Ein Wert, der zu einem Objekt gehört.
scene:
  type: uml
  boxes:
    - name: PongViewModel
      attrs:
        - "- engine: GameEngine"
        - "- timer: Timer"
      methods:
        - + StartGame()
      c: vm
      hi: attrs
  labels: []
warn: "<b>Nicht verwechseln:</b> In C# gibt es auch «Attribute» in eckigen Klammern, z. B. <code>[Parameter]</code>. Das sind Etiketten für Blazor oder den Compiler – mit UML-Attributen haben sie nichts zu tun. <code>[Parameter]</code> sagt Blazor: «Dieser Wert wird von der übergeordneten Komponente übergeben.»"
merke: "<code>readonly</code> heisst: Nach dem Konstruktor kann das Feld nicht mehr auf ein anderes Objekt zeigen. Private Felder schreibt man klein: <code>engine</code>, <code>timer</code>."
---

<p>Ein <b>Feld</b> ist eine Variable, die zu einem Objekt gehört und seinen Zustand speichert. Im UML-Diagramm heisst das <b>Attribut</b>. Felder sind meistens <code>private</code>: Nur die Klasse selbst benutzt sie.</p>

```csharp
public class PongViewModel
{
    // Felder: nur für den internen Gebrauch
    private readonly GameEngine engine = new GameEngine();
    private System.Timers.Timer? timer;   // ? heisst: darf auch leer (null) sein
}
```
