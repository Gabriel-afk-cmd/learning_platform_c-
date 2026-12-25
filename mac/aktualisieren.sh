#!/bin/bash
# Holt die neuste Fassung und tauscht die Seite aus: bash mac/aktualisieren.sh
# Schlägt etwas fehl, läuft die bisherige Fassung weiter. Konten und Spielstände bleiben erhalten.
set -euo pipefail
source "$(dirname "$0")/gemeinsam.sh"
brauche_node
[ -s "$APP/adresse.txt" ] || fehler "Zuerst einrichten: bash mac/einrichten.sh"
git -C "$REPO" pull --ff-only
seite_bauen
launchctl kickstart -k "gui/$(id -u)/$LABEL"
sleep 1
server_pruefen
