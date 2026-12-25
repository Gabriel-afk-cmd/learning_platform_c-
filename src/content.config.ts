import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import type { Scene } from './lib/scenes';

const SCENES = ['court', 'code', 'flow', 'window', 'table', 'list', 'keys', 'uml', 'blueprint', 'boxes', 'branch', 'tree'];
const scene = z.custom<Scene>((v) => SCENES.includes((v as Scene | undefined)?.type ?? ''), 'Unbekannter Bildtyp');

const question = z.object({
  q: z.string(),
  /** Ein Stück C#, das zur Frage gehört */
  code: z.string().optional(),
  /** true: Antworten behalten ihre Reihenfolge */
  fixed: z.boolean().optional(),
  options: z.array(z.object({ t: z.string(), ok: z.boolean().optional(), why: z.string() }))
    .refine((o) => o.filter((x) => x.ok).length === 1, 'Genau eine Antwort braucht «ok: true»'),
});

/** Ein Arbeitsschritt. Hilfe kommt in Stufen: zuerst die Tipps, dann `code` oder `answer`. */
const step = z.object({
  do: z.string(), text: z.string(), topics: z.array(z.string()).default([]), tips: z.array(z.string()).min(1),
  code: z.array(z.object({
    file: z.string(), src: z.string(), lang: z.enum(['csharp', 'razor', 'css', 'bash']).default('csharp'),
    /** run: Befehl; new: ganze Datei; add: in die Klasse; replace: Methode ersetzen; end: ans Ende; before: vor eine Stelle */
    how: z.enum(['run', 'new', 'add', 'replace', 'end', 'before']), name: z.string().optional(),
  })).default([]),
  answer: z.string().optional(),
  check: z.string().optional(),
}).refine((s) => s.code.length > 0 || s.answer, 'Es braucht code oder answer als Lösung');

/** Übung mit Vorschau. Ohne `prop` zählt nur, ob es das Element gibt. */
const lab = z.object({
  task: z.string(), start: z.string(), solution: z.string(),
  bootstrap: z.boolean().optional(),
  widths: z.boolean().optional(),
  checks: z.array(z.object({
    t: z.string(), sel: z.string(), count: z.number().optional(),
    prop: z.string().optional(), is: z.string().optional(), not: z.array(z.string()).optional(),
    /** Breite der Vorschau in Pixeln, bei der geprüft wird */
    at: z.number().optional(),
    /** label und Feld müssen über for/id verbunden sein */
    linked: z.boolean().optional(),
  })).min(1),
});

export const collections = {
  levels: defineCollection({
    loader: glob({ pattern: '*.yaml', base: './src/content/levels/pong' }),
    schema: z.object({ day: z.number(), title: z.string(), short: z.string(), goal: z.string(), result: z.string(), tip: z.string() }),
  }),
  tasks: defineCollection({
    loader: glob({ pattern: '*.yaml', base: './src/content/courses/pong' }),
    schema: z.object({
      day: z.number(),
      order: z.number(),
      title: z.string(),
      hours: z.number(),
      steps: z.array(step).min(1),
      note: z.string().optional(),
      /** Kleines Experiment unter «Schauen», siehe Experiment.tsx */
      experiment: z.enum(['werte', 'entscheiden', 'baelle', 'schleife']).optional(),
      refs: z.array(z.object({ to: z.string(), label: z.string() })),
      walkthrough: z.array(z.object({ text: z.string(), scene })),
      quiz: z.array(question).min(1),
    }),
  }),
  theory: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/theory' }),
    schema: z.object({
      title: z.string(), tag: z.string(), group: z.string(), order: z.number(), short: z.string(), scene,
      analogy: z.string().optional(), warn: z.string().optional(), merke: z.string().optional(), lab: lab.optional(),
      lines: z.array(z.object({ c: z.string(), t: z.string() })).optional(),
    }),
  }),
  quizzes: defineCollection({
    loader: glob({ pattern: '*.yaml', base: './src/content/quizzes' }),
    schema: z.object({ title: z.string(), questions: z.array(question) }),
  }),
  /** Fragen für die Bossrunden, eine Datei pro Welt */
  bosses: defineCollection({
    loader: glob({ pattern: '*.yaml', base: './src/content/bosses' }),
    schema: z.object({ questions: z.array(question).min(5) }),
  }),
  glossary: defineCollection({
    loader: file('./src/content/glossary.yaml'),
    schema: z.object({ part: z.enum(['view', 'vm', 'model', 'all']), term: z.string(), text: z.string(), example: z.string() }),
  }),
  auftrag: defineCollection({
    loader: file('./src/content/auftrag.yaml'),
    schema: z.object({
      order: z.number(), part: z.string(), text: z.string(), learn: z.array(z.object({ to: z.string(), label: z.string() })),
      tasks: z.array(z.string()).min(1), ask: z.string(), answer: z.string(),
    }),
  }),
  resources: defineCollection({
    loader: file('./src/content/resources.yaml'),
    schema: z.object({ order: z.number(), group: z.string(), title: z.string(), by: z.string(), lang: z.enum(['de', 'en']), url: z.url(), text: z.string(), topic: z.string() }),
  }),
  goals: defineCollection({
    loader: file('./src/content/goals.yaml'),
    schema: z.object({ text: z.string(), task: z.string() }),
  }),
};
