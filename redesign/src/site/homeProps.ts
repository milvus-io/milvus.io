import fs from 'node:fs';
import { join, basename } from 'node:path';
import matter from 'gray-matter';
import type { LanguageEnum } from '@/types/localization';
import { BASE_DOC_DIR, generateDocVersionInfo, generateAllContentDataOfSingleVersion } from '@/utils/docs';
import blog from '@/utils/blog.utils';
import { benchmarkCopy } from './benchmarkCopy';
import { demoCopy } from './demoCopy';
import { experience } from './experience';
import { homeCopy } from './homeCopy';
import { releaseCopy } from './releaseCopy';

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
  return { props: { lang, release, copy, benchmark: benchmarkCopy[lang], demos: demoCopy[lang], experience: experience[lang], version, guides, articles } };
}
