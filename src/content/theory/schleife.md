---
title: Schleifen
tag: Wiederholen
group: Grundlagen
order: 2.7
short: Code, der mehrmals läuft.
scene:
  type: court
  ball: [560, 240]
  ghost: [[120, 240], [230, 240], [340, 240], [450, 240]]
analogy: "Wie Runden auf der Rennbahn: Du läufst denselben Weg, bis die Anzahl stimmt."
merke: "Hast du eine Liste, nimm <code>foreach</code>. Willst du etwas eine bestimmte Anzahl Mal tun, nimm <code>for</code>."
lines:
  - { c: "foreach (int points in choices)", t: "Für jede Zahl in der Liste choices. In dieser Runde heisst sie points." }
  - { c: "int i = 0", t: "Der Zähler i beginnt bei 0." }
  - { c: "i < 10", t: "Mach weiter, solange i kleiner als 10 ist." }
  - { c: "i++", t: "Zähl nach jeder Runde eins dazu." }
---

Es gibt zwei Schleifen, die du oft brauchst:

```csharp
List<int> choices = new() { 3, 5, 10 };

// einmal für jeden Wert
foreach (int points in choices)
{
    Console.WriteLine(points);
}

// genau zehnmal, i ist 0, 1, 2 … 9
for (int i = 0; i < 10; i++)
{
    Console.WriteLine(i);
}
```

Im Pong brauchst du `foreach`, um für jede wählbare Punktzahl eine Schaltfläche zu zeichnen.
