import fs from 'node:fs';
import type { LanguageEnum } from '@/types/localization';
import { generateDocVersionInfo } from '@/utils/docs';
import { getHomepageHeadline } from '@/utils/blogs';
import type { Headline } from './Announcements';
import { benchmarkCopy } from './benchmarkCopy';
import { homeCopy } from './homeCopy';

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
  const version = latestVersion.replace(/^v|\.x$/g, '');
  return { props: {
    lang, version, headlines: activeHeadlines(lang), copy: homeCopy[lang], benchmark: benchmarkCopy[lang],
  } };
}
