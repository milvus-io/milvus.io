import { analyticsConsent } from './growth-measurement';

const fingerprintHost = process.env.NEXT_PUBLIC_FINGERPRINT_HOST;
const measurementId = process.env.NEXT_PUBLIC_FINGERPRINT_GA_ID;
const containerId = process.env.NEXT_PUBLIC_FINGERPRINT_GTM_ID;
export const preference = '__Host-fp-consent';
export const preferenceChanged = 'milvus-fingerprint-consent';

export function isFingerprintEnabled() {
  return Boolean(fingerprintHost && measurementId && location.hostname === fingerprintHost);
}

export function granted() {
  return analyticsConsent() === 'granted' &&
    document.cookie.split('; ').includes(preference + '=true');
}

export function savePreference(allowed: boolean) {
  document.cookie = preference + '=' + allowed + '; Max-Age=31536000; Path=/; Secure; SameSite=Lax';
  window.dispatchEvent(new Event(preferenceChanged));
}

async function hash(data: BufferSource) {
  const bytes = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
}

// Collector v1 must use the same inputs and serialization on both sites.
async function collect() {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return {};
  ctx.font = '18px sans-serif';
  ctx.fillText('Browser sample Ω', 8, 22);
  const canvasHash = await hash(ctx.getImageData(0, 0, 180, 32).data);
  const gl = document.createElement('canvas').getContext('webgl');
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  if (!gl || !info) return { canvasHash };
  const webglRenderer = gl.getParameter(info.UNMASKED_RENDERER_WEBGL);
  const params = [gl.getParameter(gl.MAX_TEXTURE_SIZE), gl.getParameter(gl.MAX_VERTEX_ATTRIBS),
    gl.getSupportedExtensions()?.sort()];
  const webglParamsHash = await hash(new TextEncoder().encode(JSON.stringify(params)));
  const audio = new OfflineAudioContext(1, 4096, 44100);
  const oscillator = audio.createOscillator();
  oscillator.type = 'triangle';
  oscillator.frequency.value = 440;
  oscillator.connect(audio.destination);
  oscillator.start();
  const samples = (await audio.startRendering()).getChannelData(0);
  return { canvasHash, webglRenderer, webglParamsHash, audioHash: await hash(samples) };
}

type Evaluation = {
  status: string;
  siteVisitorId?: string | null;
  crossSiteKey?: string | null;
};

type TagWindow = Window & {
  dataLayer?: unknown[];
  fpPreviewLayer?: unknown[];
};

function tagCommand(layer: unknown[]) {
  return function gtag(..._args: unknown[]) {
    layer.push(arguments);
  };
}

// The dedicated test container uses an isolated layer and suppresses automatic page views.
let previewContainer: Promise<void> | undefined;

function loadPreviewContainer(layer: unknown[], id: string) {
  return previewContainer ||= new Promise<void>((resolve, reject) => {
    tagCommand(layer)('set', {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    layer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}&l=fpPreviewLayer`;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error('Preview GTM unavailable'));
    };
    document.head.appendChild(script);
  }).catch(error => {
    previewContainer = undefined;
    throw error;
  });
}

function reportEvaluation({ status, siteVisitorId, crossSiteKey }: Evaluation) {
  if (!granted() || !['candidate', 'insufficient', 'unstable'].includes(status)) return;
  const w = window as TagWindow;
  const params = {
    send_to: measurementId,
    site: 'milvus.io',
    fp_status: status,
    ...(typeof siteVisitorId === 'string' && siteVisitorId ? { site_visitor_id: siteVisitorId } : {}),
    ...(status === 'candidate' && typeof crossSiteKey === 'string' && crossSiteKey
      ? { cross_site_key: crossSiteKey } : {}),
  };

  if (containerId) {
    const layer = w.fpPreviewLayer ||= [];
    void loadPreviewContainer(layer, containerId).then(() => {
      if (granted()) tagCommand(layer)('event', 'fingerprint_update', params);
    }).catch(() => {});
    return;
  }

  // Use the existing Google tag. GTM can load after the visitor changes consent.
  const layer = w.dataLayer ||= [];
  // Multiple Google containers can process the same data-layer callback.
  let handled = false;
  layer.push(() => {
    if (handled) return;
    handled = true;
    if (granted()) tagCommand(layer)('event', 'fingerprint_update', params);
  });
}

export function observeFingerprintConsent() {
  if (!isFingerprintEnabled()) return;
  let previous: boolean | undefined;
  let queue = Promise.resolve();
  let active = true;
  function sync() {
    const consent = granted();
    if (containerId) Reflect.set(window, `ga-disable-${measurementId}`, !consent);
    if (previous === consent) return;
    const initial = previous === undefined;
    previous = consent;
    if (initial && !consent && !document.cookie.includes(preference + '=')) return;
    // Serialize cookie writes when a visitor changes their choice mid-request.
    queue = queue.then(async () => {
      if (!active || granted() !== consent) return;
      const signals = consent ? await collect().catch(() => ({})) : undefined;
      if (!active || granted() !== consent) return;
      const response = await fetch('/api/fp', { method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consent, signals }), signal: AbortSignal.timeout(10000) });
      if (!response.ok || !active || granted() !== consent) return;
      if (!consent && !containerId) return;
      const result: Evaluation = await response.json();
      if (!active || granted() !== consent) return;
      if (containerId) {
        const w = window as TagWindow;
        (w.dataLayer ||= []).push({ event: 'fingerprint_update', fp_status: result.status,
          site_visitor_id: result.siteVisitorId, cross_site_key: result.crossSiteKey });
      }
      if (consent) reportEvaluation(result);
    }).catch(() => { previous = undefined; });
  }
  sync();
  window.addEventListener(preferenceChanged, sync);
  window.addEventListener('focus', sync);
  return () => {
    active = false;
    window.removeEventListener(preferenceChanged, sync);
    window.removeEventListener('focus', sync);
  };
}
