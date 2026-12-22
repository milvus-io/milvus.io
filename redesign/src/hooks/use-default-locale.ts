import { useSitePath } from '@/hooks/use-site-path';
import { splitRoute } from '../i18n/routes';

export function useDefaultLocale() {
  return { defaultLocale: splitRoute(useSitePath()).locale };
}
