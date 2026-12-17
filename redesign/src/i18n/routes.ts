import { LanguageEnum, getHreflang } from '@/types/localization';
import { hasDocRoute } from '@/utils/docs-canonical';

export const locales = Object.values(LanguageEnum);
export const names: Record<LanguageEnum, string> = {
  en: 'English', zh: '简体中文', 'zh-hant': '繁體中文', ja: '日本語', ko: '한국어',
  fr: 'Français', de: 'Deutsch', es: 'Español', it: 'Italiano', pt: 'Português',
  ru: 'Русский', id: 'Bahasa Indonesia', ar: 'العربية',
};

export function splitRoute(url: string) {
  const [pathname] = url.split(/[?#]/);
  const parts = pathname.split('/').filter(Boolean);
  const slot = parts[0] === 'docs' ? 1 : 0;
  const lang = locales.find(code => code === parts[slot]);
  if (lang) parts.splice(slot, 1);
  return {
    locale: lang || LanguageEnum.ENGLISH,
    path: '/' + parts.join('/'),
    suffix: url.slice(pathname.length),
    section: parts[0] || 'home',
  };
}

export function availableLocales(url: string) {
  const { path, section } = splitRoute(url);
  if (section === 'docs') return locales.filter(lang => hasDocRoute(lang, path.split('/')[2]));
  if (section === 'compare' || section === 'solutions' || section === 'bootcamp') return [LanguageEnum.ENGLISH, LanguageEnum.CHINESE];
  if (['api-reference', 'api', '404', 'error', '_error'].includes(section) ||
      /^\/(?:tools\/.*-enterprise|learn-milvus\/tradeoff|milvus-demos\/reverse-image-search)$/.test(path)) {
    return [LanguageEnum.ENGLISH];
  }
  return locales;
}

export function localize(url: string, lang: LanguageEnum) {
  if (!url.startsWith('/') || url.startsWith('//')) return url;
  const { path, section, suffix } = splitRoute(url);
  if (lang === 'en' || !availableLocales(path).includes(lang)) return path + suffix;
  if (section === 'docs') return '/docs/' + lang + path.slice(5) + suffix;
  return '/' + lang + (path === '/' ? '' : path) + suffix;
}

export function alternates(url: string) {
  const { path } = splitRoute(url);
  const languages = availableLocales(path);
  if (languages.length === 1) return [];
  return [
    ...languages.map(lang => ({ lang: getHreflang(lang), path: localize(path, lang) })),
    { lang: 'x-default', path },
  ];
}
