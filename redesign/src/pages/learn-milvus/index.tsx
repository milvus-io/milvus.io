import Link from 'next/link';
import clsx from 'clsx';
import { ArrowRight, Disc3, Grid2X2, Network, Ruler } from 'lucide-react';
import { useTranslation, Trans } from 'react-i18next';
import { useGlobalLocale } from '@/hooks/use-global-locale';
import Layout from '@/components/layout/commonLayout';
import LearnMilvusSeo from '@/components/learn-milvus/components/LearnMilvusSeo';
import styles from '@/components/learn-milvus/learnMilvus.module.css';

export default function LearnMilvusHome() {
  const { locale, getLocalePath } = useGlobalLocale();
  const { t } = useTranslation('learnMilvus', { lng: locale });

  const PAGES = [
    { to: '/learn-milvus/metric', icon: Ruler, title: t('home.cards.metric.title'), desc: t('home.cards.metric.desc') },
    { to: '/learn-milvus/ivf', icon: Grid2X2, title: t('home.cards.ivf.title'), desc: t('home.cards.ivf.desc') },
    { to: '/learn-milvus/hnsw', icon: Network, title: t('home.cards.hnsw.title'), desc: t('home.cards.hnsw.desc') },
    { to: '/learn-milvus/diskann', icon: Disc3, title: t('home.cards.diskann.title'), desc: t('home.cards.diskann.desc') },
  ];

  return (
    <Layout disableSelfHreflang>
      <LearnMilvusSeo
        path="/learn-milvus"
        title={t('home.metaTitle')}
        description={t('home.metaDesc')}
        ogImage="/images/learn-milvus/og-home.png"
      />
      <main dir={locale === 'ar' ? 'rtl' : undefined}>
        <header className="section-hero">
          <div className="section-shell">
            <h1 className="section-heading">{t('home.title')}</h1>
            <p className="section-lead">
              <Trans t={t} i18nKey="home.subtitle" components={{ strong: <strong key="strong" /> }} />
            </p>
          </div>
        </header>
        <div className={clsx('section-shell', styles.homeGrid)}>
          {PAGES.map(({ to, title, desc, icon: Icon }) => (
            <Link prefetch={false} key={to} href={getLocalePath(to)} className={styles.homeCard}>
              <span className={styles.homeCardSymbol} aria-hidden="true"><Icon size={19} /></span>
              <ArrowRight className={styles.homeCardArrow} size={17} aria-hidden="true" />
              <h2>{title}</h2>
              <p>{desc}</p>
            </Link>
          ))}
        </div>
      </main>
    </Layout>
  );
}
