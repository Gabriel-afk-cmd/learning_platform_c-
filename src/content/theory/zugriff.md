---
title: public und private
tag: Wer darf was?
group: Was in einer Klasse steckt
order: 10
short: Legt fest, wer etwas benutzen darf.
scene:
  type: table
  head:
    - ""
    - eigene Klasse
    - andere Klassen
  rows:
    - - public
      - ja
      - ja
    - - private
      - ja
      - nein
  hi: 1
merke: Im UML-Diagramm schreibst du <code>+</code> für public und <code>-</code> für private.
---

<p><code>public</code> heisst: Alle Klassen dürfen es benutzen. <code>private</code> heisst: nur die eigene Klasse. Faustregel: so privat wie möglich, so öffentlich wie nötig.</p>

```csharp
public class PongViewModel
{
    private readonly GameEngine engine = new GameEngine();
    // → Die View soll die Engine nicht direkt anfassen.

    public void StartGame(bool twoPlayers) { /* ... */ }
    // → Die View darf ein Spiel starten.

    private void UpdateGameFrame() { /* ... */ }
    // → Nur der eigene Timer ruft das auf.
}
```
