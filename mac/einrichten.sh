#!/bin/bash
# Richtet die Lernplattform auf dem Mac ein. Kann gefahrlos nochmals laufen.
#   bash mac/einrichten.sh dein@konto.ch lernende@konto.ch
set -euo pipefail
source "$(dirname "$0")/gemeinsam.sh"

[ "$(uname)" = Darwin ] || fehler "Dieses Skript ist für macOS."
[ "$(id -u)" != 0 ] || fehler "Bitte ohne sudo starten."
brauche_node

TS="$(command -v tailscale || true)"
[ -n "$TS" ] || TS="/Applications/Tailscale.app/Contents/MacOS/Tailscale"
[ -x "$TS" ] || fehler "Tailscale fehlt. Installiere es von https://tailscale.com/download/mac und melde dich an."
"$TS" status >/dev/null || fehler "Tailscale ist nicht verbunden. Öffne die App und melde dich an."

mkdir -p "$APP" "$HOME/Library/LaunchAgents"
chmod 700 "$APP"
if [ $# -gt 0 ]; then
  for konto in "$@"; do case "$konto" in *@*) ;; *) fehler "«${konto}» ist kein Tailscale-Konto (name@anbieter)." ;; esac; done
  printf '%s\n' "$@" > "$APP/erlaubt.txt"
fi
[ -s "$APP/erlaubt.txt" ] || fehler "Gib die erlaubten Tailscale-Konten an: bash mac/einrichten.sh dein@konto.ch lernende@konto.ch"
chmod 600 "$APP/erlaubt.txt"

seite_bauen

cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key><array><string>$(command -v node)</string><string>$APP/server.mjs</string></array>
  <key>EnvironmentVariables</key><dict><key>PONG_HOME</key><string>$APP</string><key>PORT</key><string>$PORT</string></dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>StandardOutPath</key><string>$APP/server.log</string>
  <key>StandardErrorPath</key><string>$APP/server.log</string>
</dict></plist>
EOF
plutil -lint "$PLIST" >/dev/null
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
sleep 1
launchctl bootstrap "gui/$(id -u)" "$PLIST"
server_pruefen

# Andere Freigaben auf diesem Mac nicht überschreiben.
BELEGT="$("$TS" serve status 2>/dev/null || true)"
case "$BELEGT" in
  ""|*"No serve config"*|*"127.0.0.1:$PORT"*) "$TS" serve --bg "$PORT" ;;
  *) echo "$BELEGT"; fehler "Tailscale Serve gibt hier schon etwas anderes frei. Es wurde nichts geändert." ;;
esac
"$TS" serve status
echo "Fertig. Teste die Adresse oben jetzt mit einem erlaubten Konto."
