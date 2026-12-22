import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { LocalizedAnchor } from '@/components/localizedLinks';
import { CLOUD_SIGNUP_LINK } from '@/consts';
import type { LanguageEnum } from '@/types/localization';
import type { BenchmarkCopy } from './benchmarkCopy';
import css from './benchmark.module.css';

const report = 'https://zilliz.com/vdbbench-leaderboard?dataset=vectorSearch';
const signup = CLOUD_SIGNUP_LINK + '?utm_source=milvusio&utm_medium=referral&utm_campaign=milvus_homepage_benchmark';
const datasets = [
  { name: 'Cohere 1M', id: 'cohere_1m' },
  { name: 'Cohere 10M', id: 'cohere_10m' },
] as const;

// Use the systems shown in VectorDBBench's $1,000/month latency table.
// Keep P99 and recall from the same row as each QPS result.
const snapshot = '2026-12-17';
type Sample = readonly [qps: number, p99: number, recall: number];
const results: { name: string; config: string; hardware: string; compact: string; samples: [Sample, Sample] }[] = [
  { name: 'Zilliz Cloud', config: 'ZillizCloud-8cu-perf', hardware: '8 CU · Performance', compact: '8 CU',
    samples: [[13316.23, 2, .9383], [7385.21, 2.1, .9384]] },
  { name: 'Milvus', config: 'Milvus-16c64g-sq4u-fp16-force_merge', hardware: '16 vCPU · 64 GB · SQ4U + FP16', compact: '16c64g · SQ4U',
    samples: [[9575.69, 2.3, .9189], [3917.20, 2.4, .9203]] },
  { name: 'OpenSearch', config: 'OpenSearch-16c128g-force_merge', hardware: '16 vCPU · 128 GB', compact: '16c128g',
    samples: [[3055.01, 7.2, .9066], [1557.36, 10.8, .9244]] },
  { name: 'Elastic Cloud', config: 'ElasticCloud-8c60g-force_merge', hardware: '8 vCPU · 60 GB', compact: '8c60g',
    samples: [[2353.89, 17.1, .9143], [1452.15, 10.8, .9042]] },
  { name: 'Qdrant Cloud', config: 'QdrantCloud-16c64g', hardware: '16 vCPU · 64 GB', compact: '16c64g',
    samples: [[1242.43, 6.4, .9474], [446.91, 9.2, .9357]] },
  { name: 'Pinecone', config: 'Pinecone-p2.x8-1node', hardware: 'p2.x8 × 1', compact: 'p2.x8 × 1',
    samples: [[1146.53, 13.7, .9262], [1131.31, 14.1, .9024]] },
];

export default function Benchmark({ lang, copy }: { lang: LanguageEnum; copy: BenchmarkCopy }) {
  const [selected, setSelected] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const dataset = datasets[selected];
  const format = (digits: number) => new Intl.NumberFormat(lang, {
    minimumFractionDigits: digits, maximumFractionDigits: digits,
  });
  const qpsFormat = format(0);
  const latencyFormat = format(1);
  const recallFormat = format(2);
  const ranked = results.map(row => ({ ...row, sample: row.samples[selected] }))
    .sort((a, b) => b.sample[0] - a.sample[0]);
  const max = ranked[0].sample[0];
  return (
    <section className={css.benchmark} id="benchmarks" aria-labelledby="benchmark-title">
      <div className={'mv-limit ' + css.layout}>
        <h2 id="benchmark-title">{copy.heading}</h2>
        <a className={css.report} href={report} target="_blank" rel="noopener">
          <time dateTime={snapshot} dir="ltr">{snapshot}</time>
          <span>VectorDBBench <ArrowUpRight size={15} aria-hidden="true" /></span>
        </a>
        <div className={css.controls}>
          <div role="group" aria-label={copy.dataset} className={css.datasets}>
            {datasets.map(({ name }, i) => (
              <button type="button" key={name} aria-pressed={selected === i} onClick={() => setSelected(i)}>
                <bdi>{name}</bdi>
              </button>
            ))}
          </div>
          <span>{copy.budget} · <bdi>768D</bdi></span>
        </div>
        <span className={css.status} role="status">
          {dataset.name}. {ranked.slice(0, 2).map(row =>
            row.name + ' ' + qpsFormat.format(row.sample[0]) + ' QPS'
          ).join(', ')}
        </span>
        <table className={css.results} aria-labelledby="benchmark-title">
          <thead>
            <tr>
              <th scope="col">{copy.system}</th>
              <th scope="col" className={css.config}>{copy.configuration}</th>
              <th scope="col"><bdi>QPS ↑</bdi></th>
              <th scope="col"><bdi>P99 ↓</bdi></th>
              <th scope="col">{copy.recall}<span aria-hidden="true"> ↑</span></th>
            </tr>
          </thead>
          <tbody>
            {ranked.map(({ name, config, hardware, compact, sample }) => {
              const [qps, p99, recall] = sample;
              return (
                <tr key={name}>
                  <th scope="row" title={config}>
                    {name === 'Zilliz Cloud' ? (
                      <LocalizedAnchor className={css.signup} href={signup + '&utm_content=' + dataset.id}
                        data-entry-button={'milvus_homepage_benchmark_' + dataset.id}
                        target="_blank" rel="noopener" aria-label={name + ' · ' + copy.signup}>
                        <bdi>{name}</bdi>
                        <span>{copy.signup}</span><ArrowUpRight size={14} aria-hidden="true" />
                      </LocalizedAnchor>
                    ) : <bdi>{name}</bdi>}
                  </th>
                  <td className={css.config}>
                    <span dir="ltr">{hardware}</span><span dir="ltr">{compact}</span>
                  </td>
                  <td>
                    <div className={css.throughput}>
                      <span aria-hidden="true"><i style={{ width: qps / max * 100 + '%' }} /></span>
                      <bdi>{qpsFormat.format(qps)}</bdi>
                    </div>
                  </td>
                  <td><bdi>{latencyFormat.format(p99)} ms</bdi></td>
                  <td><bdi dir="ltr">{recallFormat.format(recall * 100)}%</bdi></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <button type="button" className={css.toggle} aria-controls="benchmark-specs"
          aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {copy.details}<ChevronDown size={15} aria-hidden="true" />
        </button>
        <div className={css.notes} id="benchmark-specs" data-expanded={expanded}>
          <dl>
            {ranked.map(({ name, hardware }) => (
              <div key={name}>
                <dt><bdi>{name}</bdi></dt>
                <dd><bdi>{hardware}</bdi></dd>
              </div>
            ))}
          </dl>
          <p>{copy.setup}</p>
        </div>
      </div>
    </section>
  );
}
