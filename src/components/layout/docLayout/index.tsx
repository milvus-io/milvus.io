import classes from './index.module.css';
import Head from 'next/head';
import clsx from 'clsx';
import FlexibleSectionContainer from '../../flexibleSection';
import Header from '../../header';
import Footer from '../../footer';
import 'highlight.js/styles/atom-one-dark.css';
import { LanguageEnum } from '@/types/localization';

const MENU_MINIMUM_WIDTH = 22;
const MENU_MAXIMUM_WIDTH = 283;

interface DocLayoutPropsType {
  left: React.ReactNode;
  center: React.ReactNode;
  version: string;
  latestVersion: string;
  seo: {
    title: string;
    desc: string;
    url: string;
    canonicalUrl?: string;
    hreflangUrls?: { lang: string; url: string }[];
    docSearchLanguage?: string;
    docSearchVersion?: string;
    lang?: LanguageEnum;
  };
  classes?: {
    root?: string;
    main?: string;
    content?: string;
  };
  isHome?: boolean;
  showFooter?: boolean;
}

export default function DocLayout(props: DocLayoutPropsType) {
  const {
    left,
    center,
    version,
    seo,
    classes: customerClasses = {},
    isHome = false,
    showFooter = true,
  } = props;

  const {
    title = '',
    desc = '',
    url = '',
    canonicalUrl,
    hreflangUrls = [],
    docSearchLanguage,
    docSearchVersion,
    lang,
  } = seo;
  const { root = '', main = '', content = '' } = customerClasses;

  const versionKeyword = docSearchVersion || version;
  const metaKeywords = versionKeyword
    ? `milvus, vector database, Milvus ${versionKeyword}, vector similarity search`
    : 'milvus, vector database, vector similarity search';

  return (
    <>
      <div className={clsx(classes.docLayoutContainer, root)}>
        <Head>
          <title>{title}</title>
          <meta name="description" content={desc}></meta>
          <meta property="og:title" content={title}></meta>
          <meta property="og:description" content={desc} />
          <meta name="keywords" content={metaKeywords} />
          <meta property="og:url" content={url} />
          {docSearchLanguage && (
            <meta name="docsearch:language" content={docSearchLanguage} />
          )}
          {docSearchVersion && (
            <meta name="docsearch:version" content={docSearchVersion} />
          )}
          <link rel="canonical" href={canonicalUrl || url} />
          {hreflangUrls.map(entry => (
            <link
              key={entry.lang}
              rel="alternate"
              hrefLang={entry.lang}
              href={entry.url}
            />
          ))}
        </Head>
        <Header />
        <div className={clsx(classes.mainContainer, main)}>
          <FlexibleSectionContainer
            minWidth={MENU_MINIMUM_WIDTH}
            maxWidth={MENU_MAXIMUM_WIDTH}
            classes={{
              root: classes.flexibleContainer,
            }}
          >
            {left}
          </FlexibleSectionContainer>
          <div
            className={clsx(classes.contentContainer, content, {
              [classes.docHome]: isHome,
            })}
          >
            <main className={classes.docMain}>{center}</main>

            {showFooter && (
              <Footer
                lang={lang}
                classes={{
                  container: classes.docFooterContainer,
                  root: classes.docFooter,
                  content: classes.docFooterContent,
                  nav: classes.docFooterNav,
                }}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
