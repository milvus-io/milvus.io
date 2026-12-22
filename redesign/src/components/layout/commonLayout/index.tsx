import Head from 'next/head';
import { useRouter } from 'next/router';
import { ABSOLUTE_BASE_URL } from '@/consts';
import { alternates } from '../../../i18n/routes';

type LayoutProps = {
  children: React.ReactNode;
  canonicalUrl?: string;
  disableSelfHreflang?: boolean;
  darkMode?: boolean;
  showFooter?: boolean;
  headerClassName?: string;
  disableLangSelector?: boolean;
};

export default function Layout({ children, canonicalUrl, disableSelfHreflang }: LayoutProps) {
  const { asPath, pathname } = useRouter();
  if (pathname === '/404' || pathname === '/_error') return <>{children}</>;
  const path = asPath.split(/[?#]/)[0];
  const url = canonicalUrl || ABSOLUTE_BASE_URL + path;
  return <>
    <Head>
      <link rel="canonical" href={url} key="canonical" />
      {!disableSelfHreflang && alternates(path).map(entry =>
        <link key={entry.lang} rel="alternate" hrefLang={entry.lang} href={ABSOLUTE_BASE_URL + entry.path} />
      )}
    </Head>
    {children}
  </>;
}
