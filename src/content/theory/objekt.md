---
title: Objekt (Instanz)
tag: gebautes Exemplar
group: Klassen und Objekte
order: 4
short: Ein echtes Exemplar, gebaut nach dem Plan.
scene:
  type: blueprint
  name: Paddle
  props:
    - PositionX
    - Width
  objects:
    - t: left
      v: PositionX = 20
      c: view
    - t: right
      v: PositionX = 765
      c: model
analogy: "Aus dem Bauplan «Paddle» baust du zwei Schläger: links und rechts. Gleicher Bauplan, aber jeder steht an einem anderen Ort."
merke: "Klasse = Bauplan, Objekt = gebautes Ding. Der Punkt <code>.</code> heisst: «von diesem Objekt»."
lines:
- c: Paddle left
  t: Eine Variable namens left. Hinein passt ein Schläger.
- c: = new Paddle();
  t: Baue einen neuen Schläger nach dem Plan.
- c: left.PositionX = 20;
  t: Nimm von left die PositionX und setze sie auf 20.
---

<p>Ein <b>Objekt</b> ist ein echtes Exemplar, das nach dem Bauplan gebaut wird. Du erstellst es mit <code>new</code>. Aus einer Klasse kannst du beliebig viele Objekte machen – jedes hat seine eigenen Werte. «Instanz» ist nur ein anderes Wort für Objekt.</p>

```csharp
Paddle left  = new Paddle();   // Objekt 1
Paddle right = new Paddle();   // Objekt 2 – gleicher Bauplan

left.PositionX  = 20;          // jedes Objekt hat eigene Werte
right.PositionX = 765;

double x = left.PositionX;     // mit dem Punkt zugreifen → 20
```
