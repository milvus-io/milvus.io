import type { NextApiRequest, NextApiResponse } from 'next';
import { locales, localize } from '../../i18n/routes';
import type { LanguageEnum } from '@/types/localization';
import { generateAllContentDataOfSingleVersion, generateDocVersionInfo } from '@/utils/docs';
import blogUtils from '@/utils/blog.utils';

type Result = { title: string; href: string; type: 'docs' | 'blog'; keywords: string };
const indexes = new Map<string, Result[]>();

function index(lang: LanguageEnum) {
  if (indexes.has(lang)) return indexes.get(lang);
  const { latestVersion } = generateDocVersionInfo();
  const entries = new Map<string, Result>();
  for (const { frontMatter } of generateAllContentDataOfSingleVersion({ lang, version: latestVersion })) {
    const { id, title, summary } = frontMatter;
    if (id && title && !entries.has(id)) entries.set(id, {
      title, type: 'docs', href: localize('/docs/' + encodeURIComponent(id), lang),
      keywords: [id, summary].join(' ').toLowerCase(),
    });
  }
  for (const { title, id, tags } of blogUtils.getListData(lang)) {
    entries.set('blog/' + id, {
      title, type: 'blog', href: localize('/blog/' + encodeURIComponent(id), lang),
      keywords: [id, ...tags].join(' ').toLowerCase(),
    });
  }
  const results = Array.from(entries.values());
  indexes.set(lang, results);
  return results;
}

export default function search(req: NextApiRequest, res: NextApiResponse) {
  const lang = locales.find(locale => locale === req.query.lang);
  if (!lang || typeof req.query.q !== 'string') return res.status(400).end();
  const query = req.query.q.trim().toLowerCase().slice(0, 120);
  const words = query.split(/\s+/).slice(0, 10);
  const results = index(lang).flatMap(({ title, href, type, keywords }) => {
    const heading = title.toLowerCase();
    if (!words.every(word => heading.includes(word) || keywords.includes(word))) return [];
    const score = words.filter(word => heading.includes(word)).length +
      (heading.startsWith(query) ? 5 : 0) + (type === 'docs' ? 1 : 0);
    return [{ title, href, type, score }];
  });
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
  res.json(results.sort((a, b) => b.score - a.score).slice(0, 16));
}
