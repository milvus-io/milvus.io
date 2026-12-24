import LazyCookieConsent from '@/components/cookieConsent/LazyCookieConsent';
import InkeepChatButtonContainer from '@/components/inkeep/InkeepChatButton';
import { ErrorBoundary } from 'next/dist/client/components/error-boundary';
import Head from 'next/head';
import Script from 'next/script';
import { useSitePath } from '@/hooks/use-site-path';
import { useEffect, useState } from 'react';
import Error from '@/pages/error';
import { StoreProvider } from '@/hooks/use-store';
import { useCloudLinkTracking } from '@/hooks/use-cloud-link-tracking';

import i18n, { hasFullI18nResources, loadI18nResources } from '@/i18n/client';
import '../styles/variables.css';
import '../styles/media.css';
import '../styles/fonts.css';
import '../styles/common.css';
import '../styles/site.css';
import skipLink from '../styles/skipLink.module.css';
import '../styles/sections.css';
import '../styles/theme.css';
import { themeScript } from '../site/ThemeMenu';
import { SiteHeader, SiteFooter } from '../site/Navigation';
import SecurityNotice from '../site/SecurityNotice';
import { splitRoute } from '../i18n/routes';
import { getTextDirection } from '@/types/localization';

const skipLabels = {
  en: 'Skip to main content', zh: '跳至正文', 'zh-hant': '跳至主要內容',
  ja: '本文へ移動', ko: '본문으로 건너뛰기', de: 'Zum Hauptinhalt',
  fr: 'Aller au contenu principal', es: 'Ir al contenido principal', it: 'Vai al contenuto principale',
  pt: 'Ir para o conteúdo principal', ru: 'Перейти к содержанию', id: 'Langsung ke konten utama',
  ar: 'الانتقال إلى المحتوى الرئيسي',
};

const ogLocales = {
  en: 'en_US', zh: 'zh_CN', 'zh-hant': 'zh_TW', ja: 'ja_JP', ko: 'ko_KR', de: 'de_DE',
  fr: 'fr_FR', es: 'es_ES', it: 'it_IT', pt: 'pt_BR', ru: 'ru_RU', id: 'id_ID', ar: 'ar_SA',
};

const ENABLE_ANALYTICS = process.env.NODE_ENV === 'production';

function MyApp({ Component, pageProps }) {
  useCloudLinkTracking();
  const { locale, section } = splitRoute(useSitePath());
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getTextDirection(locale);
  }, [locale]);
  const chat = process.env.NEXT_PUBLIC_INKEEP_API_KEY && <InkeepChatButtonContainer />;
  const route = `${section}:${locale}`;
  // The document already supplied the first route's namespaces and fallback keys.
  const [readyRoute, setReadyRoute] = useState(route);
  const translationsReady = readyRoute === route || hasFullI18nResources(locale);
  useEffect(() => {
    if (translationsReady) {
      if (i18n.language !== locale) void i18n.changeLanguage(locale);
      return;
    }
    let active = true;
    loadI18nResources(locale).then(() => {
      if (active) setReadyRoute(route);
    }).catch(() => {
      if (active) window.location.reload();
    });
    return () => { active = false; };
  }, [route, translationsReady, locale]);

  return (
    <ErrorBoundary
      errorComponent={({ error, reset }) => (
        <Error error={error} reset={reset} />
      )}
    >
      <StoreProvider key={locale}>
        <>
          <script dangerouslySetInnerHTML={{ __html: themeScript }} />
          <Head>
            <link rel="describedby" href="https://milvus.io/llms.txt" type="text/plain" key="llms-txt" />
            <link rel="shortcut icon" href="/favicon.ico" />
            <link
              rel="icon"
              type="image/png"
              sizes="32x32"
              href="/favicon-32x32.png"
            />
            {/* key allows page-level Head tags to override these defaults */}
            <meta
              name="image"
              property="og:image"
              content="https://milvus.io/images/share/milvus.png"
              key="og-image"
            />
            <meta name="baidu-site-verification" content="codeva-bAvzh4ipX4" />
            <meta property="og:type" content="website" key="og-type" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            {section === 'home' && <meta property="og:locale" content={ogLocales[locale]} />}
          </Head>
          {translationsReady && <>
            <a href="#page-content" className={skipLink.skip}>{skipLabels[locale]}</a>
            <SecurityNotice />
            <SiteHeader>{section === 'home' && chat}</SiteHeader>
            <div id="page-content" tabIndex={-1} data-section={section}>
              <Component {...pageProps} />
            </div>
            <SiteFooter />
          </>}
          {ENABLE_ANALYTICS && (
            <Script
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `(function (w, d, s, l, i) {
                    if (!/^(www\\.)?milvus\\.io$/.test(w.location.hostname)) return;
                    function loadGtm() {
                      w[l] = w[l] || [];
                      w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
                      var f = d.getElementsByTagName(s)[0], j = d.createElement(s), dl = l != 'dataLayer' ? '&l=' + l : '';
                      j.async = true; j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl; f.parentNode.insertBefore(j, f);
                      w[l].push({event: 'consent_update'});
                    }
                    loadGtm();
                })(window, document, 'script', 'dataLayer', 'GTM-5WPVTGSN');`,
              }}
              id="google-tag-manager"
            />
          )}
          {section !== 'home' && chat}
          <LazyCookieConsent />
        </>
      </StoreProvider>
    </ErrorBoundary>
  );
}

export default MyApp;
