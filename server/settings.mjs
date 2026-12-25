import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Ordner aus PONG_HOME, Adresse aus der Datei adresse.txt darin */
export function settings() {
  const home = process.env.PONG_HOME;
  if (!home) throw new Error('PONG_HOME fehlt: Ordner mit site, data und adresse.txt');
  return { site: join(home, 'site'), data: join(home, 'data'), url: new URL(readFileSync(join(home, 'adresse.txt'), 'utf8').trim()).origin };
}
