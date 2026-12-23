import { useEffect, useRef, useState } from 'react';
import { BADGES, POINTS, toggleTopic } from '../lib/progress';
import type { Check, LabData } from '../lib/scenes';
import { WIN, beep } from '../lib/sound';
import { getProgress, setProgress, useProgress } from '../lib/store';

function passes(frame: HTMLIFrameElement, c: Check): boolean {
  const doc = frame.contentDocument;
  if (!doc?.defaultView) return false;
  const before = frame.style.width;
  // Für Prüfungen bei einer bestimmten Breite kurz umstellen. Gezeichnet wird erst danach.
  if (c.at) frame.style.width = `${c.at}px`;
  try {
    const found = [...doc.querySelectorAll<HTMLElement>(c.sel)];
    if (found.length < (c.count ?? 1)) return false;
    if (c.linked) return found.some((el) => el instanceof doc.defaultView!.HTMLLabelElement && el.control !== null && el.textContent!.trim() !== '');
    if (!c.prop) return true;
    return found.every((el) => {
      const value = doc.defaultView!.getComputedStyle(el)[c.prop as 'display'];
      return c.is !== undefined ? value === c.is : !c.not?.includes(value);
    });
  } finally { frame.style.width = before; }
}

/** Übung: HTML und CSS schreiben, Vorschau ansehen, Aufgaben werden automatisch geprüft. */
export default function Lab({ id, lab, css }: { id: string; lab: LabData; css?: string }) {
  const progress = useProgress();
  const frame = useRef<HTMLIFrameElement>(null);
  const [code, setCode] = useState(lab.start);
  const [shown, setShown] = useState(lab.start);
  const [ok, setOk] = useState<boolean[]>([]);
  const [narrow, setNarrow] = useState(false);
  const [won, setWon] = useState<{ points: number; badges: string[] } | null>(null);
  const solved = ok.length > 0 && ok.every(Boolean);

  // Nicht bei jedem Zeichen neu zeichnen, sondern in einer kurzen Tipppause
  useEffect(() => { const t = setTimeout(() => setShown(code), 350); return () => clearTimeout(t); }, [code]);

  function check() {
    if (!frame.current) return;
    const result = lab.checks.map((c) => passes(frame.current!, c));
    setOk(result);
    if (!result.every(Boolean) || solved) return;
    beep(WIN);
    const before = getProgress();
    if (before.theory[id]) return setWon({ points: 0, badges: [] });
    const after = setProgress((p) => (p.theory[id] ? p : toggleTopic(p, id, new Date())));
    setWon({ points: POINTS.topic, badges: BADGES.filter((b) => b.id === 'web' && !b.earned(before, [], 0) && b.earned(after, [], 0)).map((b) => b.name) });
  }

  // Ohne «allow-scripts» läuft in der Vorschau kein JavaScript.
  const page = `<!doctype html><html lang="de"><head><meta charset="utf-8">${css ? `<link rel="stylesheet" href="${css}">` : ''}<style>body{margin:12px;font-family:system-ui,sans-serif}</style></head><body>${shown}</body></html>`;

  return (
    <section className="sheet lab" aria-labelledby="lab-title">
      <h2 id="lab-title">Probier es aus</h2>
      <p>{lab.task}</p>
      <div className="lab-cols">
        <label>Dein Code
          <textarea value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" rows={Math.max(9, lab.solution.split('\n').length + 1)} />
        </label>
        <div>
          <span id="lab-preview">Vorschau</span>
          <div className="lab-frame"><iframe ref={frame} title="Vorschau" sandbox="allow-same-origin" srcDoc={page} onLoad={check} style={{ width: lab.widths ? (narrow ? '360px' : '700px') : '100%' }} /></div>
          {lab.widths && (
            <div className="row">
              <button type="button" className="btn quiet" aria-pressed={!narrow} onClick={() => setNarrow(false)}>Computer</button>
              <button type="button" className="btn quiet" aria-pressed={narrow} onClick={() => setNarrow(true)}>Handy</button>
            </div>
          )}
        </div>
      </div>
      <ul className="goals">
        {lab.checks.map((c, i) => <li key={c.t} className={ok[i] ? 'got' : undefined}><span dangerouslySetInnerHTML={{ __html: c.t }} /><span className="sr">{ok[i] ? ' (erfüllt)' : ' (noch offen)'}</span></li>)}
      </ul>
      <div role="status">
        {solved && <p className="lab-won"><b>{progress.name ? `Stark, ${progress.name}!` : 'Geschafft!'}</b> {won?.points ? `Übung gelöst, +${won.points} Punkte.` : 'Übung gelöst.'}{won?.badges.map((b) => ` Neues Abzeichen: ${b}.`)}</p>}
      </div>
      <div className="row">
        <button type="button" className="btn quiet" onClick={() => setCode(lab.start)}>Von vorn</button>
      </div>
      <details className="hint"><summary>Lösung zeigen</summary><pre tabIndex={0}><code>{lab.solution}</code></pre></details>
    </section>
  );
}
