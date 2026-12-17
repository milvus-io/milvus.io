import { useRouter } from 'next/router';
import { useSyncExternalStore } from 'react';
import { splitRoute } from '../i18n/routes';

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

// Next serves one static English 404 at arbitrary URLs. Hydrate its exact
// layout before resolving the request language, and keep the 404 namespace.
export function useSitePath() {
  const { pathname, asPath } = useRouter();
  const hydrated = useSyncExternalStore(subscribe, client, server);
  if (pathname !== '/404') return asPath;
  const { locale } = splitRoute(asPath);
  return hydrated && locale !== 'en' ? `/${locale}/404` : '/404';
}
