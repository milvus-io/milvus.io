import { useEffect, useId, useRef, useState } from 'react';
import { useSitePath } from '@/hooks/use-site-path';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, Check, ChevronDown, Globe, Menu, X } from 'lucide-react';
import brand from '../../public/images/milvus_logo.svg';
import { GitHubIcon, StarIcon } from './GitHubIcon';
import CloudTrial from './CloudTrial';
import SubscribeNewsletter from '@/components/subscribe';
import { useGlobalLocale } from '@/hooks/use-global-locale';
import * as links from '@/consts/links';
import {
  DEMO_MULTIMODAL_SEARCH_URL,
  DEMO_STRUCTARRAY_SEARCH_URL,
  DEMO_FUNCTION_CHAIN_RERANK_URL,
  DEMO_MINHASH_NEAR_DUPLICATE_URL,
} from '@/consts/externalLinks';
import { localizeZillizUrl } from '@/utils/localize-zilliz-links';
import { availableLocales, localize, names, splitRoute } from '../i18n/routes';
import { ThemeMenu } from './ThemeMenu';
import Search from './Search';
import { menuLabels } from './menuLabels';

const starCount = Number(process.env.NEXT_PUBLIC_MILVUS_STARS);
const stars = starCount ? (starCount / 1000).toFixed(1) + 'K' : '';
const isExternal = (href: string) => href.startsWith('http');

function useNavigation() {
  const { locale, getLocalePath: go } = useGlobalLocale();
  const { t } = useTranslation('header', { lng: locale });
  const community = { label: t('community.label'), items: [
    [t('community.label'), go('/community')], ['GitHub', links.GITHUB_MILVUS_LINK],
    ['Discord', links.DISCORD_INVITE_URL], ['Slack', links.getMilvusSlackLink(locale)],
    ['YouTube', links.MILVUS_VIDEO_LINK], [t('contact'), go('/contact')],
  ] };
  return { community, locale, go, t };
}

function Brand() {
  const { getLocalePath } = useGlobalLocale();
  return <a className="mv-logo" href={getLocalePath('/')}>
    <img src={brand.src} alt="Milvus" width="131" height="30" />
  </a>;
}

export function SiteHeader({ children }: { children?: React.ReactNode }) {
  const asPath = useSitePath();
  const { community, t, go, locale } = useNavigation();
  const demoHub = go('/milvus-demos');
  // Text fragments reserve hyphens for prefix and suffix matching.
  const ragTitle = encodeURIComponent(t('nav.ragCardTitle')).replace(/-/g, '%2D');
  const demos = [
    [t('nav.documentQA'), demoHub + '#:~:text=' + ragTitle],
    [t('nav.imageSearch'), DEMO_MULTIMODAL_SEARCH_URL],
    [t('nav.trainingData'), DEMO_STRUCTARRAY_SEARCH_URL],
    [t('nav.productSearch'), DEMO_FUNCTION_CHAIN_RERANK_URL],
    [t('nav.nearDuplicates'), DEMO_MINHASH_NEAR_DUPLICATE_URL],
  ];
  const tools = [
    ['Attu', links.GITHUB_ATTU_LINK],
    [t('tools.sizing'), go('/tools/sizing')],
    ['Milvus Backup', links.GITHUB_MILVUS_BACKUP_LINK],
    ['VTS', links.GITHUB_VTS_LINK],
    [t('nav.vectorPlayground'), go('/learn-milvus')],
  ];
  const choices = availableLocales(asPath);
  const [panel, setPanel] = useState('');
  const [mobile, setMobile] = useState(false);
  const root = useRef<HTMLElement>(null);
  const navId = useId();
  const nav = useRef<HTMLElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const toggle = (key: string) => setPanel(panel === key ? '' : key);
  useEffect(() => {
    function close() { setPanel(''); setMobile(false); }
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) close();
    }
    close();
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [asPath]);
  const menu = (label: string, items: string[][], hub?: string) => {
    const open = panel === label;
    return <div className="mv-dropdown" onPointerLeave={event => {
      if (hub && open && event.pointerType === 'mouse' && !event.currentTarget.matches(':focus-within')) {
        setPanel('');
      }
    }}>
      {hub && <a className="mv-hub" href={hub} aria-current={section === 'milvus-demos' ? 'page' : undefined}
        onPointerEnter={event => { if (event.pointerType === 'mouse') setPanel(label); }}>{label}</a>}
      <button aria-label={label} aria-expanded={open} onClick={() => toggle(label)}>
        <span>{label}</span><ChevronDown size={14} />
      </button>
      <div className="mv-panel" hidden={!open}>
        {items.map(([name, href]) => {
          const external = isExternal(href);
          return <a key={href} href={href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener' : undefined}>
            {name}{external && <ArrowUpRight size={14} />}
          </a>;
        })}
        {hub && <a className="mv-view-all" href={hub}>{t('nav.allDemos')}</a>}
      </div>
    </div>;
  };
  const section = splitRoute(asPath).section;
  return <header className="mv-header" ref={root}
    onKeyDown={event => {
      if (event.key !== 'Escape' || (event.target instanceof Element && event.target.closest('dialog'))) return;
      if (panel) {
        root.current?.querySelector<HTMLButtonElement>('.mv-dropdown button[aria-expanded=true]')?.focus();
        setPanel('');
      } else if (mobile) {
        setMobile(false);
        burger.current?.focus();
      }
    }}>
    <div className="mv-bar">
      <Brand />
      <nav className="mv-nav" data-open={mobile} id={navId} ref={nav} onClick={event => {
        if (event.target instanceof Element && event.target.closest('a')) {
          setPanel('');
          setMobile(false);
        }
      }}>
        {menu(t('tutorials.demo'), demos, demoHub)}
        <a href={go('/use-cases')} aria-current={section === 'use-cases' ? 'page' : undefined}>{t('nav.userStories')}</a>
        <a href={go('/docs')} aria-current={section === 'docs' ? 'page' : undefined}>{t('docs')}</a>
        {menu(t('tools.label'), tools)}
        <a href={go('/blog')} aria-current={section === 'blog' ? 'page' : undefined}>{t('blog')}</a>
        {menu(community.label, community.items)}
        <CloudTrial lang={locale} placement="menu" />
      </nav>
      <div className="mv-actions" onFocus={event => {
        if (!burger.current?.contains(event.target)) setMobile(false);
        if (!event.target.closest('.mv-dropdown')) setPanel('');
      }}>
        {children}
        <Search />
        <ThemeMenu open={panel === 'theme'} toggle={() => { setMobile(false); toggle('theme'); }} />
        {choices.length > 1 && <div className="mv-dropdown">
          <button className="mv-icon" aria-label={names[locale]} aria-expanded={panel === 'locale'}
            onClick={() => { setMobile(false); toggle('locale'); }}><Globe size={19} /></button>
          <div className="mv-panel mv-langs" hidden={panel !== 'locale'}>
            {choices.map(code => <a href={localize(asPath, code)} hrefLang={code} lang={code} key={code}
              onClick={event => {
                const { pathname, search, hash } = location;
                event.currentTarget.href = localize(pathname + search + hash, code);
              }}>
              {names[code]}{code === locale && <Check size={15} />}
            </a>)}
          </div>
        </div>}
        <a className="mv-github" href={links.GITHUB_MILVUS_LINK} target="_blank" rel="noopener" aria-label={stars ? `Milvus GitHub, ${stars} stars` : 'Milvus GitHub'}>
          <GitHubIcon />{stars && <StarIcon />}<span>{stars || 'GitHub'}</span>
        </a>
        <CloudTrial lang={locale} placement="header" />
        <button className="mv-icon mv-burger" ref={burger} aria-expanded={mobile} aria-controls={navId} aria-label={menuLabels[locale]}
          onClick={event => {
            setMobile(!mobile);
            setPanel('');
            if (!mobile && event.detail === 0) {
              requestAnimationFrame(() => nav.current?.querySelector('button')?.focus());
            }
          }}>{mobile ? <X /> : <Menu />}</button>
      </div>
    </div>
  </header>;
}

export function SiteFooter() {
  const { community, locale, go, t } = useNavigation();
  const { t: common } = useTranslation('common', { lng: locale });
  const groups = [
    { label: t('intro.label'), items: [
      [t('intro.definition'), go('/intro')],
      [t('intro.vsCloud'), localizeZillizUrl(links.ZILLIZ_VS_MILVUS_LINK, locale), 'zilliz_vs_milvus'],
      [t('intro.cases'), go('/use-cases')],
      [t('nav.solutions'), go('/solutions')], [t('nav.compare'), go('/compare')],
    ] },
    { label: common('v3trans.main.nav.resources'), items: [
      [t('docs'), go('/docs')], ['API Reference', '/api-reference/pymilvus/v3.0.x/About.md'],
      [t('nav.learnMilvus'), go('/learn-milvus')], [t('tutorials.bootcamp'), go('/bootcamp')],
      [t('tutorials.demo'), go('/milvus-demos')], [t('blog'), go('/blog')],
    ] },
    { label: t('tools.label'), items: [
      [t('tools.sizing'), go('/tools/sizing')], ['Attu', links.GITHUB_ATTU_LINK],
      ['Milvus CLI', links.GITHUB_MILVUS_CLI_LINK], ['Milvus Backup', links.GITHUB_MILVUS_BACKUP_LINK],
      ['VTS', links.GITHUB_VTS_LINK], ['Claude Context', links.GITHUB_CLAUDE_CONTEXT_LINK],
    ] },
    community,
  ];
  return <footer className="mv-footer">
    <div className="mv-limit">
      <div className="mv-columns">
        <div className="mv-news">
          <Brand />
          <SubscribeNewsletter classes={{ inputContainer: 'mv-news-field', button: 'mv-news-submit' }} />
        </div>
        {groups.map(group => <div key={group.label}>
          <h2>{group.label}</h2>
          {group.items.map(([name, href, track]) => {
            const external = isExternal(href);
            return <a key={href} href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener' : undefined}
              data-entry-button={track ? 'milvus_footer_' + track : undefined}>
              {name}{external && <ArrowUpRight size={13} />}
            </a>;
          })}
        </div>)}
      </div>
      <div className="mv-legal">
        <span>© {new Date().getFullYear()} Milvus</span>
        <a href="https://www.apache.org/licenses/LICENSE-2.0" target="_blank" rel="noopener">
          Apache 2.0<ArrowUpRight size={13} />
        </a>
        <a href="https://lfaidata.foundation/projects/milvus/" target="_blank" rel="noopener">
          LF AI &amp; Data<ArrowUpRight size={13} />
        </a>
        <button onClick={() => window.dispatchEvent(new Event('milvus-cookie-settings'))}>
          {common('cookie.settings')}
        </button>
      </div>
    </div>
  </footer>;
}
