import '@/styles/article';
import classes from './index.module.css';
import Head from 'next/head';
import clsx from 'clsx';
import { useEffect, useId, useRef, useState } from 'react';
import { ListTree, Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LanguageEnum } from '@/types/localization';

interface DocLayoutPropsType {
  left: React.ReactNode;
  outline?: { title: string; content: React.ReactNode };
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
    outline,
    center,
    version,
    seo,
    classes: customerClasses = {},
    isHome = false,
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
  const { t } = useTranslation('header', { lng: lang || LanguageEnum.ENGLISH });
  const navLabel = url.includes('/api-reference/')
    ? 'API Reference'
    : t('docs');
  const navId = useId();
  const outlineId = useId();
  const outlineToggle = useRef<HTMLButtonElement>(null);
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const desktopToggle = useRef<HTMLButtonElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showOutline, setShowOutline] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);

  useEffect(() => {
    setMobileOpen(false);
    setShowOutline(false);
  }, [url]);

  useEffect(() => {
    if (!mobileOpen && !showOutline) return;
    const closeForSiteNavigation = (event: Event) => {
      if (!(event.target instanceof Element) || !event.target.closest('.mv-header')) return;
      setMobileOpen(false);
      setShowOutline(false);
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || document.querySelector('.DocSearch-Modal, dialog[open]')) return;
      setMobileOpen(false);
      setShowOutline(false);
      (showOutline ? outlineToggle : mobileToggle).current?.focus();
    };
    window.addEventListener('keydown', handleEscape);
    document.addEventListener('pointerdown', closeForSiteNavigation);
    document.addEventListener('focusin', closeForSiteNavigation);
    return () => {
      window.removeEventListener('keydown', handleEscape);
      document.removeEventListener('pointerdown', closeForSiteNavigation);
      document.removeEventListener('focusin', closeForSiteNavigation);
    };
  }, [mobileOpen, showOutline]);

  const closeDesktopNavigation = () => {
    setDesktopOpen(false);
    window.requestAnimationFrame(() => desktopToggle.current?.focus());
  };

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
        <div className={classes.mobileBar}>
          <button
            type="button"
            className={classes.mobileToggle}
            ref={mobileToggle}
            aria-controls={navId}
            aria-expanded={mobileOpen}
            onClick={() => { setShowOutline(false); setMobileOpen(open => !open); }}
          >
            {mobileOpen ? <X size={17} aria-hidden="true" /> : <Menu size={17} aria-hidden="true" />}
            {navLabel}
          </button>
          <span className={classes.mobileVersion}>{version}</span>
          {outline && <>
            <button type="button" ref={outlineToggle} aria-expanded={showOutline} aria-controls={outlineId}
              className={classes.mobileToggle} aria-label={outline.title}
              onClick={() => { setMobileOpen(false); setShowOutline(open => !open); }}>
              <ListTree size={17} aria-hidden="true" />
              <span>{outline.title}</span>
            </button>
            <div className={classes.outline} hidden={!showOutline} id={outlineId}
              onClick={event => {
                if ((event.target as Element).closest('a')) setShowOutline(false);
              }}>
              {outline.content}
            </div>
          </>}
        </div>
        {(mobileOpen || showOutline) && (
          <div
            className={classes.backdrop}
            aria-hidden="true"
            onClick={() => { setMobileOpen(false); setShowOutline(false); }}
          />
        )}
        <div className={clsx(classes.mainContainer, main)}>
          <nav
            id={navId}
            aria-label={navLabel}
            className={clsx(classes.sidebar, {
              [classes.mobileOpen]: mobileOpen,
              [classes.desktopClosed]: !desktopOpen,
            })}
          >
            <button
              type="button"
              className={classes.closeSidebar}
              aria-label={navLabel}
              title={navLabel}
              aria-controls={navId}
              aria-expanded={desktopOpen}
              onClick={closeDesktopNavigation}
            >
              <PanelLeftClose size={16} aria-hidden="true" />
            </button>
            {left}
          </nav>
          <div
            className={clsx(classes.contentContainer, content, {
              [classes.docHome]: isHome,
            })}
          >
            {!desktopOpen && (
              <button
                type="button"
                className={classes.openSidebar}
                ref={desktopToggle}
                aria-expanded={desktopOpen}
                aria-controls={navId}
                onClick={() => setDesktopOpen(true)}
              >
                <PanelLeftOpen size={16} aria-hidden="true" />
                {navLabel}
              </button>
            )}
            <main className={classes.docMain}>{center}</main>
          </div>
        </div>
      </div>
    </>
  );
}
