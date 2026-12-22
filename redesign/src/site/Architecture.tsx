import { useState } from 'react';
import { ArrowRight, Plus, RotateCcw } from 'lucide-react';
import type { HomeCopy } from './homeCopy';
import css from './home.module.css';

const pools = [
  ['Query Nodes', 'QN', 3],
  ['Streaming Nodes', 'SN', 2],
  ['Data Nodes', 'DN', 1],
] as const;

function Pool({ name, code, initial, role, labels }: {
  labels: HomeCopy['nodeControls'];
  name: string; code: string; initial: number; role: string;
}) {
  const [count, setCount] = useState(initial);
  return <div className={css.pool}>
    <h3>{name}</h3>
    <small>{role}</small>
    <output className={css.sr} aria-atomic="true">{role} · {labels[2]} {count}</output>
    <div>
      {Array.from({ length: count }, (_, i) => <span key={i} aria-hidden="true">{code}</span>)}
      <button type="button" aria-label={role + ' · ' + labels[count === 4 ? 1 : 0]}
        onClick={() => setCount(count === 4 ? initial : count + 1)}>
        {count === 4 ? <RotateCcw size={16} /> : <Plus size={16} />}
      </button>
    </div>
  </div>;
}

export default function Architecture({ copy, href }: { copy: HomeCopy; href: string }) {
  return <section className={css.architecture} id="architecture" aria-labelledby="architecture-title">
    <header>
      <h2 id="architecture-title"><span id="milvus-3" />{copy.distributed}</h2>
      <div>
        <p>{copy.storage}</p>
        <a href={href} className={css.link}>{copy.architecture}<ArrowRight size={17} /></a>
      </div>
    </header>
    <div className={css.pools}>
      {pools.map(([name, code, initial], i) =>
        <Pool key={code} name={name} code={code} initial={initial} role={copy.roles[i]} labels={copy.nodeControls} />)}
    </div>
    <div className={css.bucket}>
      <div className={css.bucketTop}>
        <div><h3>{copy.objectStore}</h3><small>{copy.bucket}</small></div>
        <div className={css.files}>
          <div>{copy.segments}<small>{copy.insert}</small></div>
          <div>{copy.indexes}<small>{copy.built}</small></div>
        </div>
      </div>
      <div className={css.lake}>
        <div>
          <h3>{copy.lake}</h3>
          <div>{['Lance', 'Iceberg', 'Parquet', 'Vortex'].map(f => <code key={f}>{f}</code>)}</div>
        </div>
        <p><strong>{copy.zero}</strong>{copy.zeroDetail}</p>
      </div>
    </div>
  </section>;
}
