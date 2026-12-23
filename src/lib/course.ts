import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { getCollection } from 'astro:content';
import type { TaskMeta } from './progress';
import { url } from './paths';

export async function getTasks() {
  const all = await getCollection('tasks');
  return all.sort((a, b) => a.data.day - b.data.day || a.data.order - b.data.order);
}
export async function getTaskMeta(): Promise<TaskMeta[]> {
  return (await getTasks()).map((t) => ({ id: t.id, title: t.data.title, day: t.data.day, hours: t.data.hours, steps: t.data.steps.length }));
}
export async function getTopics() {
  return (await getCollection('theory')).sort((a, b) => a.data.order - b.data.order);
}

export async function getMission() {
  return (await getCollection('auftrag')).map((g) => ({ id: g.id, ...g.data })).sort((a, b) => a.order - b.order);
}
export async function getResources() {
  return (await getCollection('resources')).map((r) => r.data).sort((a, b) => a.order - b.order);
}

/** Alle Themen einer Aufgabe, in der Reihenfolge der Schritte */
export const taskTopics = (steps: { topics: string[] }[]) => [...new Set(steps.flatMap((s) => s.topics))];

/** Sucht beim Bauen nach public/videos/<Aufgabe>.mp4, dazu optional .jpg (Vorschaubild) und .vtt (Untertitel). */
export function findVideo(id: string) {
  const has = (ext: string) => existsSync(join(process.cwd(), 'public', 'videos', `${id}.${ext}`));
  if (!has('mp4')) return null;
  return {
    src: url(`videos/${id}.mp4`),
    poster: has('jpg') ? url(`videos/${id}.jpg`) : undefined,
    captions: has('vtt') ? url(`videos/${id}.vtt`) : undefined,
  };
}
