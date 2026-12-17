import { LocalizedAnchor } from '@/components/localizedLinks';
import Layout from '@/components/layout/commonLayout';
import { useTranslation } from 'react-i18next';
import styles from '@/styles/useCase.module.css';
import UseCaseCard from '@/parts/useCase/useCaseCard';
import clsx from 'clsx';
import { RightArrow } from '@/components/icons';
import { SHARE_YOUR_STORY_URL } from '@/consts/externalLinks';
import Head from 'next/head';
import { FinalUserCaseType } from '@/types/useCase';
import { LanguageEnum } from '@/types/localization';
import { ABSOLUTE_BASE_URL } from '@/consts';
import JsonLd from '@/components/JsonLd';
import { buildSchema } from '@/schema';

type Props = {
  useCaseList: FinalUserCaseType[];
  locale: LanguageEnum;
};

export function UseCase(props: Props) {
  const { useCaseList, locale = LanguageEnum.ENGLISH } = props;
  const { t } = useTranslation('useCase', { lng: locale });

  const homeUrl =
    locale === LanguageEnum.ENGLISH
      ? ABSOLUTE_BASE_URL
      : `${ABSOLUTE_BASE_URL}/${locale}`;
  const pageUrl =
    locale === LanguageEnum.ENGLISH
      ? `${ABSOLUTE_BASE_URL}/use-cases`
      : `${ABSOLUTE_BASE_URL}/${locale}/use-cases`;
  const ldSchemas = [
    buildSchema('collectionPage', {
      absoluteUrl: pageUrl,
      name: t('title') || 'Milvus Use Cases',
      desc:
        t('desc') ||
        'Discover Milvus use cases across various industries to unveil the power of purpose-built vector databases.',
      inLanguage: locale,
      items: (useCaseList || [])
        .filter(item => item?.name)
        .map(item => ({
          name: item.name,
          url: item.link || undefined,
          description: item.description || undefined,
        })),
    }),
    buildSchema('breadcrumb', [
      { name: 'Home', url: homeUrl },
      { name: t('title') || 'Use cases', url: pageUrl },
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
      <main className={styles.casePageContainer}>
        <section className="section-hero">
          <div className="section-shell">
            <h1 className="section-heading">{t('title')}</h1>
            <p className="section-lead">{t('desc')}</p>
          </div>
        </section>
        {useCaseList.length > 0 && (
          <div className={clsx('section-shell', styles.listSection)}>
            <div className={styles.caseGrid}>
              {useCaseList.map(useCase => (
                <UseCaseCard key={useCase.name} useCase={useCase} />
              ))}
            </div>
          </div>
        )}
        <section className={clsx('section-shell', styles.shareSection)}>
          <h2>{t('shareSection.title')}</h2>
          <p className={styles.desc}>{t('shareSection.desc')}</p>
          <LocalizedAnchor
            href={SHARE_YOUR_STORY_URL}
            className={styles.linkBtn}
            target="_blank"
            rel="noopener"
          >
            {t('shareSection.cta')}
            <RightArrow />
          </LocalizedAnchor>
        </section>
      </main>
    </Layout>
  );
}
