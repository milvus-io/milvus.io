import React from 'react';
import styles from '@/styles/intro.module.css';
import clsx from 'clsx';
import Layout from '@/components/layout/commonLayout';
import { useTranslation } from 'react-i18next';
import Head from 'next/head';
import { DISCORD_INVITE_URL, MEETUP_URL } from '@/consts/externalLinks';
import Link from 'next/link';
import { ABSOLUTE_BASE_URL } from '@/consts';
import { LanguageEnum } from '@/types/localization';
import JsonLd from '@/components/JsonLd';
import { buildSchema, SITE } from '@/schema';

interface Key {
  title: string;
  content: string;
}

const contents = [
  ['vector-embeddings', 'embedding.title'],
  ['embedding-use-cases', 'useFor.title'],
  ['vector-databases', 'milvusIsAVdb.title'],
  ['milvus-capabilities', 'difference.title'],
  ['milvus-architecture', 'workInNutshell.title'],
  ['learn-more', 'whereToGo.title'],
] as const;

type Props = {
  locale: LanguageEnum;
};

export function IntroMilvus(props: Props) {
  const { locale = LanguageEnum.ENGLISH } = props;
  const { t } = useTranslation('intro', { lng: locale });

  const usedForKeys = t('useFor.keys', {
    returnObjects: true,
  }) as Key[];

  const milvusIsAVdbKeys = t('milvusIsAVdb.features', {
    returnObjects: true,
  }) as string[];

  const differenceKeys = t('difference.keys', {
    returnObjects: true,
  }) as Key[];

  const nutShellKeys1 = [
    <li key="sub2FeatureF1">
      <h4>
        The Root Coordinator:&nbsp;&nbsp;
        <span className={styles.thinText}>
          managing data-related tasks and global timestamps
        </span>
      </h4>
    </li>,
    <li key="sub2FeatureF2">
      <h4>
        The Query Coordinator:&nbsp;&nbsp;
        <span className={styles.thinText}>
          overseeing query nodes for search operations
        </span>
      </h4>
    </li>,
    <li key="sub2FeatureF3">
      <h4>
        The Data Coordinator:&nbsp;&nbsp;
        <span className={styles.thinText}>
          handling data nodes and metadata
        </span>
      </h4>
    </li>,
    <li key="sub2FeatureF4">
      <h4>
        The Index Coordinator:&nbsp;&nbsp;
        <span className={styles.thinText}>
          maintaining index nodes and metadata
        </span>
      </h4>
    </li>,
  ];
  const nutShellKeys2 = [
    <li key="sub4FeatureF1">
      <h4>
        Meta store:&nbsp;&nbsp;
        <span className={styles.thinText}>
          using etcd for metadata snapshots and system health checks
        </span>
      </h4>
    </li>,
    <li key="sub4FeatureF2">
      <h4>
        Log broker:&nbsp;&nbsp;
        <span className={styles.thinText}>
          for streaming data persistence and recovery, utilizing Pulsar or
          RocksDB
        </span>
      </h4>
    </li>,
    <li key="sub4FeatureF3">
      <h4>
        Object storage:&nbsp;&nbsp;
        <span className={styles.thinText}>
          storing log snapshots, index files, and query results, with support
          for services like AWS S3, Azure Blob Storage, and MinIO
        </span>
      </h4>
    </li>,
  ];

  const homeUrl =
    locale === LanguageEnum.ENGLISH
      ? ABSOLUTE_BASE_URL
      : `${ABSOLUTE_BASE_URL}/${locale}`;
  const introUrl =
    locale === LanguageEnum.ENGLISH
      ? `${ABSOLUTE_BASE_URL}/intro`
      : `${ABSOLUTE_BASE_URL}/${locale}/intro`;
  const ldSchemas = [
    buildSchema('techArticle', {
      absoluteUrl: introUrl,
      title: t('title') || 'What is Milvus',
      desc:
        t('desc') ||
        'All you need to know about vector embedding, vector search, and why Milvus is a purpose-built vector database.',
      inLanguage: locale,
      about: {
        '@type': 'SoftwareApplication',
        '@id': SITE.softwareAppId,
        name: SITE.name,
        url: SITE.url,
      },
    }),
    buildSchema('breadcrumb', [
      { name: 'Home', url: homeUrl },
      { name: t('title') || 'What is Milvus', url: introUrl },
    ]),
  ];

  return (
    <Layout>
      <Head>
        <title>{t('title')} | Milvus</title>
        <meta name="description" content={t('desc').replace(/<[^>]*>/g, '')} />
        <meta property="og:title" content={t('title') + ' | Milvus'} />
        <meta property="og:description" content={t('desc').replace(/<[^>]*>/g, '')} />
      </Head>
      <JsonLd schema={ldSchemas} />

      <main>
        <section className={clsx('section-hero', styles.headerSection)}>
          <div className="section-shell">
            <h1 className="section-heading">{t('title')}</h1>
            <p className="section-lead">{t('desc')}</p>
          </div>
        </section>

        <div className={clsx('section-shell', styles.contentSection)}>
          <nav className={styles.sectionNav} aria-label={t('title')}>
            {contents.map(([id, label]) => <a key={id} href={`#${id}`}>{t(label)}</a>)}
          </nav>
          <article>
            <section className={styles.paragraphWrapper} id="vector-embeddings">
              <h2>{t('embedding.title')}</h2>
              <p>{t('embedding.desc1')}</p>
              <p>{t('embedding.desc2')}</p>
            </section>
            <figure className={styles.imageWrapper}>
              <img
                src="/images/embedding.png"
                alt="What are vector embeddings?"
              />
            </figure>

            <section className={styles.paragraphWrapper} id="embedding-use-cases">
              <h2>{t('useFor.title')}</h2>
              <p>{t('useFor.content')}</p>

              <ul>
                {usedForKeys.map(v => (
                  <li key={v.title}>
                    <h4>{v.title}</h4>
                    <p>{v.content}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className={styles.paragraphWrapper} id="vector-databases">
              <h2>{t('milvusIsAVdb.title')}</h2>
              <p>{t('milvusIsAVdb.desc1')}</p>
              <p>{t('milvusIsAVdb.desc2')}</p>
              <ul>
                {milvusIsAVdbKeys.map(v => (
                  <li key={v}>
                    <h4>{v}</h4>
                  </li>
                ))}
              </ul>
              <p>{t('milvusIsAVdb.desc3')}</p>

              <h3>{t('milvusIsAVdb.vdbVsVsl.title')}</h3>
              <p>{t('milvusIsAVdb.vdbVsVsl.content1')}</p>
              <p>{t('milvusIsAVdb.vdbVsVsl.content2')}</p>

              <h3>{t('milvusIsAVdb.vdbVsVsp.title')}</h3>
              <p>{t('milvusIsAVdb.vdbVsVsp.content1')}</p>
              <p>{t('milvusIsAVdb.vdbVsVsp.content2')}</p>
            </section>

            <section className={styles.paragraphWrapper} id="milvus-capabilities">
              <h2>{t('difference.title')}</h2>
              <p>{t('difference.desc')}</p>
              <ul>
                {differenceKeys.map(v => (
                  <li key={v.title}>
                    <h4>{v.title}</h4>
                    <p>{v.content}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className={styles.paragraphWrapper} id="milvus-architecture">
              <h2>{t('workInNutshell.title')}</h2>
              <p>{t('workInNutshell.content')}</p>

              <h3>{t('workInNutshell.sub1.title')}</h3>
              <p>{t('workInNutshell.sub1.content')}</p>

              <h3>{t('workInNutshell.sub2.title')}</h3>
              <p>{t('workInNutshell.sub2.content')}</p>
              <ul>{nutShellKeys1.map(v => v)}</ul>

              <h3>{t('workInNutshell.sub3.title')}</h3>
              <p>{t('workInNutshell.sub3.content')}</p>

              <h3>{t('workInNutshell.sub4.title')}</h3>
              <p>{t('workInNutshell.sub4.content')}</p>
              <ul>{nutShellKeys2.map(v => v)}</ul>
            </section>
            <figure className={styles.imageWrapper}>
              <img
                src="https://milvus.io/docs/v2.5.x/assets/highly-decoupled-architecture.png"
                alt="Milvus Architecture Overview"
              />
            </figure>

            <section className={styles.paragraphWrapper} id="learn-more">
              <h2>{t('whereToGo.title')}</h2>
              <ul>
                <li>
                  To get hands-on experience with Milvus, follow the &nbsp;
                  <Link href="/blog/how-to-get-started-with-milvus.md">
                    get started guide
                  </Link>
                  .
                </li>
                <li>
                  To understand Milvus in more detail, read the&nbsp;
                  <Link href="/docs">Documentation</Link>. 
                </li>
                <li>
                  Browse through the&nbsp;
                  <Link href="/use-cases">Use Cases</Link>&nbsp;to learn how other
                  users in our worldwide community are getting value from Milvus.
                </li>
              </ul>
              <p>
                Join a local&nbsp;
                <a href={MEETUP_URL} target="_blank" rel="noopener">
                  Unstructured Data
                </a>
                &nbsp; meetup and our&nbsp;
                <a href={DISCORD_INVITE_URL} target="_blank" rel="noopener">
                  Discord
                </a>
                .
              </p>
            </section>
          </article>
        </div>
      </main>
    </Layout>
  );
}
