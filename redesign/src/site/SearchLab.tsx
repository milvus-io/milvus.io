import { useMemo, useState } from 'react';
import type { PointerEvent } from 'react';
import { ArrowRight, Check, Copy, RotateCcw, Terminal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { LanguageEnum } from '@/types/localization';
import { localize } from '../i18n/routes';
import type { Experience } from './experience';
import css from './lab.module.css';

const install = 'pip install pymilvus';
const points = Array.from({ length: 96 }, (_, id) => ({
  id, x: id * 47 % 101, y: id ** 3 * 7 % 59,
}));
const dots = points.map(p => <circle key={p.id} cx={p.x} cy={p.y} r=".67" fill="#7c9bb3" />);
const origin = { x: 56, y: 35 };
const bound = (x: number, max: number) => Math.min(max, Math.max(0, Math.round(x)));

function CopyButton({ text, lang }: { text: string; lang: LanguageEnum }) {
  const { t } = useTranslation('common', { lng: lang });
  const [state, setState] = useState<'idle' | 'copied' | 'error'>('idle');
  const message = state === 'copied' ? t('v3trans.copyBtn.copiedLabel') :
    state === 'error' ? t('status.failed') : t('v3trans.copyBtn.copyLabel');
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('error');
    }
    setTimeout(() => setState('idle'), 2000);
  }
  return <button type="button" className={css.copy} aria-label={message} onClick={copy} title={message}>
    {state === 'copied' ? <Check size={16} /> : <Copy size={16} />}
    {state !== 'idle' && <span role="status">{message}</span>}
  </button>;
}

function highlight(code: string) {
  return code.split(/("[^"]*"|\b(?:from|import|print|for|in|range|if|not|round)\b|\b\d+\b)/g).map((token, i) =>
    i % 2 === 0 ? token : <span key={i} className={token.startsWith('"') ? css.string :
      /^\d/.test(token) ? css.number : css.keyword}>{token}</span>
  );
}

export default function SearchLab({ lang, copy, title }: { lang: LanguageEnum; copy: Experience; title: string }) {
  const [query, setQuery] = useState(origin);
  const [limit, setLimit] = useState(3);
  const [inspect, setInspect] = useState<number>();
  const { x, y } = query;
  // Milvus reports squared Euclidean distance for L2. Equal distances can
  // have multiple valid orderings. Use ID to keep the visual ordering stable.
  const ranked = useMemo(() => points
    .map(p => ({ ...p, distance: (p.x - x) ** 2 + (p.y - y) ** 2 }))
    .sort((a, b) => a.distance - b.distance || a.id - b.id), [x, y]);
  const matches = ranked.slice(0, limit);
  const radius = Math.sqrt(matches[limit - 1].distance);
  const code = `from pymilvus import MilvusClient

uri = "http://localhost:19530"
db = MilvusClient(uri)
name = "milvus_search_lab"
if not db.has_collection(name):
    db.create_collection(
        name, dimension=2,
        metric_type="L2",
        consistency_level="Strong",
    )
rows = []
for i in range(96):
    v = [i * 47 % 101, i**3 * 7 % 59]
    rows.append({"id": i, "vector": v})
db.upsert(name, rows)

q = [${x}, ${y}]
hits = db.search(name, [q], limit=${limit})
for hit in hits[0]:
    dist = round(hit["distance"])
    print(hit["id"], dist)`;
  const highlighted = useMemo(() => highlight(code), [code]);
  function move(event: PointerEvent<SVGSVGElement>) {
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const nextX = bound(point.x, 100);
    const nextY = bound(60 - point.y, 60);
    setQuery(prev => prev.x === nextX && prev.y === nextY ? prev : { x: nextX, y: nextY });
  }
  return <section className={'mv-limit ' + css.lab} id="playground" aria-labelledby="play-title">
    <div className={css.intro}>
      <div><h2 id="play-title">{title}</h2><p>{copy.hint}</p></div>
      <a href={localize('/docs/metric.md', lang)}>{copy.metric}<ArrowRight size={16} /></a>
    </div>
    <div className={css.panels}>
      <div className={css.experiment} dir="ltr">
        <div className={css.controls}>
          <output aria-live="off">q = [{x}, {y}]</output>
          <div role="group" aria-label="Top K">
            <span>Top K</span>
            {[1, 3, 5].map(k => <button type="button" key={k} aria-pressed={k === limit} onClick={() => { setLimit(k); setInspect(undefined); }}>{k}</button>)}
          </div>
          <button type="button" aria-label={copy.reset} title={copy.reset} onClick={() => { setQuery(origin); setLimit(3); setInspect(undefined); }}><RotateCcw size={15} /></button>
        </div>
        <svg className={css.plot} viewBox="-5 -5 110 70" role="img" aria-label={copy.hint}
          onPointerDown={event => {
            if (event.button !== 0 || !event.isPrimary) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            setInspect(undefined);
            move(event);
          }}
          onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) move(event); }}>
          <defs>
            <clipPath id="plot-bounds"><rect width="100" height="60" /></clipPath>
            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M10 0H0V10" fill="none" stroke="#ccdee8" strokeWidth=".22" />
            </pattern>
          </defs>
          <rect width="100" height="60" fill="url(#grid)" stroke="#ccdee8" strokeWidth=".18" />
          <g transform="translate(0 60) scale(1 -1)">
            <path d={`M0 ${y}H100 M${x} 0V60`} stroke="#72b6d6" strokeWidth=".19" strokeDasharray=".65 .8" />
            {dots}
            <circle clipPath="url(#plot-bounds)" cx={x} cy={y} r={radius} fill="#00bfff18" stroke="var(--mv-blue)" strokeWidth=".23" strokeDasharray=".9 .65" />
            {matches.map((p, i) => <g key={p.id}>
              <line x1={x} y1={y} x2={p.x} y2={p.y} stroke="#009cdc" strokeWidth=".29" />
              <circle cx={p.x} cy={p.y} r="1.22" fill={i===0 ? 'var(--mv-blue-hover)' : '#00abe5'} stroke="white" strokeWidth=".3" />
              {inspect === p.id && <circle cx={p.x} cy={p.y} r="3.1" fill="none" stroke="var(--mv-blue-hover)" strokeWidth=".5" />}
            </g>)}
            <circle cx={x} cy={y} r="2.25" fill="#09223a" stroke="white" strokeWidth=".5" />
            <path d={`M${x-1} ${y}h2 M${x} ${y-1}v2`} stroke="white" strokeWidth=".38" />
          </g>
        </svg>
        <div className={css.sliders}>
          {(['x', 'y'] as const).map(axis => <label key={axis}>{axis}
            <input type="range" min="0" max={axis === 'x' ? 100 : 60} value={query[axis]}
              onChange={event => { setInspect(undefined); setQuery({ ...query, [axis]: Number(event.target.value) }); }} />
          </label>)}
        </div>
        <div className={css.matches} aria-live="polite" aria-atomic="true">
          <span>ID<br />L2</span>
          {matches.map(p => <button type="button" key={p.id} aria-pressed={inspect === p.id}
            onClick={() => setInspect(inspect === p.id ? undefined : p.id)}>
            <b>{p.id}</b><br />{p.distance}
          </button>)}
        </div>
      </div>
      <div className={css.code} dir="ltr">
        <div><Terminal size={17} /><code>{install}</code><CopyButton text={install} lang={lang} /></div>
        <div>
          <span>Python · <a href={localize('/docs/install_standalone-docker.md', lang)}>
            Milvus Standalone <ArrowRight size={14} />
          </a></span>
          <CopyButton text={code} lang={lang} />
        </div>
        <pre tabIndex={0}><code>{highlighted}</code></pre>
      </div>
    </div>
  </section>;
}
