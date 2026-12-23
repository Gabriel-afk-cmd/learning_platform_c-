---
title: Klasse
tag: Bauplan
group: Klassen und Objekte
order: 3
short: Ein Bauplan. Er beschreibt, was ein Ding hat und kann.
scene:
  type: blueprint
  name: Paddle
  props:
    - PositionX
    - PositionY
    - Width
    - Height
  objects: []
analogy: "Wie ein Bauplan für einen Schläger: Er beschreibt, wie gross ein Schläger ist und wo er steht. Einen echten Schläger gibt es damit aber noch nicht."
merke: Eine Klasse pro Datei, Dateiname = Klassenname (<code>Paddle.cs</code>). Klassennamen beginnen mit einem Grossbuchstaben.
---

<p>Eine <b>Klasse</b> ist ein Bauplan. Sie beschreibt, welche Daten (Attribute, Properties) und welche Fähigkeiten (Methoden) etwas hat. Aus dem Bauplan allein entsteht aber noch nichts.</p>

```csharp
public class Paddle
{
    public double PositionX { get; set; }
    public double PositionY { get; set; }
    public double Width { get; set; } = 15;
    public double Height { get; set; } = 100;
}
```
