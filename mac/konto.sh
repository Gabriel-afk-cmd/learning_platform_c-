#!/bin/bash
# Konten verwalten: bash mac/konto.sh neu <name> | passwort <name> | abmelden <name> | liste
set -euo pipefail
source "$(dirname "$0")/gemeinsam.sh"
[ -f "$APP/server/konto.mjs" ] || fehler "Zuerst einrichten: bash mac/einrichten.sh"
PONG_HOME="$APP" NODE_NO_WARNINGS=1 node "$APP/server/konto.mjs" "$@"
