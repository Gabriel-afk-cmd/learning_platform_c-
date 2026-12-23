---
title: Interface (z. B. IDisposable)
tag: Versprechen
group: Für dein Projekt
order: 13
short: "Ein Versprechen: Diese Methoden gibt es."
scene:
  type: uml
  boxes:
    - name: PongViewModel
      attrs: []
      methods:
        - + Dispose()
      c: vm
    - name: IDisposable
      attrs: []
      methods:
        - + Dispose()
      c: view
  labels:
    - verspricht
merke: Interface-Namen beginnen in C# mit einem grossen <code>I</code>. Im UML-Diagramm zeichnest du einen gestrichelten Pfeil mit leerem Dreieck zum Interface.
---

<p>Ein <b>Interface</b> ist ein Versprechen: «Diese Klasse hat bestimmte Methoden.» <code>IDisposable</code> verspricht eine Methode <code>Dispose()</code> zum Aufräumen. Blazor ruft sie automatisch auf, wenn eine Komponente verschwindet – z. B. beim Wechsel vom Spiel ins Menü.</p>

```csharp
// In einer normalen C#-Klasse: nach dem Doppelpunkt
public class PongViewModel : IDisposable
{
    private System.Timers.Timer? timer;

    public void Dispose()
    {
        timer?.Dispose();   // Timer stoppen und freigeben
    }
}

// In einer .razor-Datei: mit @implements
@implements IDisposable

@code {
    public void Dispose() => Vm.OnStateChanged -= Refresh;
}
```
