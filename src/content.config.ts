import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import type { Scene } from './lib/scenes';

const SCENES = ['court', 'code', 'flow', 'window', 'table', 'list', 'keys', 'uml', 'blueprint', 'boxes', 'branch', 'tree'];
const scene = z.custom<Scene>((v) => SCENES.includes((v as Scene | undefined)?.type ?? ''), 'Unbekannter Bildtyp');

const question = z.object({
  q: z.string(),
  /** true: Antworten behalten ihre Reihenfolge */
  fixed: z.boolean().optional(),
  options: z.array(z.object({ t: z.string(), ok: z.boolean().optional(), why: z.string() }))
    .refine((o) => o.filter((x) => x.ok).length === 1, 'Genau eine Antwort braucht «ok: true»'),
});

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
      steps: z.array(z.string()).min(1),
      hint: z.string().optional(),
      note: z.string().optional(),
      topics: z.array(z.string()),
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
    }),
  }),
  quizzes: defineCollection({
    loader: glob({ pattern: '*.yaml', base: './src/content/quizzes' }),
    schema: z.object({ title: z.string(), questions: z.array(question) }),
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
