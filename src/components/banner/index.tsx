import { LocalizedAnchor } from '@/components/localizedLinks';
import { CLOUD_SIGNUP_LINK } from '@/consts';
import classes from './index.module.css';
import { useTranslation } from 'react-i18next';
import { useGlobalLocale } from '@/hooks/use-global-locale';

export default function CloudBanner() {
  const { locale } = useGlobalLocale();
  const { t } = useTranslation('home', { lng: locale });

  return (
    <LocalizedAnchor
      className={classes.bannerContainer}
      href={CLOUD_SIGNUP_LINK}
      data-utm-campaign="milvus_top_banner"
      target="_blank"
    >
      <button className={classes.bannerText} role="link">
        {t('bannerText')}
      </button>
      <button className={classes.bannerButton} role="link">
        {t('bannerButton')}
      </button>
    </LocalizedAnchor>
  );
}
