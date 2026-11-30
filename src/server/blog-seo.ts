import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import MarkdownIt from 'markdown-it';
import { getHreflang, LanguageEnum } from '../types/localization';

const origin = 'https://milvus.io';
const markdown = new MarkdownIt({ html: true });
const english = LanguageEnum.ENGLISH;

export const getBlogArticlePath = (lang: LanguageEnum, id: string) =>
  `${lang === english ? '' : `/${lang}`}/blog/${encodeURIComponent(id)}`;

function articleWords(body: string) {
  const html = markdown.render(body);
  const text = markdown.utils.unescapeAll(html
    .replace(/<(pre|script|style|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->|<[^>]*>/g, ' '));
  return text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
}

function phrases(words: string[]) {
  const result = new Set<string>();
  for (let i = 3; i < words.length; i++) {
    result.add(words.slice(i - 3, i + 1).join(' '));
  }
  return result;
}

// Localized files can contain a rendered or older copy of the English article.
// Compare the prose after removing Markdown/HTML formatting and code blocks.
function isTranslation(body: string, englishText: string, englishPhrases: Set<string>) {
  const words = articleWords(body);
  if (!words.length || words.join(' ') === englishText) return false;
  const localizedPhrases = phrases(words);
  const shorter = Math.min(localizedPhrases.size, englishPhrases.size);
  if (shorter < 12) return true;
  let shared = 0;
  for (const phrase of localizedPhrases) {
    if (englishPhrases.has(phrase)) shared++;
  }
  return shared / shorter < 0.8;
}

function readPost(root: string, lang: LanguageEnum, id: string) {
  const directory = lang === english ? 'blog/en' : `localization/blog/${lang}`;
  const filename = path.join(root, directory, id);
  try {
    const realPath = fs.realpathSync(filename);
    if (!realPath.startsWith(root + path.sep) || !fs.statSync(realPath).isFile()) return;
    const post = matter(fs.readFileSync(realPath), {});
    if (typeof post.data.title === 'string' && post.data.title.trim()) return post;
  } catch (error) {
    if (!['ENOENT', 'ENOTDIR', 'ELOOP'].includes(error.code)) throw error;
  }
}

interface BlogSeo {
  englishCanonical: string;
  alternateUrls: { lang: string; url: string }[];
}

const seoCache = new Map<string, BlogSeo>();

export function getBlogSeo(id: string, workspace = process.cwd()): BlogSeo | undefined {
  if (!id.endsWith('.md') || /[/\\]|\.\./.test(id)) return;
  const blogRoot = path.join(workspace, 'src/blogs');
  if (!fs.existsSync(blogRoot)) return;
  const root = fs.realpathSync(blogRoot);
  const key = path.join(root, id);
  const cached = process.env.NODE_ENV === 'production' && seoCache.get(key);
  if (cached) return cached;

  const original = readPost(root, english, id);
  if (!original) return;
  const originalUrl = origin + getBlogArticlePath(english, id);
  const declaredCanonical = original.data.canonicalUrl;
  const englishCanonical = typeof declaredCanonical === 'string' &&
    declaredCanonical.trim() && URL.canParse(declaredCanonical, origin)
    ? new URL(declaredCanonical, origin).href : originalUrl;
  const alternateUrls: BlogSeo['alternateUrls'] = [];
  if (englishCanonical === originalUrl) {
    const englishWords = articleWords(original.content);
    const englishText = englishWords.join(' ');
    const englishPhrases = phrases(englishWords);
    for (const lang of Object.values(LanguageEnum)) {
      const localized = lang === english ? undefined : readPost(root, lang, id);
      if (lang === english || (localized && isTranslation(localized.content, englishText, englishPhrases))) {
        alternateUrls.push({ lang: getHreflang(lang), url: origin + getBlogArticlePath(lang, id) });
      }
    }
    if (alternateUrls.length > 1) alternateUrls.push({ lang: 'x-default', url: englishCanonical });
  }

  const result = { englishCanonical, alternateUrls };
  if (process.env.NODE_ENV === 'production') seoCache.set(key, result);
  return result;
}
