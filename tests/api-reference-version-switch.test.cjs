const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

const root = path.resolve(__dirname, '..');

function loadTs(relPath, deps = {}, globals = {}) {
  const file = path.join(root, relPath);
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
  const scope = {
    exports: {},
    require: name => (name in deps ? deps[name] : require(name)),
    process,
    URL,
    URLSearchParams,
    console,
    ...globals,
  };
  vm.runInNewContext(code, scope, { filename: file });
  return scope.exports;
}

const localization = loadTs('src/types/localization.ts');
const localizationConst = loadTs('src/components/localization/const.ts', {
  '@/types/localization': localization,
});
const docTypes = loadTs('src/types/docs.ts', {
  '@/types/localization': localization,
});
const utils = loadTs('src/utils/index.ts', {
  '@/types/docs': docTypes,
});
const noOp = () => null;

test('generateVersionSelectOptions preserves matching SDK API reference path and falls back to About.md when absent', () => {
  const mdListData = [
    { version: 'v3.0.x', mds: ['MilvusClient-Vector-search.md'] },
    { version: 'v2.6.x', mds: ['MilvusClient-Vector-search.md'] },
    { version: 'v2.4.x', mds: [] },
  ];

  const options = utils.generateVersionSelectOptions({
    versions: ['v3.0.x', 'v2.6.x', 'v2.4.x'],
    currentMdId: 'MilvusClient-Vector-search.md',
    apiRelativePath: '/v2.6.x/MilvusClient/Vector/search.md',
    mdListData,
    latestVersion: 'v3.0.x',
    type: 'api',
    category: docTypes.ApiReferenceRouteEnum.Python,
  });

  assert.deepEqual(
    Array.from(options, ({ label, href }) => ({ label, href })),
    [
      { label: 'v3.0.x', href: '/api-reference/pymilvus/v3.0.x/MilvusClient/Vector/search.md' },
      { label: 'v2.6.x', href: '/api-reference/pymilvus/v2.6.x/MilvusClient/Vector/search.md' },
      { label: 'v2.4.x', href: '/api-reference/pymilvus/v2.4.x/About.md' },
    ]
  );

  // Also works when apiRelativePath is omitted (direct callers passing currentMdId)
  const fallbackOptions = utils.generateVersionSelectOptions({
    versions: ['v3.0.x', 'v2.4.x'],
    currentMdId: 'MilvusClient-Vector-search.md',
    mdListData,
    latestVersion: 'v3.0.x',
    type: 'api',
    category: docTypes.ApiReferenceRouteEnum.Python,
  });
  assert.deepEqual(
    Array.from(fallbackOptions, ({ label, href }) => ({ label, href })),
    [
      { label: 'v3.0.x', href: '/api-reference/pymilvus/v3.0.x/MilvusClient/Vector/search.md' },
      { label: 'v2.4.x', href: '/api-reference/pymilvus/v2.4.x/About.md' },
    ]
  );
});

test('generateVersionSelectOptions preserves RESTful hyphenated .mdx paths as .md routes across versions', () => {
  const mdListData = [
    { version: 'v3.0.x', mds: ['v2-Collection (v2)-refresh-load.mdx'] },
    { version: 'v2.6.x', mds: ['v2-Collection (v2)-refresh-load.mdx'] },
    { version: 'v2.2.x', mds: [] },
  ];

  const options = utils.generateVersionSelectOptions({
    versions: ['v3.0.x', 'v2.6.x', 'v2.2.x'],
    currentMdId: 'v2::Collection (v2)::refresh-load.md',
    apiRelativePath: '/v2.6.x/v2/Collection (v2)/refresh-load.mdx',
    mdListData,
    latestVersion: 'v3.0.x',
    type: 'api',
    category: docTypes.ApiReferenceRouteEnum.Restful,
  });

  assert.deepEqual(
    Array.from(options, ({ label, href }) => ({ label, href })),
    [
      { label: 'v3.0.x', href: '/api-reference/restful/v3.0.x/v2/Collection (v2)/refresh-load.md' },
      { label: 'v2.6.x', href: '/api-reference/restful/v2.6.x/v2/Collection (v2)/refresh-load.md' },
      { label: 'v2.2.x', href: '/api-reference/restful/v2.2.x/About.md' },
    ]
  );
});

test('VersionSelector preserves locale on API reference and supported doc versions, resetting only on English-only doc fallbacks', () => {
  const localeChanges = [];
  const renderedLinks = [];

  const mockReact = {
    ...React,
    useState: init => [typeof init === 'function' ? init() : init, () => {}],
    useRef: init => ({ current: init }),
    useMemo: fn => fn(),
    useEffect: () => {},
  };

  const { default: VersionSelector } = loadTs('src/components/versionSelector/index.tsx', {
    react: mockReact,
    'react/jsx-runtime': {
      jsx: (type, props) => {
        if (type === 'MockLink') renderedLinks.push(props);
        return { type, props };
      },
      jsxs: (type, props) => ({ type, props }),
    },
    './index.module.css': {},
    'next/link': 'MockLink',
    'lucide-react': { ChevronDown: noOp },
    '@/types/docs': docTypes,
    '@/utils': utils,
    '@/hooks/use-global-locale': {
      useGlobalLocale: () => ({
        changeLocale: lng => localeChanges.push(lng),
      }),
    },
    '@/types/localization': localization,
    '@/components/localization/const': localizationConst,
  });

  // 1. API reference version switch never calls changeLocale
  VersionSelector({
    versions: ['v3.0.x', 'v2.6.x'],
    curVersion: 'v2.6.x',
    latestVersion: 'v3.0.x',
    type: 'api',
    currentMdId: 'MilvusClient-Vector-search.md',
    apiRelativePath: '/v2.6.x/MilvusClient/Vector/search.md',
    homepageConf: { label: '< Docs', link: '/docs' },
    mdListData: [
      { version: 'v3.0.x', mds: ['MilvusClient-Vector-search.md'] },
      { version: 'v2.6.x', mds: ['MilvusClient-Vector-search.md'] },
    ],
    category: docTypes.ApiReferenceRouteEnum.Python,
  });
  const apiVersionLinks = renderedLinks.filter(l => l.href.startsWith('/api-reference/'));
  assert.equal(apiVersionLinks.length, 2);
  apiVersionLinks.forEach(l => l.onClick());
  assert.deepEqual(localeChanges, [], 'API reference version switch must not overwrite locale');

  // 2. Arabic docs: v3.0.x & v2.6.x keep /docs/ar, while v2.4.x falls back to /docs/v2.4.x and resets locale to en
  renderedLinks.length = 0;
  VersionSelector({
    versions: ['v3.0.x', 'v2.6.x', 'v2.4.x'],
    curVersion: 'v3.0.x',
    latestVersion: 'v3.0.x',
    type: 'doc',
    currentMdId: 'overview.md',
    homepageConf: { label: 'Docs', link: '/docs/ar' },
    mdListData: [
      { version: 'v3.0.x', mds: ['overview.md'] },
      { version: 'v2.6.x', mds: ['overview.md'] },
      { version: 'v2.4.x', mds: ['overview.md'] },
    ],
    lang: localization.LanguageEnum.ARABIC,
  });
  const docLinks = renderedLinks.filter(l => l.href.includes('overview.md'));
  assert.deepEqual(
    docLinks.map(l => l.href),
    ['/docs/ar/overview.md', '/docs/ar/v2.6.x/overview.md', '/docs/v2.4.x/overview.md']
  );

  docLinks[1].onClick(); // v2.6.x supports Arabic
  assert.deepEqual(localeChanges, []);

  docLinks[2].onClick(); // v2.4.x is English-only for Arabic
  assert.deepEqual(localeChanges, [localization.LanguageEnum.ENGLISH]);
});

test('SDK and RESTful API reference pages pass real latestVersion and apiRelativePath to LeftNavSection', () => {
  let capturedSdkNavProps;
  const { default: SdkApiPage } = loadTs(
    'src/pages/api-reference/[language]/[version]/[...slug].tsx',
    {
      '@/parts/docs/leftNavTree': props => {
        capturedSdkNavProps = props;
        return null;
      },
      'react-i18next': { useTranslation: () => ({ t: k => k }) },
      '@/components/aside': noOp,
      '@/utils/markdown': {},
      '@/styles/docDetail.module.css': {},
      '@/components/layout/docLayout': ({ left }) => React.createElement('div', null, left),
      '@/parts/docs/docContent': noOp,
      '@/utils/apiReference': {},
      '@/types/docs': docTypes,
      '@/hooks/enhanceCodeBlock': { useCopyCode: noOp },
      '@/consts/externalLinks': {},
      '@/utils': utils,
      '@/consts': { ABSOLUTE_BASE_URL: 'https://milvus.io' },
      '@/components/localization/utils': { getApiCanonicalUrl: () => 'https://milvus.io/api-reference/pymilvus/v3.0.x/About.md' },
      '@/utils/client-doc-data': {},
      '@/utils/doc-sitemap-segments': {},
      '@/server/content-freshness': {},
      '@/hooks/use-breadcrumb-lables': { useBreadcrumbLabels: () => [] },
      '@/hooks/use-anchor-event-listener': { useAnchorEventListener: noOp },
      '@/components/JsonLd': noOp,
      '@/components/LLMActions': { LLMActions: noOp, default: noOp },
      '@/utils/rawMarkdownUrl': { resolveRawMarkdownUrl: () => '' },
      '@/schema': { buildSchema: () => ({}), SITE: { name: 'Milvus', url: 'https://milvus.io', softwareAppId: 'https://milvus.io/#software' } },
    }
  );

  renderToStaticMarkup(
    React.createElement(SdkApiPage, {
      doc: '<p>body</p>',
      currentId: 'MilvusClient-Vector-search.md',
      menus: [],
      version: 'v2.6.x',
      versions: ['v3.0.x', 'v2.6.x'],
      category: docTypes.ApiReferenceRouteEnum.Python,
      relativePath: '/v2.6.x/MilvusClient/Vector/search.md',
      codeList: [],
      curCategoryContentData: [{ version: 'v3.0.x', mds: ['MilvusClient-Vector-search.md'] }],
      headingContent: 'search()',
      languageCategory: docTypes.ApiReferenceRouteEnum.Python,
      latestVersion: 'v3.0.x',
      meta: { title: 'search.md', path: ['MilvusClient', 'Vector'] },
    })
  );

  assert.equal(capturedSdkNavProps.version, 'v2.6.x');
  assert.equal(capturedSdkNavProps.latestVersion, 'v3.0.x');
  assert.equal(capturedSdkNavProps.apiRelativePath, '/v2.6.x/MilvusClient/Vector/search.md');
  assert.equal(capturedSdkNavProps.disableSearch, true);

  let capturedRestNavProps;
  const { default: RestfulApiPage } = loadTs(
    'src/pages/api-reference/restful/[version]/[...slug].tsx',
    {
      'next-mdx-remote': { MDXRemote: noOp },
      'next-mdx-remote/serialize': {},
      '@/components/layout/docLayout': ({ left }) => React.createElement('div', null, left),
      '@/components/JsonLd': noOp,
      '@/components/LLMActions': { LLMActions: noOp, default: noOp },
      '@/parts/docs/docContent': { docPageOptions: [] },
      '@/consts/externalLinks': { GITHUB_EDIT_API_RESTFUL_URL: '' },
      '@/utils/rawMarkdownUrl': { resolveRawMarkdownUrl: () => '' },
      '@/schema': { buildSchema: () => ({}) },
      '@/components/mdx': { components: {} },
      '@/consts': { ABSOLUTE_BASE_URL: 'https://milvus.io' },
      '@/parts/docs/leftNavTree': props => {
        capturedRestNavProps = props;
        return null;
      },
      '@/types/docs': docTypes,
      '@/utils': utils,
      '@/utils/mdx': {},
      '@/utils/restful': {},
      '@/utils/client-doc-data': {},
      '@/utils/doc-sitemap-segments': {},
      '@/server/content-freshness': {},
      '@/styles/docDetail.module.css': {},
      '@/styles/restful.module.css': {},
      '@/components/breadcrumb': noOp,
      '@/hooks/use-breadcrumb-lables': { useBreadcrumbLabels: () => [] },
      '@/components/localization/utils': { getApiCanonicalUrl: () => 'https://milvus.io/api-reference/restful/v3.0.x/About.md' },
    }
  );

  renderToStaticMarkup(
    React.createElement(RestfulApiPage, {
      mdxSource: null,
      headingContent: 'Refresh Load',
      version: 'v2.6.x',
      latestVersion: 'v3.0.x',
      versions: ['v3.0.x', 'v2.6.x'],
      category: docTypes.ApiReferenceRouteEnum.Restful,
      languageCategory: docTypes.ApiReferenceLanguageEnum.Restful,
      relativePath: '/v2.6.x/v2/Collection (v2)/refresh-load.mdx',
      meta: { title: 'refresh-load.md', path: ['v2', 'Collection (v2)'] },
      menus: [],
      currentId: 'v2::Collection (v2)::refresh-load.md',
      curCategoryContentData: [{ version: 'v3.0.x', mds: ['v2-Collection (v2)-refresh-load.mdx'] }],
    })
  );

  assert.equal(capturedRestNavProps.version, 'v2.6.x');
  assert.equal(capturedRestNavProps.latestVersion, 'v3.0.x');
  assert.equal(capturedRestNavProps.apiRelativePath, '/v2.6.x/v2/Collection (v2)/refresh-load.mdx');
  assert.equal(capturedRestNavProps.disableSearch, true);
});

test('DocLayout falls back to version prop for meta keywords when docSearchVersion is omitted', () => {
  const { default: DocLayout } = loadTs('src/components/layout/docLayout/index.tsx', {
    './index.module.css': {},
    'next/head': ({ children }) => React.createElement('head', null, children),
    '../../flexibleSection': ({ children }) => React.createElement('div', null, children),
    '../../header': noOp,
    '../../footer': noOp,
    'highlight.js/styles/atom-one-dark.css': {},
    '@/types/localization': localization,
  });

  const html = renderToStaticMarkup(
    React.createElement(DocLayout, {
      version: 'v2.6.x',
      latestVersion: 'v3.0.x',
      seo: {
        title: 'API Page',
        desc: 'Desc',
        url: 'https://milvus.io/api-reference/pymilvus/v2.6.x/About.md',
      },
      left: null,
      center: null,
    })
  );

  assert.match(
    html,
    /<meta name="keywords" content="milvus, vector database, Milvus v2\.6\.x, vector similarity search"\/>/
  );
  assert.doesNotMatch(html, /Milvus undefined/);
});
