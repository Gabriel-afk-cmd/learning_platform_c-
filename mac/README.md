# Betrieb auf einem Mac zu Hause

Die Seite ist nur im privaten Tailscale-Netz erreichbar. Es braucht keine Domain, keine Freigabe am Router und kein Geld.

```
Laptop mit Tailscale ──verschlüsselt──▶ Mac mini: Tailscale Serve (HTTPS) ──▶ server.mjs auf 127.0.0.1:4680
```

Vier Sperren liegen hintereinander:

1. Nur Konten, mit denen der Mac geteilt wurde, sehen ihn überhaupt.
2. Die [Zugriffsregeln](zugriffsregeln.hujson) lassen sie nur auf Port 443. **Ohne diese Regeln wären je nach Voreinstellung auch andere Dienste des Macs offen**, etwa SSH.
3. Der Webserver prüft bei jeder Anfrage das Tailscale-Konto gegen die Liste `erlaubt.txt`. Tailscale setzt den Namen selbst und entfernt gefälschte Angaben.
4. Der Webserver hört nur auf 127.0.0.1, ist also auch im WLAN nicht direkt erreichbar.

## Einrichten

1. Tailscale als [Standalone-App](https://tailscale.com/download/mac) installieren und anmelden. Nicht zusätzlich die Version aus dem App Store.
2. [Node.js LTS](https://nodejs.org) installieren.
3. In der [Adminkonsole](https://login.tailscale.com/admin/acls) den Inhalt von `zugriffsregeln.hujson` einsetzen. Hast du dort schon eigene Regeln, ergänze sie, statt sie zu ersetzen.
4. Im Terminal, mit den Tailscale-Konten, die hinein dürfen:

   ```bash
   git clone -b mac-mini https://github.com/Gabriel-afk-cmd/learning_platform_c-.git ~/pong-quest
   cd ~/pong-quest
   bash mac/einrichten.sh dein@konto.ch lernende@konto.ch
   ```

   Beim ersten Mal kann Tailscale einen Link zeigen, um HTTPS einzuschalten. Dabei wird der Gerätename in ein öffentliches Zertifikatsverzeichnis eingetragen: Gib dem Mac in Tailscale vorher einen neutralen Namen.
5. In der [Geräteliste](https://login.tailscale.com/admin/machines) beim Mac «Share» wählen und den Link nur der lernenden Person schicken. Sie installiert Tailscale, meldet sich mit ihrem eigenen Konto an und nimmt die Einladung an.
6. Systemeinstellungen: Ruhezustand verhindern, nach einem Stromausfall automatisch starten, Tailscale bei der Anmeldung öffnen.

Nach einem Neustart läuft alles erst, wenn sich jemand am Mac angemeldet hat.

## Alltag

| Aufgabe | Befehl |
| --- | --- |
| Neue Fassung holen | `bash mac/aktualisieren.sh` |
| Konto freigeben oder sperren | `erlaubt.txt` ändern, gilt sofort |
| Zugriff ganz abstellen | `tailscale serve reset` |
| Fehler suchen | `server.log` lesen |

Alles liegt in `~/Library/Application Support/PongQuest`. Spielstände stehen unter `data`, dazu Sicherungen der letzten 14 Lerntage.

**Nie `tailscale funnel` verwenden.** Das macht die Adresse öffentlich. Der Webserver würde zwar auch dann niemanden hineinlassen, aber die Sperren 1 und 2 fallen weg.
