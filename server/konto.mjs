/**
 * Konten verwalten, nur direkt auf dem Server:
 *   node konto.mjs neu <name>        Konto anlegen und Startpasswort anzeigen
 *   node konto.mjs passwort <name>   neues Passwort setzen, überall abmelden
 *   node konto.mjs abmelden <name>   überall abmelden
 *   node konto.mjs liste
 */
import { randomInt } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { openAuth } from './auth.mjs';
import { settings } from './settings.mjs';

// Ohne Zeichen, die man verwechselt (0/o, 1/l/i)
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789';
const newPassword = () => Array.from({ length: 4 }, () => Array.from({ length: 5 }, () => LETTERS[randomInt(LETTERS.length)]).join('')).join('-');

export async function manage(auth, command, name) {
  const ctx = await auth.$context;
  if (command === 'liste') return (await ctx.adapter.findMany({ model: 'user' })).map((u) => u.username).join('\n') || 'Noch keine Konten.';
  if (!/^[a-zA-Z0-9_.]{3,30}$/.test(name ?? '')) throw new Error('Der Name braucht 3 bis 30 Zeichen: Buchstaben ohne Umlaute, Ziffern, Punkt oder _.');
  const key = name.toLowerCase();
  const user = await ctx.adapter.findOne({ model: 'user', where: [{ field: 'username', value: key }] });
  if (command === 'neu') {
    if (user) throw new Error(`«${key}» gibt es schon.`);
    const password = newPassword();
    // Better Auth verlangt eine E-Mail. Diese hier existiert nicht und wird nie benutzt.
    const made = await ctx.internalAdapter.createUser({ email: `${key}@konto.invalid`, emailVerified: true, name: key, username: key });
    await ctx.internalAdapter.linkAccount({ userId: made.id, accountId: made.id, providerId: 'credential', password: await ctx.password.hash(password) });
    return `Konto «${key}» angelegt.\nStartpasswort: ${password}\nEs wird nur jetzt angezeigt. Unter «Konto» lässt es sich ändern.`;
  }
  if (!user) throw new Error(`«${key}» gibt es nicht.`);
  if (command === 'passwort') {
    const password = newPassword();
    await ctx.internalAdapter.updatePassword(user.id, await ctx.password.hash(password));
    await ctx.internalAdapter.deleteUserSessions(user.id);
    return `Neues Passwort für «${key}»: ${password}\nAlle Geräte wurden abgemeldet.`;
  }
  if (command === 'abmelden') { await ctx.internalAdapter.deleteUserSessions(user.id); return `«${key}» ist überall abgemeldet.`; }
  throw new Error('Befehle: neu <name>, passwort <name>, abmelden <name>, liste');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { auth, close } = await openAuth(settings());
  try { console.log(await manage(auth, process.argv[2], process.argv[3])); } catch (e) { console.error(e.message); process.exitCode = 1; }
  close();
}
