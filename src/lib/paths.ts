/** Interner Link, der auch in einem Unterordner funktioniert (z. B. bei GitHub Pages). */
export function url(path = ''): string {
  const [file, hash] = path.replace(/^\//, '').split('#');
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const slash = file && !file.endsWith('/') && !/\.\w+$/.test(file) ? '/' : '';
  return `${base}/${file}${slash}${hash ? `#${hash}` : ''}`;
}
export const taskUrl = (id: string) => url(`pong/${id}`);

const REFS: Record<string, string> = { mvvm: 'theorie/mvvm', hilfe: 'hilfe' };
export function refUrl(to: string): string {
  const [page, hash] = to.split('#');
  return url((REFS[page] ?? page) + (hash ? `#${hash}` : ''));
}
