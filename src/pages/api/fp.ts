import type { NextApiRequest, NextApiResponse } from 'next';

const cookie = '__Host-fp';
const cookieAttrs = '; Path=/; HttpOnly; Secure; SameSite=Lax';

export const config = { api: { bodyParser: { sizeLimit: '8kb' } } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }
  const host = process.env.NEXT_PUBLIC_FINGERPRINT_HOST;
  if (!host || req.headers.origin !== `https://${host}` || req.headers.host !== host) {
    return res.status(403).end();
  }
  if (typeof req.body?.consent !== 'boolean') return res.status(400).end();
  const consent = req.body.consent && req.cookies.CookieConsent === 'true' &&
    req.cookies['__Host-fp-consent'] === 'true';
  if (!consent) {
    // The upstream is stateless. Withdrawal only clears this host's cookie.
    res.setHeader('Set-Cookie', cookie + '=; Max-Age=0' + cookieAttrs);
    return res.json({ status: 'opt_out', siteVisitorId: null, crossSiteKey: null });
  }
  const token = process.env.FINGERPRINT_PROXY_TOKEN;
  if (!token) return res.status(503).end();
  try {
    const upstream = await fetch('https://mservice.zilliz.com/fp', { method: 'POST',
      redirect: 'error', signal: AbortSignal.timeout(5000),
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ schemaVersion: 1, collectorVersion: 1, consent,
        signals: req.body.signals, cookieToken: req.cookies[cookie] }) });
    if (!upstream.ok) return res.status(upstream.status === 400 ? 400 : 502).end();
    const { cookieToken, cookieMaxAge, status, siteVisitorId, crossSiteKey } = await upstream.json();
    res.setHeader('Set-Cookie', cookie + '=' + encodeURIComponent(cookieToken) + '; Max-Age=' + cookieMaxAge + cookieAttrs);
    return res.json({ status, siteVisitorId, crossSiteKey });
  } catch {
    return res.status(502).end();
  }
}
