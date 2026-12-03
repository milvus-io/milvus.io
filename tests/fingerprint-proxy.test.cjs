const { test } = require('node:test');
const assert = require('node:assert/strict');
const { default: handler } = require('../src/pages/api/fp.ts');

test('preview proxy derives consent locally and keeps credentials server-side', async t => {
  const host = 'milvus-io-dev.zilliz.cc';
  const upstream = t.mock.method(global, 'fetch', async (_url, options) => {
    assert.equal(options.headers.Authorization, 'Bearer fixture');
    assert.equal(JSON.parse(options.body).cookieToken, 'saved-cookie');
    return Response.json({ status: 'candidate', cookieToken: 'signed', cookieMaxAge: 60,
      siteVisitorId: 'local', crossSiteKey: 'shared' });
  });
  const previous = process.env.FINGERPRINT_PROXY_TOKEN;
  process.env.FINGERPRINT_PROXY_TOKEN = 'fixture';
  t.after(() => {
    if (previous === undefined) delete process.env.FINGERPRINT_PROXY_TOKEN;
    else process.env.FINGERPRINT_PROXY_TOKEN = previous;
  });
  async function call(cookies, origin = 'https://' + host) {
    const res = { code: 200, headers: {}, setHeader(k,v) { this.headers[k] = v; },
      status(code) { this.code = code; return this; }, end() {}, json(body) { this.body = body; } };
    await handler({ method: 'POST', headers: { host, origin }, cookies,
      body: { consent: true, cookieToken: 'untrusted' } }, res);
    return res;
  }
  assert.equal((await call({}, 'https://example.org')).code, 403);
  const declined = await call({ CookieConsent: 'true' });
  assert.equal(declined.body.status, 'opt_out');
  assert.match(declined.headers['Set-Cookie'], /Max-Age=0/);
  assert.equal(upstream.mock.callCount(), 0);
  const allowed = await call({ CookieConsent: 'true', '__Host-fp-consent': 'true', '__Host-fp': 'saved-cookie' });
  assert.deepEqual(allowed.body, {status:'candidate', siteVisitorId:'local', crossSiteKey:'shared'});
  assert.match(allowed.headers['Set-Cookie'], /HttpOnly; Secure; SameSite=Lax/);
  assert.equal(upstream.mock.callCount(), 1);
});
