---
title: Methode
tag: Fähigkeit
group: Was in einer Klasse steckt
order: 9
short: Eine Fähigkeit, die du mit ihrem Namen aufrufst.
scene:
  type: flow
  nodes:
    - t: Eingabe
      sub: Spieler 1, hoch
      c: view
    - t: Methode
      sub: SetPaddleDirection
      c: vm
    - t: Wirkung
      sub: Schläger fährt hoch
      c: model
  active: 1
  labels: []
merke: "Methodennamen beginnen mit einem Verb und einem Grossbuchstaben: <code>StartGame()</code>, <code>ResetBall()</code>. Eine Methode sollte genau eine Sache tun."
lines:
- c: public
  t: Auch andere Klassen dürfen sie aufrufen.
- c: void
  t: Sie gibt nichts zurück.
- c: ResetBall
  t: So heisst sie. Mit diesem Namen rufst du sie auf.
- c: ()
  t: Hier stünden die Werte, die sie braucht. Diese braucht keine.
- c: return …;
  t: 'Bei einer Methode mit Antwort: Das ist die Antwort.'
---

<p>Eine <b>Methode</b> ist eine Fähigkeit des Objekts: ein Block Code mit Namen, den du aufrufen kannst. Sie kann <b>Parameter</b> bekommen (Eingabe) und einen <b>Rückgabewert</b> liefern (Ausgabe). <code>void</code> heisst: gibt nichts zurück.</p>

```csharp
// void: tut etwas, gibt nichts zurück
public void ResetBall()
{
    Ball.PositionX = (GameSettings.FieldWidth - Ball.Width) / 2;
    Ball.PositionY = (GameSettings.FieldHeight - Ball.Height) / 2;
}

// bool: gibt true oder false zurück
public bool HasWinner()
{
    return ScoreLeft >= Settings.MaxScore || ScoreRight >= Settings.MaxScore;
}

// Mit Parametern: Spieler und Richtung kommen von aussen
public void SetPaddleDirection(int player, int direction)
{
    // ...
}

// Aufrufen
ResetBall();
if (HasWinner()) { IsGameOver = true; }
Vm.SetPaddleDirection(1, -1);
```
