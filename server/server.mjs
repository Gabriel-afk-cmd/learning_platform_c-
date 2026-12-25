/**
 * Webserver für den Betrieb zu Hause, erreichbar aus dem Internet, aber nur mit Login.
 *
 * Er hört nur auf 127.0.0.1. Davor steht ein Dienst, der HTTPS macht und die Adresse des Besuchers
 * in X-Forwarded-For anhängt (Tailscale Funnel oder Caddy). Ohne Login gibt es nur die Login-Seite,
 * alles andere, auch Videos und Bilder, kommt erst danach.
 */
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { fromNodeHeaders, toNodeHandler } from 'better-auth/node';
import { IP_HEADER, openAuth } from './auth.mjs';
import { settings } from './settings.mjs';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.vtt': 'text/vtt; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
};
const SAFE = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
  'Cross-Origin-Resource-Policy': 'same-origin',
};
const MAX_AUTH = 4 * 1024;
const MAX_BODY = 256 * 1024;
const MAX_PHOTO = 512 * 1024;
const BACKUPS = 14;
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Nur diese Wege von Better Auth sind von aussen erreichbar. */
const AUTH_PATHS = ['/api/auth/sign-in/username', '/api/auth/sign-out', '/api/auth/change-password'];
const LOGIN_PAGE = readFileSync(fileURLToPath(new URL('./login.html', import.meta.url)));

export async function createApp({ site, data, url }) {
  const root = resolve(site);
  const progressDir = join(data, 'fortschritt');
  const photoDir = join(data, 'fotos');
  for (const dir of [progressDir, photoDir]) mkdirSync(dir, { recursive: true, mode: 0o700 });
  const { auth, close } = await openAuth({ data, url });
  const authHandler = toNodeHandler(auth);
  const safe = url.startsWith('https:') ? { ...SAFE, 'Strict-Transport-Security': 'max-age=31536000' } : SAFE;

  // Die Konto-ID kommt aus der Datenbank, nie aus der Anfrage.
  const fileFor = (id) => join(progressDir, `${id}.json`);
  const photoFor = (id) => join(photoDir, `${id}.jpg`);
  const read = (id) => (existsSync(fileFor(id)) ? JSON.parse(readFileSync(fileFor(id), 'utf8')) : { rev: 0, data: null });

  // Erst daneben schreiben, dann umbenennen: So gibt es nie eine halbe Datei.
  function replaceFile(file, content) {
    writeFileSync(`${file}.tmp`, content, { mode: 0o600 });
    renameSync(`${file}.tmp`, file);
  }

  function write(id, entry) {
    const file = fileFor(id);
    // Pro Tag bleibt der erste Stand als Sicherung liegen.
    const backup = `${id}.${new Date().toISOString().slice(0, 10)}.bak`;
    if (existsSync(file) && !existsSync(join(progressDir, backup))) {
      writeFileSync(join(progressDir, backup), readFileSync(file), { mode: 0o600 });
      const old = readdirSync(progressDir).filter((f) => f.startsWith(`${id}.`) && f.endsWith('.bak')).sort().slice(0, -BACKUPS);
      for (const f of old) rmSync(join(progressDir, f));
    }
    replaceFile(file, JSON.stringify(entry));
  }

  const send = (res, code, body, headers = {}) => {
    res.writeHead(code, { ...safe, 'Cache-Control': 'no-store', ...headers });
    res.end(body);
  };
  const json = (res, code, body) => send(res, code, JSON.stringify(body), { 'Content-Type': 'application/json' });

  /** Fremde Webseiten dürfen im Namen der angemeldeten Person nichts ändern. */
  const ownPage = (req) => req.headers.origin === url && (req.headers['sec-fetch-site'] ?? 'same-origin') === 'same-origin';

  /** Liest den Inhalt einer Anfrage, oder null, wenn er zu gross ist. */
  async function bodyOf(req, max) {
    const parts = [];
    let size = 0;
    for await (const part of req) {
      size += part.length;
      if (size > max) return null;
      parts.push(part);
    }
    return Buffer.concat(parts);
  }

  async function photo(req, res, id) {
    const file = photoFor(id);
    if (req.method === 'GET') {
      if (!existsSync(file)) return send(res, 404, '');
      return send(res, 200, readFileSync(file), { 'Content-Type': 'image/jpeg' });
    }
    if (req.method !== 'PUT' && req.method !== 'DELETE') return send(res, 405, '', { Allow: 'GET, PUT, DELETE' });
    if (!ownPage(req)) return json(res, 403, { error: 'origin' });
    if (req.method === 'DELETE') { rmSync(file, { force: true }); return json(res, 200, { photo: null }); }
    const image = await bodyOf(req, MAX_PHOTO);
    if (!image) return send(res, 413, '', { Connection: 'close' });
    // Der Browser schickt immer ein neu gezeichnetes JPEG. Alles andere wird abgelehnt.
    if (image.length < 4 || image[0] !== 0xff || image[1] !== 0xd8 || image[2] !== 0xff) return json(res, 415, { error: 'jpeg' });
    replaceFile(file, image);
    return json(res, 200, { photo: photoVersion(id) });
  }
  const photoVersion = (id) => { const s = statSync(photoFor(id), { throwIfNoEntry: false }); return s ? Math.trunc(s.mtimeMs) : null; };

  async function progress(req, res, id) {
    if (req.method === 'GET') return json(res, 200, { ...read(id), user: id });
    if (req.method !== 'PUT') return send(res, 405, '', { Allow: 'GET, PUT' });
    if (!ownPage(req) || !/^application\/json\b/.test(req.headers['content-type'] ?? '')) return json(res, 403, { error: 'origin' });
    const raw = await bodyOf(req, MAX_BODY);
    if (!raw) return send(res, 413, '', { Connection: 'close' });
    let body;
    try { body = JSON.parse(raw.toString('utf8')); } catch { return json(res, 400, { error: 'json' }); }
    if (!isObject(body) || !Number.isInteger(body.rev) || !isObject(body.data) || body.data.version !== 1) return json(res, 400, { error: 'format' });

    // Im Browser kann inzwischen jemand anderes angemeldet sein.
    if (body.user !== id) return json(res, 403, { error: 'user' });
    const current = read(id);
    if (body.rev !== current.rev) return json(res, 409, { ...current, user: id });
    const next = { rev: current.rev + 1, data: body.data };
    write(id, next);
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
      ...safe, ETag: etag, 'Accept-Ranges': 'bytes', 'Content-Type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream',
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
      if (start > end) { res.writeHead(416, { ...safe, 'Content-Range': `bytes */${info.size}` }); return res.end(); }
      code = 206;
      headers['Content-Range'] = `bytes ${start}-${end}/${info.size}`;
    }
    res.writeHead(code, { ...headers, 'Content-Length': Math.max(0, end - start + 1) });
    if (req.method === 'HEAD' || info.size === 0) return res.end();
    createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
  }

  const server = createServer(async (req, res) => {
    try {
      // Nur der letzte Eintrag stammt vom Dienst davor, frühere kann ein Besucher erfinden.
      req.headers[IP_HEADER] = String(req.headers['x-forwarded-for'] ?? '').split(',').at(-1).trim() || req.socket.remoteAddress;
      let pathname;
      try { pathname = decodeURIComponent((req.url ?? '/').split('?')[0]); } catch { return send(res, 400, 'Ungültige Adresse'); }

      if (pathname.startsWith('/api/auth/')) {
        if (!AUTH_PATHS.includes(pathname) || req.method !== 'POST') return send(res, 404, '');
        if (!ownPage(req)) return json(res, 403, { error: 'origin' });
        // Die Bibliothek liest den Inhalt ganz ein, deshalb vorher begrenzen.
        if (!(Number(req.headers['content-length']) <= MAX_AUTH)) return send(res, 413, '', { Connection: 'close' });
        for (const [k, v] of Object.entries(safe)) res.setHeader(k, v);
        res.setHeader('Cache-Control', 'no-store');
        return await authHandler(req, res);
      }

      const { headers, response: session } = await auth.api.getSession({ headers: fromNodeHeaders(req.headers), returnHeaders: true });
      for (const cookie of headers.getSetCookie()) res.appendHeader('Set-Cookie', cookie);
      if (pathname === '/login/') {
        if (session) return send(res, 302, '', { Location: '/' });
        return send(res, 200, LOGIN_PAGE, { 'Content-Type': 'text/html; charset=utf-8' });
      }
      if (!session) {
        const wantsPage = req.method === 'GET' && !pathname.startsWith('/api/') && String(req.headers.accept).includes('text/html');
        return wantsPage ? send(res, 302, '', { Location: `/login/?weiter=${encodeURIComponent(req.url)}` }) : send(res, 401, '');
      }

      const { id, username } = session.user;
      if (pathname === '/api/progress') return await progress(req, res, id);
      if (pathname === '/api/photo') return await photo(req, res, id);
      if (pathname === '/api/account') return json(res, 200, { username, photo: photoVersion(id) });
      if (pathname.startsWith('/api/')) return send(res, 404, '');
      return page(req, res, pathname);
    } catch (e) {
      console.error(new Date().toISOString(), req.method, e);
      if (res.headersSent) res.destroy(); else send(res, 500, 'Fehler im Server');
    }
  });
  server.on('close', close);
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 4680);
  (await createApp(settings())).listen(port, '127.0.0.1', () => console.log(`Pong Quest läuft auf http://127.0.0.1:${port}`));
}
