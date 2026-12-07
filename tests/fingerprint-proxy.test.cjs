const { test } = require('node:test');
const assert = require('node:assert/strict');
const { default: handler } = require('../src/pages/api/fp.ts');

function setEnvironment(t, key, value) {
  const previous = process.env[key];
  if (value === undefined) delete process.env[key];
  else process.env[key] = value;
  t.after(() => {
    if (previous === undefined) delete process.env[key];
    else process.env[key] = previous;
  });
}

async function call(host, cookies, origin = 'https://' + host) {
  const res = { code: 200, headers: {}, setHeader(k,v) { this.headers[k] = v; },
    status(code) { this.code = code; return this; }, end() {}, json(body) { this.body = body; } };
  await handler({ method: 'POST', headers: { host, origin }, cookies,
    body: { consent: true, cookieToken: 'untrusted' } }, res);
  return res;
}

for (const host of ['production.example.test', 'preview.example.test']) {
  test(`fingerprint proxy on ${host} derives consent locally and keeps credentials server-side`, async t => {
    const upstream = t.mock.method(global, 'fetch', async (_url, options) => {
      assert.equal(options.headers.Authorization, 'Bearer fixture');
      assert.equal(JSON.parse(options.body).cookieToken, 'saved-cookie');
      return Response.json({ status: 'candidate', cookieToken: 'signed', cookieMaxAge: 60,
        siteVisitorId: 'local', crossSiteKey: 'shared' });
    });
    setEnvironment(t, 'FINGERPRINT_PROXY_TOKEN', 'fixture');
    setEnvironment(t, 'NEXT_PUBLIC_FINGERPRINT_HOST', host);
    assert.equal((await call(host, {}, 'https://other.example.test')).code, 403);
    assert.equal((await call('other.example.test', {}, 'https://' + host)).code, 403);
    const declined = await call(host, { CookieConsent: 'true' });
    assert.equal(declined.body.status, 'opt_out');
    assert.match(declined.headers['Set-Cookie'], /Max-Age=0/);
    assert.equal(upstream.mock.callCount(), 0);
    const allowed = await call(host, { CookieConsent: 'true', '__Host-fp-consent': 'true', '__Host-fp': 'saved-cookie' });
    assert.deepEqual(allowed.body, {status:'candidate', siteVisitorId:'local', crossSiteKey:'shared'});
    assert.match(allowed.headers['Set-Cookie'], /HttpOnly; Secure; SameSite=Lax/);
    assert.equal(upstream.mock.callCount(), 1);
  });
}

test('fingerprint proxy rejects requests if the deployment host is unset', async t => {
  setEnvironment(t, 'NEXT_PUBLIC_FINGERPRINT_HOST', undefined);
  assert.equal((await call('preview.example.test', {})).code, 403);
});
