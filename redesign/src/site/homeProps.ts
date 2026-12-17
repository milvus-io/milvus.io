import fs from 'node:fs';
import { join, basename } from 'node:path';
import matter from 'gray-matter';
import type { LanguageEnum } from '@/types/localization';
import { BASE_DOC_DIR, generateDocVersionInfo, generateAllContentDataOfSingleVersion } from '@/utils/docs';
import blog from '@/utils/blog.utils';
import { getHomepageHeadline } from '@/utils/blogs';
import type { Headline } from './Announcements';
import { benchmarkCopy } from './benchmarkCopy';
import { demoCopy } from './demoCopy';
import { experience } from './experience';
import { homeCopy } from './homeCopy';
import { releaseCopy } from './releaseCopy';

function readHeadlines(path: string): Headline[] {
  if (!fs.existsSync(path)) return [];
  const { headlines } = getHomepageHeadline(path);
  if (!Array.isArray(headlines)) return [];
  return headlines.filter(item => typeof item?.label === 'string' && item.label.trim()
    && typeof item.link === 'string' && /^(https?:\/\/|\/(?![\/\\]))/i.test(item.link));
}

function activeHeadlines(lang: LanguageEnum) {
  // The translation files can still contain events removed from the main feed.
  const active = readHeadlines('src/blogs/homepage/index.json');
  if (!active.length || lang === 'en') return active;
  const translations = readHeadlines(`src/blogs/localization/homepage/${lang}/index.json`);
  return active.map(item => ({
    ...item, ...translations.find(translated => translated.link === item.link),
  }));
}

export function homeProps(lang: LanguageEnum) {
  const { latestVersion } = generateDocVersionInfo();
  const directory = join(BASE_DOC_DIR, 'localization', latestVersion, 'site', lang);
  const release = releaseCopy[lang];
  const copy = homeCopy[lang];
  const guides = [
    'userGuide/search-query-get/single-vector-search.md',
    'userGuide/search-query-get/full-text-search.md',
    'userGuide/search-query-get/multi-vector-search.md',
    'tutorials/build-rag-with-milvus.md',
  ].flatMap(relative => {
    const id = basename(relative);
    const file = join(directory, relative);
    const data = fs.existsSync(file) ? matter(fs.readFileSync(file), {}).data : undefined;
    // A version may move a guide while keeping its public id.
    const guide = data?.id === id ? data : generateAllContentDataOfSingleVersion({
      version: latestVersion, lang,
    }).find(page => page.frontMatter.id === id)?.frontMatter;
    if (!guide || guide.deprecate) return [];
    const title = id === 'single-vector-search.md' ? copy.basicSearch : guide.title;
    return [{ title: title || id, id }];
  });
  const articles = blog.getListData(lang).slice(0, 3).map(({ id, date, title }) => ({ id, date, title }));
  const version = latestVersion.replace(/^v|\.x$/g, '');
  return { props: { lang, release, copy, headlines: activeHeadlines(lang), benchmark: benchmarkCopy[lang], demos: demoCopy[lang], experience: experience[lang], version, guides, articles } };
}
