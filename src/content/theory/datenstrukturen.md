---
title: Datenstrukturen
tag: Mehrere Werte
group: Grundlagen
order: 2.5
short: Behälter für viele Werte, zum Beispiel eine Liste.
scene:
  type: table
  head: [Behälter, Gut für]
  rows:
    - ["int[]", feste Anzahl Werte]
    - ["List<int>", wächst mit]
    - ["Dictionary<…>", Wert zu einem Namen finden]
    - ["HashSet<…>", jeden Wert nur einmal]
  hi: 1
analogy: "Ein Array ist ein Eierkarton mit festen Plätzen. Eine Liste ist ein Einkaufszettel, den du beliebig verlängerst. Ein Dictionary ist ein Telefonbuch: Name nachschlagen, Nummer finden."
merke: "Gezählt wird ab <b>0</b>. Das erste Element ist <code>liste[0]</code>, nicht <code>liste[1]</code>."
lines:
- c: List<int>
  t: Eine Liste, in die nur ganze Zahlen kommen.
- c: choices[0]
  t: Das erste Element. Gezählt wird ab 0.
- c: choices.Add(15);
  t: Hinten etwas anfügen.
- c: choices.Count
  t: Wie viele Elemente es sind.
---

Statt drei einzelner Variablen für 3, 5 und 10 Punkte nimmst du **einen** Behälter. Die Einstellungen in deinem Pong können daraus alle Schaltflächen erzeugen:

```csharp
List<int> choices = new() { 3, 5, 10 };
choices.Add(15);                    // hinten anfügen

foreach (int points in choices)     // einmal für jeden Wert
{
    Console.WriteLine($"Bis {points} Punkte spielen");
}

Dictionary<string, int> wins = new();
wins["Links"] = 2;                  // unter einem Namen ablegen
Console.WriteLine(wins["Links"]);   // 2
```

Dazu kommen **Stack** (das Letzte zuerst, wie ein Tellerstapel) und **Queue** (das Erste zuerst, wie eine Warteschlange). Für Pong brauchst du beide nicht.
