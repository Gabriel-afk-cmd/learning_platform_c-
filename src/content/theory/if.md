---
title: Bedingungen mit if und else
tag: Entscheidungen
group: Grundlagen
order: 2
short: Code, der nur läuft, wenn etwas stimmt.
scene:
  type: branch
  cond: Ball an der Wand?
  yes: SpeedY umdrehen
  no: weiterfliegen
merke: <code>=</code> setzt einen Wert, <code>==</code> vergleicht zwei Werte. Das zu verwechseln ist einer der häufigsten Anfängerfehler.
lines:
- c: if ( … )
  t: In den runden Klammern steht die Frage. Die Antwort ist immer ja oder nein.
- c: Ball.PositionY <= 0
  t: Ist der Ball am oberen Rand oder darüber?
- c: '||'
  t: oder
- c: Ball.SpeedY = -Ball.SpeedY;
  t: Aus 2 wird −2. Das läuft nur bei Ja.
---

<p>Mit <code>if</code> läuft Code nur, wenn eine Bedingung zutrifft. <code>else</code> ist der Fall «sonst». Im Pong brauchst du das für jede Regel: Wand getroffen? Tor? Sieg?</p>

<table class="mini"><tr><th>Zeichen</th><th>Bedeutung</th></tr><tr><td><code>==</code> · <code>!=</code></td><td>gleich · ungleich</td></tr><tr><td><code>&lt;</code> · <code>&gt;</code> · <code>&lt;=</code> · <code>&gt;=</code></td><td>kleiner · grösser · kleiner oder gleich · grösser oder gleich</td></tr><tr><td><code>&amp;&amp;</code></td><td>und – beides muss stimmen</td></tr><tr><td><code>||</code></td><td>oder – eines reicht</td></tr><tr><td><code>!</code></td><td>nicht – dreht true und false um</td></tr></table>

```csharp
// Ball oben ODER unten an der Wand?
if (Ball.PositionY <= 0 || Ball.PositionY + Ball.Height >= GameSettings.FieldHeight)
{
    Ball.SpeedY = -Ball.SpeedY;   // Richtung umdrehen
}

// Hat links gewonnen?
if (ScoreLeft >= Settings.MaxScore)
{
    IsGameOver = true;
}
else
{
    // weiterspielen
}
```
