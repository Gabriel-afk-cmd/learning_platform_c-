/**
 * Webserver für den Betrieb zu Hause. Braucht nur Node.js, keine Pakete.
 *
 * Er hört nur auf 127.0.0.1. Davor steht `tailscale serve`: Es nimmt die Anfragen an, prüft das
 * Tailscale-Konto und schreibt es in den Header Tailscale-User-Login. Von aussen mitgeschickte
 * Header mit diesem Namen entfernt Tailscale. Ohne Header, also auch bei Tailscale Funnel oder
 * direkt auf dem Server, gibt es keinen Zugriff.
 */
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.vtt': 'text/vtt; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
};
const SAFE = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Resource-Policy': 'same-origin',
};
const MAX_BODY = 256 * 1024;
const BACKUPS = 14;
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Konten aus der Liste, eines pro Zeile. Fehlt die Datei, darf niemand hinein. */
function allowed(file) {
  try { return readFileSync(file, 'utf8').split('\n').map((l) => l.replace(/#.*/, '').trim().toLowerCase()).filter(Boolean); } catch { return []; }
}

export function createApp({ site, data, users }) {
  const root = resolve(site);
  mkdirSync(data, { recursive: true, mode: 0o700 });

  const fileFor = (login) => join(data, `${createHash('sha256').update(login).digest('hex').slice(0, 24)}.json`);
  const read = (login) => (existsSync(fileFor(login)) ? JSON.parse(readFileSync(fileFor(login), 'utf8')) : { rev: 0, data: null });

  function write(login, entry) {
    const file = fileFor(login);
    const base = file.slice(0, -'.json'.length);
    // Pro Tag bleibt der erste Stand als Sicherung liegen.
    const backup = `${base}.${new Date().toISOString().slice(0, 10)}.bak`;
    if (existsSync(file) && !existsSync(backup)) {
      writeFileSync(backup, readFileSync(file), { mode: 0o600 });
      const old = readdirSync(data).filter((f) => join(data, f).startsWith(`${base}.`) && f.endsWith('.bak')).sort().slice(0, -BACKUPS);
      for (const f of old) rmSync(join(data, f));
    }
    // Erst daneben schreiben, dann umbenennen: So gibt es nie eine halbe Datei.
    writeFileSync(`${file}.tmp`, JSON.stringify(entry), { mode: 0o600 });
    renameSync(`${file}.tmp`, file);
  }

  const send = (res, code, body, headers = {}) => {
    res.writeHead(code, { ...SAFE, 'Cache-Control': 'no-store', ...headers });
    res.end(body);
  };
  const json = (res, code, body) => send(res, code, JSON.stringify(body), { 'Content-Type': 'application/json' });

  async function progress(req, res, login) {
    if (req.method === 'GET') return json(res, 200, read(login));
    if (req.method !== 'PUT') return send(res, 405, '', { Allow: 'GET, PUT' });
    // Fremde Webseiten dürfen im Namen der angemeldeten Person nichts speichern.
    const from = req.headers['sec-fetch-site'];
    if ((from && from !== 'same-origin') || !/^application\/json\b/.test(req.headers['content-type'] ?? '')) return json(res, 403, { error: 'origin' });

    const parts = [];
    let size = 0;
    for await (const part of req) {
      size += part.length;
      if (size > MAX_BODY) return send(res, 413, '', { Connection: 'close' });
      parts.push(part);
    }
    let body;
    try { body = JSON.parse(Buffer.concat(parts).toString('utf8')); } catch { return json(res, 400, { error: 'json' }); }
    if (!isObject(body) || !Number.isInteger(body.rev) || !isObject(body.data) || body.data.version !== 1) return json(res, 400, { error: 'format' });

    const current = read(login);
    if (body.rev !== current.rev) return json(res, 409, current);
    const next = { rev: current.rev + 1, data: body.data };
    write(login, next);
    return json(res, 200, { rev: next.rev });
  }

  function page(req, res, pathname) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, '', { Allow: 'GET, HEAD' });
    let file = resolve(join(root, pathname));
    const inside = file === root || file.startsWith(root + sep);
    const hidden = pathname.split('/').some((p) => p.startsWith('.'));
    let info = inside && !hidden && !pathname.includes('\0') ? statSync(file, { throwIfNoEntry: false }) : undefined;
    if (info?.isDirectory()) {
      if (!pathname.endsWith('/')) return send(res, 301, '', { Location: `${encodeURI(pathname).replace(/^\/+/, '/')}/` });
      file = join(file, 'index.html');
      info = statSync(file, { throwIfNoEntry: false });
    }
    let code = 200;
    if (!info?.isFile()) {
      code = 404;
      file = join(root, '404.html');
      info = statSync(file, { throwIfNoEntry: false });
      if (!info) return send(res, 404, 'Nicht gefunden');
    }

    const etag = `"${info.size.toString(36)}-${Math.trunc(info.mtimeMs).toString(36)}"`;
    const headers = {
      ...SAFE, ETag: etag, 'Accept-Ranges': 'bytes', 'Content-Type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream',
      'Cache-Control': pathname.startsWith('/_astro/') && code === 200 ? 'private, max-age=31536000, immutable' : 'private, no-cache',
    };
    if (code === 200 && req.headers['if-none-match'] === etag) { res.writeHead(304, headers); return res.end(); }

    // Teilstücke: Ohne sie kann man in Videos nicht springen.
    let start = 0;
    let end = info.size - 1;
    const range = code === 200 && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
    if (range && (range[1] || range[2]) && (!req.headers['if-range'] || req.headers['if-range'] === etag)) {
      if (range[1]) { start = Number(range[1]); if (range[2]) end = Math.min(end, Number(range[2])); }
      else start = Math.max(0, info.size - Number(range[2]));
      if (start > end) { res.writeHead(416, { ...SAFE, 'Content-Range': `bytes */${info.size}` }); return res.end(); }
      code = 206;
      headers['Content-Range'] = `bytes ${start}-${end}/${info.size}`;
    }
    res.writeHead(code, { ...headers, 'Content-Length': Math.max(0, end - start + 1) });
    if (req.method === 'HEAD' || info.size === 0) return res.end();
    createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
  }

  return createServer(async (req, res) => {
    try {
      const login = String(req.headers['tailscale-user-login'] ?? '').trim().toLowerCase();
      if (!login || !allowed(users).includes(login)) {
        return send(res, 403, 'Kein Zugriff. Dieses Konto ist für die Lernplattform nicht freigeschaltet.', { 'Content-Type': 'text/plain; charset=utf-8' });
      }
      let pathname;
      try { pathname = decodeURIComponent((req.url ?? '/').split('?')[0]); } catch { return send(res, 400, 'Ungültige Adresse'); }
      if (pathname === '/api/progress') return await progress(req, res, login);
      return page(req, res, pathname);
    } catch (e) {
      console.error(new Date().toISOString(), req.method, e);
      if (res.headersSent) res.destroy(); else send(res, 500, 'Fehler im Server');
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const home = process.env.PONG_HOME;
  if (!home) { console.error('PONG_HOME fehlt: Ordner mit site, data und erlaubt.txt'); process.exit(1); }
  const port = Number(process.env.PORT ?? 4680);
  createApp({ site: join(home, 'site'), data: join(home, 'data'), users: join(home, 'erlaubt.txt') })
    .listen(port, '127.0.0.1', () => console.log(`Pong Quest läuft auf http://127.0.0.1:${port}`));
}
