# Wird von einrichten.sh und aktualisieren.sh geladen.
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP="${PONG_HOME:-$HOME/Library/Application Support/PongQuest}"
LABEL="local.pong-quest"
PORT=4680
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

fehler() { echo "FEHLER: $*" >&2; exit 1; }

brauche_node() {
  command -v node >/dev/null || fehler "Node.js fehlt. Lade die LTS-Version von https://nodejs.org und starte das Skript danach nochmals."
  node -e 'const [a,b,c]=process.versions.node.split(".").map(Number); process.exit(a>22||(a===22&&(b>23||(b===23&&c>=4)))?0:1)' \
    || fehler "Node.js $(node -v) ist zu alt, nötig ist 22.23.4 oder neuer."
}

# Baut die Seite und tauscht sie erst aus, wenn alles geklappt hat.
seite_bauen() {
  cd "$REPO"
  npm ci --no-fund --no-audit
  npm test
  BASE_PATH=/ PUBLIC_SYNC=1 npm run build
  (cd server && npm ci --no-fund --no-audit && npm test)
  mkdir -p "$APP/data"
  chmod 700 "$APP" "$APP/data"
  rm -rf "$APP/site.neu"
  cp -R dist "$APP/site.neu"
  rm -rf "$APP/site.alt"
  if [ -d "$APP/site" ]; then mv "$APP/site" "$APP/site.alt"; fi
  mv "$APP/site.neu" "$APP/site"
  rm -rf "$APP/site.alt"
  rm -rf "$APP/server.neu"
  cp -R server "$APP/server.neu"
  rm -rf "$APP/server"
  mv "$APP/server.neu" "$APP/server"
}

# Ohne Login muss der Server 401 antworten: Er läuft, und er lässt niemanden hinein.
server_pruefen() {
  local code=""
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/" || true)"
    if [ "$code" = 401 ]; then echo "Server läuft und ist ohne Login gesperrt."; return; fi
    sleep 1
  done
  fehler "Der Server antwortet nicht wie erwartet (Code $code). Schau in $APP/server.log."
}
