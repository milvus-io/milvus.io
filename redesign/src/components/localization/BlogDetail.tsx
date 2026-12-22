import '@/styles/article';
import { useEffect, useMemo, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { ArrowLeft, ChevronRight, List } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { labelContentActions } from '../../site/contentActions';
import Layout from '@/components/layout/commonLayout';
import JsonLd from '@/components/JsonLd';
import LLMActions, { PageAction, type OptionItem } from '@/components/LLMActions';
import Share from '@/components/share';
import { CopyIcon } from '@/components/icons';
import { ClaudeAIIcon, OpenAIIcon } from '@/components/icons/AI';
import { ABSOLUTE_BASE_URL, MILVUS_RAW_BLOGS_BASE_URL } from '@/consts';
import { useAnchorEventListener } from '@/hooks/use-anchor-event-listener';
import { useCopyCode } from '@/hooks/enhanceCodeBlock';
import { buildSchema } from '@/schema';
import { getTextDirection, LanguageEnum } from '@/types/localization';
import { formatBlogDate } from '@/utils/blog-date';
import { getBlogPath } from '@/utils/localization';
import { resolveRawMarkdownUrl } from '@/utils/rawMarkdownUrl';
import {
  BlogCard,
  BlogCover,
  BlogDate,
  blogArticlePath,
  blogFilterPath,
  getBlogCategories,
  isDefaultBlogCover,
  type BlogPreview,
} from './BlogPresentation';
import styles from '@/styles/redesignBlog.module.css';

interface Anchor {
  label: string;
  href: string;
}

interface Props extends BlogPreview {
  blogId: string;
  locale: LanguageEnum;
  sourceLocale?: LanguageEnum;
  newHtml: string;
  anchorList: Anchor[];
  codeList: string[];
  moreBlogs: BlogPreview[];
  meta_title?: string;
  meta_keywords?: string;
  canonicalUrl?: string;
  hreflangUrls?: { lang: string; url: string }[];
}

const blogPageOptions: OptionItem[] = [
  {
    value: PageAction.CopyPage,
    labelKey: 'pageActions.copyPage.label',
    descKey: 'pageActions.copyPage.desc',
    icon: <CopyIcon />,
  },
  {
    value: PageAction.ChatGPT,
    labelKey: 'pageActions.chatGPT.label',
    descKey: 'pageActions.chatGPT.desc',
    icon: <OpenAIIcon />,
  },
  {
    value: PageAction.ChatClaude,
    labelKey: 'pageActions.chatClaude.label',
    descKey: 'pageActions.chatClaude.desc',
    icon: <ClaudeAIIcon />,
  },
];

export function BlogDetail({
  blogId,
  locale,
  sourceLocale = locale,
  newHtml,
  author,
  date,
  tags,
  title,
  id,
  desc,
  cover,
  anchorList,
  codeList,
  moreBlogs,
  meta_title,
  meta_keywords = 'vector databases, milvus, open-source vector database, vector search',
  canonicalUrl,
  hreflangUrls = [],
}: Props) {
  const { t } = useTranslation(['blog', 'header'], { lng: locale });
  const article = useRef<HTMLElement>(null);
  const articleBody = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState('');
  const hasCover = !isDefaultBlogCover(cover);
  const categories = getBlogCategories(tags);
  const blogPath = getBlogPath(locale);
  const blogLabel = t('header:blog');
  const shareUrl = `${ABSOLUTE_BASE_URL}${blogArticlePath(locale, id)}`;
  const canonical = canonicalUrl || shareUrl;
  const metaTitle = `${meta_title?.trim() || title.trim()} - Milvus Blog`;
  const published = formatBlogDate(date, 'long');
  const heading = title.trim();
  const description = desc?.trim();

  const html = useMemo(() => {
    const cleaned = newHtml.replace(/<custom-h1\b[^>]*>[\s\S]*?<\/custom-h1>/g, '');
    let prioritize = !hasCover;
    return labelContentActions(cleaned, locale).replace(/<img\b[^>]*>/g, tag => {
      const priority = prioritize;
      prioritize = false;
      if (/\sloading\s*=/.test(tag)) return tag;
      return tag.replace('<img', priority
        ? '<img fetchpriority="high" loading="eager"'
        : '<img loading="lazy" decoding="async"');
    });
  }, [newHtml, hasCover, locale]);
  const firstImage = hasCover ? undefined : html.match(/<img[^>]+src=["']([^"']+)["']/)?.[1];
  const anchors = useMemo(() => Array.from(new Map(anchorList.map(anchor => [anchor.href, anchor])).values()), [anchorList]);

  useEffect(() => {
    const content = article.current;
    const body = articleBody.current;
    const line = progress.current;
    if (!content || !body || !line) return;
    const validIds = new Set(anchors.map(anchor => anchor.href));
    const headings = Array.from(body.querySelectorAll<HTMLElement>('h2[id]')).filter(heading => validIds.has(heading.id));
    let frame = 0;

    const update = () => {
      frame = 0;
      const readingStart = 112;
      const { top, height } = content.getBoundingClientRect();
      const remaining = Math.max(1, height - window.innerHeight + readingStart);
      const amount = Math.max(0, Math.min(1, (readingStart - top) / remaining));
      line.style.transform = `scaleX(${amount})`;
      let current = '';
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > readingStart) break;
        current = heading.id;
      }
      setActive(current);
    };

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const resize = new ResizeObserver(requestUpdate);
    resize.observe(content);
    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      window.cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, [anchors, html]);

  // The Markdown renderer only returns source strings for fenced blocks.
  // For mixed or pre-rendered articles, match each button to its own code.
  const copySources = useMemo(() => {
    if (typeof document === 'undefined' || (html.match(/copy-code-btn/g) || []).length === codeList.length) {
      return codeList;
    }
    const template = document.createElement('template');
    template.innerHTML = html;
    return Array.from(template.content.querySelectorAll('.copy-code-btn'), button =>
      button.closest('pre')?.querySelector('code')?.textContent || ''
    );
  }, [html, codeList]);
  useCopyCode(copySources);
  useAnchorEventListener();

  const ldSchemas = [
    buildSchema('breadcrumb', [
      { name: t('blog:redesign.home'), url: locale === LanguageEnum.ENGLISH ? ABSOLUTE_BASE_URL : `${ABSOLUTE_BASE_URL}/${locale}` },
      { name: blogLabel, url: `${ABSOLUTE_BASE_URL}${blogPath}` },
      { name: heading, url: shareUrl },
    ]),
  ];
  if (canonical === shareUrl) {
    const name = typeof author === 'string' ? author.trim() : '';
    const schemaAuthor = name && !/^milvus(\s+team)?$/i.test(name)
      ? { name, type: /^zilliz(\s+team)?$/i.test(name) ? 'Organization' as const : 'Person' as const }
      : undefined;
    ldSchemas.push(buildSchema('blogPosting', {
      absoluteUrl: shareUrl,
      title: heading,
      desc: description,
      publishTime: date,
      inLanguage: locale,
      imageUrl: cover || undefined,
      author: schemaAuthor,
    }));
  }

  const sections = (
    <ul className={styles.tocList}>
      {anchors.map(anchor => (
        <li key={anchor.href}>
          <a href={`#${encodeURIComponent(anchor.href)}`} aria-current={active === anchor.href ? 'location' : undefined}>
            {anchor.label}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <Layout canonicalUrl={canonical} disableSelfHreflang>
      <Head>
        <title>{metaTitle}</title>
        <meta name="description" content={description} />
        <meta name="keywords" content={meta_keywords} key="keywords" />
        <meta property="og:type" content="article" key="og-type" />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={shareUrl} />
        {cover && <meta name="image" property="og:image" content={cover} key="og-image" />}
        {published && <meta property="article:published_time" content={published.iso} />}
        <meta name="twitter:card" content="summary_large_image" />
        {firstImage && <link rel="preload" as="image" href={firstImage} />}
        {hreflangUrls.map(entry => <link key={entry.lang} rel="alternate" hrefLang={entry.lang} href={entry.url} />)}
      </Head>
      <JsonLd schema={ldSchemas} />
      <main className={styles.root}>
        <div className={styles.readingProgress} aria-hidden="true"><div ref={progress} /></div>
        <div className={styles.width}>
          <div className={styles.articleNav}>
            <nav className={styles.breadcrumb} aria-label={blogLabel}>
              <Link prefetch={false} href={blogPath}><ArrowLeft className={styles.directional} size={16} aria-hidden="true" />{blogLabel}</Link>
              <ChevronRight className={styles.directional} size={13} aria-hidden="true" />
              <span aria-current="page" lang={sourceLocale}>{heading}</span>
            </nav>
            <LLMActions options={blogPageOptions} githubLink={resolveRawMarkdownUrl(blogId, MILVUS_RAW_BLOGS_BASE_URL)} />
          </div>

          <div className={styles.articleLayout}>
            <article ref={article} className={styles.article}>
              <header className={styles.articleHeader}>
                {categories.length > 0 && (
                  <div className={styles.articleTags}>
                    {categories.map(category => (
                      <Link prefetch={false} key={category} href={blogFilterPath(locale, { tag: category })}>{t(`blog:filter.${category}`)}</Link>
                    ))}
                  </div>
                )}
                <h1 lang={sourceLocale} dir={getTextDirection(sourceLocale)}>{heading}</h1>
                {description && <p lang={sourceLocale} dir={getTextDirection(sourceLocale)} className={styles.articleSummary}>{description}</p>}
                <div className={styles.articleByline}>
                  {author && <span>{author}</span>}
                  {author && published && <span className={styles.dot} aria-hidden="true" />}
                  <BlogDate date={date} locale={locale} long />
                </div>
              </header>
              {hasCover && <div className={styles.articleCover}><BlogCover cover={cover} priority /></div>}
              {anchors.length > 0 && (
                <details className={styles.mobileToc}>
                  <summary><List size={17} aria-hidden="true" />{t('blog:redesign.contents')}</summary>
                  {sections}
                </details>
              )}
              <div
                className={`doc-style blog-style ${styles.prose}`}
                lang={sourceLocale}
                dir={getTextDirection(sourceLocale)}
                ref={articleBody}
                dangerouslySetInnerHTML={{ __html: html }}
              />
              <div className={styles.mobileShare}>
                <h2>{t('blog:redesign.share')}</h2>
                <Share url={shareUrl} quote={heading} wrapperClass={styles.shareLinks} />
              </div>
            </article>

            <aside className={styles.articleAside}>
              {anchors.length > 0 && (
                <nav aria-label={t('blog:redesign.contents')}>
                  <h2>{t('blog:redesign.contents')}</h2>
                  {sections}
                </nav>
              )}
              <div className={styles.share}>
                <h2>{t('blog:redesign.share')}</h2>
                <Share url={shareUrl} quote={heading} wrapperClass={styles.shareLinks} />
              </div>
            </aside>
          </div>

          {moreBlogs.length > 0 && (
            <section className={styles.related} aria-labelledby="blog-related-title">
              <h2 id="blog-related-title">{t('blog:detail.keepReading')}</h2>
              <div className={styles.cards}>
                {moreBlogs.map(post => <BlogCard key={post.id} post={post} locale={locale} />)}
              </div>
            </section>
          )}
        </div>
      </main>
    </Layout>
  );
}
