import { analyticsConsent } from './growth-measurement';

export const fingerprintHost = 'milvus.io';
export const preference = '__Host-fp-consent';
export const preferenceChanged = 'milvus-fingerprint-consent';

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

function reportEvaluation({ status, siteVisitorId, crossSiteKey }: {
  status: string;
  siteVisitorId?: string | null;
  crossSiteKey?: string | null;
}) {
  if (!['candidate', 'insufficient', 'unstable'].includes(status)) return;
  const w = window as Window & { dataLayer?: (IArguments | (() => void))[] };
  const layer = w.dataLayer ||= [];
  // Use the existing Google tag. GTM can load after the visitor changes consent.
  function gtag(_command: 'event', _event: string, _params: Record<string, string>) {
    layer.push(arguments);
  }
  // Multiple Google containers can process the same data-layer callback.
  let handled = false;
  layer.push(() => {
    if (handled) return;
    handled = true;
    if (granted()) gtag('event', 'fingerprint_update', {
      send_to: 'G-V1G3KQ048M', site: fingerprintHost, fp_status: status,
      ...(typeof siteVisitorId === 'string' && siteVisitorId ? { site_visitor_id: siteVisitorId } : {}),
      ...(status === 'candidate' && typeof crossSiteKey === 'string' && crossSiteKey
        ? { cross_site_key: crossSiteKey } : {}),
    });
  });
}

export function observeFingerprintConsent() {
  if (location.hostname !== fingerprintHost) return;
  let previous: boolean | undefined;
  let queue = Promise.resolve();
  let active = true;
  function sync() {
    const consent = granted();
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
      if (consent) {
        const result = await response.json();
        if (active && granted()) reportEvaluation(result);
      }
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
