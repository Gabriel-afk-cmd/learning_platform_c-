import type { Look } from '../lib/hero-art';
import { PARTS, unlockedParts } from '../lib/progress';
import { photoUrl, useAccount } from '../lib/account';
import { url } from '../lib/paths';
import { useProgress } from '../lib/store';
import { SYNC } from '../lib/sync';
import SoundMenu from './SoundMenu';
import { Figure } from './sprites';

function AccountLink({ look }: { look: Look | null }) {
  const account = useAccount();
  const photo = account && photoUrl(account);
  return <a className="avatar" href={url('konto')} aria-label="Konto">{photo ? <img src={photo} alt="" /> : <Figure look={look} crop="gesicht" />}</a>;
}

export default function Status() {
  const p = useProgress();
  return (
    <div className="status">
      <span><b>{unlockedParts(p).length}</b> von {PARTS.length} Teilen</span>
      <SoundMenu />
      {SYNC && <AccountLink look={p.look} />}
    </div>
  );
}
