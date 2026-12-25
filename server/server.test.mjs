import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { openAuth } from './auth.mjs';
import { manage } from './konto.mjs';
import { createApp } from './server.mjs';

const URL_ = 'https://pong.example.com';
const home = mkdtempSync(join(tmpdir(), 'pong-'));
const site = join(home, 'site');
const data = join(home, 'data');
const progress = { version: 1, course: 2, name: 'A' };
let server, port, tools, password, other, me, you;

/** Ohne fetch, weil das «..» in Adressen schon selbst auflöst. */
const call = (path, { headers = {}, method = 'GET', body } = {}) => new Promise((ok, fail) => {
  const req = request({ host: '127.0.0.1', port, path, method, headers }, (res) => {
    const parts = [];
    res.on('data', (d) => parts.push(d)).on('end', () => { const raw = Buffer.concat(parts); ok({ status: res.statusCode, headers: res.headers, raw, body: raw.toString() }); });
  });
  req.on('error', fail);
  req.end(body);
});
const own = { Origin: URL_, 'Content-Type': 'application/json' };
const send = (path, body, headers = {}, method = 'POST') => call(path, { method, headers: { ...own, ...headers }, body: JSON.stringify(body) });
const signIn = (username, pass, ip = '10.0.0.1') => send('/api/auth/sign-in/username', { username, password: pass }, { 'X-Forwarded-For': ip });
const cookie = (res) => res.headers['set-cookie'].map((c) => c.split(';')[0]).join('; ');

before(async () => {
  mkdirSync(join(site, 'pong'), { recursive: true });
  for (const [f, t] of [['index.html', 'Karte'], ['404.html', 'Fehlt'], ['pong/index.html', 'Pong'], ['film.mp4', '0123456789']]) writeFileSync(join(site, f), t);
  server = await createApp({ site, data, url: URL_ });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  port = server.address().port;
  tools = await openAuth({ data, url: URL_ });
  password = /Startpasswort: (\S+)/.exec(await manage(tools.auth, 'neu', 'Lernen'))[1];
  other = /Startpasswort: (\S+)/.exec(await manage(tools.auth, 'neu', 'zweites'))[1];
  const a = await signIn('lernen', password);
  assert.equal(a.status, 200);
  assert.match(a.headers['set-cookie'].join(), /^__Secure-.*HttpOnly.*SameSite=Lax/i);
  me = { Cookie: cookie(a) };
  you = { Cookie: cookie(await signIn('zweites', other)) };
});
after(() => { tools.close(); server.close(); server.closeAllConnections(); rmSync(home, { recursive: true }); });

test('ohne Login gibt es nur die Login-Seite', async () => {
  for (const path of ['/', '/film.mp4', '/pong/', '/_astro/x.js', '/api/progress', '/api/photo', '/api/account', '/favicon.svg']) assert.equal((await call(path)).status, 401, path);
  assert.equal((await call('/', { headers: { Cookie: me.Cookie.slice(0, -4) + 'AAAA' } })).status, 401);
  const page = await call('/pong/?a=1', { headers: { Accept: 'text/html' } });
  assert.deepEqual([page.status, page.headers.location], [302, '/login/?weiter=%2Fpong%2F%3Fa%3D1']);
  assert.match((await call('/login/')).body, /anmelden/);
  assert.equal((await call('/', { headers: me })).body, 'Karte');
});
test('registrieren und andere Wege der Bibliothek sind zu', async () => {
  const body = { email: 'x@example.com', password: 'langes-passwort-1', name: 'x', username: 'fremd' };
  for (const p of ['sign-up/email', 'sign-in/email', 'is-username-available', 'update-user', 'get-session', 'list-sessions', 'request-password-reset', 'delete-user', 'ok']) assert.equal((await send(`/api/auth/${p}`, body, me)).status, 404, p);
  for (const p of ['/api/auth/%73ign-up/email', '/api/auth/sign-in/username/../../sign-up/email', '/api/auth//sign-up/email']) assert.equal((await send(p, body)).status, 404, p);
  assert.equal(await manage(tools.auth, 'liste'), 'lernen\nzweites');
});
test('fremde Seiten können nicht anmelden, abmelden oder speichern', async () => {
  const evil = { Origin: 'https://evil.example.com' };
  assert.equal((await send('/api/auth/sign-in/username', { username: 'lernen', password }, evil)).status, 403);
  assert.equal((await send('/api/auth/sign-out', {}, { ...me, ...evil })).status, 403);
  assert.equal((await send('/api/progress', { rev: 0, data: progress }, { ...me, ...evil }, 'PUT')).status, 403);
  assert.equal((await call('/api/progress', { method: 'PUT', headers: { ...me, 'Content-Type': 'application/json' }, body: '{}' })).status, 403);
});
test('riesige Anfragen vor dem Login werden abgelehnt', async () => {
  assert.equal((await signIn('x'.repeat(5000), 'y', '6.6.6.6')).status, 413);
  assert.equal((await call('/api/auth/sign-in/username', { method: 'POST', headers: { ...own, 'Transfer-Encoding': 'chunked' }, body: '{}' })).status, 413);
});
test('nach acht Versuchen ist Schluss, auch mit erfundener Adresse', async () => {
  for (let i = 0; i < 8; i++) assert.equal((await signIn('lernen', 'falsch-falsch', `1.1.1.${i}, 9.9.9.9`)).status, 401);
  assert.equal((await signIn('lernen', password, '2.2.2.2, 9.9.9.9')).status, 429);
  assert.equal((await signIn('gibtsnicht', 'falsch-falsch', '8.8.8.8')).body, (await signIn('lernen', 'falsch-falsch', '8.8.8.8')).body);
});
test('nichts ausserhalb der Seite', async () => {
  for (const path of ['/../data/geheimnis', '/%2e%2e/data/geheimnis', '/..%2fdata%2fkonten.sqlite', '/pong/../../adresse.txt', '/%00']) assert.equal((await call(path, { headers: me })).body, 'Fehlt', path);
  assert.equal((await call('/%', { headers: me })).status, 400);
});
test('Schrägstrich und Teilstücke von Videos', async () => {
  assert.equal((await call('/pong', { headers: me })).headers.location, '/pong/');
  const part = await call('/film.mp4', { headers: { ...me, Range: 'bytes=2-4' } });
  assert.deepEqual([part.status, part.body, part.headers['content-range']], [206, '234', 'bytes 2-4/10']);
  assert.equal((await call('/film.mp4', { headers: { ...me, Range: 'bytes=-3' } })).body, '789');
  assert.equal((await call('/film.mp4', { headers: { ...me, Range: 'bytes=20-' } })).status, 416);
});
test('jedes Konto hat seinen eigenen Fortschritt', async () => {
  const { user, ...first } = JSON.parse((await call('/api/progress', { headers: me })).body);
  assert.deepEqual(first, { rev: 0, data: null });
  const put = (body, who = me) => send('/api/progress', body, who, 'PUT');
  assert.deepEqual(JSON.parse((await put({ rev: 0, user, data: progress })).body), { rev: 1 });
  const old = await put({ rev: 0, user, data: progress });
  assert.deepEqual([old.status, JSON.parse(old.body)], [409, { rev: 1, data: progress, user }]);
  assert.equal((await put({ rev: 0, user, data: progress }, you)).status, 403);
  assert.equal(JSON.parse((await call('/api/progress', { headers: you })).body).rev, 0);
  assert.equal((await put({ rev: 1, user, data: [] })).status, 400);
  assert.equal((await put({ rev: 1, user, data: { version: 1, name: 'x'.repeat(300_000) } })).status, 413);
  await put({ rev: 1, user, data: progress });
  assert.equal(readdirSync(join(data, 'fortschritt')).filter((f) => f.endsWith('.bak')).length, 1);
});
test('Fotos: nur JPEG, begrenzt, nur für das eigene Konto', async () => {
  const put = (body, who = me) => call('/api/photo', { method: 'PUT', headers: { ...who, Origin: URL_, 'Content-Type': 'image/jpeg' }, body });
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
  assert.equal((await put('<svg onload=alert(1)>')).status, 415);
  assert.equal((await put(Buffer.concat([jpeg, Buffer.alloc(600_000)]))).status, 413);
  assert.equal((await put(jpeg)).status, 200);
  const got = await call('/api/photo', { headers: me });
  assert.deepEqual([got.headers['content-type'], got.raw], ['image/jpeg', jpeg]);
  assert.equal((await call('/api/photo', { headers: you })).status, 404);
  await call('/api/photo', { method: 'DELETE', headers: { ...me, Origin: URL_ } });
  assert.equal((await call('/api/photo', { headers: me })).status, 404);
});
test('Passwort ändern, zurücksetzen und abmelden beenden Sitzungen', async () => {
  const change = (currentPassword, newPassword) => send('/api/auth/change-password', { currentPassword, newPassword, revokeOtherSessions: true }, { ...you, 'X-Forwarded-For': '7.7.7.7' });
  assert.equal((await change('falsch-falsch', 'neues-passwort-1')).status, 400);
  assert.equal((await change(other, 'kurz')).status, 400);
  const second = { Cookie: cookie(await signIn('zweites', other, '7.7.7.8')) };
  const done = await change(other, 'neues-passwort-1');
  assert.equal(done.status, 200);
  assert.equal((await call('/', { headers: second })).status, 401);
  you = { Cookie: cookie(done) };
  assert.equal((await call('/', { headers: you })).status, 200);
  await manage(tools.auth, 'passwort', 'zweites');
  assert.equal((await call('/', { headers: you })).status, 401);
  assert.equal((await signIn('zweites', 'neues-passwort-1', '7.7.7.9')).status, 401);
  assert.equal((await send('/api/auth/sign-out', {}, me)).status, 200);
  assert.equal((await call('/', { headers: me })).status, 401);
});
