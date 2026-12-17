import Head from 'next/head';
import Layout from '@/components/layout/commonLayout';
import SolutionCard from '@/components/card/solutionCard';
import classes from '@/styles/bootcamp.module.css';
import clsx from 'clsx';

export function Bootcamp(props) {
  const { bootcampData, locale = 'en' } = props;
  const sourceLocale = locale === 'zh' ? 'zh' : 'en';

  const { title, description, section3, section4 } = bootcampData;

  const icons: Record<string, string> = {
    IMAGE_SEARCH: '/images/bootcamp/image-search.svg',
    QUESTION_ANSWER: '/images/bootcamp/question-answering.svg',
    RECOMMENDATION: '/images/bootcamp/recommend.svg',
    VIDEO_SEARCH: '/images/bootcamp/video-search.svg',
    AUDIO_SEARCH: '/images/bootcamp/audio-search.svg',
    MOLECULAR: '/images/bootcamp/molecular.svg',
    DNA_CLASS: '/images/bootcamp/hybrid.svg',
  };

  return (
    <Layout canonicalUrl={sourceLocale === 'en' ? 'https://milvus.io/bootcamp' : undefined}
      disableSelfHreflang={sourceLocale !== locale}>
      <Head>
        <title>{title} | Milvus</title>
        <meta name="description" content={description.join(' ').replace(/<[^>]*>/g, '').split(/(?<=\.) |(?<=。)/)[0]} />
      </Head>

      <main lang={sourceLocale} dir="ltr">
        <section className="section-hero">
          <div className="section-shell">
            <h1 className="section-heading">{title}</h1>
            <p
              className={clsx('section-lead', classes.intro)}
              dangerouslySetInnerHTML={{ __html: description }}
            />
          </div>
        </section>
        <div className={clsx('section-shell', classes.bootcampContainer)}>
          <section className={classes.sectionContainer}>
            <h2 className={classes.title}>{section3.title}</h2>
            <ul className={classes.cardsWrapper}>
              {section3.content.map(item => {
                const { title, link, iconType, desc, liveDemo, ctaLabel } =
                  item;
                return (
                  <li key={title}>
                    <SolutionCard
                      img={icons[iconType]}
                      title={title}
                      content={desc}
                      href={link}
                      liveDemo={liveDemo}
                      ctaLabel={ctaLabel}
                    />
                  </li>
                );
              })}
            </ul>
          </section>

          {section4.content.length > 0 && (
            <section className={classes.sectionContainer}>
              <h2 className={classes.title}>{section4.title}</h2>
              <ul className={classes.cardsWrapper}>
                {section4.content.map(item => {
                  const { title, link, desc } = item;
                  return (
                    <li key={title}>
                      <SolutionCard title={title} content={desc} href={link} />
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      </main>
    </Layout>
  );
}
