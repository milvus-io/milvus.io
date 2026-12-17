import { useId, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_TAG, PAGINATION_QUERY_KEY, SEARCH_QUERY_KEY, TAG_QUERY_KEY } from '@/consts/blog';
import type { BlogFrontMatterType } from '@/types/blogs';
import type { LanguageEnum } from '@/types/localization';
import { getBlogPath } from '@/utils/localization';
import styles from '@/styles/redesignBlog.module.css';

export const BLOG_TAGS = ['engineering', 'announcements', 'tutorials', 'usecases', 'insights'] as const;
export type BlogTag = (typeof BLOG_TAGS)[number];
export type BlogFilter = { tag?: string; q?: string; page?: number };
export type BlogPreview = Pick<BlogFrontMatterType, 'id' | 'title' | 'cover' | 'tags'> &
  Partial<Pick<BlogFrontMatterType, 'desc' | 'date' | 'author'>>;

function normalizeTag(tag: string) {
  const normalized = tag.toLowerCase().replace(/[\s-]/g, '');
  switch (normalized) {
    case 'events':
    case 'news':
      return 'announcements';
    case 'scenarios':
      return 'usecases';
    case 'tutorial':
      return 'tutorials';
    default:
      return normalized;
  }
}

export function getBlogCategories(tags: string[] = []) {
  return Array.from(new Set(tags.map(normalizeTag))).filter(
    (tag): tag is BlogTag => BLOG_TAGS.includes(tag as BlogTag)
  );
}

export function blogFilterPath(locale: LanguageEnum, { tag, q, page }: BlogFilter = {}) {
  const params = new URLSearchParams();
  if (tag && tag !== DEFAULT_TAG) params.set(TAG_QUERY_KEY, tag);
  if (q) params.set(SEARCH_QUERY_KEY, q);
  if (page > 1) params.set(PAGINATION_QUERY_KEY, String(page));
  const query = params.toString();
  return `${getBlogPath(locale)}${query ? `?${query}` : ''}`;
}

export function blogArticlePath(locale: LanguageEnum, id: string) {
  return `${getBlogPath(locale)}/${encodeURIComponent(id)}`;
}

const fallbackCover = '/blogs/pc-blog.jpg';
const fallbackCoverAlt = '/blogs/pc-blog-2.jpg';

export function isDefaultBlogCover(cover?: string) {
  return !cover || /\/pc_blog_(?:2_9e3f35962c|8ed7696269)\.jpg$/.test(cover);
}

export function BlogCover({ cover, priority = false }: { cover?: string; priority?: boolean }) {
  let src = cover;
  if (isDefaultBlogCover(cover)) src = cover?.includes('/pc_blog_2_') ? fallbackCoverAlt : fallbackCover;
  const [failedSource, setFailedSource] = useState<string>();
  return (
    <img
      src={failedSource === src ? fallbackCover : src}
      onError={() => setFailedSource(src)}
      alt=""
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding={priority ? undefined : 'async'}
    />
  );
}

const dateFormats = new Map<string, Intl.DateTimeFormat>();

export function BlogDate({ date, locale, long = false }: { date?: string; locale: LanguageEnum; long?: boolean }) {
  if (!date) return null;
  const value = new Date(date);
  if (!Number.isFinite(value.getTime())) return null;
  const month = long ? 'long' : 'short';
  const key = locale + month;
  let format = dateFormats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, { day: 'numeric', month, timeZone: 'UTC', year: 'numeric' });
    dateFormats.set(key, format);
  }
  return <time dateTime={value.toISOString()}>{format.format(value)}</time>;
}

export function BlogCard({ post, locale }: { post: BlogPreview; locale: LanguageEnum }) {
  const { t } = useTranslation('blog', { lng: locale });
  const category = getBlogCategories(post.tags)[0];
  const titleId = useId();
  return (
    <article className={styles.card}>
      <Link className={styles.cardLink} href={blogArticlePath(locale, post.id)} prefetch={false} aria-labelledby={titleId}>
        <div className={styles.cardCover}><BlogCover cover={post.cover} /></div>
        <div className={styles.cardContent}>
          {(category || post.date) && (
            <div className={styles.meta}>
              {category && <span className={styles.category}>{t(`filter.${category}`)}</span>}
              {category && post.date && <span className={styles.dot} aria-hidden="true" />}
              <BlogDate date={post.date} locale={locale} />
            </div>
          )}
          <h3 id={titleId}>{post.title.trim()}</h3>
          {post.desc && <p>{post.desc.trim()}</p>}
          <span className={styles.cardByline}>
            {post.author && <span>{post.author}</span>}
            <ArrowRight className={styles.directional} size={18} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}
