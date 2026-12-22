import React, { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useTranslation, Trans } from 'react-i18next';
import Layout from '@/components/layout/commonLayout';
import Head from 'next/head';
import styles from '@/styles/404.module.css';
import clsx from 'clsx';
import BlogCard from '@/components/card/BlogCard';
import blogUtils from '@/utils/blog.utils';
import { splitRoute } from '@/i18n/routes';
import CustomButton from '@/components/customButton';
import { RightWholeArrow } from '@/components/icons';
import DevelopSection from '@/parts/home/developSection';
import { useGlobalLocale } from '@/hooks/use-global-locale';

const NotFoundPage = (props: Awaited<ReturnType<typeof getStaticProps>>['props']) => {
  const { locale, getLocalePath } = useGlobalLocale();
  const { t } = useTranslation('notFound', { lng: locale });
  const { blogList } = props;

  const router = useRouter();
  const pagePath = router.asPath;

  useEffect(() => {
    if (splitRoute(pagePath).locale !== locale) return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'page_view_404',
      page_path: pagePath.split(/[?#]/)[0],
      referrer: document.referrer,
    });
  }, [pagePath, locale]);

  const navigatorCards = [
    {
      name: t('docs'),
      link: '/docs',
    },
    {
      name: t('homepage'),
      link: '/',
    },
    {
      name: t('tutorial'),
      link: '/docs/tutorials-overview.md',
    },
  ];

  return (
    <Layout>
      <main>
        <Head>
          <title>{t('title')} | Milvus</title>
          <meta name="robots" content="noindex" />
        </Head>

        <section className={clsx('section-hero', styles.navContainer)}>
          <div className="section-shell">
            <h1 className={clsx('section-heading', styles.pageTitle)}>{t('title')}</h1>
            <p className={styles.abstract}>
              <Trans
                t={t}
                i18nKey="content"
                components={[<br key="splitter"></br>]}
              />
            </p>
            <p className={styles.subtitle}>{t('subtitle')}</p>
            <ul className={styles.navList}>
              {navigatorCards.map(v => (
                <li key={v.name}>
                  <CustomButton
                    prefetch={false}
                    href={getLocalePath(v.link)}
                    endIcon={<RightWholeArrow />}
                    variant="outlined"
                    className={styles.navButton}
                  >
                    {v.name}
                  </CustomButton>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section
          className={clsx('section-shell', styles.exploreContainer)}
        >
          <h2>{t('explore.title')}</h2>
          <p>{t('explore.desc')}</p>

          <ul className={styles.blogList}>
            {blogList.map(blog => (
              <li key={blog.id}>
                <BlogCard
                  title={blog.title}
                  desc={blog.desc}
                  tags={blog.tags}
                  cover={blog.cover}
                  path={blog.id}
                  locale={locale}
                />
              </li>
            ))}
          </ul>
          <div className={styles.whatIsMilvusWrapper}>
            <h2>{t('explore.whatIsMilvus.title')}</h2>
            <p>{t('explore.whatIsMilvus.desc')}</p>
            <CustomButton
              endIcon={<RightWholeArrow />}
              prefetch={false}
              href={getLocalePath('/docs/overview.md')}
              className={styles.learnMoreButton}
            >
              {t('explore.whatIsMilvus.learnMore')}
            </CustomButton>
          </div>
        </section>
        <DevelopSection showMeetup={false} />
      </main>
    </Layout>
  );
};
export default NotFoundPage;

export const getStaticProps = async () => {
  const list = blogUtils.getListData();

  // they want to display the blogs in specific order
  const featuredIds = [
    'introduce-milvus-2-6-built-for-scale-designed-to-reduce-costs.md',
    'journey-to-35k-github-stars-story-of-building-milvus-from-scratch.md',
    'benchmarks-lie-vector-dbs-deserve-a-real-test.md',
  ];
  const blogList = featuredIds.flatMap(id => {
    const post = list.find(item => item.id === id);
    if (!post) return [];
    return [{ id, title: post.title, desc: post.desc || '', tags: post.tags, cover: post.cover }];
  });
  return { props: { blogList } };
};
