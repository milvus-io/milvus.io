import { useEffect, useMemo, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  ArrowUpRight, Blocks, BookOpen, ChevronDown, ChevronLeft, ChevronRight,
  Code2, Layers, LayoutGrid, Lightbulb, Megaphone, Pin, Rows3, Search, X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import JsonLd from '@/components/JsonLd';
import Layout from '@/components/layout/commonLayout';
import { ABSOLUTE_BASE_URL } from '@/consts';
import { DEFAULT_TAG, PAGE_SIZE, PAGINATION_QUERY_KEY, SEARCH_QUERY_KEY, TAG_QUERY_KEY } from '@/consts/blog';
import { buildSchema } from '@/schema';
import type { blogIndexProps } from './blogIndexProps';
import { LanguageEnum } from '@/types/localization';
import { generatePaginationNavigators } from '@/utils/format';
import { getBlogPath } from '@/utils/localization';
import {
  BLOG_TAGS,
  BlogCover,
  BlogDate,
  blogArticlePath,
  blogFilterPath,
  getBlogCategories,
} from './BlogPresentation';
import styles from '@/styles/redesignBlog.module.css';

type Props = ReturnType<typeof blogIndexProps>['props'];

const filters = [DEFAULT_TAG, ...BLOG_TAGS] as const;
const topicIcons = {
  all: Layers, engineering: Code2, announcements: Megaphone,
  tutorials: BookOpen, usecases: Blocks, insights: Lightbulb,
};

function highlight(text: string, words: string[]) {
  if (!words.length) return text;
  const lower = text.toLowerCase();
  const parts = [];
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const match = words.find(word => lower.startsWith(word, i));
    if (!match) continue;
    parts.push(text.slice(start, i), <mark key={i}>{text.slice(i, i + match.length)}</mark>);
    start = i + match.length;
    i = start - 1;
  }
  return [...parts, text.slice(start)];
}

function firstValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export function BlogHome({ locale, rows, featuredIndex }: Props) {
  const blogList = useMemo(() => rows.map(([id, title, date, author, desc, cover, tags]) =>
    ({ id, title, date, author, desc, cover, tags, categories: getBlogCategories(tags) })), [rows]);
  const topics = useMemo(() => filters.filter(key =>
    key === DEFAULT_TAG || blogList.some(post => post.categories.includes(key))
  ), [blogList]);
  const { t } = useTranslation(['blog', 'header'], { lng: locale });
  const router = useRouter();
  const listStart = useRef<HTMLElement>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    try {
      setCompact(sessionStorage.getItem('blog-view') === 'list');
    } catch {
      // Private browsing may disable session storage.
    }
  }, []);

  function changeView(list: boolean) {
    setCompact(list);
    try {
      sessionStorage.setItem('blog-view', list ? 'list' : 'grid');
    } catch {
      // The in-memory view still works when storage is unavailable.
    }
  }

  const queryTag = firstValue(router.query[TAG_QUERY_KEY]);
  const requestedTag = getBlogCategories(queryTag ? [queryTag] : [])[0];
  const tag = topics.includes(requestedTag) ? requestedTag : DEFAULT_TAG;
  const querySearch = firstValue(router.query[SEARCH_QUERY_KEY]) ?? '';
  const [queryDraft, setQueryDraft] = useState(querySearch);
  const q = queryDraft.trim();
  const queryPage = Number(firstValue(router.query[PAGINATION_QUERY_KEY]));

  useEffect(() => {
    setQueryDraft(querySearch);
  }, [querySearch, locale]);

  useEffect(() => () => clearTimeout(searchTimer.current), [locale]);

  const absoluteUrl = `${ABSOLUTE_BASE_URL}${getBlogPath(locale)}`;
  const homeUrl = locale === LanguageEnum.ENGLISH ? ABSOLUTE_BASE_URL : `${ABSOLUTE_BASE_URL}/${locale}`;
  const featured = blogList[featuredIndex] ?? blogList[0];
  const numberFormat = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const words = useMemo(() => q.toLowerCase().split(/\s+/).filter(Boolean), [q]);
  const matches = useMemo(() => {
    if (!words.length) return blogList;
    return blogList.filter(post => {
      const categories = post.categories.map(category => t(`blog:filter.${category}`));
      const searchable = [post.title, post.author, post.desc, ...post.tags, ...categories].join(' ').toLowerCase();
      return words.every(word => searchable.includes(word));
    });
  }, [blogList, words, t]);

  const counts = useMemo(() => {
    const totals = new Map<string, number>([[DEFAULT_TAG, matches.length]]);
    for (const post of matches) {
      for (const key of post.categories) totals.set(key, (totals.get(key) || 0) + 1);
    }
    return totals;
  }, [matches]);
  const filtered = tag === DEFAULT_TAG ? matches : matches.filter(post => post.categories.includes(tag));

  const pages = Math.ceil(filtered.length / PAGE_SIZE);
  const requestedPage = q === querySearch && Number.isSafeInteger(queryPage) ? queryPage : 1;
  const page = Math.max(1, Math.min(requestedPage, pages));
  const pagePosts = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  // Keep the archive page boundaries stable as editors change the featured story.
  const lead = !q && tag === DEFAULT_TAG && page === 1 ? featured : undefined;
  const stories = lead ? [lead, ...pagePosts.filter(post => post.id !== lead.id)] : pagePosts;
  const count = t('blog:redesign.results', { count: filtered.length, total: numberFormat.format(filtered.length) });
  const navigators = generatePaginationNavigators(page, pages);
  const heading = t('blog:redesign.title');
  const description = t('blog:homepage.desc');
  const ldSchemas = [
    buildSchema('collectionPage', {
      absoluteUrl,
      name: heading,
      desc: description,
      inLanguage: locale,
      items: stories.map(post => ({
        name: post.title.trim(),
        url: `${ABSOLUTE_BASE_URL}${blogArticlePath(locale, post.id)}`,
        description: post.desc?.trim() || undefined,
      })),
    }),
    buildSchema('breadcrumb', [
      { name: t('blog:redesign.home'), url: homeUrl },
      { name: t('header:blog'), url: absoluteUrl },
    ]),
  ];

  function saveSearch(value: string) {
    clearTimeout(searchTimer.current);
    void router.replace(blogFilterPath(locale, { tag, q: value }), undefined, {
      shallow: true,
      scroll: false,
    });
  }

  function revealResults() {
    if (listStart.current?.getBoundingClientRect().top < 0) showList();
  }

  function updateSearch(value: string) {
    revealResults();
    clearTimeout(searchTimer.current);
    setQueryDraft(value);
    searchTimer.current = setTimeout(() => saveSearch(value.trim()), 250);
  }

  function showList() {
    clearTimeout(searchTimer.current);
    listStart.current?.scrollIntoView({ block: 'start' });
  }

  return (
    <Layout canonicalUrl={absoluteUrl}>
      <Head>
        <title>{t('blog:homepage.title')}</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={t('blog:homepage.title')} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={absoluteUrl} />
      </Head>
      <JsonLd schema={ldSchemas} />
      <main className={styles.root}>
        <div className={styles.width}>
          <section className={styles.archive} ref={listStart} aria-labelledby="blog-archive-title">
            <div className={styles.archiveHeader}>
              <h1 id="blog-archive-title">{heading}</h1>
              <div className={styles.views}>
                <button type="button" onClick={() => changeView(false)} aria-pressed={!compact}
                  title={t('blog:redesign.gridView')} aria-label={t('blog:redesign.gridView')}>
                  <LayoutGrid size={18} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => changeView(true)} aria-pressed={compact}
                  title={t('blog:redesign.listView')} aria-label={t('blog:redesign.listView')}>
                  <Rows3 size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            <aside className={styles.sidebar}>
              <div className={styles.tools}>
                <form
                  className={styles.search}
                  role="search"
                  action={getBlogPath(locale)}
                  onSubmit={event => { event.preventDefault(); saveSearch(q); }}
                >
                  {tag !== DEFAULT_TAG && <input type="hidden" name={TAG_QUERY_KEY} value={tag} />}
                  <Search size={17} aria-hidden="true" />
                  <input
                    aria-label={t('blog:redesign.search')}
                    type="search"
                    name={SEARCH_QUERY_KEY}
                    placeholder={t('blog:redesign.search')}
                    value={queryDraft}
                    onChange={event => updateSearch(event.target.value)}
                  />
                  {queryDraft && (
                    <button type="button" aria-label={t('blog:redesign.clear')} onClick={() => updateSearch('')}>
                      <X size={16} aria-hidden="true" />
                    </button>
                  )}
                </form>
                <label className={styles.topicPicker}>
                  <select
                    aria-label={t('blog:redesign.categories')}
                    value={tag}
                    onChange={event => {
                      clearTimeout(searchTimer.current);
                      revealResults();
                      void router.push(blogFilterPath(locale, { tag: event.target.value, q }), undefined, {
                        shallow: true, scroll: false,
                      });
                    }}
                  >
                    {topics.map(filter => <option key={filter} value={filter}>{t(`blog:filter.${filter}`)}</option>)}
                  </select>
                  <ChevronDown size={16} aria-hidden="true" />
                </label>
              </div>
              <nav className={styles.filters} aria-labelledby="blog-topics">
                <h2 id="blog-topics">{t('blog:redesign.categories')}</h2>
                {topics.map(filter => {
                  const Icon = topicIcons[filter];
                  return (
                    <Link
                      key={filter}
                      href={blogFilterPath(locale, { tag: filter, q })}
                      aria-current={filter === tag ? 'true' : undefined}
                      shallow
                      scroll={false}
                      prefetch={false}
                      onNavigate={() => { clearTimeout(searchTimer.current); revealResults(); }}
                    >
                      <Icon size={17} aria-hidden="true" />
                      {t(`blog:filter.${filter}`)}
                      <span>{numberFormat.format(counts.get(filter) || 0)}</span>
                    </Link>
                  );
                })}
              </nav>
            </aside>

            <section className={styles.feed} aria-labelledby="blog-latest-title">
              <div className={styles.feedTitle} data-filtered={!!q || tag !== DEFAULT_TAG}>
                <h2 id="blog-latest-title">
                  {q ? t('blog:redesign.searchResults') : tag === DEFAULT_TAG ? t('blog:redesign.latest') : t(`blog:filter.${tag}`)}
                </h2>
                <span role="status">{count}</span>
              </div>
              <div className={compact ? styles.list : styles.grid}>
                {stories.map((post, index) => {
                  const featuredPost = post === lead;
                  const titleId = featuredPost ? 'blog-feature-title' : 'blog-title-' + index;
                  const category = tag === DEFAULT_TAG ? post.categories[0] : tag;
                  const showExcerpt = words.some(word =>
                    !post.title.toLowerCase().includes(word) && post.desc.toLowerCase().includes(word)
                  );
                  return (
                    <article key={post.id}>
                      <Link href={blogArticlePath(locale, post.id)} prefetch={false} className={styles.story} aria-labelledby={titleId}>
                        {!compact && <div className={styles.thumbnail}>
                          <BlogCover cover={post.cover} priority={index === 0} />
                        </div>}
                        <div className={styles.storyMeta}>
                          {featuredPost ? (
                            <span className={styles.pinned}><Pin size={14} aria-hidden="true" />{t('blog:redesign.featured')}</span>
                          ) : category && <span>{t(`blog:filter.${category}`)}</span>}
                          <BlogDate date={post.date} locale={locale} />
                        </div>
                        <div className={styles.storyCopy}>
                          <h3 id={titleId}>{highlight(post.title, words)}</h3>
                          {showExcerpt && <p>{highlight(post.desc, words)}</p>}
                          {post.author && <div className={styles.author}><bdi>{highlight(post.author, words)}</bdi></div>}
                        </div>
                        <ArrowUpRight className={styles.directional} size={19} aria-hidden="true" />
                      </Link>
                    </article>
                  );
                })}
              </div>
              {!pagePosts.length && (
                <div className={styles.empty}>
                  <Search size={24} aria-hidden="true" />
                  <p>{t('blog:redesign.noResults')}</p>
                  {(q || tag !== DEFAULT_TAG) && (
                    <Link prefetch={false} href={getBlogPath(locale)} shallow scroll={false} onNavigate={() => {
                      clearTimeout(searchTimer.current);
                      setQueryDraft('');
                    }}>{t('blog:redesign.clear')}</Link>
                  )}
                </div>
              )}

              {pages > 1 && (
                <nav className={styles.pagination} aria-label={t('blog:redesign.pagination')}>
                  {page > 1 && (
                    <Link href={blogFilterPath(locale, { tag, q, page: page - 1 })} shallow scroll={false} prefetch={false} onNavigate={showList} aria-label={t('blog:redesign.previous')} rel="prev">
                      <ChevronLeft className={styles.directional} size={18} aria-hidden="true" />
                    </Link>
                  )}
                  {navigators.map(number => typeof number === 'number' ? (
                    <Link href={blogFilterPath(locale, { tag, q, page: number })} key={number} shallow scroll={false} prefetch={false} onNavigate={showList} aria-current={number === page ? 'page' : undefined}>
                      {numberFormat.format(number)}
                    </Link>
                  ) : <span key={number} aria-hidden="true">…</span>)}
                  {page < pages && (
                    <Link href={blogFilterPath(locale, { tag, q, page: page + 1 })} shallow scroll={false} prefetch={false} onNavigate={showList} aria-label={t('blog:redesign.next')} rel="next">
                      <ChevronRight className={styles.directional} size={18} aria-hidden="true" />
                    </Link>
                  )}
                </nav>
              )}
            </section>
          </section>
        </div>
      </main>
    </Layout>
  );
}
