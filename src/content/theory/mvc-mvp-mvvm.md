---
title: MVC, MVP und MVVM
tag: Architektur
group: Architektur
order: 0
short: Drei Muster, die alle dasselbe wollen. Anzeige und Regeln sind getrennt.
scene:
  type: table
  head: [Muster, "Wer vermittelt?", Weg zurück zur Anzeige]
  rows:
    - [MVC, Controller, Controller wählt die View]
    - [MVP, Presenter, Presenter ruft die View auf]
    - [MVVM, ViewModel, View hört auf Meldungen]
  hi: 2
analogy: "Ein Restaurant: Die Küche (Model) kocht, der Gast sieht den Tisch (View). Die Muster unterscheiden sich nur darin, wie die Bedienung dazwischen arbeitet."
merke: "Bei MVVM kennt das ViewModel die View nicht. Es meldet nur «es gibt etwas Neues», und wer zuhört, zeichnet neu."
---

Alle drei Muster haben ein **Model** mit Daten und Regeln und eine **View** für die Anzeige. Verschieden ist nur der Teil in der Mitte:

- **MVC:** Der *Controller* nimmt eine Eingabe entgegen, fragt das Model und wählt die passende View aus. Das ist bei Webseiten üblich, die der Server Seite für Seite schickt.
- **MVP:** Der *Presenter* kennt die View und sagt ihr genau, was sie anzeigen soll.
- **MVVM:** Das *ViewModel* stellt Werte bereit. Die View liest sie und wird über Änderungen informiert.

Für dein Pong passt MVVM, weil sich die Werte 60-mal pro Sekunde ändern und Blazor die Werte aus dem ViewModel direkt in die Anzeige einsetzt:

```razor
<div class="ball" style="left:@(Vm.BallX)px"></div>
```
