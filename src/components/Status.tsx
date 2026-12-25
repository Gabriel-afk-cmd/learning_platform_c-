import { PARTS, unlockedParts } from '../lib/progress';
import { beep } from '../lib/sound';
import { photoUrl, useAccount } from '../lib/account';
import { url } from '../lib/paths';
import { setProgress, useProgress } from '../lib/store';
import { SYNC } from '../lib/sync';

function AccountLink({ name }: { name: string }) {
  const account = useAccount();
  const photo = account && photoUrl(account);
  return <a className="avatar" href={url('konto')} aria-label="Konto">{photo ? <img src={photo} alt="" /> : <span>{(name || account?.username || '?')[0].toUpperCase()}</span>}</a>;
}

export default function Status() {
  const p = useProgress();
  return (
    <div className="status">
      <span><b>{unlockedParts(p).length}</b> von {PARTS.length} Teilen</span>
      <button type="button" aria-pressed={p.sound} onClick={() => { setProgress((x) => ({ ...x, sound: !x.sound })); beep([660, 880]); }}>Ton {p.sound ? 'an' : 'aus'}</button>
      {SYNC && <AccountLink name={p.name} />}
    </div>
  );
}
