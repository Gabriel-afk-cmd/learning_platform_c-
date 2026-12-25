import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { getCollection } from 'astro:content';
import type { TaskMeta } from './progress';
import { url } from './paths';
import { WORLDS, worldOf } from './worlds';

export async function getTasks() {
  const all = new Map((await getCollection('tasks')).map((t) => [t.id, t]));
  const order = WORLDS.flatMap((w) => w.tasks);
  const lost = [...all.keys()].filter((id) => !order.includes(id));
  if (lost.length > 0) throw new Error(`worlds.ts: Diese Aufgaben gehören zu keiner Welt: ${lost.join(', ')}`);
  return order.map((id) => {
    const task = all.get(id);
    if (!task) throw new Error(`worlds.ts: Die Aufgabe ${id} gibt es nicht.`);
    return task;
  });
}
export async function getTaskMeta(): Promise<TaskMeta[]> {
  return (await getTasks()).map((t) => ({ id: t.id, title: t.data.title, world: worldOf(t.id).nr, hours: t.data.hours, steps: t.data.steps.length }));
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

/** Alle Videos des Kurses in der Reihenfolge des Wegs, auch die geplanten */
export async function getShows() {
  const about = new Map((await getCollection('videos')).map((v) => [v.id, v.data]));
  return (await getTaskMeta()).map(({ id, world }) => {
    const v = about.get(id);
    if (!v) throw new Error(`videos.yaml: Zur Aufgabe ${id} fehlen Titel und Themen.`);
    return { id, world, title: v.title, topics: v.topics, film: findVideo(id) };
  });
}
