---
title: HTTP-Statuscodes
tag: Antwort des Servers
group: HTML, CSS und Browser
order: 25
short: Eine Zahl, die sagt, ob eine Anfrage geklappt hat.
scene:
  type: table
  head: [Code, Bedeutung]
  rows:
    - ["200", alles in Ordnung]
    - ["301", ist umgezogen]
    - ["404", nicht gefunden]
    - ["500", Fehler im Programm]
  hi: 2
analogy: "Wie ein Brief: 200 heisst «angekommen», 301 «Adresse geändert», 404 «Empfänger unbekannt», 500 «Brand in der Poststelle»."
merke: "Beginnt der Code mit 4, stimmt etwas an der Anfrage nicht. Beginnt er mit 5, liegt das Problem beim Server."
---

Dein Browser schickt eine **Anfrage**, und der Server antwortet mit Inhalt und **Statuscode**. Die erste Ziffer verrät die Art:

- **2xx:** hat geklappt
- **3xx:** Umleitung an eine andere Adresse
- **4xx:** Fehler in der Anfrage, zum Beispiel ein Tippfehler in der Adresse
- **5xx:** Fehler auf dem Server

**So hilft dir das bei Pong:** Bekommst du bei `/pong` einen 404, schau in `PongPage.razor` nach, ob oben `@page "/pong"` steht. Bei einem 500 steht die genaue Meldung im Terminal, in dem `dotnet run` läuft.

**Probier es aus:** Drücke `F12`, wähle «Netzwerk» und lade die Seite neu. In der Spalte «Status» siehst du die Codes.
