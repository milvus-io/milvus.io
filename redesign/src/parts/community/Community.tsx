import Head from 'next/head';
import Layout from '@/components/layout/commonLayout';
import { useTranslation } from 'react-i18next';
import {
  DISCORD_INVITE_URL,
  MILVUS_BILIBILI_LINK,
  getMilvusSlackLink,
} from '@/consts';
import classes from '@/styles/community.module.css';
import clsx from 'clsx';
import CustomButton from '@/components/customButton';
import { RightTopArrowIcon } from '@/components/icons/RightTopArrow';
import { LanguageEnum } from '@/types/localization';
import { FC, useState } from 'react';
import { MilvusWechatQRCodePopper } from '@/components/socialMedias';
import { MILVUS_OFFICE_HOURS_URL } from '@/consts/externalLinks';

type Props = {
  locale: LanguageEnum;
};

export const Community: FC<Props> = (props: Props) => {
  const { locale = LanguageEnum.ENGLISH } = props;
  const { t } = useTranslation('community', { lng: locale });

  const isCnSite = locale === LanguageEnum.CHINESE;

  const [showWechat, setShowWechat] = useState(false);

  const socialMediaList = [
    {
      label: 'GitHub',
      imgUrl: '/images/community/socialMedia/github.svg',
      href: 'https://github.com/milvus-io/milvus/discussions',
      catLabel: t('join'),
      show: true,
    },
    {
      label: 'Slack',
      imgUrl: '/images/community/socialMedia/slack.svg',
      href: getMilvusSlackLink(locale),
      catLabel: t('join'),
      show: true,
    },
    {
      label: 'Discord',
      imgUrl: '/images/community/socialMedia/discord.svg',
      href: DISCORD_INVITE_URL,
      catLabel: t('join'),
      show: !isCnSite,
    },
    {
      label: '微信',
      imgUrl: '/images/community/socialMedia/wechat.png',
      catLabel: t('join'),
      show: isCnSite,
    },
    {
      label: 'LinkedIn',
      imgUrl: '/images/community/socialMedia/linkedin.svg',
      href: 'https://www.linkedin.com/company/the-milvus-project/',
      catLabel: t('join'),
      show: true,
    },

    {
      label: 'X',
      imgUrl: '/images/community/socialMedia/twitter.svg',
      href: 'https://twitter.com/milvusio',
      catLabel: t('join'),
      show: true,
    },
    {
      label: 'Youtube',
      imgUrl: '/images/community/socialMedia/youtube.svg',
      href: 'https://www.youtube.com/@MilvusVectorDatabase/playlists',
      catLabel: t('join'),
      show: !isCnSite,
    },
    {
      label: 'Bilibili',
      imgUrl: '/images/community/socialMedia/bilibili.png',
      href: MILVUS_BILIBILI_LINK,
      catLabel: t('join'),
      show: isCnSite,
    },
    {
      label: 'Milvus 北辰大使',
      imgUrl: '/images/community/socialMedia/milvus-ambassador.svg',
      href: 'https://zilliz.com.cn/northstar',
      catLabel: '大使计划',
      show: isCnSite,
    },
  ];

  return (
    <Layout>
      <Head>
        <title>{t('title')} | Milvus</title>
        <meta name="description" content={t('community.content').replace(/<[^>]*>/g, '')} />
        <meta property="og:title" content={t('title') + ' | Milvus'} />
        <meta property="og:description" content={t('community.content').replace(/<[^>]*>/g, '')} />
      </Head>

      <main className={classes.communityPageContainer}>
        <section className={clsx('section-hero', classes.hero)}>
          <div className={clsx('section-shell', classes.headSection)}>
            <div>
              <h1 className="section-heading">{t('title')}</h1>
              <p className="section-lead">{t('community.content')}</p>
            </div>

            <div className={classes.officeHoursContainer}>
              <div className={classes.imgWrapper} aria-hidden="true" />
              <div className={classes.contentWrapper}>
                <h2 className={classes.title}>{t('officeHours.title')}</h2>
                <p className={classes.desc}>{t('officeHours.content')}</p>
                <CustomButton
                  className={classes.linkBtn}
                  href={MILVUS_OFFICE_HOURS_URL}
                  endIcon={<RightTopArrowIcon />}
                >
                  {t('officeHours.button')}
                </CustomButton>
              </div>
            </div>
          </div>
        </section>

        <section className={clsx('section-shell', classes.communityChannels)} aria-label={t('resource')}>
          <ul className={classes.mediaWrapper}>
            {socialMediaList.filter(channel => channel.show).map(channel => (
              <li key={channel.label}>
                <img src={channel.imgUrl} alt="" />
                <p>{channel.label}</p>
                {channel.href ? (
                  <CustomButton
                    variant="outlined"
                    href={channel.href}
                    className={classes.linkBtn}
                    aria-label={`${channel.catLabel} · ${channel.label}`}
                    endIcon={<RightTopArrowIcon />}
                  >
                    {channel.catLabel}
                  </CustomButton>
                ) : (
                  <>
                    <CustomButton
                      variant="outlined"
                      className={classes.linkBtn}
                      type="button"
                      aria-expanded={showWechat}
                      aria-controls="milvus-wechat-qr"
                      onClick={() => setShowWechat(previous => !previous)}
                    >
                      {channel.catLabel}
                    </CustomButton>
                    <div id="milvus-wechat-qr" className={classes.qrPanel} hidden={!showWechat}>
                      <MilvusWechatQRCodePopper
                        image="/images/milvus-wechat-code.png"
                        name={channel.label}
                        open={showWechat}
                      />
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </Layout>
  );
};
