# Betrieb auf einem Mac zu Hause

Die Seite hat eine öffentliche Adresse, zeigt ohne Login aber nur die Login-Seite. Konten legt nur an, wer am Mac sitzt.

```
Browser ──HTTPS──▶ Dienst mit öffentlicher Adresse ──▶ server/server.mjs auf 127.0.0.1:4680
```

Der Dienst davor muss HTTPS machen und die Adresse des Besuchers in `X-Forwarded-For` eintragen. In Frage kommen Tailscale Funnel und Caddy. Welcher es wird, ist noch offen.

## So ist die Seite geschützt

- Texte, Videos, Bilder und Spielstände liefert der Server erst nach dem Login aus.
- Das Login macht [Better Auth](https://better-auth.com). Passwörter liegen nur als scrypt-Hash in der Datenbank.
- Registrieren ist abgeschaltet. Von der Bibliothek sind nur Anmelden, Abmelden und «Passwort ändern» erreichbar.
- Nach acht Versuchen in 15 Minuten ist die Anmeldung für diese Adresse gesperrt.
- Der Server hört nur auf 127.0.0.1, ist also im WLAN nicht am Login vorbei erreichbar.
- Profilfotos zeichnet der Browser vor dem Hochladen neu, dabei fallen Ort und Kameradaten weg. Der Server nimmt nur JPEG bis 512 KB an.

## Einrichten

1. [Node.js LTS](https://nodejs.org) installieren.
2. Im Terminal, mit der öffentlichen Adresse:

   ```bash
   git clone -b mac-mini https://github.com/Gabriel-afk-cmd/learning_platform_c-.git ~/pong-quest
   cd ~/pong-quest
   bash mac/einrichten.sh https://adresse-der-seite
   bash mac/konto.sh neu <name>
   ```

   Das Startpasswort erscheint nur einmal. Die lernende Person ändert es nach dem ersten Login unter «Konto».
3. Systemeinstellungen: Ruhezustand verhindern und nach einem Stromausfall automatisch starten.

Nach einem Neustart läuft der Webserver erst, wenn sich jemand am Mac angemeldet hat.

## Alltag

| Aufgabe | Befehl |
| --- | --- |
| Neue Fassung holen | `bash mac/aktualisieren.sh` |
| Konten anzeigen | `bash mac/konto.sh liste` |
| Passwort vergessen | `bash mac/konto.sh passwort <name>` |
| Überall abmelden | `bash mac/konto.sh abmelden <name>` |
| Fehler suchen | `server.log` lesen |

Alles liegt in `~/Library/Application Support/PongQuest`. Der Ordner `data` enthält Konten, Fotos und Spielstände, dazu Sicherungen der Spielstände von den letzten 14 Lerntagen. Sichere ihn mit, zum Beispiel mit Time Machine, und lade ihn nie ins Repository.
