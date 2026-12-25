import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { request, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { emptyProgress, mergeProgress } from '../src/lib/progress';
import { createApp } from '../server/server.mjs';

const home = mkdtempSync(join(tmpdir(), 'pong-'));
let server: Server;
let port = 0;

/** Ohne fetch, weil das «..» in Adressen schon selbst auflöst. */
const get = (path: string, headers: Record<string, string> = {}, method = 'GET', body?: string) =>
  new Promise<{ status: number; headers: Record<string, unknown>; body: string }>((ok, fail) => {
    const req = request({ host: '127.0.0.1', port, path, method, headers }, (res) => {
      let text = '';
      res.on('data', (d) => { text += d; }).on('end', () => ok({ status: res.statusCode!, headers: res.headers, body: text }));
    });
    req.on('error', fail).end(body);
  });
const me = { 'Tailscale-User-Login': 'Lernen@example.com' };
const put = (body: unknown, headers: Record<string, string> = me) =>
  get('/api/progress', { 'Content-Type': 'application/json', ...headers }, 'PUT', JSON.stringify(body));

beforeAll(async () => {
  mkdirSync(join(home, 'site/pong'), { recursive: true });
  writeFileSync(join(home, 'site/index.html'), 'Karte');
  writeFileSync(join(home, 'site/404.html'), 'Fehlt');
  writeFileSync(join(home, 'site/pong/index.html'), 'Pong');
  writeFileSync(join(home, 'site/film.mp4'), '0123456789');
  writeFileSync(join(home, 'erlaubt.txt'), '# Konten\nlernen@example.com\nzweites@example.com # Betreuung\n');
  server = createApp({ site: join(home, 'site'), data: join(home, 'data'), users: join(home, 'erlaubt.txt') });
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  port = (server.address() as AddressInfo).port;
});
afterAll(() => { server.close(); rmSync(home, { recursive: true }); });

describe('Zugriff', () => {
  it('lässt nur Konten aus der Liste hinein', async () => {
    for (const path of ['/', '/film.mp4', '/api/progress']) {
      expect((await get(path)).status).toBe(403);
      expect((await get(path, { 'Tailscale-User-Login': 'fremd@example.com' })).status).toBe(403);
    }
    expect((await get('/', me)).body).toBe('Karte');
  });
  it('gibt nichts ausserhalb der Seite heraus', async () => {
    for (const path of ['/../erlaubt.txt', '/%2e%2e/erlaubt.txt', '/..%2ferlaubt.txt', '/pong/../../erlaubt.txt', '/%00']) {
      expect((await get(path, me)).body).toBe('Fehlt');
    }
    expect((await get('/%', me)).status).toBe(400);
  });
});

describe('Seiten', () => {
  it('ergänzt den Schrägstrich und schickt Teilstücke von Videos', async () => {
    expect((await get('/pong', me)).headers.location).toBe('/pong/');
    expect((await get('/pong/', me)).body).toBe('Pong');
    const part = await get('/film.mp4', { ...me, Range: 'bytes=2-4' });
    expect([part.status, part.body, part.headers['content-range']]).toEqual([206, '234', 'bytes 2-4/10']);
    expect((await get('/film.mp4', { ...me, Range: 'bytes=-3' })).body).toBe('789');
    expect((await get('/film.mp4', { ...me, Range: 'bytes=20-' })).status).toBe(416);
  });
});

describe('Spielstand', () => {
  it('speichert pro Konto und meldet veraltete Stände', async () => {
    const data = { ...emptyProgress(), name: 'A' };
    expect(JSON.parse((await get('/api/progress', me)).body)).toEqual({ rev: 0, data: null });
    expect(JSON.parse((await put({ rev: 0, data })).body)).toEqual({ rev: 1 });
    const old = await put({ rev: 0, data: { ...data, name: 'B' } });
    expect([old.status, JSON.parse(old.body)]).toEqual([409, { rev: 1, data }]);
    expect(JSON.parse((await get('/api/progress', { 'Tailscale-User-Login': 'zweites@example.com' })).body).rev).toBe(0);
    await put({ rev: 1, data });
    expect(readdirSync(join(home, 'data')).filter((f) => f.endsWith('.bak'))).toHaveLength(1);
  });
  it('weist fremde Seiten, Unsinn und zu grosse Daten ab', async () => {
    expect((await put({ rev: 2, data: emptyProgress() }, { ...me, 'Sec-Fetch-Site': 'cross-site' })).status).toBe(403);
    expect((await put({ rev: 2, data: [] })).status).toBe(400);
    expect((await put({ rev: 2, data: { version: 1, name: 'x'.repeat(300_000) } })).status).toBe(413);
  });
  it('vereint zwei Geräte, ohne etwas zu verlieren', () => {
    const a = { ...emptyProgress(), steps: { x: [0, 2] }, done: { x: '2026-12-24' }, days: ['2026-12-24'], quiz: { x: { solved: true, firstTry: true } } };
    const b = { ...emptyProgress(), name: 'B', steps: { x: [1], y: [0] }, done: { x: '2026-12-23' }, days: ['2026-12-23'], quiz: { x: { solved: false, firstTry: false } } };
    expect(mergeProgress(a, b)).toMatchObject({ name: 'B', steps: { x: [0, 1, 2], y: [0] }, done: { x: '2026-12-23' }, days: ['2026-12-23', '2026-12-24'], quiz: { x: { solved: true, firstTry: true } } });
  });
});
