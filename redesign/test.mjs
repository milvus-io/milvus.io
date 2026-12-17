import assert from 'node:assert/strict';
import { test } from 'node:test';

const base = process.env.SITE_URL || 'http://127.0.0.1:3000';
const origin = 'https://milvus.io';

async function page(path, canonical = path) {
  const response = await fetch(new URL(path, base), { redirect: 'manual' });
  assert.equal(response.status, 200, path);
  const html = await response.text();
  assert.equal(html.match(/<h1\b/g)?.length, 1, path);
  assert.match(html, /<title\b[^>]*>[^<]+<\/title>/);
  assert.match(html, /name="description"/);
  const links = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
  assert.deepEqual(links.map(link => link[1]), [origin + canonical]);
  return html;
}

test('Home includes the localized routes before hydration', async () => {
  const html = await page('/');
  assert.equal(html.match(/<link [^>]*hreflang=/gi)?.length, 14);
  assert.match(await page('/ar'), /<html lang="ar" dir="rtl"/);
  assert.match(await page('/zh'), /<html lang="zh"/);
});

test('Localized home pages describe Milvus and link to evidence for 3.0 features', async () => {
  const docs = ['release_notes', 'storage-v3', 'create-an-external-collection',
    'index-structarray-fields', 'search-with-embedding-lists', 'search-aggregation',
    'add-fields-to-an-existing-collection', 'manage-snapshots', 'sparse-inverted-index'];
  for (const locale of ['', 'zh', 'zh-hant', 'ja', 'ko', 'de', 'es', 'fr', 'it', 'pt', 'ru', 'id', 'ar']) {
    const prefix = locale ? '/' + locale : '';
    const html = await page(prefix || '/');
    assert.match(html, /<title[^>]*>Milvus 3\.0 /);
    const descriptions = [...html.matchAll(/<meta name="description" content="([^"]+)"/g)];
    assert.equal(descriptions.length, 1, locale);
    const description = descriptions[0][1];
    assert.ok(description.includes('RAG'), locale);
    assert.ok(html.includes('property="og:description" content="' + description + '"'), locale);
    const hero = html.split(/<h1\b[^>]*>/)[1].split('</section>')[0];
    const [heading, content] = hero.split('</h1>');
    const headline = heading.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    const links = [...content.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs)]
      .map(([tag, href, body]) => [tag, href, body.replace(/<[^>]+>/g, '')]);
    const actions = links.filter(([tag]) => !tag.includes('milvus_homepage_vector'));
    assert.deepEqual(actions.map(action => action[1]), [
      '/docs' + prefix + '/quickstart.md#Use-an-existing-Milvus-server',
      locale === 'zh' ? 'https://cloud.zilliz.com.cn/signup' : 'https://cloud.zilliz.com/signup',
    ], locale);
    assert.ok(actions[1][0].includes('data-utm-campaign="milvus_homepage_center"'), locale);
    assert.ok(actions[1][0].includes('data-utm-content="homepage"'), locale);
    const announcement = html.match(/<a [^>]*data-utm-campaign="milvus_homepage_announcement"[^>]*>/g);
    assert.equal(announcement?.length, 1, locale);
    assert.ok(announcement[0].includes('aria-hidden="false"'), locale);
    assert.ok(announcement[0].includes('href="' + actions[1][1] + '"'), locale);
    const field = links.filter(([tag]) => tag.includes('milvus_homepage_vector'));
    assert.equal(field.length, 1, locale);
    assert.equal(field[0][1], actions[1][1], locale);
    assert.equal(field[0][2], '', locale);
    const main = html.split('<main')[1].split('</main>')[0];
    assert.doesNotMatch(main, /milvus[ _-]?lite|milvus_lab\.db/i, locale);
    assert.match(main, /pip install pymilvus<\/code>/, locale);
    assert.ok(main.includes('http://localhost:19530'), locale);
    assert.ok(main.includes('id="playground"'), locale);
    assert.ok(main.includes('href="/docs' + prefix + '/install_standalone-docker.md"'), locale);
    assert.ok(main.includes('href="/docs' + prefix + '/install_cluster-helm.md"'), locale);
    const quickstart = await fetch(new URL(actions[0][1], base));
    assert.equal(quickstart.status, 200);
    assert.ok((await quickstart.text()).includes('id="Use-an-existing-Milvus-server"'), locale);
    const teams = main.split('id="teams-title"')[1]?.split('</section>')[0];
    assert.ok(teams?.includes('Zilliz Cloud'), locale);
    assert.deepEqual([...teams.matchAll(/<img [^>]*alt="([^"]+)"/g)].map(match => match[1]),
      ['Meta', 'Salesforce', 'Reddit', 'Airtable', 'Bosch', 'OpenEvidence',
       'MiniMax', 'Meituan', 'Exa', 'PLAUD', 'Lenovo', 'Shopee'], locale);
    if (!locale) assert.match(teams, />Teams building with Milvus &amp; Zilliz Cloud<\/h2>/);
    const benchmark = main.split('id="benchmarks"')[1]?.split('</section>')[0];
    assert.ok(benchmark?.includes('href="https://zilliz.com/vdbbench-leaderboard?dataset=vectorSearch"'), locale);
    assert.equal(benchmark.match(/scope="row"/g)?.length, 6, locale);
    for (const term of ['Cohere 1M', 'Cohere 10M', 'Milvus', 'Zilliz Cloud', 'OpenSearch', 'Elastic Cloud', 'Qdrant Cloud', 'Pinecone',
      'utm_campaign=milvus_homepage_benchmark', 'utm_content=cohere_1m']) {
      assert.ok(benchmark.includes(term), locale + ' ' + term);
    }
    const demos = main.split('id="demos"')[1]?.split('</section>')[0];
    const order = ['benchmarks', 'milvus-3', 'demos', 'playground', 'architecture', 'guides', 'customers']
      .map(id => main.indexOf('id="' + id + '"'));
    assert.ok(order.every((pos, i) => pos >= 0 && (!i || order[i-1] < pos)), locale);
    assert.equal(html.match(/id="page-content"/g)?.length, 1);
    assert.match(html, /property="og:type" content="website"/);
    assert.match(html, /property="og:locale" content="[a-z]{2}_[A-Z]{2}"/);
    assert.match(html, /property="og:image:alt" content="Milvus/);
    assert.match(html, /name="viewport" content="width=device-width, initial-scale=1"/);
    assert.ok(main.includes('data-utm-campaign="milvus_homepage_deploy"'), locale);
    assert.ok(demos, locale);
    assert.ok(demos.includes('href="' + prefix + '/milvus-demos"'), locale);
    assert.deepEqual([...demos.matchAll(/href="https:\/\/demos\.milvus\.io\/([^"]+)\/" target="_blank" rel="noopener noreferrer"/g)]
      .map(match => match[1]), ['embedding-list', 'structarray-search', 'function-chain-rerank'], locale);
    assert.equal(demos.match(/<h3>/g)?.length, 3, locale);
    if (locale === 'zh') assert.match(demos, />在线演示<\/h2>/);
    assert.ok(!content.includes(description), locale);
    const customers = html.split('id="customers"')[1]?.split('</main>')[0];
    assert.ok(customers?.endsWith('</section>'), locale);
    assert.ok(!customers.includes('<section'), locale);
    assert.deepEqual([...customers.matchAll(/href="https:\/\/zilliz\.com\/customers\/(\w+)"/g)]
      .map(match => match[1]), ['airtable', 'bosch', 'minimax', 'meituan', 'exa', 'plaud'], locale);
    assert.equal(customers.match(/<h3>/g)?.length, 6, locale);
    assert.equal(customers.match(/<p>/g)?.length, 6, locale);
    if (!locale) assert.match(customers, />In Production<\/h2>/);
    if (locale === 'zh') assert.match(customers, />客户案例<\/h2>/);
    const guides = main.split('id="guides"')[1]?.split('</section>')[0];
    assert.doesNotMatch(main.slice(main.indexOf('id="guides"')), /&lt;h1\b/i, locale);
    assert.ok(guides, locale);
    assert.deepEqual([...guides.matchAll(/href="([^"]+)"/g)].map(match => match[1]),
      ['single-vector-search', 'full-text-search', 'multi-vector-search', 'build-rag-with-milvus']
        .map(id => '/docs' + prefix + '/' + id + '.md'), locale);
    const guide = guides.match(/href="[^"]*\/single-vector-search\.md"[^>]*>([^<]+)/);
    assert.ok(guide, locale);
    if (locale) assert.notEqual(guide[1], 'Basic Vector Search', locale);
    if (!locale) {
      assert.equal(headline, 'The High-Performance Vector Database Built for Scale');
      assert.match(content, /open-source vector database built for GenAI applications.*tens of billions of vectors/);
      assert.deepEqual(actions.map(action => action[2]), ['Milvus Quickstart', 'Try Managed Milvus']);
      assert.match(description, /vector database for semantic search/i);
    } else if (locale === 'zh') {
      assert.equal(headline, '高性能 向量数据库，为规模而构建');
      assert.match(content, /生成式 AI 应用.*开源向量数据库.*数百亿条向量/);
      assert.deepEqual(actions.map(action => action[2]), ['Milvus 快速开始', '尝试托管 Milvus']);
      assert.match(description, /开源向量数据库.*语义搜索/);
    }
    assert.ok(html.includes('href="#milvus-3"'));
    const section = html.split('id="milvus-3"')[1]?.split('</section>')[0];
    assert.ok(section, locale);
    const cards = [...section.matchAll(/<article\b[^>]*>(.*?)<\/article>/gs)].map(match => match[1]);
    assert.equal(cards.length, 6, locale);
    const headings = cards.map(card => card.match(/<h3>([^<]+)<\/h3>/)?.[1]);
    assert.ok(headings.every(Boolean), locale);
    assert.equal(new Set(headings).size, 6, locale);
    for (const term of ['Storage V3', 'Iceberg', 'DiskANN', 'ColBERT', 'BM25', 'VARCHAR', 'SPLADE', 'SINDI', 'MaxScore']) {
      assert.ok(section.includes(term), locale + ' ' + term);
    }
    for (const id of docs) {
      assert.ok(section.includes('href="/docs' + prefix + '/' + id + '.md"'), locale + ' ' + id);
    }
    const sparse = cards.find(card => card.includes('/sparse-inverted-index.md'));
    assert.ok(sparse?.includes('5–10×'), locale);
    assert.match(sparse, /<p>.*SPLADE.*MaxScore.*<\/p>/, locale);
    assert.ok(!section.includes('<figure'), locale);
    const report = sparse.match(/href="([^"]+\/announcing-milvus-3-[^"]+\.md)#([^"]+)"/);
    assert.ok(report && report[1].startsWith(prefix + '/blog/') && report[2].includes('SINDI'), locale);
    const article = await fetch(new URL(report[1], base), { redirect: 'manual' });
    assert.equal(article.status, 200, report[1]);
    assert.ok((await article.text()).includes('id="' + report[2] + '"'), report[0]);
    const schemas = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.+?)<\/script>/gs)]
      .map(match => JSON.parse(match[1]));
    const product = schemas.find(item => item['@type'] === 'SoftwareApplication');
    assert.ok(product, locale);
    assert.equal(product.softwareVersion, '3.0');
    assert.deepEqual(product.featureList.map(feature => feature.split(' · ')[1]), headings, locale);
    assert.ok(product.featureList.some(item => item.includes('DiskANN')));
    assert.ok(product.description.includes('Milvus 3.0'));
    assert.equal(product.description, description, locale);
    assert.equal(schemas.find(item => item['@type'] === 'WebPage').description, description, locale);
  }
});

test('Initial dictionaries are scoped to the page and keep shared actions translated', async () => {
  for (const [path, namespace] of [
    ['/de', null], ['/zh/blog', 'blog'], ['/docs/zh/quickstart.md', 'docs'],
    ['/zh/milvus-demos', 'demo'], ['/zh/learn-milvus', 'learnMilvus'],
  ]) {
    const html = await page(path);
    const serialized = html.match(/window\.__I18N_RESOURCES__=(.*?);window\.__I18N_FALLBACK_RESOURCES__=/);
    assert.ok(serialized, path);
    const [resources] = Object.values(JSON.parse(serialized[1]));
    assert.ok(resources.home.buttons.quickStart && resources.home.subscribeSection.subscribe.title, path);
    assert.equal(Object.hasOwn(resources.common, 'hackathon'), false);
    assert.equal(Object.hasOwn(resources.home, 'productionSection'), false);
    assert.equal(Object.hasOwn(resources, 'sizingTool'), false);
    if (namespace) assert.ok(resources[namespace], path);
  }
});

test('Documentation titles, locale and negotiated Markdown', async () => {
  await page('/docs/zh/quickstart.md');
  await page('/docs/build_RAG_with_milvus_and_cognee.md');
  await page('/docs/create-structarray-field.md');
  const response = await fetch(new URL('/docs/quickstart.md', base), {
    headers: { Accept: 'text/markdown' },
  });
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^text\/markdown/);
  assert.match(response.headers.get('vary'), /accept/i);
  assert.match(await response.text(), /Milvus/);
});

test('Article previews and structured data respect translation availability', async () => {
  for (const slug of ['choose-embedding-model-rag-2026.md', '2019-11-08-data-management.md']) {
    const original = '/blog/' + slug;
    for (const path of [original, '/zh' + original]) {
      const html = await page(path, original);
      const tags = html.match(/<meta [^>]*property="og:image"[^>]*>/g);
      assert.equal(tags?.length, 1);
      assert.match(tags[0], /content="https:\/\/(?!https?:)/);
      assert.equal(html.includes('"@type":"BlogPosting"'), path === original);
    }
  }
  const translated = await page('/zh/blog/announcing-milvus-3-lake-native-vector-search-and-a-more-powerful-retrieval-engine.md');
  assert.match(translated, /"@type":"BlogPosting"/);
});

test('Search returns internal links in the selected language', async () => {
  const results = await (await fetch(new URL('/api/search?lang=zh&q=Milvus', base))).json();
  assert.ok(results.length);
  for (const result of results) assert.match(result.href, /^\/(docs\/zh|zh\/blog)\//);
});

test('Nginx preserves historical links and retired collections', { skip: !process.env.TEST_NGINX }, async () => {
  for (const [path, code, destination] of [
    ['/cn/blog', 301, '/zh/blog'],
    ['/docs/jp/quickstart.md', 301, '/docs/ja/quickstart.md'],
    ['/docs/v2.5.4/overview.md', 301, '/docs/v2.5.x/overview.md'],
    ['/ai-quick-reference', 410],
    ['/_next/data/old/zh/learn-ai-and-vectordb.json', 410],
  ]) {
    const response = await fetch(new URL(path, base), { redirect: 'manual' });
    assert.equal(response.status, code, path);
    if (destination) assert.equal(response.headers.get('location'), destination);
    await response.body.cancel();
  }
});
