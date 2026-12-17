import Head from 'next/head';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ArrowUpRight, Cloud, Layers3, Network, Server } from 'lucide-react';
import Layout from '@/components/layout/commonLayout';
import JsonLd from '@/components/JsonLd';
import { LocalizedAnchor } from '@/components/localizedLinks';
import { buildSchema, SITE } from '@/schema';
import { ABSOLUTE_BASE_URL, CLOUD_SIGNUP_LINK, GITHUB_MILVUS_LINK } from '@/consts';
import { getHreflang } from '@/types/localization';
import { customers } from './customers';
import Announcements from './Announcements';
import Benchmark from './Benchmark';
import Demos from './Demos';
import SearchLab from './SearchLab';
import { Inside, Production, Release, releaseFeatures } from './Inside';
import { localize } from '../i18n/routes';
import type { homeProps } from './homeProps';
import VectorField from './VectorField';
import css from './home.module.css';

const deployments = [
  { key: 'standalone', title: 'Milvus Standalone', href: '/docs/install_standalone-docker.md', Icon: Server },
  { key: 'distributed', title: 'Milvus Distributed', href: '/docs/install_cluster-helm.md', Icon: Network },
  { key: 'cloud', title: 'Zilliz Cloud', href: CLOUD_SIGNUP_LINK, Icon: Layers3 },
] as const;

export default function Home({ lang, release, copy, headlines, benchmark, demos, experience, guides, articles, version }: ReturnType<typeof homeProps>['props']) {
  const { t } = useTranslation('home', { lng: lang });
  const { t: common } = useTranslation('common', { lng: lang });
  const { t: nav } = useTranslation('header', { lng: lang });
  const go = (path: string) => localize(path, lang);
  const url = ABSOLUTE_BASE_URL + go('/');
  const language = getHreflang(lang);
  const title = `Milvus ${version} | ${release.title}`;
  const description = release.summary;

  return <Layout>
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta name="twitter:card" content="summary_large_image" />
    </Head>
    <JsonLd schema={[
      buildSchema('organization'),
      buildSchema('website', { inLanguage: language }),
      buildSchema('webPage', { absoluteUrl: url, name: title, desc: description,
        inLanguage: language, about: { '@id': SITE.softwareAppId } }),
      buildSchema('softwareApp', { desc: description, inLanguage: language,
        codeRepository: GITHUB_MILVUS_LINK, offerUrl: CLOUD_SIGNUP_LINK, softwareVersion: version,
        featureList: releaseFeatures.map(([key, , name]) => `${name} · ${release[key][0]}`) }),
    ]} />
    <main className={css.home}>
      <section className={css.hero}>
        <div className={'mv-limit ' + css.heroInner}>
          <div className={css.intro}>
            <Announcements key={lang} items={headlines} labels={copy.announcements}
              release={copy.release} version={version} cloudOffer={copy.cloudOffer} />
            <h1>
              {t('title').split(/(<0\s*\/>|<1>.*?<\/1>)/g).map((part, index) => {
                if (part.startsWith('<0')) return <wbr key={index} />;
                if (part.startsWith('<1>')) return <span key={index} className={css.accent}>{part.slice(3, -4)}</span>;
                return part;
              })}
            </h1>
            <p>{copy.intro}</p>
            <div className={css.actions}>
              <a className={css.primary} href={go('/docs/quickstart.md#Use-an-existing-Milvus-server')}>
                {t('buttons.quickStart')}
              </a>
              <LocalizedAnchor className={css.secondary} href={CLOUD_SIGNUP_LINK} target="_blank" rel="noopener"
                data-utm-campaign="milvus_homepage_center" data-utm-content="homepage">
                <Cloud size={17} aria-hidden="true" />
                <span>{common('v3trans.home.banner.tryManaged')}</span>
              </LocalizedAnchor>
            </div>
          </div>
          <VectorField key={lang} cloudOffer={copy.cloudOffer} />
        </div>
      </section>
      <section className={css.trust} aria-labelledby="teams-title">
        <h2 id="teams-title">{experience.trust}</h2>
        <ul className={css.logos} role="list">
          {customers.map(({ id, name, logo, width }) => <li key={id}>
            <img alt={name} src={logo} loading="lazy" decoding="async" fetchPriority="low" width={width} height="44" />
          </li>)}
        </ul>
      </section>
      <Benchmark lang={lang} copy={benchmark} />
      <Release lang={lang} release={release} />
      <div className={css.band}>
        <Demos lang={lang} copy={demos} />
      </div>
      <SearchLab lang={lang} copy={experience} title={copy.start} />
      <Inside lang={lang} copy={experience} />
      <section className={'mv-limit ' + css.deploy} aria-labelledby="deploy-title">
        <h2 id="deploy-title">{copy.deploy}</h2>
        <div>{deployments.map(({ key, title, href, Icon }) => {
          const external = key === 'cloud';
          return <LocalizedAnchor href={external ? href : go(href)} key={key}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener' : undefined}
            data-utm-campaign={external ? 'milvus_homepage_deploy' : undefined}
            data-utm-content={external ? 'homepage' : undefined}>
            <Icon size={26} strokeWidth={1.55} />
            <h3>{title}{external ? <ArrowUpRight size={17} /> : <ArrowRight size={17} />}</h3>
            <p>{copy.deployments[key]}</p>
          </LocalizedAnchor>;
        })}</div>
      </section>
      <div className={css.band}>
        <div className={'mv-limit ' + css.directory}>
          <section id="guides" aria-labelledby="guides-title">
            <h2 id="guides-title">{copy.guides}</h2>
            {guides.map(({ title, id }) => <a key={id} href={go('/docs/' + id)}>
              {title}<ArrowRight size={17} />
            </a>)}
          </section>
          <section>
            <h2><a href={go('/blog')}>{nav('blog')}<ArrowRight /></a></h2>
            {articles.map(({ title, date, id }) => <a key={id} href={go('/blog/' + encodeURIComponent(id))}>
              <span>{date && <time dateTime={date}>{date.slice(0, 10)}</time>}{title}</span>
              <ArrowRight size={17} />
            </a>)}
          </section>
        </div>
      </div>
      <Production copy={experience} />
    </main>
  </Layout>;
}
