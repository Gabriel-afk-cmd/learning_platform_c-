---
title: Konstante (const)
tag: fester Wert
group: Was in einer Klasse steckt
order: 8
short: Ein Wert, der nie ändert.
scene:
  type: court
  marks:
    - x: 400
      y: 45
      t: FieldWidth = 800
    - x: 630
      y: 260
      t: FieldHeight = 500
merke: "Konstanten statt «magischer Zahlen»: <code>GameSettings.FieldHeight</code> versteht man sofort, eine nackte <code>500</code> nicht. Und ändern musst du sie nur an einer Stelle."
---

<p>Eine <b>Konstante</b> hat einen festen Wert, der sich nie ändert. Sie gehört zur Klasse selbst, nicht zu einem einzelnen Objekt. Darum greifst du über den <b>Klassennamen</b> darauf zu – ohne <code>new</code>.</p>

```csharp
public class GameSettings
{
    public const double FieldWidth = 800;    // fest
    public const double FieldHeight = 500;
    public int MaxScore { get; set; } = 5;   // änderbar → braucht ein Objekt
}

double w = GameSettings.FieldWidth;    // über den Klassennamen

var settings = new GameSettings();
int max = settings.MaxScore;        // über ein Objekt
```
