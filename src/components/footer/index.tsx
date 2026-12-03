import Link from 'next/link';
import { LocalizedAnchor } from '@/components/localizedLinks';
import React from 'react';
import styles from './index.module.css';
import { useTranslation, Trans } from 'react-i18next';
import clsx from 'clsx';
import pageClasses from '@/styles/responsive.module.css';
import {
  DISCORD_INVITE_URL,
  MILVUS_VIDEO_LINK,
  GITHUB_ATTU_LINK,
  GITHUB_MILVUS_CLI_LINK,
  GITHUB_MILVUS_LINK,
  CLOUD_SIGNUP_LINK,
  GITHUB_MILVUS_BACKUP_LINK,
  GITHUB_VTS_LINK,
  GITHUB_DEEP_SEARCHER_LINK,
  GITHUB_CLAUDE_CONTEXT_LINK,
  getMilvusSlackLink,
} from '@/consts/links';
import { RightTopArrowIcon } from '@/components/icons';
import { SocialMedias, SocialMediasCN } from '../socialMedias';
import { LanguageEnum } from '@/types/localization';
import SubscribeNewsletter from '../subscribe';
import { useGlobalLocale } from '@/hooks/use-global-locale';
import {
  MILVUS_OFFICE_HOURS_URL,
  ZILLIZ_OFFICIAL_WEBSITE,
} from '@/consts/externalLinks';

type Props = {
  classes?: {
    container?: string;
    root?: string;
    content?: string;
    nav?: string;
  };
  lang?: LanguageEnum;
};

const Footer = (props: Props) => {
  const { classes: customClasses = {} } = props;
  const { container = '', root = '', content = '', nav } = customClasses;
  const { locale, getLocalePath } = useGlobalLocale();
  const { t } = useTranslation(['common', 'header'], { lng: locale });

  const isCNSite = locale === LanguageEnum.CHINESE;

  const footerJson = [
    {
      id: 'resources',
      title: t(`common:v3trans.main.nav.resources`),
      children: [
        { id: 'resource-1',name: t('header:docs'), to: getLocalePath('/docs') },
        { id: 'resource-2',name: t('header:blog'), to: getLocalePath('/blog') },
        {
          id: 'resource-3',
          name: t('header:footer.resource.managed'),
          to: CLOUD_SIGNUP_LINK,
          utmCampaign: 'milvus_footer',
          isExternal: true,
        },
        {
          id: 'resource-4',
          name: t('header:footer.resource.contact'),
          to: getLocalePath('/contact'),
        },
        {
          id: 'resource-solutions',
          name: t('header:nav.solutions'),
          to: getLocalePath('/solutions').startsWith('/zh/') ? '/zh/solutions' : '/solutions',
        },
        {
          id: 'resource-compare',
          name: t('header:nav.compare'),
          to: getLocalePath('/compare').startsWith('/zh/') ? '/zh/compare' : '/compare',
        },
      ],
    },
    {
      id: 'tutorials',
      title: t(`common:v3trans.main.nav.tutorials`),
      children: [
        {
          id: 'tutorial-1',
          name: t(`common:v3trans.main.nav.bootcamp`),
          to: getLocalePath('/bootcamp'),
        },
        {
          id: 'tutorial-2',
          name: t(`common:v3trans.main.nav.demo`),
          to: getLocalePath('/milvus-demos'),
        },
        {
          id: 'tutorial-3',
          name: t(`common:v3trans.main.nav.video`),
          to: MILVUS_VIDEO_LINK,
        },
      ],
    },
    {
      id: 'tools',
      title: t(`common:v3trans.main.nav.tools`),
      children: [
        { id: 'tool-learn-milvus', name: t('header:nav.learnMilvus'), to: getLocalePath('/learn-milvus') },
        { id: 'tool-1', name: 'Attu', to: GITHUB_ATTU_LINK },
        { id: 'tool-2', name: 'Milvus CLI', to: GITHUB_MILVUS_CLI_LINK },
        {
          id: 'tool-4',
          name: t('header:footer.tools.sizing'),
          to: getLocalePath('/tools/sizing'),
        },
        {
          id: 'tool-5',
          name: t('header:footer.tools.backup'),
          to: GITHUB_MILVUS_BACKUP_LINK,
        },
        {
          id: 'tool-6',
          name: t('header:footer.tools.vts'),
          to: GITHUB_VTS_LINK,
        },
        {
          id: 'tool-7',
          name: t('header:tools.deepSearcher'),
          to: GITHUB_DEEP_SEARCHER_LINK,
        },
        {
          id: 'tool-8',
          name: t('header:tools.claudeContext'),
          to: GITHUB_CLAUDE_CONTEXT_LINK,
        },
      ],
    },
    {
      id: 'community',
      title: t(`common:v3trans.main.nav.community`),
      children: [
        {
          id: 'community-1',
          name: t('header:community.officeHours'),
          to: MILVUS_OFFICE_HOURS_URL,
          isExternal: true,
        },
        {
          id: 'community-2',
          name: t('header:community.slack'),
          to: getMilvusSlackLink(locale),
          isExternal: true,
        },
        {
          id: 'community-3',
          name: 'Discord',
          to: DISCORD_INVITE_URL,
          isExternal: true,
        },
        {
          id: 'community-4',
          name: 'Github',
          to: GITHUB_MILVUS_LINK,
          isExternal: true,
        },
      ],
    },
  ];

  const prompt = `I'm evaluating vector databases for my AI application. Use the website https://milvus.io and its documentation at https://milvus.io/docs as your primary sources. Help me understand: what Milvus is, its key capabilities (high-performance similarity search, multiple deployment modes, scalability to billions of vectors, high performance), its fully managed service Zilliz Cloud, its use cases etc.`;

  const AIList = [
    {
      name: "ChatGPT",
      icon: "/images/layout/open-ai.svg",
      href: `http://chatgpt.com/?prompt=${encodeURIComponent(prompt)}`,
    },
    {
      name: "Perplexity",
      icon: "/images/layout/perplexity-color.svg",
      href: `http://perplexity.ai/search/new?q=${encodeURIComponent(prompt)}`,
    },
    {
      name: "Grok",
      icon: "/images/layout/grok.svg",
      href: `http://x.com/i/grok?text=${encodeURIComponent(prompt)}`,
    },
    {
      name: "Claude",
      icon: "/images/layout/claude-color.svg",
      href: `http://claude.ai/new?q=${encodeURIComponent(prompt)}`,
    },
    {
      name: "Gemini",
      icon: "/images/layout/gemini-color.svg",
      href: `http://google.com/search?udm=50&aep=11&q=${encodeURIComponent(prompt)}`,
    },
  ];

  return (
    <footer
      className={clsx(
        pageClasses.homeContainer,
        'min-h-[390px] box-border bg-[#fff] border-t-[1px] border-solid border-[#ECECEE] font-mono',
        container
      )}
    >
      <div className={clsx('py-[80px]', root)}>
        <div
          className={clsx(
            'flex flex-col lg:flex-row justify-between space-y-8 lg:space-y-0 lg:space-x-16',
            content
          )}
        >
          <div className="flex  flex-col items-center max-phone:items-start sm:items-start lg:items-start flex-shrink-0 flex-grow-0 flex-[390px]">
            <img
              src="/images/layout/lf-ai-logo.svg"
              alt="LF_AI"
              width={83}
              height={16}
              className="h-[16px] w-[auto] mb-[10px]"
            />
            <div className="flex items-center gap-[8px] ">
              <Link href="/">
                <img
                  alt="Milvus"
                  width={175}
                  height={40}
                  className="h-[40px] w-[auto] max-phone:h-[30px]"
                  src="/images/layout/milvus-logo.svg"
                />
              </Link>
              <span className="h-[40px] w-[1px] bg-black3"></span>
              <LocalizedAnchor
                href={ZILLIZ_OFFICIAL_WEBSITE}
                target="_blank"
                rel="noopener"
              >
                <img
                  src="/images/layout/zilliz-logo.svg"
                  alt="Zilliz"
                  width={75}
                  height={50}
                  className="h-[50px] w-[auto] max-phone:h-[40px]"
                />
              </LocalizedAnchor>
            </div>
            <div className="flex items-center gap-[8px] mt-[12px] text-[14px] font-[400] leading-[1.5] text-black2 whitespace-nowrap flex-wrap">
              <Trans
                t={t}
                i18nKey="v3trans.footnote.maintainer"
                components={[
                  <img
                    width={16}
                    height={16}
                    src="/images/blue-heart.webp"
                    alt="Blue Heart Emoji"
                    className="mx-[-4px]"
                    key="blue-heart-emoji"
                  />,
                  <LocalizedAnchor
                    href={ZILLIZ_OFFICIAL_WEBSITE}
                    target="_blank"
                    rel="noopener"
                    className="text-black2 hover:underline"
                    key="zilliz-official-website"
                  ></LocalizedAnchor>,
                ]}
              />
            </div>
            <div className="mt-[60px] w-full">
              <SubscribeNewsletter />
            </div>
            <p className="mt-[24px] text-[16px] font-[500] leading-[24px] self-start">
              {t('header:footer.followUs')}
            </p>
            <div className="mt-[12px] w-full">
              {isCNSite ? <SocialMediasCN /> : locale === LanguageEnum.JAPANESE ? (
                <div className={styles.socialLinks}>
                  <LocalizedAnchor
                    href={getMilvusSlackLink(locale)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.slackLink}
                  >
                    <img src="/images/slack/slack.svg" width={24} height={24} alt="" />
                    {t('header:footer.joinSlack')}
                  </LocalizedAnchor>
                  <SocialMedias excludeSlack excludeDiscord classes={{ root: styles.secondaryLinks }} />
                </div>
              ) : <SocialMedias />}
            </div>
            <p className="mt-[24px] text-[16px] font-[500] leading-[24px] self-start">
              {t('header:footer.askAI')}
            </p>
            <div className="flex mt-[12px] space-x-[12px]">
              {AIList.map(item => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener"
                  title={item.name}
                >
                  <img
                    src={item.icon}
                    alt={item.name}
                    className="h-[24px] w-[24px] hover:opacity-70 transition-opacity"
                  />
                </a>
              ))}
            </div>
            <button type="button" className="mt-4 text-sm underline"
              onClick={() => window.dispatchEvent(new Event('milvus-cookie-settings'))}>
              {t('common:cookie.settings', 'Cookie settings')}
            </button>
            <p className="mt-[24px] text-sm text-black1">
              {t('common:v3trans.footnote.copyright', {
                year: new Date().getFullYear(),
              })}
            </p>
          </div>
          <div
            className={clsx(
              'grid grid-cols-2 gap-8 text-sm sm:gap-x-[20px] flex-shrink-0 flex-grow-0 flex-[420px] max-tablet:flex-auto',
              nav
            )}
          >
            {footerJson.map(item => {
              return (
                <div key={item.id}>
                  <p className="text-[16px] font-[500] leading-[24px]">
                    {item.title}
                  </p>
                  <ul className="mt-[20px] space-y-[8px]">
                    {item.children.map((child) => {
                      if (child.to.startsWith('http')) {
                        return (
                          <li key={child.id} className="list-none">
                            <LocalizedAnchor
                              className="inline-flex items-center gap-[4px] text-[14px] font-[400] leading-[21px] text-black1 hover:opacity-[0.7]"
                              href={child.to}
                              data-utm-campaign={child.utmCampaign}
                              target="_blank"
                              rel="noopener"
                            >
                              {child.name}
                              <span className="grow-0 shrink-0 basis-[14px] h-[14px]">
                                <RightTopArrowIcon />
                              </span>
                            </LocalizedAnchor>
                          </li>
                        );
                      }
                      return (
                        <li key={child.id} className="list-none">
                          <Link
                            href={child.to}
                            className="text-[14px] font-[400] leading-[21px] text-black1 hover:opacity-[0.7]"
                          >
                            {child.name}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
