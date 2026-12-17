import fs from 'fs';
import { join } from 'path';
import matter from 'gray-matter';
import { LanguageEnum } from '@/types/localization';

// Passing an options object bypasses gray-matter's unbounded global
// matter.cache, preventing full article bodies from accumulating in memory on
// on-demand production renders.
const parseMatter = (file: Buffer | string) => {
  const post = matter(file, {});
  // Some translations put a whole HTML article in the title field.
  const title = post.data.title;
  if (typeof title === 'string') {
    const heading = title.match(/^\s*<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
    if (heading) post.data.title = heading[1].replace(/<[^>]*>/g, '').trim();
  }
  return post;
};

// Unpadded date-only values are YAML strings. Normalize them before parsing
// so the publication day is independent of the server's timezone.
const parseBlogDate = (value: Date | string) => {
  const parts = typeof value === 'string' && /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value.trim());
  if (!parts) return new Date(value);
  const [, year, month, day] = parts;
  return new Date(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`);
};

const generateBlogCover = (cover: string, date: Date) => {
  if (cover) {
    return 'https://' + cover.trim().replace(/^(?:https?:)?\/\//i, '');
  }
  const coverImgList = [
    'zilliz-cms.s3.us-west-2.amazonaws.com/pc_blog_2_9e3f35962c.jpg',
    'zilliz-cms.s3.us-west-2.amazonaws.com/pc_blog_8ed7696269.jpg',
  ];
  const day = date.getDay();
  const defaultCover = day % 2 === 0 ? coverImgList[0] : coverImgList[1];
  return `https://${defaultCover}`;
};

const getBlogDir = (locale: LanguageEnum = LanguageEnum.ENGLISH) =>
  locale === LanguageEnum.ENGLISH
    ? join(process.cwd(), 'src/blogs/blog/en')
    : join(process.cwd(), `src/blogs/localization/blog/${locale}`);

// Validate once, while parsing each post. Untranslated stubs must never
// appear in lists, static paths, hreflang or structured data.
const hasBlogTitle = (title: unknown) => typeof title === 'string' && !!title.trim();

const getBlogFileNames = (blogDir: string) =>
  fs.readdirSync(blogDir).filter(fileName => fileName.endsWith('.md'));

const sortBlogsByDateDesc = <T extends { date: string }>(blogsData: T[]) => {
  blogsData.sort(
    (x, y) => new Date(y.date).getTime() - new Date(x.date).getTime()
  );
  return blogsData;
};

const generateBlogListData = (
  locale: LanguageEnum = LanguageEnum.ENGLISH
) => {
  const BASE_BLOG_DIR = getBlogDir(locale);
  const blogsData = getBlogFileNames(BASE_BLOG_DIR).flatMap(v => {
    const file = fs.readFileSync(`${BASE_BLOG_DIR}/${v}`);
    const { data } = parseMatter(file);
    if (!hasBlogTitle(data.title)) return [];
    const { tag, date, cover, title = '', content, metaData, ...rest } = data;
    const published = parseBlogDate(date);

    return {
      ...JSON.parse(JSON.stringify(rest)),
      id: v,
      date: published.toJSON(),
      cover: generateBlogCover(cover, published),
      tags: tag ? tag.split(',') : [],
      href: `/blog/${v}`,
      title,
    };
  });

  return sortBlogsByDateDesc(blogsData);
};

// Lightweight metadata-only cache per locale (no article bodies) for
// production on-demand renders and list pages.
const listByLocale = new Map<
  LanguageEnum,
  ReturnType<typeof generateBlogListData>
>();

const getListData = (locale: LanguageEnum = LanguageEnum.ENGLISH) => {
  if (process.env.NODE_ENV !== 'production') {
    return generateBlogListData(locale);
  }

  const cached = listByLocale.get(locale);
  if (cached) return cached;

  const list = generateBlogListData(locale);
  listByLocale.set(locale, list);
  return list;
};

// Reads only the requested blog post's content and sibling metadata JSON
// without caching full article bodies in memory, keeping on-demand renders
// memory-bounded.
const getSingleData = (
  locale: LanguageEnum = LanguageEnum.ENGLISH,
  id: string
) => {
  if (
    !id ||
    !id.endsWith('.md') ||
    id.includes('/') ||
    id.includes('\\') ||
    id.includes('..')
  ) {
    return undefined;
  }

  const BASE_BLOG_DIR = getBlogDir(locale);
  const filePath = join(BASE_BLOG_DIR, id);
  if (!fs.existsSync(filePath)) {
    return undefined;
  }

  const file = fs.readFileSync(filePath);
  const { data, content } = parseMatter(file);
  if (!hasBlogTitle(data.title)) {
    return undefined;
  }

  const { tag, date, cover, title = '', ...rest } = data;
  const published = parseBlogDate(date);
  const metaFilePath = join(BASE_BLOG_DIR, id.replace('.md', '.json'));
  let metaData: {
    codeList?: string[];
    anchorList?: Array<{
      label: string;
      href: string;
      type: number;
      isActive: boolean;
    }>;
  } = {};
  if (fs.existsSync(metaFilePath)) {
    const metaFile = fs.readFileSync(metaFilePath);
    metaData = JSON.parse(metaFile.toString());
  }

  return {
    ...JSON.parse(JSON.stringify(rest)),
    id,
    date: published.toJSON(),
    cover: generateBlogCover(cover, published),
    tags: tag ? tag.split(',') : [],
    href: `/blog/${id}`,
    content,
    title,
    metaData,
  };
};

const generateBlogData = (locale: LanguageEnum = LanguageEnum.ENGLISH) => {
  const blogsData = getBlogFileNames(getBlogDir(locale)).flatMap(id => {
    const post = getSingleData(locale, id);
    return post ? [post] : [];
  });
  return sortBlogsByDateDesc(blogsData);
};

// A production build renders many posts from the same immutable checkout per
// worker. Keep development reads live when an author edits a translation.
const postsByLocale = new Map<LanguageEnum, ReturnType<typeof generateBlogData>>();

const getAllData = (locale = LanguageEnum.ENGLISH) => {
  if (process.env.NODE_ENV !== 'production') return generateBlogData(locale);

  const cached = postsByLocale.get(locale);
  if (cached) return cached;

  const posts = generateBlogData(locale);
  postsByLocale.set(locale, posts);
  return posts;
};

const generateSimpleBlogList = (locale = LanguageEnum.ENGLISH) =>
  getListData(locale).map(({ id, date, href, title }) => ({ id, date, href, title }));

const generateBlogRouter = (locale: LanguageEnum) =>
  getListData(locale).map(({ id }) => ({ params: { id } }));

const blogUtils = {
  getAllData,
  getListData,
  getSingleData,
  getRouter: generateBlogRouter,
  getSimpleList: generateSimpleBlogList,
};

export default blogUtils;
