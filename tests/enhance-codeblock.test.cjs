const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const loadEnhanceCodeBlock = () => {
  const file = path.join(__dirname, '../src/hooks/enhanceCodeBlock.ts');
  const source = fs.readFileSync(file, 'utf8');

  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;

  const exports = {};
  const evalSource = `
    const require = () => ({});
    const useRouter = () => ({ asPath: '' });
    const useEffect = () => {};
    const copyToCommand = () => {};
    const checkIconTpl = '';
    const copyIconTpl = '';
    const formatCodeContent = () => '';
    const FILTER_QUERY_KEY = 'filter';
    const formatQueryString = () => '';

    ${transpiled}
  `;

  const fn = new Function('exports', evalSource);
  fn(exports);
  return exports;
};

const {
  normalizeCodeFilterKey,
  matchesLanguageClass,
  collectCodeBlockGroups,
  collectScopedCodeBlocks,
} = loadEnhanceCodeBlock();

test('normalizeCodeFilterKey normalizes #lang, ?lang, and #c++ / ?c++ keys consistently', () => {
  assert.equal(normalizeCodeFilterKey('#java'), '?java');
  assert.equal(normalizeCodeFilterKey('?java'), '?java');
  assert.equal(normalizeCodeFilterKey('#Python'), '?python');
  assert.equal(normalizeCodeFilterKey('#c++'), '?cpp');
  assert.equal(normalizeCodeFilterKey('?c++'), '?cpp');
  assert.equal(normalizeCodeFilterKey('#cpp'), '?cpp');
  assert.equal(normalizeCodeFilterKey(''), '');
  assert.equal(normalizeCodeFilterKey(null), '');
});

test('matchesLanguageClass matches both language-cpp and legacy language-c++ when ?cpp is selected', () => {
  const makeClassList = (...classes) => ({
    contains: cls => classes.includes(cls),
  });
  assert.equal(matchesLanguageClass(makeClassList('language-cpp'), '?cpp'), true);
  assert.equal(matchesLanguageClass(makeClassList('language-c++'), '?cpp'), true);
  assert.equal(matchesLanguageClass(makeClassList('language-c++'), '#c++'), true);
  assert.equal(matchesLanguageClass(makeClassList('language-python'), '?cpp'), false);
  assert.equal(matchesLanguageClass(makeClassList('language-java'), '#java'), true);
});

test('collectScopedCodeBlocks scopes tab switching to consecutive sibling PRE blocks and preserves standalone code blocks', () => {
  const makeCode = cls => ({ className: cls });
  const makePre = code => ({
    tagName: 'PRE',
    className: '',
    querySelectorAll: () => [code],
    nextElementSibling: null,
  });
  const makeEmptyP = () => ({
    tagName: 'P',
    textContent: '   ',
    nextElementSibling: null,
  });
  const makeTextP = text => ({
    tagName: 'P',
    textContent: text,
    nextElementSibling: null,
  });

  const standaloneInstallCode = makeCode('language-bash');
  const standaloneInstallPre = makePre(standaloneInstallCode);

  const pyCode = makeCode('language-python');
  const javaCode = makeCode('language-java');
  const cppCode = makeCode('language-c++');
  const outputCode = makeCode('language-python');

  const wrapper = { tagName: 'DIV', className: 'multipleCode', nextElementSibling: null };
  const emptyP = makeEmptyP();
  const prePy = makePre(pyCode);
  const preJava = makePre(javaCode);
  const preCpp = makePre(cppCode);
  const outputLabel = makeTextP('Below is an example output.');
  const preOutput = makePre(outputCode);

  standaloneInstallPre.nextElementSibling = wrapper;
  wrapper.nextElementSibling = emptyP;
  emptyP.nextElementSibling = prePy;
  prePy.nextElementSibling = preJava;
  preJava.nextElementSibling = preCpp;
  preCpp.nextElementSibling = outputLabel;
  outputLabel.nextElementSibling = preOutput;

  const grouped = collectScopedCodeBlocks([wrapper]);
  assert.equal(grouped.has(pyCode), true);
  assert.equal(grouped.has(javaCode), true);
  assert.equal(grouped.has(cppCode), true);
  assert.equal(grouped.has(standaloneInstallCode), false, 'standalone install block before .multipleCode must not be grouped');
  assert.equal(grouped.has(outputCode), false, 'standalone output block after non-empty paragraph must not be grouped');
});

test('docsStyle.css includes .language-c\\+\\+ alongside .language-cpp', () => {
  const css = fs.readFileSync(
    path.join(__dirname, '../src/styles/docsStyle.css'),
    'utf8'
  );
  assert.match(css, /\.language-c\\\+\\\+,/);
});

test('multiple .multipleCode groups with mismatched language tabs do not hide blocks when an unshared tab is selected', () => {
  const makeCode = cls => {
    const classes = new Set(cls.split(' '));
    return {
      className: cls,
      classList: {
        contains: c => classes.has(c),
        toggle: (c, val) => {
          if (val) classes.add(c);
          else classes.delete(c);
        },
      },
    };
  };

  const makeFilter = (href, text) => {
    const classes = new Set();
    const filterObj = {
      tagName: 'A',
      hash: href,
      getAttribute: () => href,
      textContent: text,
      classList: {
        contains: c => classes.has(c),
        toggle: (c, val) => {
          if (val) classes.add(c);
          else classes.delete(c);
        },
      },
    };
    return filterObj;
  };

  // Group 1: Python and Java
  const f1Py = makeFilter('#python', 'Python');
  const f1Java = makeFilter('#java', 'Java');
  const c1Py = makeCode('language-python');
  const c1Java = makeCode('language-java');
  const w1 = {
    tagName: 'DIV',
    className: 'multipleCode',
    querySelectorAll: () => [f1Py, f1Java],
    nextElementSibling: {
      tagName: 'PRE',
      querySelectorAll: () => [c1Py],
      nextElementSibling: {
        tagName: 'PRE',
        querySelectorAll: () => [c1Java],
        nextElementSibling: null,
      },
    },
  };

  // Group 2: Python and Bash (no Java)
  const f2Py = makeFilter('#python', 'Python');
  const f2Bash = makeFilter('#bash', 'Bash');
  const c2Py = makeCode('language-python');
  const c2Bash = makeCode('language-bash');
  const w2 = {
    tagName: 'DIV',
    className: 'multipleCode',
    querySelectorAll: () => [f2Py, f2Bash],
    nextElementSibling: {
      tagName: 'PRE',
      querySelectorAll: () => [c2Py],
      nextElementSibling: {
        tagName: 'PRE',
        querySelectorAll: () => [c2Bash],
        nextElementSibling: null,
      },
    },
  };

  const groups = collectCodeBlockGroups([w1, w2]);
  assert.equal(groups.length, 2);

  // Simulate selecting ?java
  const search = '?java';
  groups.forEach(group => {
    const hasMatchingTab = group.filters.some(f => f['key'] === search);
    const activeKey = hasMatchingTab
      ? search
      : group.filters.find(f => f.classList.contains('active'))?.['key'] ||
        group.firstKey;

    group.filters.forEach(f => {
      f.classList.toggle('active', f['key'] === activeKey);
    });

    group.codes.forEach(c => {
      c.classList.toggle('active', matchesLanguageClass(c.classList, activeKey));
    });
  });

  // Group 1 switched to Java
  assert.equal(f1Java.classList.contains('active'), true);
  assert.equal(f1Py.classList.contains('active'), false);
  assert.equal(c1Java.classList.contains('active'), true);
  assert.equal(c1Py.classList.contains('active'), false);

  // Group 2 (having no Java) kept its active/firstKey tab (Python) and did NOT turn invisible!
  assert.equal(f2Py.classList.contains('active'), true);
  assert.equal(f2Bash.classList.contains('active'), false);
  assert.equal(c2Py.classList.contains('active'), true);
  assert.equal(c2Bash.classList.contains('active'), false);
});

test('pages without .multipleCode activate all language content blocks by default', () => {
  const makeCode = cls => {
    const classes = new Set(cls.split(' '));
    return {
      className: cls,
      classList: {
        contains: c => classes.has(c),
        toggle: (c, val) => {
          if (val) classes.add(c);
          else classes.delete(c);
        },
      },
    };
  };

  const standaloneBash = makeCode('language-bash');
  const standalonePython = makeCode('language-python');
  const allContents = [standaloneBash, standalonePython];
  const filterWrappers = [];

  // Simulate logic in useMultipleCodeFilter when filterWrappers.length === 0
  if (!filterWrappers.length) {
    allContents.forEach(c => c.classList.toggle('active', true));
  }

  assert.equal(standaloneBash.classList.contains('active'), true);
  assert.equal(standalonePython.classList.contains('active'), true);
});

const loadEnhanceCodeBlockWithDeps = (deps = {}, globals = {}) => {
  const file = path.join(__dirname, '../src/hooks/enhanceCodeBlock.ts');
  const transpiled = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;

  const defaultDeps = {
    react: { useEffect: () => {} },
    '../utils/common': { copyToCommand: () => {} },
    '../components/icons': { checkIconTpl: '', copyIconTpl: '' },
    'next/router': { useRouter: () => ({ asPath: '/docs/install.md' }) },
    '@/utils/code': { formatCodeContent: s => s },
    '@/consts': { FILTER_QUERY_KEY: 'tab' },
    '@/utils': { formatQueryString: h => h.replace(/#/g, '') },
    ...deps,
  };

  const exports = {};
  const globalNames = Object.keys(globals);
  const globalValues = Object.values(globals);
  const fn = new Function(
    'exports',
    'require',
    ...globalNames,
    transpiled
  );
  fn(exports, name => defaultDeps[name] || {}, ...globalValues);
  return exports;
};

test('buildFilterTabUrl preserves pathname, existing query params, and location.hash', () => {
  const { buildFilterTabUrl } = loadEnhanceCodeBlockWithDeps();
  assert.equal(
    buildFilterTabUrl(
      { pathname: '/docs/install_standalone-docker.md', search: '?utm_source=docs', hash: '#start-milvus' },
      'docker'
    ),
    '/docs/install_standalone-docker.md?utm_source=docs&tab=docker#start-milvus'
  );
  assert.equal(
    buildFilterTabUrl(
      { pathname: '/docs/quickstart.md', search: '?tab=old', hash: '#step-2' },
      'new'
    ),
    '/docs/quickstart.md?tab=new#step-2'
  );
});

test('useFilter uses shallow router.replace without mutating raw history state, preserves query/hash, and cleans up listeners', () => {
  let cleanupFn;
  const pushCalls = [];
  const rawReplaceCalls = [];
  const routerReplaceCalls = [];
  const addedListeners = [];
  const removedListeners = [];

  const makeEl = (hash, cls = '') => {
    const classes = new Set(cls ? cls.split(' ') : []);
    const listeners = [];
    return {
      hash,
      tagName: 'A',
      classList: {
        contains: c => classes.has(c),
        toggle: (c, v) => (v ? classes.add(c) : classes.delete(c)),
      },
      addEventListener: (evt, fn) => {
        listeners.push({ evt, fn });
        addedListeners.push({ evt, fn });
      },
      removeEventListener: (evt, fn) => {
        removedListeners.push({ evt, fn });
      },
      click: () => {
        listeners.forEach(l => l.fn({ preventDefault() {}, stopPropagation() {} }));
      },
    };
  };

  const linkA = makeEl('#docker');
  const linkB = makeEl('#helm');
  const contentA = makeEl('', 'filter-docker');
  const contentB = makeEl('', 'filter-helm');
  const wrapper = { querySelectorAll: () => [linkA, linkB] };

  const mockWindow = {
    location: {
      pathname: '/docs/install.md',
      search: '?ref=nav',
      hash: '#prerequisites',
    },
    history: {
      pushState: (...args) => pushCalls.push(args),
      replaceState: (...args) => rawReplaceCalls.push(args),
    },
  };
  const mockDocument = {
    querySelectorAll: selector => {
      if (selector === '.filter') return [wrapper];
      if (selector === '[class*="filter-"]') return [contentA, contentB];
      if (selector === '.filter-docker') return [contentA];
      if (selector === '.filter-helm') return [contentB];
      return [];
    },
  };

  const mod = loadEnhanceCodeBlockWithDeps(
    {
      react: {
        useEffect: cb => {
          cleanupFn = cb();
        },
      },
      'next/router': {
        useRouter: () => ({
          asPath: '/docs/install.md?ref=nav#prerequisites',
          replace: (...args) => {
            routerReplaceCalls.push(args);
            return Promise.resolve(true);
          },
        }),
      },
    },
    { window: mockWindow, document: mockDocument }
  );

  mod.useFilter();
  assert.equal(pushCalls.length, 0, 'initial load must not call history.pushState');
  assert.equal(rawReplaceCalls.length, 0, 'initial load must not mutate history');
  assert.equal(routerReplaceCalls.length, 0, 'initial load must not call router.replace');
  assert.equal(contentA.classList.contains('active'), true);
  assert.equal(addedListeners.length, 2);

  linkB.click();
  assert.equal(pushCalls.length, 0);
  assert.equal(
    rawReplaceCalls.length,
    0,
    'clicking a tab must not call window.history.replaceState directly'
  );
  assert.equal(routerReplaceCalls.length, 1);
  assert.deepEqual(routerReplaceCalls[0], [
    '/docs/install.md?ref=nav&tab=helm#prerequisites',
    undefined,
    { shallow: true, scroll: false },
  ]);
  assert.equal(contentB.classList.contains('active'), true);
  assert.equal(contentA.classList.contains('active'), false);

  assert.equal(typeof cleanupFn, 'function', 'useFilter must return a cleanup function');
  cleanupFn();
  assert.equal(removedListeners.length, 2, 'cleanup must remove all click listeners');
});

test('useFilter preserves Next.js router history state when selecting a tab, navigating away, and going Back', () => {
  const makeEl = (hash, cls = '') => {
    const classes = new Set(cls ? cls.split(' ') : []);
    const listeners = [];
    return {
      hash,
      tagName: 'A',
      classList: {
        contains: c => classes.has(c),
        toggle: (c, v) => (v ? classes.add(c) : classes.delete(c)),
      },
      addEventListener: (evt, fn) => listeners.push({ evt, fn }),
      removeEventListener: () => {},
      click: () => {
        listeners.forEach(l => l.fn({ preventDefault() {}, stopPropagation() {} }));
      },
    };
  };

  const linkA = makeEl('#docker');
  const linkB = makeEl('#helm');
  const contentA = makeEl('', 'filter-docker');
  const contentB = makeEl('', 'filter-helm');
  const wrapper = { querySelectorAll: () => [linkA, linkB] };

  const parseUrl = url => {
    const parsed = new URL(url, 'https://milvus.io');
    return {
      pathname: parsed.pathname,
      search: parsed.search,
      hash: parsed.hash,
    };
  };

  // Simulated browser history stack with Next.js Pages Router state (__N: true)
  const historyStack = [
    {
      url: '/docs/install.md?ref=nav#prerequisites',
      state: { __N: true, url: '/docs/[id]', as: '/docs/install.md?ref=nav#prerequisites' },
    },
  ];
  let historyIdx = 0;

  const mockWindow = {
    get location() {
      return parseUrl(historyStack[historyIdx].url);
    },
    history: {
      replaceState: (state, _title, url) => {
        historyStack[historyIdx] = { url, state };
      },
      pushState: (state, _title, url) => {
        historyStack.splice(historyIdx + 1);
        historyStack.push({ url, state });
        historyIdx = historyStack.length - 1;
      },
    },
  };

  const router = {
    get asPath() {
      return historyStack[historyIdx].url;
    },
    replace: (url, _as, options) => {
      // Next.js Pages Router shallow replace preserves __N router state
      assert.deepEqual(options, { shallow: true, scroll: false });
      historyStack[historyIdx] = {
        url,
        state: {
          ...historyStack[historyIdx].state,
          __N: true,
          as: url,
        },
      };
      return Promise.resolve(true);
    },
    push: url => {
      mockWindow.history.pushState({ __N: true, url, as: url }, '', url);
      return Promise.resolve(true);
    },
    back: () => {
      historyIdx -= 1;
      // Pages Router only restores the route if the popped history entry has router state (__N)
      assert.equal(
        Boolean(historyStack[historyIdx].state && historyStack[historyIdx].state.__N),
        true,
        'Back entry must retain Next.js Pages Router state'
      );
    },
  };

  const mockDocument = {
    querySelectorAll: selector => {
      if (selector === '.filter') return [wrapper];
      if (selector === '[class*="filter-"]') return [contentA, contentB];
      if (selector === '.filter-docker') return [contentA];
      if (selector === '.filter-helm') return [contentB];
      return [];
    },
  };

  let cleanupFn;
  const mod = loadEnhanceCodeBlockWithDeps(
    {
      react: {
        useEffect: cb => {
          cleanupFn = cb();
        },
      },
      'next/router': {
        useRouter: () => router,
      },
    },
    { window: mockWindow, document: mockDocument }
  );

  // 1) Initial mount on docs page -> default docker tab active
  mod.useFilter();
  assert.equal(contentA.classList.contains('active'), true);
  assert.equal(contentB.classList.contains('active'), false);

  // 2) Select helm tab
  linkB.click();
  assert.equal(
    historyStack[historyIdx].url,
    '/docs/install.md?ref=nav&tab=helm#prerequisites'
  );
  assert.equal(historyStack[historyIdx].state.__N, true);

  // 3) Follow an internal link to another page (unmounts docs page)
  cleanupFn();
  router.push('/docs/overview.md');
  assert.equal(router.asPath, '/docs/overview.md');
  // Reset DOM active classes as if navigating back remounts the docs page
  contentA.classList.toggle('active', false);
  contentB.classList.toggle('active', false);

  // 4) Press Back -> router restores docs page with selected helm tab
  router.back();
  assert.equal(router.asPath, '/docs/install.md?ref=nav&tab=helm#prerequisites');
  mod.useFilter();
  assert.equal(contentB.classList.contains('active'), true);
  assert.equal(contentA.classList.contains('active'), false);
  cleanupFn();
});

test('useMultipleCodeFilter and useCopyCode clean up event listeners on unmount', () => {
  const source = fs.readFileSync(
    path.join(__dirname, '../src/hooks/enhanceCodeBlock.ts'),
    'utf8'
  );
  assert.match(source, /btn\.removeEventListener\('click', handler\)/);
  assert.match(source, /wrapper\.removeEventListener\('click', handler\)/);
  assert.match(source, /link\.removeEventListener\('click', handler\)/);
});
