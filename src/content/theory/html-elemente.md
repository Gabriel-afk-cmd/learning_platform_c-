---
title: HTML-Elemente
tag: Bausteine
group: HTML, CSS und Browser
order: 16
short: Die Bausteine, aus denen jede Webseite besteht.
scene:
  type: code
  file: Ein Element
  lines:
    - "<h1>Pong</h1>"
    - "<p>Wer zuerst 5 Punkte hat, gewinnt.</p>"
    - "<button>Start</button>"
  hi: [0]
analogy: "Wie beschriftete Schachteln: Das Start-Tag öffnet die Schachtel und sagt, was darin ist. Das End-Tag schliesst sie. In einer Schachtel können weitere Schachteln liegen."
merke: "Was du zuletzt öffnest, schliesst du zuerst: <code>&lt;p&gt;&lt;b&gt;Tor!&lt;/b&gt;&lt;/p&gt;</code>."
lab:
  task: Baue das Menü von Pong mit einem Titel, einem Satz und zwei Schaltflächen.
  start: |
    <h1>Pong</h1>

  checks:
    - { t: "Ein Absatz <code>&lt;p&gt;</code> mit Text", sel: "p:not(:empty)" }
    - { t: "Zwei <code>&lt;button&gt;</code> mit Text", sel: "button:not(:empty)", count: 2 }
  solution: |
    <h1>Pong</h1>
    <p>Wer spielt?</p>
    <button>1 Spieler</button>
    <button>2 Spieler</button>
---

Ein **Element** besteht aus Start-Tag, Inhalt und End-Tag. Das End-Tag hat einen Schrägstrich. **Attribute** geben Zusatzangaben und stehen im Start-Tag:

```html
<a href="/pong">Zum Spiel</a>
<!-- href ist das Attribut, "/pong" sein Wert -->
```

Einige Elemente haben keinen Inhalt und darum kein End-Tag, zum Beispiel `<br>` für einen Zeilenumbruch oder `<img>` für ein Bild.

Deine `.razor`-Dateien sind HTML mit etwas C#. Alles, was du hier lernst, brauchst du dort direkt.
