---
title: namespace und using
tag: Ordnung
group: Für dein Projekt
order: 14
short: Der Familienname deiner Klassen.
scene:
  type: tree
  root: Pong
  items:
    - t: Models
      kids:
        - Ball
        - Paddle
        - GameEngine
      c: model
    - t: ViewModels
      kids:
        - PongViewModel
      c: vm
    - t: Components
      kids:
        - GameBoardComponent
      c: view
warn: <b>Tipp für Blazor:</b> Trag <code>@using Pong.Models</code> und <code>@using Pong.ViewModels</code> einmal in <code>Components/_Imports.razor</code> ein – dann gilt es für alle .razor-Dateien.
merke: Die <code>using</code>-Zeilen zeigen dir sofort, wer wen kennt. Steht im Model <code>using Microsoft.AspNetCore…</code>, kennt es Blazor – das verletzt MVVM.
---

<p>Ein <b>namespace</b> ist wie ein Familienname für Klassen – meistens passend zum Ordner. Mit <b>using</b> sagst du: «Ich will Klassen aus diesem namespace benutzen.»</p>

```csharp
// Models/Ball.cs
namespace Pong.Models;

public class Ball { /* ... */ }

// ViewModels/PongViewModel.cs
using Pong.Models;            // jetzt kennt das ViewModel Ball, GameEngine usw.

namespace Pong.ViewModels;

public class PongViewModel { /* ... */ }
```
