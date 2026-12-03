import { ComponentType, useEffect, useState } from 'react';
import { fingerprintHost, observeFingerprintConsent, preference } from '@/utils/fingerprint';

export default function LazyCookieConsent() {
  const [Consent, setConsent] = useState<ComponentType<{ reopened: boolean; close: () => void }> | null>(null);
  const [reopened, setReopened] = useState(false);
  useEffect(() => {
    const stop = observeFingerprintConsent();
    let active = true;
    const show = () => import('./index').then(mod => {
      if (active) setConsent(() => mod.default);
    });
    let timer: number | undefined;
    const reopen = () => {
      window.clearTimeout(timer);
      setReopened(true);
      void show();
    };
    window.addEventListener('milvus-cookie-settings', reopen);
    const cookies = document.cookie.split('; ');
    const hasDecision = cookies.some(cookie => cookie.startsWith('CookieConsent='));
    const needsUpdatedNotice = location.hostname === fingerprintHost &&
      cookies.includes('CookieConsent=true') &&
      !cookies.some(cookie => cookie.startsWith(preference + '='));
    if (!hasDecision || needsUpdatedNotice) {
      timer = window.setTimeout(needsUpdatedNotice ? reopen : show, 3500);
    }
    return () => {
      active = false;
      stop?.();
      window.clearTimeout(timer);
      window.removeEventListener('milvus-cookie-settings', reopen);
    };
  }, []);
  return Consent ? <Consent reopened={reopened} close={() => setConsent(null)} /> : null;
}
