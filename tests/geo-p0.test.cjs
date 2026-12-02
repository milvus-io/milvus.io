const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const i18next = require('i18next');
const { initReactI18next } = require('react-i18next');
const catalog = require('../src/server/seo-landing-catalog');
const generator = require('../scripts/generate-llms-txt');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function load(file, dependencies = require, globals = {}) {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(read(file), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020,
      esModuleInterop: true, jsx: ts.JsxEmit.React,
    },
  }).outputText, { exports, require: dependencies, process, URL, ...globals }, { filename: file });
  return exports;
}

test('the committed indexes reproduce from the snapshot and layer the full docs tree', () => {
  const text = read('public/llms.txt');
  const fullText = read('public/llms-full.txt');
  assert.deepEqual(generator.renderFromSnapshot(fullText), { text, fullText });
  assert.ok(Buffer.byteLength(text) >= 15000 && Buffer.byteLength(text) <= 30000);
  assert.ok(fullText.length > text.length * 3);
  assert.match(text, /https:\/\/milvus\.io\/llms-full\.txt/);
  for (const index of [text, fullText]) {
    assert.match(index, /## Solutions[\s\S]*## Comparisons/);
    for (const page of catalog.readPages('en')) {
      assert.ok(index.includes(`(https://milvus.io${page.path}): ${page.description}`), page.path);
    }
    assert.match(index, /## API Reference/);
    assert.match(index, /\/docs\/quickstart\.md/);
    assert.match(index, /\/zh\/solutions\/<slug>/);
    assert.match(index, /\/zh\/compare\/<slug>/);
  }
  assert.match(fullText, /## Administration Guide/);
  assert.doesNotMatch(text, /## Administration Guide/);
  for (const source of [text, fullText, read('scripts/llms-evaluation.md')]) {
    assert.match(source, /\/blog\/<slug>\.md.*\/<lang>\/blog\/<slug>\.md/);
  }
});

test('head discovery is deduplicated and both robots sources advertise the index', async () => {
  for (const file of ['src/pages/_app.tsx', 'src/components/learn-milvus/components/LearnMilvusSeo.tsx']) {
    assert.match(read(file), /<link rel="describedby" [^\n]*llms\.txt[^\n]*key="llms-txt"/);
  }
  const hint = /#.*https:\/\/milvus\.io\/llms\.txt/;
  assert.match(read('public/robots.txt'), hint);
  assert.match(await require('../sitemap.config').robotsTxtOptions.transformRobotsTxt({}, 'User-agent: *\n'), hint);
});

test('inline i18n has the namespaces used by each page and loads full resources for navigation', async () => {
  const serverInstance = i18next.createInstance();
  const clientInstance = i18next.createInstance();
  const bundle = lang => load(`src/i18n/${lang}/index.ts`, name =>
    JSON.parse(read(`src/i18n/${lang}/${name.slice(2)}`)));
  const dependencies = instance => name => {
    if (name === 'i18next') return instance;
    if (name === 'react-i18next') return { initReactI18next };
    return bundle(name.slice(2));
  };
  const server = load('src/i18n/server.ts', dependencies(serverInstance));
  const { getRouteNamespaces, sliceNamespaces } = load('src/pages/_document.tsx', () => ({}));
  for (const [page, expected] of Object.entries({
    '/': ['home'], '/[lang]': ['home'], '/docs/zh/[id]': ['docs', 'llm'],
    '/[lang]/blog/[id]': ['blog', 'llm', 'home'], '/learn-milvus/metric': ['learnMilvus'],
    '/[lang]/tools/sizing-v300': ['sizingTool', 'blog'], '/intro': ['intro'],
    '/[lang]/use-cases': ['useCase'], '/milvus-demos/reverse-image-search': ['demo', 'home'],
    '/community': ['community'], '/contact': ['contact'], '/404': ['notFound'], '/error': ['notFound'],
    '/[lang]/solutions/[slug]': ['home'], '/compare': ['home'],
    '/api-reference/[language]/[version]/[...slug]': ['home', 'docs', 'llm'], '/bootcamp': ['home'],
  })) {
    const names = getRouteNamespaces(page);
    for (const ns of ['common', 'header', ...expected]) assert.ok(names.includes(ns), `${page}: ${ns}`);
  }
  assert.equal(getRouteNamespaces('/unknown'), undefined);
  const names = getRouteNamespaces('/[lang]/solutions/[slug]');
  const lang = 'ar';
  const inline = sliceNamespaces(server.resources[lang], names);
  const fallback = server.getFallbackResources(lang, names);
  assert.ok(JSON.stringify([inline, fallback]).length <
    JSON.stringify([server.resources[lang], server.getFallbackResources(lang)]).length / 2);
  const client = load('src/i18n/client.ts', dependencies(clientInstance), {
    document: { documentElement: { lang }, cookie: '' },
    window: { __I18N_PARTIAL__: true, __I18N_RESOURCES__: { [lang]: inline },
      __I18N_FALLBACK_RESOURCES__: fallback },
  });
  for (const key of ['home:subscribeSection.subscribe.title', 'header:docs', 'common:status.subscribe']) {
    assert.equal(clientInstance.t(key), serverInstance.t(key, { lng: lang }));
  }
  assert.equal(clientInstance.hasResourceBundle(lang, 'learnMilvus'), false);
  assert.equal(client.hasFullI18nResources(lang), false);
  await client.loadI18nResources(lang);
  assert.equal(client.hasFullI18nResources(lang), true);
  assert.equal(clientInstance.hasResourceBundle(lang, 'learnMilvus'), true);
  assert.equal(clientInstance.t('learnMilvus:common.back'), serverInstance.t('learnMilvus:common.back', { lng: lang }));
  assert.equal(clientInstance.hasResourceBundle('en', 'learnMilvus'), true);
  assert.match(read('src/pages/_document.tsx'), /window\.__I18N_PARTIAL__/);
  assert.match(read('src/pages/_app.tsx'), /loadI18nResources\(locale\)[\s\S]*translationsReady && <Component/);
});

test('Next negotiates Markdown only on the listed paths and varies both representations', async () => {
  const scope = { require: name => name === 'fs' ? { existsSync: () => true } : require(name),
    module: {}, process, __dirname: root };
  vm.runInNewContext(read('next.config.js'), scope);
  const config = await scope.module.exports();
  const rewrites = await config.rewrites();
  const headers = await config.headers();
  const expected = ['solutions', 'compare'].flatMap(group => ['', '/zh'].flatMap(prefix =>
    [`${prefix}/${group}`, `${prefix}/${group}/:slug`]));
  expected.push('/docs', '/docs/:path*', '/api-reference/:path*', '/blog/:id', '/:lang/blog/:id');
  assert.equal(rewrites.beforeFiles.length, expected.length);
  for (const source of expected) {
    const rule = rewrites.beforeFiles.find(r => r.source === source);
    assert.equal(rule.destination, '/api/markdown' + source);
    assert.equal(rule.has[0].key, 'accept');
    assert.equal(rule.has[0].type, 'header');
    const accept = new RegExp(rule.has[0].value);
    assert.ok(accept.test('text/html, text/markdown'));
    assert.ok(!accept.test('text/html'));
    assert.ok(headers.find(r => r.source === source).headers.some(h => h.key === 'Vary' && h.value === 'Accept'));
  }
});

const markdownFile = 'src/server/markdown-negotiation.ts';
const localization = load('src/types/localization.ts');
const contentDependency = name => name === '../types/localization' ? localization : require(name);
const docsCanonical = load('src/utils/docs-canonical.ts', contentDependency);
const markdown = load(markdownFile, name => {
  if (name === '../utils/docs-canonical') return docsCanonical;
  if (name === './blog-seo') return load('src/server/blog-seo.ts', contentDependency);
  if (name === './seo-landing-catalog') return catalog;
  return contentDependency(name);
});

test('landing Markdown includes public copy, citations, tables, examples and related pages', () => {
  let combined = '';
  for (const lang of catalog.LANGUAGES) {
    for (const group of ['solutions', 'compare']) {
      const index = lang === 'en' ? [group] : [lang, group];
      assert.match(markdown.resolveMarkdown(index).body, /^# /);
    }
    for (const page of catalog.readPages(lang)) {
      const result = markdown.resolveMarkdown(page.path.slice(1).split('/'));
      assert.ok(result.body.startsWith('# ' + page.h1));
      assert.ok(result.body.includes(page.description));
      assert.equal(result.canonical, 'https://milvus.io' + page.path);
      for (const field of ['notes', 'research', 'sem_seed_for_zilliz', 'keywords']) {
        assert.deepEqual(markdown.serializeLanding({ ...page, [field]: 'PRIVATE-FIELD-MARKER' }),
          markdown.serializeLanding(page));
      }
      combined += result.body;
    }
  }
  for (const pattern of [/\| --- \|/, /```python/, /## FAQ/, /## Related pages/, /## Sources/, /Configuration \| Result/]) {
    assert.match(combined, pattern);
  }
});

test('raw docs and blogs respect source layouts, release metadata and traversal boundaries', t => {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'geo-markdown-'));
  t.after(() => fs.rmSync(fixture, { recursive: true, force: true }));
  const put = (file, content) => {
    const target = path.join(fixture, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
    return target;
  };
  put('src/docs/version.json', '{"version":"v3.0.x","released":"no"}');
  put('src/docs/v3.0.x/site/en/preview.md', '# Unreleased');
  put('src/docs/v2.6.x/site/en/getting-started/quickstart.md', '# Quickstart');
  put('src/docs/v2.6.x/site/en/home/home.md', '# Docs home');
  put('src/docs/localization/v2.6.x/site/zh/guide/quickstart.md', '# 快速开始');
  const blog = '---\ntitle: Test blog\n---\n# Raw blog\n';
  put('src/blogs/blog/en/example.md', blog);
  put('src/blogs/localization/blog/zh/example.md', blog);
  const secret = put('private.md', 'private');
  fs.symlinkSync(secret, path.join(fixture, 'src/blogs/blog/en/private.md'));
  const resolve = (...parts) => markdown.resolveMarkdown(parts, fixture);
  assert.equal(resolve('docs').body, '# Docs home');
  assert.equal(resolve('docs', 'quickstart.md').body, '# Quickstart');
  assert.equal(resolve('docs', 'zh', 'v2.6.x', 'quickstart.md').canonical, 'https://milvus.io/docs/zh/quickstart.md');
  assert.equal(resolve('blog', 'example.md').body, blog);
  assert.equal(resolve('zh', 'blog', 'example.md').body, blog);
  for (const parts of [['docs', 'missing.md'], ['docs', 'v3.0.x', 'preview.md'],
    ['blog', 'private.md'], ['docs', '..', 'private.md'], ['blog', '../private.md'],
    ['blog', '%2e%2e%2fprivate.md'], ['blog', '..\\private.md'], ['docs', 'quickstart']]) {
    assert.equal(resolve(...parts), undefined, parts.join('/'));
  }
});

test('document HTML and Markdown agree on canonicals and emit reciprocal, routable alternates', t => {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-seo-'));
  t.after(() => fs.rmSync(fixture, { recursive: true, force: true }));
  const put = (filename, body) => {
    const file = path.join(fixture, 'src/docs', filename);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, body);
  };
  const latest = 'v3.0.x';
  const archive = 'v2.6.x';
  const oldest = 'v2.4.x';
  put('version.json', JSON.stringify({ version: latest, released: 'yes' }));
  for (const version of [latest, archive, oldest]) put(`${version}/.keep`, '');
  const doc = (version, lang, id, body, frontMatter = '') => {
    const file = `localization/${version}/site/${lang}/guide/${id}`;
    put(file, `---\nid: ${id}\n${frontMatter}---\n${body}\n`);
    put(file.replace(/\.md$/, '.json'), '{}');
  };
  const englishBody = '# English introduction';
  const locales = Object.values(localization.LanguageEnum);
  for (const lang of locales) {
    const translated = lang === 'en' ? englishBody : `# Translation in ${lang}`;
    doc(latest, lang, 'guide.md', translated);
    doc(archive, lang, 'guide.md', translated);
  }
  doc(latest, 'es', 'duplicate.md', englishBody);
  doc(latest, 'en', 'duplicate.md', englishBody);
  doc(archive, 'es', 'old-only.md', '# Versión anterior');
  doc(archive, 'en', 'old-only.md', '# Archived page');
  doc(latest, 'es', 'old-only.md', '# Artículo retirado', 'deprecate: true\n');
  doc(oldest, 'en', 'ancient.md', '# Archive');
  doc(oldest, 'id', 'ancient.md', '# Arsip');

  const docDependencies = {
    '@/types/localization': localization,
    '@/consts/regexp': load('src/consts/regexp.ts'),
    './docs-canonical': docsCanonical,
    './index': {
      getCacheData: ({ cache, key }) => cache.get(key),
      setCacheData: ({ cache, key, data }) => cache.set(key, data),
    },
  };
  const docs = load('src/utils/docs.ts', name => docDependencies[name] || require(name), {
    process: { ...process, cwd: () => fixture },
  });
  const { getDocSeo } = load('src/server/doc-seo.ts', name => ({
    '@/consts': { ABSOLUTE_BASE_URL: 'https://milvus.io' },
    '@/types/localization': localization,
    '@/utils/docs': docs,
    '@/utils/docs-canonical': docsCanonical,
  })[name] || require(name));
  for (const lang of locales) {
    const path = docsCanonical.getDocPath(lang, '', 'guide.md');
    const primary = getDocSeo(lang, '', latest, 'guide.md');
    assert.equal(primary.canonicalUrl, 'https://milvus.io' + path);
    assert.equal(markdown.resolveMarkdown(path.slice(1).split('/'), fixture).canonical, primary.canonicalUrl);
    assert.equal(primary.hreflangUrls.length, locales.length + 1, lang);
    assert.ok(primary.hreflangUrls.some(entry => entry.lang === 'zh-Hans'));
    assert.deepEqual(primary.hreflangUrls, getDocSeo('en', '', latest, 'guide.md').hreflangUrls);
    const archived = getDocSeo(lang, archive, latest, 'guide.md');
    assert.equal(archived.canonicalUrl, primary.canonicalUrl);
    assert.equal(archived.hreflangUrls.length, 0);
  }
  const copy = getDocSeo('es', '', latest, 'duplicate.md');
  assert.equal(copy.canonicalUrl, 'https://milvus.io/docs/duplicate.md');
  assert.equal(copy.hreflangUrls.length, 0);
  const oldOnly = getDocSeo('es', archive, latest, 'old-only.md');
  assert.equal(oldOnly.canonicalUrl, 'https://milvus.io/docs/es/v2.6.x/old-only.md');
  assert.deepEqual(Array.from(oldOnly.hreflangUrls, entry => entry.lang), ['en', 'es', 'x-default']);
  assert.equal(markdown.resolveMarkdown(['docs', 'es', archive, 'old-only.md'], fixture).canonical, oldOnly.canonicalUrl);
  assert.equal(getDocSeo('id', oldest, latest, 'ancient.md'), undefined);
  assert.equal(markdown.resolveMarkdown(['docs', 'id', oldest, 'ancient.md'], fixture), undefined);
});

test('Markdown API sends the media type, canonical link and vary header', () => {
  const api = load('src/pages/api/markdown/[...path].ts', () => markdown).default;
  const headers = {};
  const res = { setHeader: (k, v) => { headers[k] = v; },
    status(code) { this.code = code; return this; }, send(body) { this.body = body; }, end() {} };
  api({ method: 'GET', query: { path: ['solutions'] } }, res);
  assert.equal(res.code, 200);
  assert.equal(headers.Vary, 'Accept');
  assert.equal(headers['Content-Type'], 'text/markdown; charset=utf-8');
  assert.equal(headers.Link, '<https://milvus.io/solutions>; rel="canonical"');
  assert.match(res.body, /^# Milvus solutions/);
  api({ method: 'HEAD', query: { path: ['docs', 'missing.md'] } }, res);
  assert.equal(res.code, 404);
});

test('Nginx classifies AI agents as crawlers', () => {
  const map = read('conf/conf.d/client.conf').match(/map \$http_user_agent \$is_crawler \{[^}]+}/)[0];
  for (const bot of 'GrokBot xAI-Grok Grok-DeepSearch ExaBot YouBot TavilyBot FirecrawlAgent Jina DeepSeekBot KagiBot GoogleAgent-Mariner Gemini-Deep-Research Google-NotebookLM PhindBot'.split(' ')) {
    assert.ok(map.includes(`"~*${bot}" 1;`), bot);
  }
});

test('API reference Markdown negotiation resolves SDK and RESTful docs with release gates and containment', t => {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'geo-api-markdown-'));
  t.after(() => fs.rmSync(fixture, { recursive: true, force: true }));
  const put = (file, content) => {
    const target = path.join(fixture, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
    return target;
  };
  put('src/docs/version.json', '{"version":"v3.0.x","released":"no"}');
  put('src/docs/API_Reference/pymilvus/v3.0.x/About.md', '# Unreleased PyMilvus');
  put('src/docs/API_Reference/pymilvus/v2.6.x/MilvusClient/Vector/search.md', '# search v2.6');
  put('src/docs/API_Reference/pymilvus/v2.5.x/MilvusClient/Vector/search.md', '# search v2.5');
  put('src/docs/API_Reference/pymilvus/v2.5.x/ORM/legacy.md', '# legacy v2.5');
  put('src/docs/API_Reference/pymilvus/v2.6.x/EmbeddingModels/CohereEmbeddingFunction/__call__().md', '# __call__');
  put('src/docs/API_Reference/milvus-sdk-csharp/v2.2.x/Partition/CreatePartitionAsync().md', '# CreatePartitionAsync');
  put('src/docs/API_Reference_MDX/milvus-restful/v2.6.x/v2/Collection (v2)/refresh-load.mdx', '# Refresh Load');
  put('src/docs/API_Reference_MDX/milvus-restful/v2.5.x/v2/Collection (v2)/refresh-load.mdx', '# Refresh Load 2.5');
  const secret = put('secret.md', 'secret');
  fs.symlinkSync(secret, path.join(fixture, 'src/docs/API_Reference/pymilvus/v2.6.x/secret.md'));

  const resolve = (...parts) => {
    const result = markdown.resolveMarkdown(parts, fixture);
    return result ? { ...result } : result;
  };

  // SDK latest and archived canonicalization
  assert.deepEqual(
    resolve('api-reference', 'pymilvus', 'v2.6.x', 'MilvusClient', 'Vector', 'search.md'),
    {
      body: '# search v2.6',
      canonical: 'https://milvus.io/api-reference/pymilvus/v2.6.x/MilvusClient/Vector/search.md',
    }
  );
  assert.deepEqual(
    resolve('api-reference', 'pymilvus', 'v2.5.x', 'MilvusClient', 'Vector', 'search.md'),
    {
      body: '# search v2.5',
      canonical: 'https://milvus.io/api-reference/pymilvus/v2.6.x/MilvusClient/Vector/search.md',
    }
  );
  assert.deepEqual(
    resolve('api-reference', 'pymilvus', 'v2.5.x', 'ORM', 'legacy.md'),
    {
      body: '# legacy v2.5',
      canonical: 'https://milvus.io/api-reference/pymilvus/v2.5.x/ORM/legacy.md',
    }
  );

  // Leading underscore, parentheses, and C# v2.2.x minimum version
  assert.equal(
    resolve('api-reference', 'pymilvus', 'v2.6.x', 'EmbeddingModels', 'CohereEmbeddingFunction', '__call__().md').body,
    '# __call__'
  );
  assert.equal(
    resolve('api-reference', 'csharp', 'v2.2.x', 'Partition', 'CreatePartitionAsync().md').body,
    '# CreatePartitionAsync'
  );

  // RESTful .md route resolves to .mdx source and canonicalizes to latest .md route
  assert.deepEqual(
    resolve('api-reference', 'restful', 'v2.5.x', 'v2', 'Collection (v2)', 'refresh-load.md'),
    {
      body: '# Refresh Load 2.5',
      canonical: 'https://milvus.io/api-reference/restful/v2.6.x/v2/Collection%20(v2)/refresh-load.md',
    }
  );

  // Reject unreleased versions, unknown SDKs, symlink escapes, traversal, and non-.md leaves
  for (const parts of [
    ['api-reference', 'pymilvus', 'v3.0.x', 'About.md'],
    ['api-reference', 'unknown', 'v2.6.x', 'About.md'],
    ['api-reference', 'pymilvus', 'v2.6.x', 'secret.md'],
    ['api-reference', 'pymilvus', 'v2.6.x', '..', 'secret.md'],
    ['api-reference', 'pymilvus', 'v2.6.x', '%2e%2e', 'secret.md'],
    ['api-reference', 'pymilvus', 'v2.6.x', 'About'],
    ['api-reference', 'restful', 'v2.6.x', 'v2', 'Collection (v2)', 'refresh-load.mdx'],
  ]) {
    assert.equal(resolve(...parts), undefined, parts.join('/'));
  }
});
