const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const conf = fs.readFileSync(
  path.join(__dirname, '../conf/conf.d/client.conf'),
  'utf8'
);

test('docs language redirect strips explicit /en prefix instead of producing /docs/<lang>/en/* (#3041)', () => {
  const docsRewriteMatch = conf.match(
    /rewrite\s+(\^\/docs\(\?:\/\([^)]+\)\)\?\(\/\.\*\)\?\$)\s+\/docs\/\$cookie_lang\$2\s+permanent;/
  );
  assert.ok(docsRewriteMatch, 'docs language rewrite rule must exist');
  const docsRegex = new RegExp(docsRewriteMatch[1]);

  const m = '/docs/en/milvus_lite.md'.match(docsRegex);
  assert.ok(m, '/docs/en/milvus_lite.md must match docs rewrite regex');
  assert.equal(m[1], 'en');
  assert.equal(m[2], '/milvus_lite.md');
  assert.equal(`/docs/es${m[2]}`, '/docs/es/milvus_lite.md');

  const rootRewriteMatch = conf.match(
    /rewrite\s+(\^\/\([^)]+\)\(\/\.\*\)\?\$)\s+\/\$cookie_lang\$2\s+permanent;/
  );
  assert.ok(rootRewriteMatch, 'root language rewrite rule must exist');
  const rootRegex = new RegExp(rootRewriteMatch[1]);
  const rm = '/en/milvus-demos'.match(rootRegex);
  assert.ok(rm);
  assert.equal(rm[1], 'en');
  assert.equal(rm[2], '/milvus-demos');
});

test('English-only routes lock $cookie_lang to en so non-English browsers do not 301 to missing /[lang]/ pages', () => {
  const cookieLangBlock = conf.match(/map\s+\$request_uri\s+\$cookie_lang\s*\{([^}]+)\}/);
  assert.ok(cookieLangBlock, 'map $request_uri $cookie_lang block must exist');
  const rules = [...cookieLangBlock[1].matchAll(/"~\*([^"]+)"\s+'([^']+)';/g)].map(
    ([, pattern, lang]) => ({ regex: new RegExp(pattern, 'i'), lang })
  );

  const resolveFixedLang = uri => {
    const hit = rules.find(r => r.regex.test(uri));
    return hit ? hit.lang : null;
  };

  for (const uri of [
    '/learn-milvus',
    '/learn-milvus/',
    '/learn-milvus/hnsw',
    '/learn-ai-and-vectordb',
    '/tools/sizing-enterprise',
    '/tools/sizing-v250-enterprise',
    '/api-reference/go/v2.6.x/About.md',
    '/api/markdown',
    '/api/markdown/docs/quickstart.md',
    '/api/markdown/api-reference/pymilvus/v2.6.x/About.md',
  ]) {
    assert.equal(resolveFixedLang(uri), 'en', uri);
  }
});

test('www to non-www redirect does not emit a double slash and escapes the dot', () => {
  assert.match(
    conf,
    /if\s*\(\$http_host\s*~\*\s*"\^www\\\.\(\.\+\)\$"\)\s*\{\s*set \$http_host_1 \$1;\s*rewrite \^\(\.\*\)\$ https:\/\/\$http_host_1\$1 permanent;\s*\}/
  );
  assert.doesNotMatch(conf, /https:\/\/\$http_host_1\/\$1/);
});

test('published Go v3.0.x API pages are not redirected to an older SDK version', () => {
  const apiRules = [...conf.matchAll(/rewrite\s+(\^\/api-reference\/\S+)\s+\S+\s+permanent;/g)]
    .map(([, pattern]) => new RegExp(pattern));
  assert.ok(apiRules.length > 0);
  for (const uri of [
    '/api-reference/go/v3.0.x',
    '/api-reference/go/v3.0.x/',
    '/api-reference/go/v3.0.x/About.md',
    '/api-reference/go/v3.0.x/Client/New.md',
  ]) {
    assert.equal(apiRules.some(rule => rule.test(uri)), false, uri);
  }
  assert.doesNotMatch(conf, /Go does\s+#?\s*NOT/i);
});

test('historical API reference URLs redirect to their corresponding docs', () => {
  const rules = [...conf.matchAll(/rewrite\s+("?)(\^\/api-reference\/[^"\s]+)\1\s+(\S+)\s+permanent;/g)]
    .map(([, , pattern, target]) => ({ pattern: new RegExp(pattern), target }));
  const redirect = uri => rules.find(rule => rule.pattern.test(decodeURIComponent(uri)))?.target;

  assert.equal(
    redirect('/api-reference/pymilvus/v%7B%7Bvar.milvus_python_sdk_version%7D%7D/MilvusClient/Client/MilvusClient.md'),
    '/api-reference/pymilvus/v3.0.x/MilvusClient/Client/MilvusClient.md'
  );
  assert.equal(redirect('/api-reference/restful/v2/About.md'), '/api-reference/restful/v3.0.x/About.md');
  for (const version of ['v2.0.0rc9', 'v2.0.0rc6']) {
    assert.equal(redirect(`/api-reference/pymilvus/${version}/install.html`), '/docs/install-pymilvus.md');
  }
  assert.equal(redirect('/api-reference/restful/v3.0.x/About.md'), undefined);
  assert.equal(redirect('/api-reference/pymilvus/v2.0.0rc9/other.html'), undefined);
});

test('$do_lang_redirect regex anchors (?!\\1$) so zh-hant -> zh transitions are not suppressed', () => {
  assert.match(
    conf,
    /"~\^0:\(\[\^:\]\+\):\(\?!\\1\$\)"\s+1;/,
    'expected $do_lang_redirect map to anchor (?!\\1$)'
  );
  const doRedirectRegex = /^0:([^:]+):(?!\1$)/;
  assert.equal(doRedirectRegex.test('0:zh:zh'), false);
  assert.equal(doRedirectRegex.test('0:zh-hant:zh-hant'), false);
  assert.equal(doRedirectRegex.test('0:zh:zh-hant'), true);
  assert.equal(doRedirectRegex.test('0:zh-hant:zh'), true);
});

test('what-is-a-vector-database blog copy redirects to the zilliz.com Learn article', () => {
  const locations = [...conf.matchAll(/location\s+~\*\s+(\S+)\s*\{\s*return\s+(\d{3})(?:\s+(\S+))?;/g)]
    .map(([, pattern, code, target]) => ({ regex: new RegExp(pattern, 'i'), code, target }));
  const resolve = uri => locations.find(l => l.regex.test(uri));

  for (const uri of [
    '/blog/what-is-a-vector-database.md',
    '/zh/blog/what-is-a-vector-database.md',
    '/zh-hant/blog/what-is-a-vector-database.md',
    '/en/blog/what-is-a-vector-database.md',
    '/fr/blog/what-is-a-vector-database.md',
  ]) {
    const hit = resolve(uri);
    assert.ok(hit, uri);
    assert.equal(hit.code, '301', uri);
    assert.equal(hit.target, 'https://zilliz.com/learn/what-is-vector-database', uri);
  }
  for (const uri of ['/ja/blog/what-is-a-vector-database.md', '/jp/blog/what-is-a-vector-database.md']) {
    const hit = resolve(uri);
    assert.equal(hit.code, '301', uri);
    assert.equal(hit.target, 'https://zilliz.com/jp/learn/what-is-vector-database', uri);
  }
  assert.equal(resolve('/_next/data/abc123/blog/what-is-a-vector-database.md.json').code, '404');
  assert.equal(resolve('/_next/data/abc123/ko/blog/what-is-a-vector-database.md.json').code, '404');

  for (const uri of [
    '/blog/what-is-a-vector-database-v2.md',
    '/blog/do-you-need-a-vector-database.md',
    '/blog/what-is-vector-search.md',
  ]) {
    assert.equal(resolve(uri), undefined, uri);
  }
});
