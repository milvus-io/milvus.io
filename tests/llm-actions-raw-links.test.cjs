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
    AbortController,
    setTimeout,
    clearTimeout,
    console,
    ...globals,
  };
  vm.runInNewContext(code, scope, { filename: file });
  return scope.exports;
}

const rawUrlUtils = loadTs('src/utils/rawMarkdownUrl.ts');
const externalLinks = loadTs('src/consts/externalLinks.ts');
const localization = loadTs('src/types/localization.ts');
const links = loadTs('src/consts/links.ts', {
  '@/types/localization': localization,
});
const docTypes = loadTs('src/types/docs.ts', {
  '@/types/localization': localization,
});
const noOp = () => null;

test('resolveRawMarkdownUrl converts GitHub edit/blob URLs without double-URL prefixing and eliminates double slashes', () => {
  const sdkEditUrl =
    'https://github.com/milvus-io/web-content/edit/master/API_Reference/pymilvus/v2.6.x/MilvusClient/Vector/search.md';
  assert.equal(
    rawUrlUtils.resolveRawMarkdownUrl(sdkEditUrl, links.MILVUS_RAW_DOCS_BASE_URL),
    'https://raw.githubusercontent.com/milvus-io/web-content/refs/heads/master/API_Reference/pymilvus/v2.6.x/MilvusClient/Vector/search.md'
  );

  const restfulEditUrl = `${externalLinks.GITHUB_EDIT_API_RESTFUL_URL}/v2.6.x/v2/Collection (v2)/refresh-load.mdx`;
  assert.equal(
    rawUrlUtils.resolveRawMarkdownUrl(restfulEditUrl),
    'https://raw.githubusercontent.com/milvus-io/web-content/refs/heads/master/API_Reference_MDX/milvus-restful/v2.6.x/v2/Collection%20(v2)/refresh-load.mdx'
  );

  assert.equal(
    rawUrlUtils.resolveRawMarkdownUrl(
      '/v2.6.x/site/en/userGuide/overview.md',
      links.MILVUS_RAW_DOCS_BASE_URL
    ),
    'https://raw.githubusercontent.com/milvus-io/milvus-docs/refs/heads/v2.6.x/site/en/userGuide/overview.md'
  );

  assert.equal(
    rawUrlUtils.resolveRawMarkdownUrl('my-post.md', links.MILVUS_RAW_BLOGS_BASE_URL),
    'https://raw.githubusercontent.com/milvus-io/community/refs/heads/master/blog/en/my-post.md'
  );
  assert.equal(
    rawUrlUtils.resolveRawMarkdownUrl('/my-post.md', links.MILVUS_RAW_BLOGS_BASE_URL),
    'https://raw.githubusercontent.com/milvus-io/community/refs/heads/master/blog/en/my-post.md'
  );

  assert.equal(
    rawUrlUtils.resolveRawMarkdownUrl(
      'https://github.com/milvus-io/web-content/blob/master/API_Reference/milvus-sdk-go/v3.0.x/About.md'
    ),
    'https://raw.githubusercontent.com/milvus-io/web-content/refs/heads/master/API_Reference/milvus-sdk-go/v3.0.x/About.md'
  );

  assert.equal(rawUrlUtils.resolveRawMarkdownUrl('', links.MILVUS_RAW_DOCS_BASE_URL), undefined);
  assert.equal(rawUrlUtils.resolveRawMarkdownUrl(undefined, links.MILVUS_RAW_DOCS_BASE_URL), undefined);
});

test('DocContent passes clean raw URLs to LLMActions for both docs and SDK API reference pages', () => {
  const captured = [];
  const { default: DocContent } = loadTs('src/parts/docs/docContent/index.tsx', {
    './index.module.css': { docPostWrapper: 'docPostWrapper', topBar: 'topBar' },
    'react-i18next': { useTranslation: () => ({ t: k => k }) },
    '@/components/breadcrumb': noOp,
    '@/components/LLMActions': Object.assign(
      props => {
        captured.push(props.githubLink);
        return null;
      },
      { PageAction: { CopyPage: 'copy-page', ViewMarkdown: 'view-markdown', ChatGPT: 'chat-chatgpt', ChatClaude: 'chat-claude' } }
    ),
    '@/components/icons': { CopyIcon: noOp },
    '@/components/icons/RightTopArrow': { RightTopArrowIcon: noOp },
    '@/components/icons/AI': { OpenAIIcon: noOp, ClaudeAIIcon: noOp },
    '@/consts/links': links,
    '@/utils/rawMarkdownUrl': rawUrlUtils,
  });

  renderToStaticMarkup(
    React.createElement(DocContent, {
      version: 'v2.6.x',
      latestVersion: 'v3.0.x',
      htmlContent: '<h1>Search</h1>',
      mdId: 'MilvusClient-Vector-search.md',
      commitPath: `${externalLinks.GITHUB_EDIT_API_PYTHON_URL}/v2.6.x/MilvusClient/Vector/search.md`,
      type: 'api',
      apiCategory: 'pymilvus',
      activeLabels: ['Search'],
    })
  );

  renderToStaticMarkup(
    React.createElement(DocContent, {
      version: 'v2.6.x',
      latestVersion: 'v3.0.x',
      htmlContent: '<h1>Overview</h1>',
      mdId: 'overview.md',
      commitPath: '/v2.6.x/site/en/getstarted/overview.md',
      type: 'doc',
      activeLabels: ['Overview'],
    })
  );

  assert.equal(
    captured[0],
    'https://raw.githubusercontent.com/milvus-io/web-content/refs/heads/master/API_Reference/pymilvus/v2.6.x/MilvusClient/Vector/search.md'
  );
  assert.ok(!captured[0].includes('https://github.com/'), 'must not produce a double URL');
  assert.equal(
    captured[1],
    'https://raw.githubusercontent.com/milvus-io/milvus-docs/refs/heads/v2.6.x/site/en/getstarted/overview.md'
  );
});

test('BlogDetail passes a single-slash raw blog URL to LLMActions', () => {
  let capturedGithubLink;
  const { BlogDetail } = loadTs('src/components/localization/BlogDetail.tsx', {
    'next/head': ({ children }) => React.createElement(React.Fragment, null, children),
    'react-i18next': { useTranslation: () => ({ t: k => k }) },
    '@/components/layout/commonLayout': ({ children }) => React.createElement('div', null, children),
    '@/components/tags': noOp,
    '@/components/card/BlogCard': noOp,
    '@/components/share': noOp,
    '@/styles/blogDetail.module.css': {},
    '@/hooks/use-anchor-event-listener': { useAnchorEventListener: noOp },
    '@/parts/blogs/blogAnchors': noOp,
    '@/styles/responsive.module.css': {},
    '@/consts': {
      ABSOLUTE_BASE_URL: 'https://milvus.io',
      MILVUS_RAW_BLOGS_BASE_URL: links.MILVUS_RAW_BLOGS_BASE_URL,
    },
    '@/components/JsonLd': noOp,
    '@/schema': { buildSchema: () => ({}) },
    '@/hooks/enhanceCodeBlock': { useCopyCode: noOp },
    'highlight.js/styles/atom-one-dark.css': {},
    'next/navigation': { useRouter: () => ({ push: noOp }) },
    '@/types/localization': localization,
    '@/utils/localization': { getBlogPath: () => '/blog' },
    '@/utils/blog-date': loadTs('src/utils/blog-date.ts'),
    '../breadcrumb': noOp,
    '@/components/LLMActions': Object.assign(
      props => {
        capturedGithubLink = props.githubLink;
        return null;
      },
      { PageAction: { CopyPage: 'copy-page', ChatGPT: 'chat-chatgpt', ChatClaude: 'chat-claude' } }
    ),
    '@/components/icons': { CopyIcon: noOp },
    '@/components/icons/AI': { OpenAIIcon: noOp, ClaudeAIIcon: noOp },
    '@/utils/rawMarkdownUrl': rawUrlUtils,
  });

  renderToStaticMarkup(
    React.createElement(BlogDetail, {
      blogId: 'example-post.md',
      locale: 'en',
      newHtml: '<p>Hello</p>',
      author: 'Milvus Team',
      date: '2026-10-15T00:00:00.000Z',
      tags: ['engineering'],
      title: 'Example',
      id: 'example-post.md',
      desc: 'Desc',
      cover: 'https://milvus.io/c.png',
      anchorList: [],
      codeList: [],
      moreBlogs: [],
    })
  );

  assert.equal(
    capturedGithubLink,
    'https://raw.githubusercontent.com/milvus-io/community/refs/heads/master/blog/en/example-post.md'
  );
  assert.ok(!capturedGithubLink.replace(/^https:\/\//, '').includes('//'));
});

test('RESTful API Reference uses API_Reference_MDX/milvus-restful and renders LLMActions with raw MDX link', () => {
  assert.equal(
    externalLinks.GITHUB_EDIT_API_RESTFUL_URL,
    'https://github.com/milvus-io/web-content/edit/master/API_Reference_MDX/milvus-restful'
  );

  let capturedLlmProps;
  const { default: RestfulApiReference } = loadTs(
    'src/pages/api-reference/restful/[version]/[...slug].tsx',
    {
      'next-mdx-remote': { MDXRemote: noOp },
      'next-mdx-remote/serialize': {},
      '@/components/layout/docLayout': ({ center }) => React.createElement('div', null, center),
      '@/components/JsonLd': noOp,
      '@/schema': { buildSchema: () => ({}) },
      '@/components/mdx': { components: {} },
      '@/consts': { ABSOLUTE_BASE_URL: 'https://milvus.io' },
      '@/parts/docs/leftNavTree': noOp,
      '@/types/docs': docTypes,
      '@/utils': {},
      '@/utils/mdx': {},
      '@/utils/restful': {},
      '@/utils/client-doc-data': {},
      '@/utils/doc-sitemap-segments': {},
      '@/server/content-freshness': {},
      '@/styles/docDetail.module.css': {},
      '@/styles/restful.module.css': { topBar: 'topBar', breadcrumbContainer: 'breadcrumbContainer' },
      '@/components/breadcrumb': noOp,
      '@/components/LLMActions': props => {
        capturedLlmProps = props;
        return null;
      },
      '@/parts/docs/docContent': { docPageOptions: [{ value: 'copy-page' }] },
      '@/consts/externalLinks': externalLinks,
      '@/utils/rawMarkdownUrl': rawUrlUtils,
      '@/hooks/use-breadcrumb-lables': { useBreadcrumbLabels: () => [] },
      '@/components/localization/utils': { getApiCanonicalUrl: () => 'https://milvus.io/api-reference/restful/v2.6.x/v2/Vector/Search.md' },
    }
  );

  renderToStaticMarkup(
    React.createElement(RestfulApiReference, {
      mdxSource: null,
      headingContent: 'Search',
      version: 'v2.6.x',
      latestVersion: 'v2.6.x',
      versions: ['v2.6.x'],
      category: docTypes.ApiReferenceRouteEnum.Restful,
      languageCategory: docTypes.ApiReferenceLanguageEnum.Restful,
      relativePath: '/v2.6.x/v2/Collection (v2)/refresh-load.mdx',
      meta: { title: 'refresh-load.md', path: ['v2', 'Collection (v2)'] },
      menus: [],
      currentId: 'v2::Collection (v2)::refresh-load.md',
      curCategoryContentData: [{ version: 'v2.6.x', mds: ['v2-Collection (v2)-refresh-load.mdx'] }],
      lastModified: '2026-10-20T00:00:00.000Z',
    })
  );

  assert.ok(capturedLlmProps, 'RESTful API Reference page must render LLMActions');
  assert.equal(
    capturedLlmProps.githubLink,
    'https://raw.githubusercontent.com/milvus-io/web-content/refs/heads/master/API_Reference_MDX/milvus-restful/v2.6.x/v2/Collection%20(v2)/refresh-load.mdx'
  );
});

test('LLMActions resets cached mdContent on route change and ignores stale in-flight fetches', async () => {
  let stateSlots = [];
  let refSlots = [];
  let effectSlots = [];
  let stateCursor = 0;
  let refCursor = 0;
  let effectCursor = 0;
  let currentAsPath = '/docs/page-a.md';

  const copied = [];
  const fetchCalls = [];
  let pendingFetch = null;

  const mockReact = {
    ...React,
    useState: init => {
      const idx = stateCursor++;
      if (!(idx in stateSlots)) {
        stateSlots[idx] = typeof init === 'function' ? init() : init;
      }
      const setState = next => {
        stateSlots[idx] = typeof next === 'function' ? next(stateSlots[idx]) : next;
      };
      return [stateSlots[idx], setState];
    },
    useRef: init => {
      const idx = refCursor++;
      if (!(idx in refSlots)) {
        refSlots[idx] = { current: init };
      }
      return refSlots[idx];
    },
    useEffect: (fn, deps) => {
      const idx = effectCursor++;
      const prev = effectSlots[idx];
      const changed =
        !prev || !deps || deps.length !== prev.deps.length || deps.some((d, i) => !Object.is(d, prev.deps[i]));
      if (changed) {
        if (prev && typeof prev.cleanup === 'function') {
          prev.cleanup();
        }
        const cleanup = fn();
        effectSlots[idx] = { deps, cleanup };
      }
    },
  };

  const mockDocument = {
    addEventListener: () => {},
    removeEventListener: () => {},
  };

  const mockFetch = (url, opts) => {
    fetchCalls.push({ url, signal: opts?.signal });
    return new Promise((resolve, reject) => {
      pendingFetch = { resolve, reject, signal: opts?.signal };
    });
  };

  const { default: LLMActions, PageAction } = loadTs(
    'src/components/LLMActions/index.tsx',
    {
      react: mockReact,
      'react/jsx-runtime': {
        jsx: (type, props) => ({ type, props }),
        jsxs: (type, props) => ({ type, props }),
      },
      'react-i18next': { useTranslation: () => ({ t: k => k }) },
      './index.module.css': {},
      '@/components/icons': { CopyIcon: noOp, CheckIcon: noOp, LoadingIcon: noOp },
      '@/utils/common': {
        copyToCommand: async text => {
          copied.push(text);
        },
      },
      '@/hooks/use-global-locale': { useGlobalLocale: () => ({ locale: localization.LanguageEnum.ENGLISH }) },
      '@/types/localization': localization,
      'next/router': { useRouter: () => ({ asPath: currentAsPath }) },
      '@/consts': { ABSOLUTE_BASE_URL: 'https://milvus.io' },
    },
    { document: mockDocument, fetch: mockFetch }
  );

  const options = [
    { value: PageAction.CopyPage, labelKey: 'copy', descKey: 'copy desc' },
  ];

  const render = props => {
    stateCursor = 0;
    refCursor = 0;
    effectCursor = 0;
    return LLMActions(props);
  };

  const findMainButton = tree => tree.props.children[0].props.children[0];

  const flush = () => new Promise(resolve => setImmediate(resolve));

  // 1. Page A: fetch & cache markdown
  let tree = render({ options, githubLink: 'https://raw.example/a.md' });
  findMainButton(tree).props.onClick();
  assert.equal(fetchCalls.length, 1);
  assert.equal(fetchCalls[0].url, 'https://raw.example/a.md');
  pendingFetch.resolve({ ok: true, text: async () => '# Page A' });
  await flush();
  assert.deepEqual(copied, ['# Page A']);

  // Re-render on Page A: cached mdContent is reused without re-fetching
  tree = render({ options, githubLink: 'https://raw.example/a.md' });
  findMainButton(tree).props.onClick();
  await flush();
  assert.equal(fetchCalls.length, 1);
  assert.deepEqual(copied, ['# Page A', '# Page A']);

  // 2. Navigate to Page B: cached mdContent from Page A must reset and fetch Page B
  currentAsPath = '/docs/page-b.md';
  tree = render({ options, githubLink: 'https://raw.example/b.md' });
  findMainButton(tree).props.onClick();
  assert.equal(fetchCalls.length, 2);
  assert.equal(fetchCalls[1].url, 'https://raw.example/b.md');
  const pageBFetch = pendingFetch;

  // 3. Navigate to Page C while Page B fetch is still in-flight: Page B fetch must be aborted and ignored
  currentAsPath = '/docs/page-c.md';
  tree = render({ options, githubLink: 'https://raw.example/c.md' });
  assert.equal(pageBFetch.signal.aborted, true, 'in-flight fetch must be aborted on navigation');
  pageBFetch.resolve({ ok: true, text: async () => '# Stale Page B' });
  await flush();
  assert.deepEqual(
    copied,
    ['# Page A', '# Page A'],
    'stale Page B response must not be copied after navigating to Page C'
  );

  // 4. Copy on Page C fetches fresh Page C markdown (not stale Page B)
  findMainButton(tree).props.onClick();
  assert.equal(fetchCalls.length, 3);
  assert.equal(fetchCalls[2].url, 'https://raw.example/c.md');
  pendingFetch.resolve({ ok: true, text: async () => '# Page C' });
  await flush();
  assert.deepEqual(copied, ['# Page A', '# Page A', '# Page C']);

  // Clean up effects / timers
  for (const slot of effectSlots) {
    if (slot && typeof slot.cleanup === 'function') slot.cleanup();
  }
});

test('_document.tsx loads llm i18n namespace on SDK and RESTful API reference routes', () => {
  const { getRouteNamespaces } = loadTs('src/pages/_document.tsx', {
    'next/document': {},
    '@/i18n/server': {},
    '@/types/localization': localization,
  });

  for (const route of [
    '/api-reference/[language]/[version]/[...slug]',
    '/api-reference/restful/[version]/[...slug]',
  ]) {
    const namespaces = getRouteNamespaces(route);
    assert.ok(namespaces.includes('llm'), `${route} must include llm namespace`);
  }
});
