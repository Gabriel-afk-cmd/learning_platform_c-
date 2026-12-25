#!/bin/bash
# Richtet die Lernplattform auf dem Mac ein. Kann gefahrlos nochmals laufen, Konten bleiben erhalten.
#   bash mac/einrichten.sh https://adresse-der-seite
set -euo pipefail
source "$(dirname "$0")/gemeinsam.sh"

[ "$(uname)" = Darwin ] || fehler "Dieses Skript ist für macOS."
[ "$(id -u)" != 0 ] || fehler "Bitte ohne sudo starten."
brauche_node

mkdir -p "$APP" "$HOME/Library/LaunchAgents"
chmod 700 "$APP"
if [ $# -gt 0 ]; then
  case "$1" in https://*) ;; *) fehler "Die Adresse muss mit https:// beginnen." ;; esac
  printf '%s\n' "$1" > "$APP/adresse.txt"
fi
[ -s "$APP/adresse.txt" ] || fehler "Gib die öffentliche Adresse an: bash mac/einrichten.sh https://adresse-der-seite"

seite_bauen

cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key><array><string>$(command -v node)</string><string>$APP/server/server.mjs</string></array>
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
echo "Fertig. Konto anlegen: bash mac/konto.sh neu <name>"
