import { LanguageEnum } from '../types/localization';

export const getDocPath = (lang: LanguageEnum, version?: string, id?: string) =>
  `/docs${lang === LanguageEnum.ENGLISH ? '' : `/${lang}`}${version ? `/${version}` : ''}${id ? `/${encodeURIComponent(id)}` : ''}`;

// These locales have a partial v2.4.x source tree without a matching Next route.
export const hasDocRoute = (lang: LanguageEnum, version?: string) =>
  version !== 'v2.4.x' || ![
    LanguageEnum.ARABIC, LanguageEnum.INDONESIAN, LanguageEnum.RUSSIAN, LanguageEnum.CHINESE_TW,
  ].includes(lang);

export const normalizeDocBody = (body: string) => body.replace(/\r\n|\u200B/g, value =>
  value === '\r\n' ? '\n' : ''
).trim();

export function getDocCanonicalPath(params: {
  lang: LanguageEnum;
  version: string;
  latestVersion: string;
  id?: string;
  getBody: (lang: LanguageEnum, version: string) => string | undefined;
}) {
  const { lang, version, latestVersion, id, getBody } = params;
  const english = LanguageEnum.ENGLISH;
  const body = getBody(lang, version);
  if (body === undefined) return;

  const sameAsEnglish = lang !== english && body === getBody(english, version);
  const canonicalLang = sameAsEnglish ? english : lang;
  const latestBody = getBody(canonicalLang, latestVersion);
  const hasLocalizedLatest = latestBody !== undefined &&
    (canonicalLang === english || latestBody !== getBody(english, latestVersion));

  return getDocPath(canonicalLang, hasLocalizedLatest ? undefined : version, id);
}
