export enum LanguageEnum {
  ENGLISH = 'en',
  CHINESE = 'zh',
  CHINESE_TW = 'zh-hant',
  JAPANESE = 'ja',
  KOREAN = 'ko',
  FRANCE = 'fr',
  GERMAN = 'de',
  SPANISH = 'es',
  ITALIAN = 'it',
  PORTUGUESE = 'pt',
  RUSSIAN = 'ru',
  INDONESIAN = 'id',
  ARABIC = 'ar',
}

// Search-visible locales for the shared layout's default hreflang.
export const INDEXABLE_LANGUAGES: LanguageEnum[] = [
  LanguageEnum.ENGLISH,
  LanguageEnum.CHINESE,
  LanguageEnum.KOREAN,
  LanguageEnum.CHINESE_TW,
  LanguageEnum.JAPANESE,
];

export const isIndexableLanguage = (lang: LanguageEnum | string): boolean =>
  INDEXABLE_LANGUAGES.includes(lang as LanguageEnum);

export const getHreflang = (lang: LanguageEnum): string => {
  if (lang === LanguageEnum.CHINESE) return 'zh-Hans';
  if (lang === LanguageEnum.CHINESE_TW) return 'zh-Hant';
  return lang;
};

// Languages written right-to-left. The direction is derived from this list so
// the server-rendered <html> tag and client-side locale switches agree, and so
// adding a RTL locale only means adding one language here.
export const RTL_LANGUAGES: LanguageEnum[] = [LanguageEnum.ARABIC];

export type TextDirection = 'ltr' | 'rtl';

export const getTextDirection = (lang: LanguageEnum | string): TextDirection =>
  RTL_LANGUAGES.includes(lang as LanguageEnum) ? 'rtl' : 'ltr';
