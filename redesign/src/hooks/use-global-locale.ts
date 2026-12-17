import { useStore } from '@/hooks/use-store';
import { useSitePath } from '@/hooks/use-site-path';
import { LanguageEnum } from '@/types/localization';
import { availableLocales, locales, localize, splitRoute } from '../i18n/routes';

export function useGlobalLocale() {
  const { dispatch } = useStore();
  const asPath = useSitePath();
  const { locale } = splitRoute(asPath);
  const valid = availableLocales(asPath);
  const changeLocale = (lang: LanguageEnum) => {
    if (!valid.includes(lang) || lang === locale) return;
    const { pathname, search, hash } = window.location;
    window.location.assign(localize(pathname + search + hash, lang));
  };
  return {
    locale,
    disabledLanguages: locales.filter(code => !valid.includes(code)),
    disabled: valid.length < 2,
    localeSuffix: locale === 'en' ? '' : '/' + locale,
    onLocaleChange: changeLocale,
    changeLocale: (payload: LanguageEnum) => dispatch({ type: 'SET_LOCALE', payload }),
    getLocalePath: (path: string) => localize(path, locale),
  };
}
