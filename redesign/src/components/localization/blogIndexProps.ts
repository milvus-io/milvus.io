import type { LanguageEnum } from '@/types/localization';
import type { BlogFrontMatterType } from '@/types/blogs';
import blog from '@/utils/blog.utils';

// Only the index needs a client-side copy of every searchable article. Keep
// publisher metadata, duplicate links and SEO fields out of its HTML payload.
type Row = [
  id: string, title: string, date: string, author: string, description: string,
  cover: string, tags: string[],
];

export function blogIndexProps(locale: LanguageEnum) {
  const posts: BlogFrontMatterType[] = blog.getListData(locale);
  const featuredIndex = posts.findIndex(post => post.recommend && String(post.recommend) !== 'false');
  const rows = posts.map<Row>(post => [
    post.id, post.title.trim(), post.date?.replace(/T00:00:00\.000Z$/, '') || '', post.author || '', post.desc?.trim() || '',
    post.cover, post.tags,
  ]);
  return { props: { locale, rows, featuredIndex } };
}
