import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { PARTS } from '../src/lib/progress';

const dir = 'src/content/courses/pong';
const files = readdirSync(dir);

it('verweist nur auf Themen und Aufgaben, die es gibt', () => {
  for (const f of files) {
    const block = readFileSync(`${dir}/${f}`, 'utf8').match(/^topics:\n((?: {2}- .+\n)*)/m)?.[1] ?? '';
    for (const id of block.match(/(?<=- ).+/g) ?? []) expect(existsSync(`src/content/theory/${id}.md`), `${f}: ${id}`).toBe(true);
  }
  for (const p of PARTS) expect(files).toContain(`${p.task}.yaml`);
});
it('hat zu jedem Video eine passende Aufgabe', () => {
  for (const f of readdirSync('public/videos').filter((x) => x.endsWith('.mp4'))) expect(files).toContain(f.replace('.mp4', '.yaml'));
});
