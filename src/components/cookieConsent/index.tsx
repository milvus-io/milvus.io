import CookieConsent from 'react-cookie-consent';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { granted, fingerprintHost, savePreference } from '@/utils/fingerprint';
import classes from './index.module.css';

export default function CustomCookieConsent({ reopened, close }: { reopened: boolean; close: () => void }) {
  const { t } = useTranslation('common');

  const showFingerprintChoice = location.hostname === fingerprintHost;
  const [optIn, setOptIn] = useState(() => showFingerprintChoice && granted());
  function finish(accepted: boolean) {
    if (showFingerprintChoice) savePreference(accepted && optIn);
    close();
  }

  return (
    <CookieConsent
      debug={reopened}
      onAccept={() => finish(true)}
      onDecline={() => finish(false)}
      hideOnAccept
      buttonText={t('cookie.accept')}
      declineButtonText={t('cookie.reject')}
      ariaAcceptLabel={t('cookie.accept')}
      ariaDeclineLabel={t('cookie.reject')}
      enableDeclineButton
      containerClasses={classes.consentContainer}
      contentClasses={classes.contentWrapper}
      buttonWrapperClasses={classes.buttonsWrapper}
      buttonClasses={classes.acceptButton}
      declineButtonClasses={classes.declineButton}
    >
      <div>
        <p className="font-[600]">{t('cookie.title')}</p>
        <p>{t('cookie.consent')}</p>
        {showFingerprintChoice && <label style={{color: '#222'}}>
          <input type="checkbox" checked={optIn} onChange={event => setOptIn(event.target.checked)} />{' '}
          {t('cookie.crossSite', 'Allow Milvus and Zilliz to match visits using browser graphics and audio features for cross-site analytics.')}
        </label>}
      </div>
    </CookieConsent>
  );
}
