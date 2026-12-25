import { useRef, useState, type FormEvent } from 'react';
import { photoUrl, setAccount, squarePhoto, useAccount } from '../lib/account';
import { setProgress, useProgress } from '../lib/store';
import { url } from '../lib/paths';
import { leave } from '../lib/sync';
import { Figure } from './sprites';

const post = (path: string, body: object) => fetch(`/api/auth/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export default function Account() {
  const p = useProgress();
  const account = useAccount();
  const file = useRef<HTMLInputElement>(null);
  const [photoNote, setPhotoNote] = useState('');
  const [passNote, setPassNote] = useState('');
  const [busy, setBusy] = useState(false);
  const photo = account && photoUrl(account);

  async function upload(f: File) {
    setPhotoNote('Foto wird gespeichert …');
    let image: Blob;
    try { image = await squarePhoto(f); } catch { return setPhotoNote('Dieses Bild kann der Browser nicht öffnen. Nimm ein JPG oder PNG.'); }
    try {
      const res = await fetch('/api/photo', { method: 'PUT', headers: { 'Content-Type': 'image/jpeg' }, body: image });
      if (!res.ok) throw new Error();
      setAccount(await res.json());
      setPhotoNote('Foto gespeichert.');
    } catch { setPhotoNote('Das Foto wurde nicht gespeichert. Probier es nochmals.'); }
  }
  async function removePhoto() {
    try {
      const res = await fetch('/api/photo', { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setAccount({ photo: null });
      setPhotoNote('Foto entfernt.');
    } catch { setPhotoNote('Das Foto wurde nicht entfernt. Probier es nochmals.'); }
  }
  async function changePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get('next') !== data.get('repeat')) return setPassNote('Die beiden neuen Passwörter sind nicht gleich.');
    setBusy(true);
    try {
      const res = await post('change-password', { currentPassword: data.get('current'), newPassword: data.get('next'), revokeOtherSessions: true });
      if (res.ok) { form.reset(); setPassNote('Passwort geändert. Andere Geräte wurden abgemeldet.'); }
      else setPassNote(res.status === 429 ? 'Zu viele Versuche. Warte 15 Minuten.' : res.status < 500 ? 'Das jetzige Passwort stimmt nicht.' : 'Der Server hat gerade ein Problem. Probier es später nochmals.');
    } catch { setPassNote('Der Server ist nicht erreichbar.'); }
    setBusy(false);
  }

  return (
    <>
      <section className="sheet account">
        <div className="avatar big">{photo ? <img src={photo} alt="Dein Foto" /> : <Figure look={p.look} crop="gesicht" />}</div>
        <div>
          <h2>Dein Profil</h2>
          <label className="field">So begrüsst dich die Seite.
            <input type="text" maxLength={20} autoComplete="off" value={p.name} onChange={(e) => setProgress((x) => ({ ...x, name: e.target.value }))} />
          </label>
          <div className="row">
            <button type="button" className="btn" onClick={() => file.current?.click()}>{photo ? 'Anderes Foto wählen' : 'Foto hochladen'}</button>
            {photo && <button type="button" className="btn quiet" onClick={() => void removePhoto()}>Foto entfernen</button>}
            <a className="btn quiet" href={url('garderobe')}>Figur anpassen</a>
            <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); e.target.value = ''; }} />
          </div>
          {!photo && <p>Ohne Foto siehst du hier deine Figur.</p>}
          <p role="status">{photoNote}</p>
        </div>
      </section>
      <section className="sheet">
        <h2>Passwort ändern</h2>
        <form onSubmit={(e) => void changePassword(e)}>
          <input type="text" name="username" autoComplete="username" value={account?.username ?? ''} readOnly hidden />
          <label className="field">Jetziges Passwort<input type="password" name="current" autoComplete="current-password" required /></label>
          <label className="field">Neues Passwort, mindestens 12 Zeichen<input type="password" name="next" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
          <label className="field">Neues Passwort wiederholen<input type="password" name="repeat" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
          <button className="btn" disabled={busy}>Passwort ändern</button>
          <p role="status">{passNote}</p>
        </form>
      </section>
      <section className="sheet">
        <h2>Abmelden</h2>
        <p>{account && <>Angemeldet als <b>{account.username}</b>. </>}Dein Fortschritt bleibt auf dem Server.</p>
        <div className="row"><button type="button" className="btn quiet" onClick={() => void leave()}>Abmelden</button></div>
      </section>
    </>
  );
}
