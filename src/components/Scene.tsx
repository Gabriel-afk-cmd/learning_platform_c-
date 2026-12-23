import type { ReactNode } from 'react';
import type { Scene as SceneData } from '../lib/scenes';

function Court(s: Extract<SceneData, { type: 'court' }>) {
  const arrow = (x: number, y: number, dx: number, dy: number, key: string) => {
    const len = Math.hypot(dx, dy);
    const [ux, uy] = [dx / len, dy / len];
    const [ex, ey] = [x + dx, y + dy];
    return (
      <g key={key} className="c-arrow">
        <line x1={x + ux * 24} y1={y + uy * 24} x2={ex} y2={ey} />
        <path d={`M${ex + ux * 16} ${ey + uy * 16} L${ex - uy * 13} ${ey + ux * 13} L${ex + uy * 13} ${ey - ux * 13}Z`} />
      </g>
    );
  };
  return (
    <svg viewBox="0 0 800 500" className="scene-court" aria-hidden="true">
      <rect width="800" height="500" className="c-field" />
      {Array.from({ length: 13 }, (_, i) => <rect key={i} x="397" y={8 + i * 40} width="6" height="20" className="c-mid" />)}
      {s.score && <text x="400" y="86" className="c-score">{s.score}</text>}
      {s.guides && s.ball && <path d={`M0 ${s.ball[1]}H${s.ball[0]}M${s.ball[0]} 0V${s.ball[1]}`} className="c-guide" />}
      {s.left !== undefined && <rect x="20" y={s.left} width="15" height="100" className="c-left" />}
      {s.right !== undefined && <rect x="765" y={s.right} width="15" height="100" className="c-right" />}
      {s.leftDir && s.left !== undefined ? arrow(62, s.left + 50, 0, s.leftDir * 70, 'l') : null}
      {s.rightDir && s.right !== undefined ? arrow(738, s.right + 50, 0, s.rightDir * 70, 'r') : null}
      {s.ghost?.map(([x, y], i, a) => <rect key={i} x={x} y={y} width="20" height="20" className="c-ball" opacity={(0.55 * (i + 1)) / a.length} />)}
      {s.ball && s.v && arrow(s.ball[0] + 10, s.ball[1] + 10, s.v[0], s.v[1], 'v')}
      {s.ball && <rect x={s.ball[0]} y={s.ball[1]} width="20" height="20" className="c-ball" />}
      {s.marks?.map((m) => {
        const w = m.t.length * 14.5 + 28;
        const x = Math.max(6, Math.min(794 - w, m.x - w / 2));
        return (
          <g key={m.t}>
            <rect x={x} y={m.y - 24} width={w} height="42" className="c-label" />
            <text x={x + w / 2} y={m.y + 5} className="c-label-text">{m.t}</text>
          </g>
        );
      })}
    </svg>
  );
}

const Arrow = ({ label }: { label?: string }) => (
  <span className="s-arrow">
    {label && <small>{label}</small>}
    <svg viewBox="0 0 40 20" aria-hidden="true"><path d="M0 8h26V1l13 9-13 9v-7H0z" /></svg>
  </span>
);

function draw(s: SceneData): ReactNode {
  switch (s.type) {
    case 'court': return <Court {...s} />;
    case 'code': return (
      <div className="s-code">
        <b>{s.file}</b>
        <pre>{s.lines.map((l, i) => <code key={i} className={s.hi.includes(i) ? 'hi' : undefined}>{l || ' '}</code>)}</pre>
      </div>
    );
    case 'flow': return (
      <div className={`s-flow n${s.nodes.length}`}>
        {s.nodes.map((n, i) => (
          <div key={i} className="s-flow-item">
            {i > 0 && <Arrow label={s.labels[i - 1]} />}
            <div className={`s-node tone-${n.c}${s.active >= 0 && s.active !== i ? ' dim' : ''}`}><b>{n.t}</b>{n.sub && <span>{n.sub}</span>}</div>
          </div>
        ))}
      </div>
    );
    case 'window': return (
      <div className="s-window">
        <div className="s-bar"><i /><i /><i /><span>{s.url}</span></div>
        <div className="s-body">
          <strong>{s.title ?? 'Pong'}</strong>
          {s.text && <p>{s.text}</p>}
          {s.buttons && <div>{s.buttons.map((b, i) => <span key={b} className={s.selected === i ? 'on' : undefined}>{b}</span>)}</div>}
        </div>
      </div>
    );
    case 'table': return (
      <table className="s-table">
        <thead><tr>{s.head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>{s.rows.map((r, i) => <tr key={i} className={s.hi === i ? 'hi' : undefined}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    );
    case 'list': return (
      <div className="s-list"><b>{s.title}</b><ul>{s.items.map((x) => <li key={x}>{x}</li>)}</ul></div>
    );
    case 'keys': return (
      <div className="s-keys">
        <div>
          {[['W', 'S'], ['↑', '↓']].map((pair) => (
            <span key={pair[0]}>{pair.map((k) => <kbd key={k} className={s.pressed.includes(k) ? 'on' : undefined}>{k}</kbd>)}</span>
          ))}
        </div>
        <p>{s.note}</p>
      </div>
    );
    case 'uml': return (
      <div className="s-uml">
        {s.boxes.map((b, i) => (
          <div key={b.name} className="s-flow-item">
            {i > 0 && <Arrow label={s.labels[i - 1]} />}
            <div className={`s-class tone-${b.c}`}>
              <b>{b.name}</b>
              <div className={b.hi === 'attrs' ? 'hi' : undefined}>{b.attrs.map((a) => <span key={a}>{a}</span>)}</div>
              <div>{b.methods.map((m) => <span key={m}>{m}</span>)}</div>
            </div>
          </div>
        ))}
      </div>
    );
    case 'blueprint': return (
      <div className="s-uml">
        <div className="s-plan"><small>Bauplan</small><b>{s.name}</b>{s.props.map((p) => <span key={p}>{p}</span>)}</div>
        {s.objects.length > 0 && <Arrow label="new" />}
        {s.objects.length > 0 && <div className="s-objects">{s.objects.map((o) => <div key={o.t} className={`tone-${o.c}`}><i /><div><b>{o.t}</b><span>{o.v}</span></div></div>)}</div>}
      </div>
    );
    case 'boxes': return (
      <div className="s-boxes">{s.items.map((b) => <div key={b.name}><small>{b.kind}</small><b>{b.value}</b><span>{b.name}</span></div>)}</div>
    );
    case 'branch': return (
      <div className="s-branch">
        <b>{s.cond}</b>
        <div><p className="yes"><i>ja</i>{s.yes}</p><p className="no"><i>nein</i>{s.no}</p></div>
      </div>
    );
    case 'tree': return (
      <div className="s-tree"><b>{s.root}</b><ul>{s.items.map((i) => <li key={i.t} className={`tone-${i.c}`}><strong>{i.t}</strong>{i.kids.map((k) => <span key={k}>{k}</span>)}</li>)}</ul></div>
    );
  }
}

/** Beschreibung für Screenreader, wenn das Bild selbst keinen lesbaren Text enthält. */
export function describe(s: SceneData): string {
  if (s.type !== 'court') return 'Bild';
  const parts = [s.score && `Spielstand ${s.score}`, ...(s.marks?.map((m) => m.t) ?? [])].filter(Boolean);
  return `Pong-Spielfeld${parts.length ? `: ${parts.join(', ')}` : ''}`;
}

/** `thumb`: kleines Vorschaubild neben einem Titel, für Screenreader unsichtbar */
export default function Scene({ scene, thumb = false }: { scene: SceneData; thumb?: boolean }) {
  if (thumb) return <div className="scene" aria-hidden="true">{draw(scene)}</div>;
  return <div className="scene" role={scene.type === 'court' ? 'img' : 'group'} aria-label={describe(scene)}>{draw(scene)}</div>;
}
