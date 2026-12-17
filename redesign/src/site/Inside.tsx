import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Cpu, Layers3, Network, Terminal } from 'lucide-react';
import type { LanguageEnum } from '@/types/localization';
import type { ReleaseCopy } from './releaseCopy';
import type { Experience } from './experience';
import { stories } from './customers';
import { localize } from '../i18n/routes';
import css from './inside.module.css';

const routes = [
  'M295 58 V96',
  'M295 144 V155 Q295 165 285 165 H154 Q144 165 144 175 V186',
  'M295 144 V155 Q295 165 305 165 H436 Q446 165 446 175 V186',
  'M144 234 V272', 'M446 234 V272',
];

function Schematic({ step }: { step: number }) {
  const blocks = [
    { x: 295, y: 34, title: 'MilvusClient', Icon: Terminal, active: step !== 1 },
    { x: 295, y: 120, title: 'Proxy', Icon: Network, active: step !== 1 },
    ...[144, 446].flatMap(x => [
      { x, y: 210, title: 'Streaming Node', Icon: Cpu, active: true },
      { x, y: 296, title: 'Query Node', Icon: Layers3, active: step === 1 },
    ]),
  ];
  return <svg className={css.schematic} viewBox="0 0 590 330" aria-hidden="true" direction="ltr">
    <defs>
      <pattern id="dots" x="0" y="0" width="19" height="19" patternUnits="userSpaceOnUse">
        <circle fill="#b1d0e0" cx="1" cy="1" r=".95" />
      </pattern>
    </defs>
    <rect width="590" height="330" fill="url(#dots)" />
    <g fill="none" strokeWidth={2}>
      {routes.map((d,i) => <g key={d}>
        <path d={d} stroke="#b8cdda" />
        {(step === 1 ? i >= 3 : i < 3) && <path key={step} d={d} stroke="#009fe3" className={css.flow}
          style={{ animationDirection: step === 2 ? 'reverse' : 'normal' }} />}
      </g>)}
    </g>
    {blocks.map(({ x, y, title, Icon, active }) =>
      <g transform={`translate(${x},${y})`} key={x + title} className={active ? css.active : undefined}>
        <rect x="-121" y="-20" width="242" height="48" rx="9" fill="#1545660d" />
        <rect className={css.node} x="-121" y="-24" width="242" height="48" rx="9" />
        <Icon x={-101} y={-12} size={24} color={active ? '#00caff' : '#60839b'} strokeWidth={1.65} />
        <text x={-63} y={7} fontSize={20} fontWeight="500">{title}</text>
      </g>)}
    {step !== 1 && <text x="312" y="83" fontSize="17" fontFamily="Geist Mono, monospace" fill="#315773">
      {step === 2 ? '↑ top_k' : '↓ search()'}
    </text>}
  </svg>;
}

export function Inside({ lang, copy }: { lang: LanguageEnum; copy: Experience }) {
  const [step, setStep] = useState(0);
  return <section className={css.band} id="architecture" aria-labelledby="architecture-title">
    <div className={'mv-limit ' + css.inside}>
      <div>
        <h2 id="architecture-title">{copy.inside}</h2>
        <div className={css.steps}>
          {copy.steps.map((text, i) => <button type="button" key={i} aria-pressed={i === step} onClick={() => setStep(i)}>
            <span dir="ltr">0{i + 1}</span>{text}
          </button>)}
        </div>
        <a className={css.link} href={localize('/docs/data_processing.md', lang)}>{copy.architecture}<ArrowRight size={16} /></a>
      </div>
      <Schematic step={step} />
    </div>
  </section>;
}

const report = '/blog/announcing-milvus-3-lake-native-vector-search-and-a-more-powerful-retrieval-engine.md#4-BM25-Index-Compression-and-SINDI';

export function Production({ copy }: { copy: Experience }) {
  return <section className={'mv-limit ' + css.production} id="customers" aria-labelledby="cases-title">
    <div className={css.heading}>
      <h2 id="cases-title">{copy.stories}</h2>
      <a className={css.link} href="https://zilliz.com/customers" target="_blank" rel="noopener">{copy.allStories}<ArrowUpRight size={17} /></a>
    </div>
    <div className={css.stories}>
      {stories.map(({ id, name, logo, story: { width, deployment } }) => {
        const [title, summary] = copy.cases[id];
        return <a key={id} href={`https://zilliz.com/customers/${id}`} target="_blank" rel="noopener">
          <img src={logo} loading="lazy" alt={name} width={width} height="32" />
          <h3>{title}</h3>
          <p>{summary}</p>
          <div className={css.storyFooter}>
            <span>{deployment === 'self' ? copy.selfHosted : <bdi>{deployment}</bdi>}</span>
            <span>{copy.readStory}<ArrowUpRight size={16} /></span>
          </div>
        </a>;
      })}
    </div>
  </section>;
}

export const releaseFeatures = [
  ['lake', 'create-an-external-collection', 'External Collection'],
  ['documents', 'search-with-embedding-lists', 'DiskANN'],
  ['facets', 'search-aggregation', 'Search Aggregation'],
  ['schema', 'add-fields-to-an-existing-collection', 'BM25'],
  ['snapshots', 'manage-snapshots', 'Snapshot'],
  ['sparse', 'sparse-inverted-index', 'SINDI'],
] as const;

function exampleLinks(text: string, lang: LanguageEnum) {
  return text.split(/(Storage V3|DiskANN|SINDI)/).map((part, index) => {
    const path = part === 'Storage V3' ? '/docs/storage-v3.md' :
      part === 'DiskANN' ? '/docs/index-structarray-fields.md' :
      part === 'SINDI' ? report : null;
    return path ? <a key={index} href={localize(path, lang)}>{part}</a> : part;
  });
}

function Illustration({ kind }: { kind: typeof releaseFeatures[number][0] }) {
  return <svg className={css.example} aria-hidden="true" viewBox="0 0 300 100" fill="none" direction="ltr">
    {kind === 'lake' && <>
      {[0, 1, 2].map(i => <g key={i} transform={`translate(${33 + i * 10} ${28 - i * 7})`}>
        <rect width="66" height="55" rx="5" fill="white" stroke="#6994ad" />
        {[0, 1, 2].map(j => <path key={j} d={`M11 ${15 + j * 12} h44`} stroke="#90c8de" strokeWidth="5" />)}
      </g>)}
      <path d="M120 43 H159 Q170 43 170 54 V60 Q170 70 181 70 H202" stroke="#008ec7" strokeDasharray="4 4" />
      <path d="M202 70L221 24 254 37 263 71 236 81Z M202 70L254 37 M221 24L236 81 M263 71L221 24" stroke="#69bedb" />
      {[[202,70],[221,24],[254,37],[263,71],[236,81]].map(([x,y]) =>
        <circle key={x} cx={x} cy={y} r="5" fill="var(--mv-accent)" />)}
    </>}
    {kind === 'documents' && [1, 3, 0].map((best, i) =>
      <g key={i} transform={`translate(41 ${12 + i * 29})`}>
        <rect x="0" y="6" width="30" height="8" rx="4" fill="#26445e" />
        <path d="M35 10H46 M163 10H182" stroke="#84aec1" strokeDasharray="3 2" />
        {[0,1,2,3].map(j => <rect key={j} x={51 + j * 28} width="23" height="20" rx="3"
          fill={j === best ? 'var(--mv-accent)' : '#c3e4f3'} />)}
        <path d={`M183 10 H${190 + best * 6}`} stroke="#009fd6" strokeWidth="6" strokeLinecap="round" />
      </g>)}
    {kind === 'facets' && <>
      {[0, 1, 0, 2, 0, 1].map((group, i) =>
        <g key={i}>
          <path d={`M74 ${13 + i*15} C121 ${13 + i*15} 123 ${20 + group*30} 165 ${20 + group*30}`}
            stroke="#9fcddd" />
          <rect x="37" y={9 + i*15} width="37" height="8" rx="3" fill={['var(--mv-accent)','#26b0da','#345977'][group]} />
        </g>)}
      {[3,2,1].map((n,i) => <g key={i} transform={`translate(165 ${8 + i*30})`}>
        <rect width="95" height="24" rx="5" fill="#fff" stroke="#a5c8dc" />
        {Array.from({length: n}, (_, j) => <rect key={j} x={8 + j*28} y="7" width="23" height="10" rx="2"
          fill={['var(--mv-accent)','#26b0da','#345977'][i]} />)}
      </g>)}
    </>}
    {kind === 'schema' && <>
      <rect x="43" y="13" width="214" height="74" rx="6" fill="white" stroke="#92bbd2" />
      <path d="M43 33H257M43 51H257M43 69H257M81 13V87M172 13V87" stroke="#cfdfeb" />
      <rect x="172" y="13" width="85" height="74" rx="5" fill="#dcf5ff" stroke="var(--mv-accent)" strokeDasharray="4 3" />
      <path d="M52 23H70M91 23H131" stroke="#345977" strokeWidth="5" strokeLinecap="round" />
      <path d="M209 23H219M214 18V28" stroke="var(--mv-accent)" strokeWidth="2" strokeLinecap="round" />
      {[55, 36, 64].map((width, i) => <g key={i} transform={`translate(0 ${42 + i * 18})`}>
        <path d={`M53 0H65 M92 0h${width}`} stroke="#99bed3" strokeWidth="5" strokeLinecap="round" />
        {[0,1,2,3,4,5].map(j => <rect key={j} x={183+j*11} y="-4" width="8" height="8" rx="2"
          fill={(j+i*2)%5 < 2 ? 'var(--mv-accent)' : '#b7dfee'} />)}
      </g>)}
    </>}
    {kind === 'snapshots' && <>
      <path d="M37 30H262M254 24L262 30L254 36" stroke="#7aa6bf" strokeWidth="2" />
      <path d="M130 30V60Q130 73 143 73H225" stroke="var(--mv-accent)" strokeWidth="2" strokeDasharray="4 3" />
      {[54, 92, 168, 206].map(x => <circle key={x} cx={x} cy="30" r="5" fill="#fff" stroke="#77a4be" strokeWidth="2" />)}
      {[[130,30],[225,73]].map(([x,y]) => <g key={x} transform={`translate(${x} ${y})`}>
        <rect x="-17" y="-15" width="34" height="30" rx="6" stroke="var(--mv-accent)" fill="white" />
        <path d="M-9 -6H9M-9 0H9M-9 6H3" stroke="var(--mv-accent)" strokeLinecap="round" strokeWidth="3" />
      </g>)}
    </>}
    {kind === 'sparse' && <g fontFamily="Geist Mono, monospace" fontSize="14" fill="#345977">
      <defs>
        <pattern id="qps-range" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(35)">
          <rect width="6" height="6" fill="#cbefff" />
          <path d="M0 0V6" stroke="var(--mv-accent)" strokeWidth="3" />
        </pattern>
      </defs>
      <text x="14" y="36">MaxScore</text>
      <text x="14" y="74">SINDI</text>
      <rect x="96" y="24" width="13" height="14" rx="2" fill="#89a7bd" />
      <rect x="96" y="62" width="130" height="14" rx="2" fill="url(#qps-range)" />
      <path d="M96 62H161V76H96Z" fill="var(--mv-accent)" />
      <text x="286" y="36" textAnchor="end">1×</text>
      <text x="286" y="74" textAnchor="end" fill="var(--mv-blue)">5–10×</text>
    </g>}
  </svg>;
}

export function Release({ lang, release }: { lang: LanguageEnum; release: ReleaseCopy }) {
  return <section className={'mv-limit ' + css.release} id="milvus-3" aria-labelledby="release-title">
    <div className={css.heading}>
      <h2 id="release-title">{release.heading}</h2>
      <a className={css.link} href={localize('/docs/release_notes.md', lang)}>{release.notes}<ArrowRight size={16} /></a>
    </div>
    <div className={css.features}>
      {releaseFeatures.map(([key, id]) => <article key={key}>
        <Illustration kind={key} />
        <h3>{release[key][0]}</h3>
        <p>{exampleLinks(release[key][1], lang)}</p>
        <a className={css.link} href={localize('/docs/' + id + '.md', lang)}>
          {release[key][2]}<ArrowRight size={16} />
        </a>
      </article>)}
    </div>
  </section>;
}
