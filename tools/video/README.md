# Lernvideos bauen

Ein Lernvideo ist eine Datei `filme/<Aufgabe>.js` (Sprechtext und Szenen) plus eine Stimme von ElevenLabs. Vorlage: `filme/0-1.js`.

1. `filme/<Aufgabe>.js` schreiben. `t` ist der Untertitel, `s` der gesprochene Text, falls er anders lautet («dot net run»). «C Sharp» und ß statt ss macht das Werkzeug selbst. `pause` hält nach der Zeile zusätzlich an.
2. `node tools/video/film.mjs text <Aufgabe>` gibt den Sprechtext aus. Damit eine einzige Aufnahme machen: Stimme «Lukas Brandt» (`pzRegoXBZ4b8y5gN3hCp`), Modell `eleven_multilingual_v2`. Die Pausen von 1.5 s müssen drinbleiben, daran erkennt das Werkzeug die Zeilen.
3. Aufnahme als `$VIDEO_ORDNER/<Aufgabe>/stimme.mp3` ablegen (Standard: `/mnt/project-files/videos`), nicht im Repo.
4. `film.mjs ton <Aufgabe>`: Zeitplan und Tonspur.
5. `film.mjs bogen <Aufgabe>`: Übersicht mit allen Szenen. Hier Fehler suchen, bevor gerechnet wird. `film.mjs bild <Aufgabe> <Sekunde>` zeigt ein Bild gross.
6. `film.mjs rendern <Aufgabe>`: `public/videos/<Aufgabe>.mp4` und `.jpg`. Nach Änderungen werden nur die betroffenen Szenen neu gerechnet.

Zeiten in einer Szene: `auf(1, 0.5)` läuft ab dem Anfang der Zeile 1 in 0.5 s von 0 bis 1, `auf(1.3)` beginnt nach 30 % der Zeile, `auf([1, 2])` mit ihrem zweiten Satz. Die Zeichenbefehle stehen in `buehne.js`.

Braucht ffmpeg und Playwright mit Chromium. Zwischenstände liegen in `tools/video/.bau/`.
