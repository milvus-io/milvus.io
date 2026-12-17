import Head from 'next/head';
import { ArrowRight, Check } from 'lucide-react';
import Layout from '@/components/layout/commonLayout';
import JsonLd from '@/components/JsonLd';
import { LocalizedAnchor } from '@/components/localizedLinks';
import { buildSchema, SITE } from '@/schema';
import { ABSOLUTE_BASE_URL, CLOUD_SIGNUP_LINK, GITHUB_MILVUS_LINK } from '@/consts';
import { getHreflang } from '@/types/localization';
import { BrandLogo, capabilities, customerGrid } from './customers';
import Announcements from './Announcements';
import Benchmark from './Benchmark';
import Demos from './Demos';
import Architecture from './Architecture';
import { localize } from '../i18n/routes';
import type { homeProps } from './homeProps';
import VectorField from './VectorField';
import css from './home.module.css';

const releaseBlog = '/blog/announcing-milvus-3-lake-native-vector-search-and-a-more-powerful-retrieval-engine.md';
const searchGuides = ['single-vector-search', 'full-text-search', 'filtered-search'];

function Highlight({ text }: { text: string }) {
  return <>{text.split('*').map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part)}</>;
}

export default function Home({ lang, copy, headlines, benchmark, version }: ReturnType<typeof homeProps>['props']) {
  const go = (path: string) => localize(path, lang);
  const url = ABSOLUTE_BASE_URL + go('/');
  const language = getHreflang(lang);
  const title = `Milvus | ${copy.heading.join('')}`;
  const description = copy.summary;
  const [before, accent, after] = copy.heading;

  return <Layout>
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:image:alt" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:card" content="summary_large_image" />
    </Head>
    <JsonLd schema={[
      buildSchema('organization'),
      buildSchema('website', { inLanguage: language }),
      buildSchema('webPage', { absoluteUrl: url, name: title, desc: description,
        inLanguage: language, about: { '@id': SITE.softwareAppId } }),
      buildSchema('softwareApp', { desc: description, inLanguage: language,
        codeRepository: GITHUB_MILVUS_LINK, offerUrl: CLOUD_SIGNUP_LINK, softwareVersion: version,
        featureList: copy.cases.map(([name]) => name) }),
    ]} />
    <main className={css.home}>
      <section className={css.hero}>
        <div className={css.intro}>
          <Announcements key={lang} items={headlines} labels={copy.announcements}
            release={copy.release} releaseLink={go(releaseBlog)} version={version} cloudOffer={copy.cloudOffer} />
          <h1>{before}<span className={css.accent}>{accent}</span>{after}</h1>
          <p>{copy.intro.map((part, i) => i % 2
            ? <a key={i} href={go('/docs/' + searchGuides[(i - 1) / 2] + '.md')}>{part}</a>
            : part)}</p>
          <div className={css.actions}>
            <LocalizedAnchor className={css.primary} href={CLOUD_SIGNUP_LINK} target="_blank" rel="noopener"
              data-utm-campaign="milvus_homepage_center" data-utm-content="homepage">{copy.trial}</LocalizedAnchor>
            <a className={css.link} href={go('/docs/install-overview.md')}>{copy.install}<ArrowRight size={17} /></a>
          </div>
        </div>
        <VectorField key={lang} cloudOffer={copy.cloudOffer} />
      </section>
      <section className={css.trust} aria-labelledby="teams-title">
        <h2 id="teams-title" className={css.sr}>{copy.trust}</h2>
        <ul className={css.logos} role="list">
          {customerGrid.map(id => <li key={id}>
            {['meta', 'salesforce', 'lenovo', 'shopee'].includes(id) ? <BrandLogo id={id} /> :
              <a href={'https://zilliz.com/customers/' + id} target="_blank" rel="noopener"><BrandLogo id={id} /></a>}
          </li>)}
        </ul>
      </section>
      <Architecture copy={copy} href={go('/docs/architecture_overview.md')} />
      <Demos demos={copy.demos} demoLabel={copy.demoLabel} />
      <section className={css.production} id="customers" aria-labelledby="cases-title">
        <header>
          <h2 id="cases-title">{copy.production[0]}<br />{copy.production[1]}</h2>
          <a className={css.link} href="https://zilliz.com/customers" target="_blank" rel="noopener">
            {copy.allStories}<ArrowRight size={17} />
          </a>
        </header>
        {capabilities.map(([guide, first, second], i) => {
          const [name, summary, ...stories] = copy.cases[i];
          return <div className={css.caseRow} key={guide}>
            <div>
              <h3><a href={go('/docs/' + guide + '.md')}>{name} <ArrowRight size={16} /></a></h3>
              <p>{summary}</p>
            </div>
            {[first, second].map((id, j) =>
              <a key={id} href={'https://zilliz.com/customers/' + id} target="_blank" rel="noopener">
                <BrandLogo id={id} />
                <p><Highlight text={stories[j]} /></p>
              </a>)}
          </div>;
        })}
      </section>
      <Benchmark lang={lang} copy={benchmark} />
      <section className={css.cloud} id="managed" aria-labelledby="cloud-title">
        <div>
          <h2 id="cloud-title">{copy.cloudTitle}</h2>
          <p>{copy.cloudIntro}</p>
          <div className={css.actions}>
            <LocalizedAnchor className={css.credit} href={CLOUD_SIGNUP_LINK} target="_blank" rel="noopener"
              data-utm-campaign="milvus_homepage_deploy" data-utm-content="homepage">{copy.credit}</LocalizedAnchor>
            <LocalizedAnchor className={css.link} href="https://zilliz.com/cloud"
              data-entry-button="milvus_homepage_managed_why" target="_blank" rel="noopener">
              {copy.why}<ArrowRight size={17} />
            </LocalizedAnchor>
          </div>
        </div>
        <ul>{copy.benefits.map(item =>
          <li key={item}><Check aria-hidden="true" size={17} /><p><Highlight text={item} /></p></li>
        )}</ul>
      </section>
    </main>
  </Layout>;
}
