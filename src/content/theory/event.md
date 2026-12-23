---
title: Event
tag: Benachrichtigung
group: Für dein Projekt
order: 12
short: Eine Meldung an alle, die zuhören.
scene:
  type: flow
  nodes:
    - t: ViewModel
      sub: "meldet: neu!"
      c: vm
    - t: Event
      sub: OnStateChanged
      c: model
    - t: View
      sub: hört zu, zeichnet
      c: view
  active: 1
  labels: []
analogy: "Wie ein Newsletter: Wer sich anmeldet, bekommt eine Nachricht, sobald es etwas Neues gibt. Der Absender muss nicht wissen, wer alles angemeldet ist."
merke: <code>Action</code> steht für «eine Methode ohne Parameter und ohne Rückgabewert». <code>?.Invoke()</code> löst das Event nur aus, wenn jemand angemeldet ist – sonst gäbe es einen Fehler.
lines:
- c: public event Action? OnStateChanged;
  t: Hier kann man sich anmelden. Der Newsletter heisst OnStateChanged.
- c: Vm.OnStateChanged += Refresh;
  t: 'Anmelden: Ruf bei jeder Meldung meine Methode Refresh auf.'
- c: OnStateChanged?.Invoke();
  t: Abschicken, falls jemand angemeldet ist.
- c: Vm.OnStateChanged -= Refresh;
  t: Abmelden.
---

<p>Ein <b>Event</b> ist eine Meldung «Es ist etwas passiert». Andere Klassen können sich mit <code>+=</code> anmelden und werden dann benachrichtigt. Der Absender kennt die Empfänger nicht – genau das braucht MVVM: Das ViewModel kennt die View nicht.</p>

```csharp
// ViewModel: Event anbieten …
public event Action? OnStateChanged;

private void UpdateGameFrame()
{
    engine.CalculateNextStep();
    OnStateChanged?.Invoke();   // … und auslösen: «Es hat sich etwas geändert!»
}

// View (GameBoardComponent): anmelden und wieder abmelden
Vm.OnStateChanged += Refresh;   // anmelden
Vm.OnStateChanged -= Refresh;   // abmelden (in Dispose)
```
