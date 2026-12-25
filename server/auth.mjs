/**
 * Konten und Login mit Better Auth (https://better-auth.com). Passwörter liegen nur als scrypt-Hash
 * in der Datenbank. Registrieren kann sich niemand, Konten legt konto.mjs an.
 */
import { randomBytes } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { betterAuth } from 'better-auth';
import { getMigrations } from 'better-auth/db/migration';
import { username } from 'better-auth/plugins';

export const MIN_PASSWORD = 12;
/** Interner Header mit der Adresse des Besuchers. server.mjs setzt ihn immer selbst. */
export const IP_HEADER = 'x-pong-client-ip';

export async function openAuth({ data, url }) {
  mkdirSync(data, { recursive: true, mode: 0o700 });
  const secretFile = join(data, 'geheimnis');
  if (!existsSync(secretFile)) writeFileSync(secretFile, randomBytes(48).toString('base64url'), { mode: 0o600 });
  const dbFile = join(data, 'konten.sqlite');
  const db = new DatabaseSync(dbFile);
  chmodSync(dbFile, 0o600);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 3000;');

  const auth = betterAuth({
    baseURL: url,
    basePath: '/api/auth',
    secret: readFileSync(secretFile, 'utf8'),
    database: db,
    telemetry: { enabled: false },
    logger: { level: 'error' },
    emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: MIN_PASSWORD },
    plugins: [username()],
    session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24 },
    rateLimit: {
      enabled: true, window: 60, max: 100,
      customRules: { '/sign-in/username': { window: 15 * 60, max: 8 }, '/change-password': { window: 15 * 60, max: 8 } },
    },
    advanced: { ipAddress: { ipAddressHeaders: [IP_HEADER] } },
  });
  await (await getMigrations(auth.options)).runMigrations();
  return { auth, close: () => db.close() };
}
