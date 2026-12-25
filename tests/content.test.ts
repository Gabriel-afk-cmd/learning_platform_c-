import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { LAB_TOPICS, PARTS } from '../src/lib/progress';
import { WORLDS } from '../src/lib/worlds';

const dir = 'src/content/courses/pong';
const files = readdirSync(dir);

it('verweist nur auf Themen und Aufgaben, die es gibt', () => {
  for (const f of files) {
    for (const [, list] of readFileSync(`${dir}/${f}`, 'utf8').matchAll(/^  topics:\n((?:  - .+\n)*)/gm)) {
      for (const id of list.match(/(?<=- ).+/g) ?? []) expect(existsSync(`src/content/theory/${id}.md`), `${f}: ${id}`).toBe(true);
    }
  }
  expect(PARTS.map((p) => `${p.task}.yaml`).sort()).toEqual([...files].sort());
});
it('hat zu jedem Video eine passende Aufgabe', () => {
  for (const f of readdirSync('public/videos').filter((x) => x.endsWith('.mp4'))) expect(files).toContain(f.replace('.mp4', '.yaml'));
});
it('kennt alle Themen mit Übung', () => {
  const withLab = readdirSync('src/content/theory').filter((f) => /^lab:/m.test(readFileSync(`src/content/theory/${f}`, 'utf8'))).map((f) => f.replace('.md', ''));
  expect([...LAB_TOPICS].sort()).toEqual(withLab.sort());
});
it('verlinkt Ressourcen nur zu Themen, die es gibt', () => {
  for (const [, id] of readFileSync('src/content/resources.yaml', 'utf8').matchAll(/topic: ([\w-]+)/g)) {
    expect(id === 'mvvm' || existsSync(`src/content/theory/${id}.md`), id).toBe(true);
  }
});
it('legt nur Aufgaben auf die Karte, die es gibt, jede mit einem Platz', () => {
  for (const w of WORLDS) {
    for (const id of w.tasks) expect(files, `Welt ${w.nr}`).toContain(`${id}.yaml`);
    if (w.tasks.length > 0) expect(w.spots.length, `Welt ${w.nr}`).toBe(w.tasks.length + (w.boss ? 1 : 0));
    if (w.boss) expect(existsSync(`src/content/bosses/${w.nr}.yaml`), `Boss ${w.nr}`).toBe(true);
  }
});
