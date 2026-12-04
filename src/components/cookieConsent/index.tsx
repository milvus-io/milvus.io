import CookieConsent from 'react-cookie-consent';
import { useTranslation } from 'react-i18next';
import { fingerprintHost, savePreference } from '@/utils/fingerprint';
import classes from './index.module.css';

export default function CustomCookieConsent({ reopened, close }: { reopened: boolean; close: () => void }) {
  const { t } = useTranslation('common');
  const fingerprintEnabled = location.hostname === fingerprintHost;

  function finish(accepted: boolean) {
    if (fingerprintEnabled) savePreference(accepted);
    close();
  }

  return (
    <CookieConsent
      debug={reopened}
      disableStyles
      enableDeclineButton
      onAccept={() => finish(true)}
      onDecline={() => finish(false)}
      buttonText={t('cookie.accept')}
      declineButtonText={t('cookie.reject')}
      ariaAcceptLabel={t('cookie.accept')}
      ariaDeclineLabel={t('cookie.reject')}
      customContainerAttributes={{ role: 'region', 'aria-labelledby': 'cookie-consent-heading' }}
      containerClasses={classes.consentContainer}
      buttonWrapperClasses={classes.buttonsWrapper}
      buttonClasses={classes.acceptButton}
      declineButtonClasses={classes.declineButton}
    >
      <h2 id="cookie-consent-heading" className={classes.title}>{t('cookie.title')}</h2>
      <p className={classes.description}>{t('cookie.consent')}</p>
      {fingerprintEnabled && <p className={classes.description}>{t('cookie.crossSite')}</p>}
    </CookieConsent>
  );
}
