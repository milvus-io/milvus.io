import { ABSOLUTE_BASE_URL } from '@/consts';
import { getHreflang, LanguageEnum } from '@/types/localization';
import { getDocBody } from '@/utils/docs';
import { getDocCanonicalPath, getDocPath, hasDocRoute } from '@/utils/docs-canonical';

export function getDocCanonical(lang: LanguageEnum, version: string, latestVersion: string, id?: string) {
  return getDocCanonicalPath({
    lang, version, latestVersion, id,
    getBody: (locale, targetVersion) =>
      hasDocRoute(locale, targetVersion === latestVersion ? undefined : targetVersion)
        ? getDocBody(locale, targetVersion, id)
        : undefined,
  });
}

export function getDocSeo(lang: LanguageEnum, routeVersion: string, latestVersion: string, id?: string) {
  const version = routeVersion || latestVersion;
  const canonical = getDocCanonical(lang, version, latestVersion, id);
  if (!canonical) return;

  const alternates: { lang: string; url: string }[] = [];
  if (canonical === getDocPath(lang, routeVersion, id)) {
    for (const locale of Object.values(LanguageEnum)) {
      const path = getDocPath(locale, routeVersion, id);
      if (path === getDocCanonical(locale, version, latestVersion, id)) {
        alternates.push({
          lang: getHreflang(locale),
          url: ABSOLUTE_BASE_URL + path,
        });
      }
    }
    const english = alternates.find(entry => entry.lang === LanguageEnum.ENGLISH);
    if (english) alternates.push({ lang: 'x-default', url: english.url });
  }

  return { canonicalUrl: ABSOLUTE_BASE_URL + canonical, hreflangUrls: alternates };
}
