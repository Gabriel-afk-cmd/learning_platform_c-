# Pong Quest

Eine Lernplattform auf Deutsch: In sechs Welten und 26 Aufgaben entsteht ein Pong mit Blazor, C# und MVVM. Den Rahmen bildet ein Auftrag mit acht Zielen: MVVM verstehen, die Architektur planen und das Spiel umsetzen. Die Aufgabenseite passt neben den Editor: Sie zeigt immer nur einen Schritt, Hilfe kommt in Stufen, und die Lösung steht zuletzt. Jede Aufgabe baut ein neues Teil in das Spiel auf der Seite «Mein Pong» ein. Die Startseite ist eine Inselkarte. Jede der sechs Welten endet mit einer Bossrunde, die alles nochmals abfragt und die nächste Brücke öffnet.

Auf GitHub Pages gibt es keinen Server und kein Login: Der Fortschritt liegt nur im Browser der lernenden Person. Auf dem eigenen Server (siehe `mac/README.md`) gehört er zum Konto und wird dort automatisch gespeichert.

## Starten

Du brauchst Node.js 22.23.4 oder neuer.

```powershell
npm install
npm run dev      # Vorschau mit Live-Aktualisierung
npm test         # Tests
npm run build    # fertige Seite im Ordner dist
```

## Video zu einer Aufgabe hinzufügen

1. Speichere das Video als `public/videos/<Aufgabe>.mp4`, zum Beispiel `2-3.mp4` für die Aufgabe in `src/content/courses/pong/2-3.yaml`. Die Nummern sind nur Namen, die Reihenfolge steht in `src/lib/worlds.ts`.
2. Optional: ein Vorschaubild `2-3.jpg` und Untertitel `2-3.vtt` daneben legen.
3. Pushen. Die Seite findet das Video beim Bauen von selbst. Es erscheint in der Aufgabe unter «Schauen», als Knopf beim Bauen, auf der Karte beim Punkt der Aufgabe und im Kino. Titel und Themen fürs Kino stehen in `src/content/videos.yaml`. Fehlt das Video noch, steht es dort unter «Kommt noch».

Ob es ein Kino für alle Inseln oder eines pro Insel gibt, bestimmt `CINEMA` in `src/config.ts`. Mit `PUBLIC_KINO_TEST=1` gebaut, lässt sich auf der Karte umschalten.

GitHub nimmt keine Dateien über 100 MB an, und die ganze Seite darf höchstens 1 GB gross sein.

## Musik und Geräusche

Der Ordner `public/ton` ist absichtlich nicht im Repository: ElevenLabs erlaubt die Geräusche im Spiel, aber nicht als einzelne Dateien zum Herunterladen. Leg ihn vor dem Bauen von Hand an, mit `ton.json`, `effekte.mp3`, `karte.mp3`, `boss.mp3`, `aufgabe.mp3` und `meer.mp3`. Eigene Stücke für eine Welt heissen `karte-3.mp3`, `aufgabe-3.mp3` und `boss-3.mp3` und stehen auch in `ton.json`. Ohne sie läuft das Stück ohne Nummer. Fehlt der Ordner, piepst das Spiel nur, und die Musik bleibt aus.

Geräusche spielt `play('richtig')` aus `src/lib/sound.ts`. Welche Seite Musik hat, steht bei `<Base music="karte">`.

## Inhalte ändern

| Ordner | Inhalt |
| --- | --- |
| `src/content/courses/pong/` | eine Datei pro Aufgabe: Schritte, Bilder, Test |
| `src/content/bosses/` | Fragen der Bossrunden, eine Datei pro Welt |
| `src/lib/worlds.ts` | Welten mit Ziel und Tipp, Reihenfolge der Aufgaben, Platz auf der Karte |
| `src/content/theory/` | eine Datei pro Theorie-Thema |
| `src/content/auftrag.yaml` | Ziele des Auftrags und die Aufgaben, die dazu gehören |
| `src/content/resources.yaml` | Links zum Nachlesen, je mit passendem Theorie-Thema |
| `src/content/quizzes/` | freie Übungen |
| `src/content/glossary.yaml` | Begriffe |
| `src/config.ts` | Name der Plattform |

Ein Schritt einer Aufgabe hat `do` (Titel), `text`, `topics` (Themen zum Nachlesen), `tips` (Hilfe in Stufen), `code` oder `answer` (Lösung) und `check` (woran man merkt, dass es stimmt). `how` sagt, wohin der Code gehört. Alle Felder stehen in `src/content.config.ts`.

Bei Testfragen steht `ok: true` bei der richtigen Antwort. Die Seite verschiebt die Reihenfolge selbst. Ein Theorie-Thema mit `lab` bekommt eine Übung mit Vorschau. Trag seine id dann auch in `LAB_TOPICS` in `src/lib/progress.ts` ein. Die Bildtypen für `scene` stehen in `src/lib/scenes.ts`.

## Aufbau

- `src/lib/progress.ts`: Punkte, Abzeichen, Lerntage und Spielteile, ohne Anzeige
- `src/lib/game.ts`: Regeln des Spiels auf «Mein Pong»
- `src/lib/paint.ts`: Aussehen des Spiels und seiner Teile
- `tools/karte.py`: zeichnet die Bilder der Inselkarte neu (`python tools/karte.py`, braucht Pillow)
- `tools/loesungen.py`: baut das Pong aus allen Lösungen im Kurs und kompiliert nach jedem Schritt (`python tools/loesungen.py <leerer Ordner>`, braucht PyYAML und das .NET SDK). Nach jeder Änderung an einer Lösung ausführen.
- `src/lib/hero-art.ts`: die eigene Figur mit allen Frisuren, Kleidern, Hüten, Farben und dem Schmuck. Ein neuer Eintrag erscheint von selbst in der Garderobe.
- `src/lib/pet-art.ts`: die Pixelbilder des Haustiers, seine Fellfarben und Fundstücke
- `src/lib/pet.ts`: Reaktionen und Sprüche des Haustiers, Platz auf der Karte. Name, Fell und Fische liegen beim Fortschritt.
- `src/lib/store.ts`: einzige Stelle, die den Fortschritt liest und speichert
- `src/lib/sync.ts`: Abgleich mit dem eigenen Server, nur mit `PUBLIC_SYNC=1` gebaut
- `server/server.mjs`: Webserver für den Betrieb zu Hause, mit Login, Fotos und Spielständen (eigene Pakete, Tests mit `npm test` im Ordner `server`)
- `src/components/experiments/`: Experimente unter «Schauen»
- `src/scripts/workspace.ts`: Ablauf der Aufgabenseite
- `src/components/`: interaktive Teile in React
- `src/pages/`: Seiten in Astro

## Veröffentlichen

**GitHub Pages:** In den Repository-Einstellungen unter «Pages» als Quelle «GitHub Actions» wählen. Danach baut und veröffentlicht `.github/workflows/deploy.yml` die Seite bei jedem Push auf `main`.

**Mac mini zu Hause, mit Login:** Anleitung in [mac/README.md](mac/README.md).

**Anderer Server:** `npm run build` ausführen und den Inhalt von `dist` auf einen beliebigen Webserver kopieren. Liegt die Seite in einem Unterordner, vorher `BASE_PATH` setzen, in PowerShell: `$env:BASE_PATH="/ordner"`.
