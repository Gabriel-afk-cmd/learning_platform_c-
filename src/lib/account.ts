import { useSyncExternalStore } from 'react';

/** Konto auf dem eigenen Server: Benutzername und Stand des Fotos */
export interface Account { username: string; photo: number | null }
let account: Account | null = null;
let asked = false;
const listeners = new Set<() => void>();

export function setAccount(change: Partial<Account>) {
  if (account) account = { ...account, ...change };
  listeners.forEach((cb) => cb());
}
async function ask() {
  asked = true;
  try {
    const res = await fetch('/api/account');
    if (res.ok) { account = await res.json(); listeners.forEach((cb) => cb()); }
  } catch { /* Ohne Verbindung bleibt das Konto leer */ }
}
export const useAccount = () => useSyncExternalStore((cb) => { listeners.add(cb); if (!asked) void ask(); return () => listeners.delete(cb); }, () => account, () => null);

export const photoUrl = (a: Account) => (a.photo ? `/api/photo?v=${a.photo}` : null);

/** Schneidet ein Bild quadratisch zu und zeichnet es neu. Dabei fallen Ort und Kameradaten weg. */
export async function squarePhoto(file: Blob, size = 320): Promise<Blob> {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size });
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, size, size);
  image.close();
  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error('Bild leer'))), 'image/jpeg', 0.88));
}
