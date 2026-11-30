import { LanguageEnum } from '@/types/localization';
import { ABSOLUTE_BASE_URL } from '@/consts';

export const getHomePageLink = (params: {
  lang: LanguageEnum;
  version: string;
  latestVersion: string;
}) => {
  const { lang, version, latestVersion } = params;
  const versionSuffix = version === latestVersion ? '' : `/${version}`;
  const langSuffix = lang === LanguageEnum.ENGLISH ? '' : `/${lang}`;
  return `/docs${langSuffix}${versionSuffix}`;
};

export const getSeoUrl = (params: {
  lang: LanguageEnum;
  version: string;
  latestVersion: string;
  docId?: string;
}): string => {
  const { lang, version, latestVersion, docId } = params;
  const versionSuffix = version === latestVersion ? '' : `/${version}`;
  const langSuffix = lang === LanguageEnum.ENGLISH ? '' : `/${lang}`;
  const docIdSuffix = docId ? `/${encodeURIComponent(docId)}` : '';
  return `${ABSOLUTE_BASE_URL}/docs${langSuffix}${versionSuffix}${docIdSuffix}`;
};

// Canonical URL for api-reference pages. Points to latest version to
// consolidate link equity. Falls back to current version if the doc
// doesn't exist in the latest version.
export const getApiCanonicalUrl = (params: {
  languageCategory: string;
  version: string;
  latestVersion: string;
  relativePath: string;
  latestVersionMds?: string[];
}): string => {
  const {
    languageCategory,
    version,
    latestVersion,
    relativePath,
    latestVersionMds,
  } = params;

  // relativePath is like /v2.6.x/ORM/db/using_database.md
  // We need the part after the version: /ORM/db/using_database.md
  const pathWithoutVersion = relativePath.replace(/^\/v[\d.]+x/, '');
  // formatApiRelativePath converts "vx.x.x/a/b/c" to "a-b-c", so
  // latestVersionMds contains ids like "ORM-db-using_database.md"
  const currentMdId = pathWithoutVersion.replace(/^\//, '').replace(/\//g, '-');

  const existsInLatest =
    version === latestVersion || latestVersionMds?.includes(currentMdId);

  const targetVersion = existsInLatest ? latestVersion : version;
  const targetRelativePath = relativePath.replace(
    /\/v[\d.]+x/,
    `/${targetVersion}`
  );

  return new URL(`/api-reference/${languageCategory}${targetRelativePath}`, ABSOLUTE_BASE_URL).href;
};
