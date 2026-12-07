const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const vm = require('node:vm');
const utils = 'src/utils';
const fingerprintDeployments = [
  { host: 'production.example.test', measurementId: 'G-PRODTEST' },
  { host: 'preview.example.test', measurementId: 'G-DEVTEST', containerId: 'GTM-TEST' },
];
function load(name, env = {}) {
  const scope = { exports: {}, URL, URLSearchParams, Date, process: { env: {} }, ...env };
  scope.require = id => load(id.replace('./', ''), env);
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(utils, name + '.ts'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText, scope);
  return scope.exports;
}
function fingerprintEnvironment({ host, measurementId, containerId }) {
  return { env: {
    NEXT_PUBLIC_FINGERPRINT_HOST: host,
    NEXT_PUBLIC_FINGERPRINT_GA_ID: measurementId,
    NEXT_PUBLIC_FINGERPRINT_GTM_ID: containerId,
  } };
}
function store(value) { const data = new Map(value ? [['growth_entry_context_v1', JSON.stringify(value)]] : []); return { getItem: k => data.get(k), setItem: (k,v) => data.set(k,v) }; }
const { getAcquisitionContext } = load('acquisition-context');
test('first campaign is atomic across routes and a cross-site/OAuth handoff', () => {
  const storage = store();
  const a = getAcquisitionContext('milvus.io', '/docs/start?utm_source=google&utm_campaign=A&gclid=clickA', 'https://search.example/?secret=1', storage);
  const b = getAcquisitionContext('milvus.io', '/pricing?utm_source=reddit&utm_campaign=B&gclid=clickB', '', storage);
  assert.equal(b.first_touch_version, '2');
  assert.equal(b.first_landing_page, '/docs/start');
  assert.equal(b.first_utm_campaign, 'A');
  assert.equal(b.first_gclid, 'clickA');
  assert.equal(b.first_referrer_host, 'search.example');
  const handoff = '/cloud?' + new URLSearchParams({ ...b, utm_campaign: 'B', gclid: 'clickB' });
  const c = getAcquisitionContext('zilliz.com', handoff, 'https://milvus.io', store());
  assert.equal(c.first_utm_campaign, 'A');
  assert.equal(c.session_entry_page, '/cloud');
  assert.equal(c.first_touch_at, a.first_touch_at);
});
test('direct and legacy first touches do not acquire a later campaign', () => {
  const storage = store();
  getAcquisitionContext('zilliz.com', '/direct', '', storage);
  const later = getAcquisitionContext('zilliz.com', '/paid?utm_source=google&gclid=later', '', storage);
  assert.equal(later.first_utm_source, undefined);
  assert.equal(later.first_gclid, undefined);
  const legacy = store({first_touch_at: new Date().toISOString(), first_landing_page: '/old', first_entry_site: 'milvus.io', attribution_version: '1'});
  const migrated = getAcquisitionContext('zilliz.com', '/paid?utm_source=google', '', legacy);
  assert.equal(migrated.first_landing_page, '/old');
  assert.equal(migrated.first_touch_version, undefined);
  assert.equal(migrated.first_utm_source, undefined);
  assert.equal(migrated.attribution_version, '2');
});
test('untrusted cached extras and query secrets never enter first bundle', () => {
  const context = getAcquisitionContext('zilliz.com', '/start?email=private&token=secret&utm_campaign=ok#secret', '', store());
  assert.equal(context.first_landing_page, '/start');
  assert.equal(context.first_utm_campaign, 'ok');
  assert.equal(context.email, undefined);
  assert.equal(context.first_token, undefined);
});
test('handoff is a new consented ID per activation; revocation removes stale ID', () => {
  let consent = 'unknown', counter = 0;
  const document = { get cookie() { return consent === 'unknown' ? '' : 'CookieConsent=' + (consent === 'granted'); } };
  const cc = { validConsent: () => consent !== 'unknown', allowedCategory: category => category === 'analytics' && consent === 'granted' };
  const { activateHandoff } = load('growth-measurement', { window: { cc }, document, crypto: { randomUUID: () => 'uuid-' + (++counter) } });
  const url = new URL('https://cloud.zilliz.com/signup?handoff_id=stale');
  assert.equal(activateHandoff(url).handoff_id, '');
  consent = 'granted';
  const first = activateHandoff(url).handoff_id;
  assert.equal(first, url.searchParams.get('handoff_id'));
  assert.notEqual(activateHandoff(url).handoff_id, first);
  consent = 'denied';
  assert.equal(activateHandoff(url).handoff_id, '');
  assert.equal(url.searchParams.has('handoff_id'), false);
  assert.equal(url.searchParams.get('analytics_consent'), 'denied');
});

for (const deployment of fingerprintDeployments) {
  const { host, measurementId, containerId } = deployment;
  const scope = { process: fingerprintEnvironment(deployment), location: { hostname: host }, AbortSignal };

  test(`fingerprint events for ${host} target the configured GA4 property and respect withdrawal`, async () => {
    const cases = [
      { status: 'candidate', siteVisitorId: 'site-visitor', crossSiteKey: 'v1_shared' },
      { status: 'insufficient', siteVisitorId: 'site-visitor', crossSiteKey: null },
      { status: 'unstable', siteVisitorId: 'site-visitor', crossSiteKey: null },
      { status: 'insufficient' },
    ];
    for (const result of cases) for (const withdraw of [false, 'fingerprint', 'analytics']) {
      const window = new EventTarget();
      const scripts = [];
      const document = {
        cookie: 'CookieConsent=true; __Host-fp-consent=true',
        createElement: () => ({ getContext: () => null }),
        head: { appendChild: script => scripts.push(script) },
      };
      const { observeFingerprintConsent } = load('fingerprint', {
        ...scope, window, document,
        fetch: async (_url, { body }) => Response.json(JSON.parse(body).consent
          ? { ...result, cookieToken: 'server-only' }
          : { status: 'opt_out', siteVisitorId: null, crossSiteKey: null }),
      });
      const stop = observeFingerprintConsent();
      await new Promise(resolve => setImmediate(resolve));

      if (containerId) {
        assert.equal(scripts.length, 1);
        assert.equal(scripts[0].src, `https://www.googletagmanager.com/gtm.js?id=${containerId}&l=fpPreviewLayer`);
        assert.deepEqual(JSON.parse(JSON.stringify(Array.from(window.fpPreviewLayer[0]))), ['set', {
          send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        }]);
        assert.equal(window.dataLayer[0].site_visitor_id, result.siteVisitorId);
        assert.equal(window.dataLayer[0].cross_site_key, result.crossSiteKey);
        assert.equal(window[`ga-disable-${measurementId}`], false);
      } else {
        assert.equal(scripts.length, 0);
        assert.equal(window.fpPreviewLayer, undefined);
      }

      if (withdraw === 'fingerprint') document.cookie = 'CookieConsent=true; __Host-fp-consent=false';
      if (withdraw === 'analytics') document.cookie = 'CookieConsent=false; __Host-fp-consent=true';

      const onReady = containerId ? scripts[0].onload : window.dataLayer[0];
      onReady();
      onReady();
      window.dispatchEvent(new Event('focus'));
      await new Promise(resolve => setImmediate(resolve));
      if (containerId) assert.equal(window[`ga-disable-${measurementId}`], Boolean(withdraw));
      const layer = containerId ? window.fpPreviewLayer : window.dataLayer;
      const commands = layer.filter(command => command[0] === 'event').map(command => Array.from(command));
      assert.deepEqual(JSON.parse(JSON.stringify(commands)), withdraw ? [] : [
        ['event', 'fingerprint_update', {
          send_to: measurementId, site: 'milvus.io', fp_status: result.status,
          ...(result.siteVisitorId ? { site_visitor_id: result.siteVisitorId } : {}),
          ...(result.crossSiteKey ? { cross_site_key: result.crossSiteKey } : {}),
        }],
      ]);
      stop();
    }
  });

  test(`opt-out and unsuccessful fingerprint evaluations for ${host} never queue a GA event`, async () => {
    for (const result of [{ status: 'opt_out', siteVisitorId: null, crossSiteKey: null },
      { status: 'unknown', siteVisitorId: 'ignored', crossSiteKey: 'ignored' }, null]) {
      const window = new EventTarget();
      const document = { cookie: 'CookieConsent=true; __Host-fp-consent=true',
        createElement: () => ({ getContext: () => null }),
        head: { appendChild: () => assert.fail('No GA container should load') } };
      const { observeFingerprintConsent } = load('fingerprint', {
        ...scope, window, document,
        fetch: async () => Response.json(result || {}, { status: result ? 200 : 503 }),
      });
      const stop = observeFingerprintConsent();
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(containerId ? window.fpPreviewLayer : window.dataLayer, undefined);
      stop();
    }
  });
}

test('fingerprint is disabled without a deployment configuration or on a different host', () => {
  for (const deployment of [{}, ...fingerprintDeployments]) {
    const { isFingerprintEnabled, observeFingerprintConsent } = load('fingerprint', {
      process: fingerprintEnvironment(deployment), location: { hostname: 'other.example.test' },
    });
    assert.equal(isFingerprintEnabled(), false);
    assert.equal(observeFingerprintConsent(), undefined);
  }
});
