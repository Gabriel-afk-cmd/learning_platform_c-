---
title: enum
tag: feste Auswahl
group: Für dein Projekt
order: 11
short: Eine feste Liste von erlaubten Werten.
scene:
  type: list
  title: Screen
  items:
    - Menu
    - Game
    - GameOver
    - Settings
    - Instructions
merke: Warum nicht einfach Text wie <code>"Menu"</code>? Ein Tippfehler wie <code>"Menue"</code> fällt erst beim Spielen auf. <code>Screen.Menue</code> dagegen meldet C# sofort als Fehler.
---

<p>Ein <b>enum</b> ist eine feste Liste von möglichen Werten. Eine Variable vom Typ enum kann nur einen dieser Werte haben.</p>

```csharp
public enum Screen
{
    Menu,
    Game,
    GameOver,
    Settings,
    Instructions
}

// Im ViewModel
public Screen CurrentScreen { get; private set; } = Screen.Menu;

// In PongPage.razor
@if (Vm.CurrentScreen == Screen.Menu)
{
    <MenuComponent Vm="Vm" />
}
```
