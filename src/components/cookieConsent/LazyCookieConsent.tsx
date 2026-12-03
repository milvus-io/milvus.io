import { ComponentType, useEffect, useState } from 'react';
import { observeFingerprintConsent } from '@/utils/fingerprint';

export default function LazyCookieConsent() {
  const [Consent, setConsent] = useState<ComponentType<{ reopened: boolean; close: () => void }> | null>(null);
  const [reopened, setReopened] = useState(false);
  useEffect(() => {
    const stop = observeFingerprintConsent();
    let active = true;
    const show = () => import('./index').then(mod => {
      if (active) setConsent(() => mod.default);
    });
    const reopen = () => { setReopened(true); void show(); };
    window.addEventListener('milvus-cookie-settings', reopen);
    const timer = document.cookie.split('; ').some(c => c.startsWith('CookieConsent='))
      ? undefined : window.setTimeout(show, 3500);
    return () => {
      active = false;
      stop?.();
      window.clearTimeout(timer);
      window.removeEventListener('milvus-cookie-settings', reopen);
    };
  }, []);
  return Consent ? <Consent reopened={reopened} close={() => setConsent(null)} /> : null;
}
