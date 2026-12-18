import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const baseURL = process.env.SITE_URL || 'http://127.0.0.1:3000';

test('Milvus site interactions', async t => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  t.after(() => browser.close());
  const context = await browser.newContext({
    baseURL,
    permissions: ['clipboard-read', 'clipboard-write'],
    viewport: { width: 1440, height: 900 },
  });
  await context.addCookies([{ url: baseURL, name: 'CookieConsent', value: 'false' }]);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const open = async route => {
    const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200);
    await page.evaluate(() => document.fonts.ready);
  };

  await t.test('Theme follows the system until overridden, persists and syncs between tabs', async () => {
    const themed = await browser.newContext({ baseURL, colorScheme: 'dark' });
    try {
      await themed.addCookies([{ url: baseURL, name: 'CookieConsent', value: 'false' }]);
      const home = await themed.newPage();
      const docs = await themed.newPage();
      const select = async name => {
        await home.getByRole('button', { name: 'Theme', exact: true }).click();
        await home.locator('#theme-options').getByRole('button', { name, exact: true }).click();
      };
      const background = (tab, dark) => expect(tab.locator('body')).toHaveCSS('background-color',
        dark ? 'rgb(11, 17, 26)' : 'rgb(255, 255, 255)');
      // A dark computed color-scheme doesn't guarantee a dark external SVG in WebKit.
      // Sample the painted background above each illustration's search bar.
      const checkDemos = async dark => {
        const illustrations = home.locator('#demos img');
        await expect(illustrations).toHaveCount(3);
        for (const image of await illustrations.all()) {
          await image.scrollIntoViewIfNeeded();
          await expect.poll(() => image.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
          const png = await image.screenshot({ scale: 'css' });
          const red = await home.evaluate(async data => {
            const shot = new Image();
            shot.src = 'data:image/png;base64,' + data;
            await shot.decode();
            const ctx = document.createElement('canvas').getContext('2d');
            ctx.drawImage(shot, 0, 0, 150, 100);
            return ctx.getImageData(75, 2, 1, 1).data[0];
          }, png.toString('base64'));
          assert.ok(dark ? red < 60 : red > 200, await image.getAttribute('src'));
        }
      };
      await home.goto('/');
      await background(home, true);
      await home.emulateMedia({ colorScheme: 'light' });
      await background(home, false);
      await docs.goto('/docs/zh/quickstart.md');
      await select('Light');
      await background(docs, false);
      await home.emulateMedia({ colorScheme: 'dark' });
      await home.setViewportSize({ width: 390, height: 844 });
      await checkDemos(false);
      await home.emulateMedia({ colorScheme: 'light' });
      await select('Dark');
      await background(home, true);
      await checkDemos(true);
      await home.reload();
      await background(home, true);
      await docs.emulateMedia({ colorScheme: 'light' });
      await background(docs, true);
      await docs.reload();
      await background(docs, true);
      await expect(docs.locator('.mv-theme > button')).toHaveAccessibleName('主题');
      await select('System');
      await background(home, false);
      await background(docs, false);
      await expect.poll(() => home.evaluate(() => localStorage.getItem('milvus-theme'))).toBeNull();
      await home.emulateMedia({ colorScheme: 'dark' });
      await background(home, true);
    } finally {
      await themed.close();
    }
  });

  await t.test('The theme is set before hydration, including when browser storage is blocked', async () => {
    const tab = await browser.newPage({ baseURL, colorScheme: 'dark', viewport: { width: 320, height: 760 } });
    try {
      await tab.addInitScript(() => Object.defineProperty(window, 'localStorage', {
        get() { throw new DOMException('Blocked', 'SecurityError'); },
      }));
      await tab.route('**/*.js*', route => route.abort());
      await tab.goto('/blog', { waitUntil: 'domcontentloaded' });
      await expect(tab.locator('html')).toHaveAttribute('data-theme', 'dark');
      await tab.unroute('**/*.js*');
      await tab.reload();
      await tab.locator('.mv-theme > button').press('Enter');
      await tab.locator('#theme-options').getByRole('button', { name: 'Light' }).click();
      await expect(tab.locator('html')).toHaveAttribute('data-theme', 'light');
      await expect(tab.locator('.mv-theme > button')).toBeFocused();
    } finally {
      await tab.close();
    }
  });

  await t.test('The hero keeps the copy centered in both motion modes', async () => {
    for (const reducedMotion of ['reduce', 'no-preference']) {
      await page.emulateMedia({ reducedMotion });
      await open(reducedMotion === 'reduce' ? '/zh' : '/');
      const hero = page.locator('main section').first();
      const poster = hero.locator('img[data-field-poster]');
      await poster.evaluate(img => img.decode());
      await expect(hero.locator('canvas')).toHaveCount(0);
      await expect(hero.locator('svg[data-active]')).toBeHidden();
      const field = await poster.boundingBox();
      assert.deepEqual(field, await hero.boundingBox());
      for (const selector of ['h1', 'p', '#announcements']) {
        const item = await hero.locator(selector).boundingBox();
        assert.ok(Math.abs(item.x + item.width / 2 - field.width / 2) <= 1, selector);
      }
    }
  });

  await t.test('Idle search follows fixed nodes, yields to hover and stops offscreen or with reduced motion', async () => {
    await page.mouse.move(0, 0);
    await open('/');
    const field = page.locator('[data-utm-campaign="milvus_homepage_vector"]');
    const layer = field.locator('span[aria-hidden="true"]');
    const marker = field.locator('svg[data-active]');
    const trail = field.locator('svg').first();
    const positions = () => trail.locator('g').evaluateAll(nodes => nodes.map(node => node.getAttribute('transform')));
    await expect(layer).toHaveAttribute('data-idle', 'true', { timeout: 6500 });
    const start = await positions();
    assert.ok(start.filter(Boolean).length > 1);
    await expect.poll(() => trail.locator('circle').evaluateAll(nodes =>
      nodes.some(node => Number(getComputedStyle(node).opacity) > .25))).toBe(true);
    assert.deepEqual(await positions(), start);
    await field.hover({ position: { x: 120, y: 250 } });
    await expect(layer).not.toHaveAttribute('data-idle', 'true');
    await expect(marker).toHaveAttribute('data-active', 'true');
    await field.hover({ position: { x: 163, y: 250 } });
    await expect(marker).toHaveAttribute('data-active', 'true');
    const markerBox = await marker.boundingBox();
    assert.ok(Math.abs(markerBox.x - (await field.boundingBox()).x - 163) < 1);
    await expect(marker.locator('g').last()).toHaveCSS('opacity', '1');
    await expect(trail.locator('circle').first()).toHaveCSS('opacity', '0');
    await page.locator('h1').hover();
    await expect(marker).toBeHidden();
    await page.evaluate(() => window.scrollTo({ top: 1600, behavior: 'instant' }));
    await expect.poll(() => layer.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    try {
      await page.setViewportSize({ width: 390, height: 844 });
      // Stay on the hero for longer than the desktop idle delay.
      await page.waitForTimeout(3000);
      await expect(layer).not.toHaveAttribute('data-idle', 'true');
      await expect(marker).toBeHidden();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(marker).toBeHidden();
      await field.hover({ position: { x: 9, y: 210 } });
      await expect(marker).toHaveAttribute('data-active', 'true');
      await expect(marker.locator('g')).toHaveCount(5);
      assert.equal(await layer.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
    } finally {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.emulateMedia({ reducedMotion: 'no-preference' });
    }
  });

  await t.test('High-density phones load one small hero poster', async () => {
    const phone = await browser.newPage({
      baseURL, viewport: { width: 390, height: 844 }, deviceScaleFactor: 3,
      isMobile: true, hasTouch: true, reducedMotion: 'reduce',
    });
    try {
      await phone.goto('/zh', { waitUntil: 'domcontentloaded' });
      const poster = phone.locator('img[data-field-poster]');
      await poster.evaluate(img => img.decode());
      const urls = await poster.evaluate(img => {
        const sources = img.srcset.split(',').map(item => new URL(item.trim().split(' ')[0], location.href).href);
        for (const source of img.parentElement.querySelectorAll('source')) {
          sources.push(new URL(source.srcset, location.href).href);
        }
        return performance.getEntriesByType('resource').filter(entry => sources.includes(entry.name))
          .map(entry => new URL(entry.name).pathname);
      });
      assert.equal(urls.length, 1);
      assert.match(urls[0], /\/compact\.[a-f0-9]+\.webp$/);
      await expect(poster).toHaveAttribute('fetchpriority', 'high');
      await expect(phone.locator('main section').first().locator('canvas')).toHaveCount(0);
      const title = await phone.locator('h1').boundingBox();
      assert.ok(Math.abs(title.x + title.width / 2 - 195) <= 1);
      for (const width of [740, 741]) {
        await phone.setViewportSize({ width, height: 900 });
        await expect.poll(() => poster.evaluate(img => img.currentSrc)).toMatch(/\/tablet\.[a-f0-9]+\.webp$/);
        const ratio = await poster.evaluate(img => (img.width / img.height) / (img.naturalWidth / img.naturalHeight));
        assert.ok(ratio > .8 && ratio < 1.2);
      }
    } finally {
      await phone.close();
    }
  });

  await t.test('The Cloud offer always appears before events and the release', async () => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    try {
      for (const route of ['/', '/zh']) {
        await open(route);
        const events = await page.evaluate(() => window.__NEXT_DATA__.props.pageProps.headlines.map(item => item.link));
        const signup = route === '/zh' ? 'https://cloud.zilliz.com.cn/signup' : 'https://cloud.zilliz.com/signup';
        const release = (route === '/' ? '' : route) + '/blog/announcing-milvus-3-lake-native-vector-search-and-a-more-powerful-retrieval-engine.md';
        const links = [signup, ...events, release];
        const bar = page.locator('#announcements');
        const current = bar.locator('a:visible');
        const height = await bar.evaluate(element => element.offsetHeight);
        await expect(bar.locator('a')).toHaveCount(links.length);
        for (const link of links) {
          await expect(current).toHaveAttribute('href', link);
          assert.equal(await bar.evaluate(element => element.offsetHeight), height);
          await bar.getByRole('button').last().click();
        }
        await expect(current).toHaveAttribute('data-utm-campaign', 'milvus_homepage_announcement');
        await bar.getByRole('button').first().press('Enter');
        await expect(current).toHaveAttribute('href', release);
      }
    } finally {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
    }
  });

  await t.test('Hero follows the pointer and one click, tap or Enter opens localized Cloud', async () => {
    for (const touch of [false, true]) {
      const tab = await browser.newPage({
        baseURL, hasTouch: touch, isMobile: touch, reducedMotion: touch ? 'reduce' : 'no-preference',
        viewport: touch ? { width: 390, height: 844 } : { width: 1366, height: 768 },
      });
      try {
        await tab.context().addCookies([{ url: baseURL, name: 'CookieConsent', value: 'false' }]);
        await tab.context().route(/^https:\/\/cloud\.zilliz\.com(\.cn)?\//, route =>
          route.fulfill({ contentType: 'text/plain', body: 'offline' }));
        await tab.goto(touch ? '/zh' : '/');
        const target = tab.locator('[data-utm-campaign="milvus_homepage_vector"]');
        await tab.evaluate(() => document.fonts.ready);
        const marker = target.locator('svg[data-active]');
        await expect(marker).toBeHidden();
        await expect(target).toHaveAccessibleName(touch ? '免费试用全托管 Milvus' : 'Try fully managed Milvus for free');
        await expect(target).toHaveText('');
        assert.equal(await target.getAttribute('title'), null);
        const box = await target.boundingBox();
        const position = { x: touch ? 10 : 100, y: Math.round(box.height * .5) };
        if (!touch) {
          for (const ratio of [.12, .86]) {
            const x = Math.round(box.x + box.width * ratio);
            const y = Math.round(box.y + box.height * .5);
            await tab.mouse.move(x, y);
            await expect(marker).toBeVisible();
            await expect(marker.locator('g')).toHaveCount(5);
            const point = await marker.boundingBox();
            assert.ok(Math.abs(point.x - x) < 2 && Math.abs(point.y - y) < 2);
            // Moving onto the copy must clear the overlay and leave the text selectable.
            await tab.locator('h1').hover();
            await expect(marker).toBeHidden();
          }
          await target.hover({ position });
          await expect(marker).toBeVisible();
          await tab.mouse.move(1, 1);
          await expect(marker).toBeHidden();
        }
        const activate = async action => {
          const [popup] = await Promise.all([tab.waitForEvent('popup', { timeout: 5000 }), action()]);
          await popup.waitForLoadState('domcontentloaded');
          const url = new URL(popup.url());
          await popup.close();
          assert.equal(url.host, touch ? 'cloud.zilliz.com.cn' : 'cloud.zilliz.com');
          assert.equal(url.pathname, '/signup');
          assert.equal(url.searchParams.get('utm_campaign'), 'milvus_homepage_vector');
          assert.equal(url.searchParams.get('entry_button'), 'milvus_homepage_vector');
        };
        await activate(() => touch ? target.tap({ position }) : target.click({ position }));
        if (touch) await expect(marker).toBeHidden();
        else await activate(() => target.press('Enter'));
      } finally {
        await tab.close();
      }
    }
  });

  await t.test('Home links to localized signup and installation options', async () => {
    for (const [route, installation, signup] of [
      ['/', '/docs/install-overview.md', 'https://cloud.zilliz.com/signup'],
      ['/zh', '/docs/zh/install-overview.md', 'https://cloud.zilliz.com.cn/signup'],
    ]) {
      await open(route);
      const hero = page.locator('main section').first();
      const docs = hero.locator('a[href="' + installation + '"]');
      const managed = hero.locator('a[data-utm-campaign="milvus_homepage_center"]');
      await expect(managed).toHaveAttribute('href', signup);
      await expect(docs).toBeVisible();
      await expect(managed).toBeVisible();
      await expect(page.locator('main a[href="' + signup + '"]')).toHaveCount(4);
      await expect(managed).toHaveAttribute('target', '_blank');
      await expect(managed).toHaveAttribute('rel', /noopener/);
      await page.mouse.move(0, 0);
      const chat = page.locator('#inkeep-chat-button');
      await expect(chat).toHaveCSS('background-color', 'rgb(0, 124, 187)');
      await expect(chat).toHaveCSS('color', 'rgb(255, 255, 255)');
      await chat.hover();
      await expect(chat).toHaveCSS('color', 'rgb(255, 255, 255)');
      await expect(hero.locator('h1 span')).toHaveCSS('color', 'rgb(0, 156, 229)');
      const header = page.locator('.mv-actions a[data-utm-campaign="milvus_nav_right"]');
      await expect(header).toHaveText(await managed.innerText());
      await expect(header).toHaveAttribute('href', signup);
      for (const control of [header, managed]) {
        const speed = page.locator('#' + await control.getAttribute('aria-describedby'));
        await expect(control).toHaveCSS('background-color', 'rgb(0, 124, 187)');
        await expect(control).toHaveCSS('color', 'rgb(255, 255, 255)');
        const bounds = await control.boundingBox();
        await expect(speed).toBeHidden();
        await control.hover();
        await expect(speed).toBeVisible();
        await expect(control).toHaveAccessibleDescription(route === '/' ? 'Up to 10× faster queries' : '查询速度最高达 10 倍');
        assert.deepEqual(await control.boundingBox(), bounds);
        await expect(control).toHaveCSS('background-color', 'rgb(0, 109, 171)');
        await expect(control).toHaveCSS('color', 'rgb(255, 255, 255)');
        await page.mouse.move(0, 0);
        await expect(speed).toBeHidden();
      }
    }
  });

  await t.test('The full customer grid and demo links fit on desktop and phone', async () => {
    for (const [route, width] of [['/', 1440], ['/zh', 390], ['/ar', 320]]) {
      await page.setViewportSize({ width, height: 900 });
      await open(route + '#demos');
      if (width <= 640) {
        const chat = page.locator('#inkeep-chat-button');
        await expect(chat).toBeVisible();
        const bounds = await chat.boundingBox();
        assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= 64);
      }
      const logos = page.locator('[aria-labelledby="teams-title"] img');
      await expect(logos).toHaveCount(12);
      assert.ok(await logos.evaluateAll(items => items.every(img =>
        img.loading === 'lazy' && new URL(img.src).pathname.startsWith('/_next/static/media/'))));
      await logos.evaluateAll(items => Promise.all(items.map(img => img.decode())));
      const grid = await logos.evaluateAll(items => items.map(img => ({
        top: img.parentElement.getBoundingClientRect().top,
        visible: img.width > 0 && img.height > 0 && img.width <= img.parentElement.clientWidth,
      })));
      assert.ok(grid.every(logo => logo.visible));
      assert.equal(new Set(grid.map(logo => logo.top)).size, width > 640 ? 2 : 3);
      const demos = page.locator('#demos');
      await expect(demos.locator('img')).toHaveCount(3);
      await demos.locator('img').evaluateAll(items => Promise.all(items.map(img => img.decode())));
      assert.ok(await demos.locator('img').evaluateAll(items =>
        items.every(img => Math.abs(img.width - 1.5 * img.height) <= 1.5)));
      await expect(demos.locator('a[target="_blank"]')).toHaveCount(3);
      assert.ok(await demos.evaluate(el => [el, ...el.querySelectorAll('a, h3, p')]
        .every(item => item.scrollWidth <= item.clientWidth + 1)));
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  await t.test('Skip link enters the page and the architecture diagram fits on phones', async () => {
    await open('/zh');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: '跳至正文' });
    await expect(skip).toBeFocused();
    await skip.press('Enter');
    await expect(page.locator('#page-content')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('main a').first()).toBeFocused();
    const diagram = page.locator('#architecture');
    for (const width of [320, 375, 390, 430, 560]) {
      await page.setViewportSize({ width, height: 844 });
      assert.ok(await diagram.evaluate(el => el.scrollWidth <= el.clientWidth), String(width));
      const control = diagram.locator('button').first();
      await control.click();
      await expect(diagram.getByText('QN', { exact: true })).toHaveCount(4);
      await control.click();
      await expect(diagram.getByText('QN', { exact: true })).toHaveCount(3);
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  await t.test('The first customer row fits below the hero on phones and short laptops', async () => {
    for (const route of ['/', '/zh']) {
      await open(route);
      for (const [width, height] of [[1366, 768], [390, 844]]) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        const logos = page.locator('[aria-labelledby="teams-title"] img');
        const firstRow = await logos.evaluateAll((images, count) => images.slice(0, count)
          .every(image => image.getBoundingClientRect().bottom <= innerHeight), width > 640 ? 6 : 4);
        assert.ok(firstRow, route + ' at ' + width);
        if (width === 390) {
          const chat = page.locator('#inkeep-chat-button');
          await expect(chat).toHaveAccessibleName(route === '/zh' ? '问 AI' : 'Ask AI');
          await expect(chat.getByText('AI', { exact: true })).toBeVisible();
        }
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  await t.test('Campaign visits keep acquisition tags and separate header and homepage Cloud placements', async () => {
    const tagged = await browser.newPage({ baseURL, viewport: { width: 1366, height: 768 } });
    try {
      await tagged.context().addCookies([{ url: baseURL, name: 'CookieConsent', value: 'false' }]);
      await tagged.goto('/?utm_source=google&utm_medium=cpc&utm_campaign=paid_brand&gclid=test123');
      const option = tagged.getByRole('button', { name: 'Cohere 10M' });
      await option.click();
      await expect(option).toHaveAttribute('aria-pressed', 'true');
      for (const [selector, entry] of [
        ['.mv-actions [data-utm-campaign="milvus_nav_right"]', 'milvus_nav_right'],
        ['[data-utm-campaign="milvus_homepage_vector"]', 'milvus_homepage_vector'],
        ['[data-utm-campaign="milvus_homepage_announcement"]', 'milvus_homepage_announcement'],
        ['[data-utm-campaign="milvus_homepage_center"]', 'milvus_homepage_center'],
        ['#benchmarks a[href*="/signup"]', 'milvus_homepage_benchmark_cohere_10m'],
        ['[data-utm-campaign="milvus_homepage_deploy"]', 'milvus_homepage_deploy'],
      ]) {
        const link = tagged.locator(selector);
        await link.dispatchEvent('contextmenu');
        const params = new URL(await link.getAttribute('href')).searchParams;
        assert.equal(params.get('utm_campaign'), 'paid_brand');
        assert.equal(params.get('gclid'), 'test123');
        assert.equal(params.get('entry_button'), entry);
      }
      for (const [path, host] of [['/', 'zilliz.com'], ['/zh', 'zilliz.com.cn']]) {
        await tagged.goto(path + '?utm_source=google&gclid=test123');
        const link = tagged.locator('#managed a[data-entry-button="milvus_homepage_managed_why"]');
        await expect(link).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        await link.dispatchEvent('contextmenu');
        const url = new URL(await link.getAttribute('href'));
        assert.equal(url.origin + url.pathname, 'https://' + host + '/cloud');
        const params = url.searchParams;
        assert.equal(params.get('entry_site'), 'milvus.io');
        assert.equal(params.get('entry_page'), path === '/' ? 'homepage' : 'zh');
        assert.equal(params.get('entry_button'), 'milvus_homepage_managed_why');
        assert.equal(params.get('gclid'), 'test123');
        assert.equal(params.get('utm_source'), 'google');
        assert.equal(params.has('analytics_consent'), path === '/');
        if (path === '/zh') assert.deepEqual([...params.keys()].sort(),
          ['entry_button', 'entry_page', 'entry_site', 'gclid', 'utm_source']);
      }
    } finally {
      await tagged.close();
    }
  });

  await t.test('Leaderboard updates metrics and attributes Cloud signup to the chosen dataset', async () => {
    for (const [route, host, width] of [['/', 'cloud.zilliz.com', 1440], ['/zh', 'cloud.zilliz.com.cn', 390]]) {
      await page.setViewportSize({ width, height: 844 });
      await open(route);
      const chart = page.locator('#benchmarks');
      const rows = chart.locator('tbody tr');
      await expect(rows).toHaveCount(6);
      const signup = chart.getByRole('link', { name: 'Zilliz Cloud' });
      for (const [size, expected] of [
        ['1M', [
          ['Zilliz Cloud', '13,316', '2.0 ms', '93.83%'],
          ['Milvus', '9,576', '2.3 ms', '91.89%'],
          ['OpenSearch', '3,055', '7.2 ms', '90.66%'],
          ['Elastic Cloud', '2,354', '17.1 ms', '91.43%'],
          ['Qdrant Cloud', '1,242', '6.4 ms', '94.74%'],
          ['Pinecone', '1,147', '13.7 ms', '92.62%'],
        ]],
        ['10M', [
          ['Zilliz Cloud', '7,385', '2.1 ms', '93.84%'],
          ['Milvus', '3,917', '2.4 ms', '92.03%'],
          ['OpenSearch', '1,557', '10.8 ms', '92.44%'],
          ['Elastic Cloud', '1,452', '10.8 ms', '90.42%'],
          ['Pinecone', '1,131', '14.1 ms', '90.24%'],
          ['Qdrant Cloud', '447', '9.2 ms', '93.57%'],
        ]],
      ]) {
        await chart.getByRole('button', { name: 'Cohere ' + size }).click();
        await expect(chart.locator('[aria-pressed=true]')).toHaveText('Cohere ' + size);
        await expect(rows.locator('bdi')).toHaveText(expected.flat());
        // Exercise the site's capture-phase attribution without leaving the test page.
        await signup.evaluate(a => a.addEventListener('click', event => event.preventDefault(), { once: true }));
        await signup.click();
        const url = new URL(await signup.getAttribute('href'));
        assert.equal(url.origin + url.pathname, 'https://' + host + '/signup');
        assert.equal(url.searchParams.get('utm_campaign'), 'milvus_homepage_benchmark');
        assert.equal(url.searchParams.get('utm_content'), 'cohere_' + size.toLowerCase());
        assert.equal(url.searchParams.get('utm_source'), 'milvusio');
        assert.equal(url.searchParams.get('utm_medium'), 'referral');
        assert.equal(url.searchParams.get('entry_button'), 'milvus_homepage_benchmark_cohere_' + size.toLowerCase());
        await expect(chart.getByRole('status')).toContainText('Cohere ' + size);
        await expect(chart.getByRole('status')).toContainText(expected[1][1]);
        await expect(chart.locator('table')).not.toHaveAttribute('aria-live', 'polite');
        assert.ok((await signup.boundingBox()).height >= 40);
        const config = rows.nth(1).locator('td').first();
        const toggle = chart.locator('button[aria-controls="benchmark-specs"]');
        if (width <= 680) {
          await expect(config).toBeHidden();
          await expect(toggle).toHaveAttribute('aria-expanded', 'false');
          await toggle.click();
          const specs = chart.locator('#benchmark-specs dl');
          await expect(specs).toBeVisible();
          await expect(specs.locator('dt')).toHaveText(expected.map(row => row[0]));
          await expect(specs.locator('dd').nth(1)).toHaveText('16 vCPU · 64 GB · SQ4U + FP16');
          await toggle.click();
          await expect(specs).toBeHidden();
        } else {
          await expect(toggle).toBeHidden();
          await expect(config).toHaveText('16 vCPU · 64 GB · SQ4U + FP16', { useInnerText: true });
        }
        assert.ok(await chart.evaluate(el => el.scrollWidth <= innerWidth));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  await t.test('Each node pool scales independently above shared storage', async () => {
    await open('/#architecture');
    const diagram = page.locator('#architecture');
    const controls = diagram.getByRole('button');
    await expect(controls).toHaveCount(3);
    for (const [i, code] of ['QN', 'SN', 'DN'].entries()) {
      const nodes = diagram.getByText(code, { exact: true });
      await expect(nodes).toHaveCount(3 - i);
      for (let step = 0; step <= i; step++) await controls.nth(i).press('Enter');
      await expect(nodes).toHaveCount(4);
      await expect(diagram.getByRole('status').nth(i)).toContainText('Node count 4');
      await expect(controls.nth(i)).toHaveAccessibleName(/Reset node count/);
      await controls.nth(i).press('Space');
      await expect(diagram.getByRole('status').nth(i)).toContainText('Node count ' + (3 - i));
      await expect(nodes).toHaveCount(3 - i);
    }
    for (const format of ['Lance', 'Iceberg', 'Parquet', 'Vortex']) await expect(diagram).toContainText(format);
    await expect(page.locator('#demos')).toHaveAccessibleName('Search demos');
    await open('/zh');
    await expect(controls.first()).toHaveAccessibleName('查询 · 添加节点');
    await expect(page.locator('#demos')).toHaveAccessibleName('检索演示');
  });

  await t.test('Featured and recent articles are distinct and search can be shared', async () => {
    await open('/blog');
    const lead = page.locator('a[aria-labelledby="blog-feature-title"]');
    const stories = page.locator('[aria-labelledby="blog-latest-title"] article a');
    await expect(lead).toHaveCount(1);
    const paths = await stories.evaluateAll(items => items.map(item => item.pathname));
    assert.ok(paths.length >= 9);
    assert.equal(new Set(paths).size, paths.length);
    assert.equal(paths[0], await lead.getAttribute('href'));
    await page.getByRole('button', { name: 'List view' }).click();
    await expect(stories.locator('img')).toHaveCount(0);
    assert.deepEqual(await stories.evaluateAll(items => items.map(item => item.pathname)), paths);
    await page.getByRole('button', { name: 'Grid view' }).click();
    await expect(stories.locator('img')).toHaveCount(paths.length);
    await page.getByRole('searchbox', { name: 'Search articles' }).fill('HNSW');
    await expect(page).toHaveURL(/q=HNSW/);
    await expect(stories.locator('mark').first()).toHaveText(/HNSW/i);
    await expect(lead).toHaveCount(0);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('searchbox', { name: 'Search articles' })).toHaveValue('HNSW');
  });

  await t.test('Blog filters, layout and pagination stay in sync on desktop and mobile', async () => {
    await open('/zh/blog');
    const topics = page.getByRole('navigation', { name: '文章分类' });
    await topics.getByRole('link', { name: /工程实践/ }).click();
    await expect(page).toHaveURL(/blog_tag=engineering/);
    await expect(page.locator('article a')).toHaveCount(9);
    await page.getByRole('button', { name: '列表视图' }).click();
    await page.locator('a[rel="next"]').click();
    await expect(page).toHaveURL(/blog_tag=engineering&page=2/);
    await page.setViewportSize({ width: 390, height: 844 });
    const select = page.getByRole('combobox', { name: '文章分类' });
    await expect(select).toHaveValue('engineering');
    await select.selectOption('tutorials');
    await expect(page).toHaveURL(/blog_tag=tutorials$/);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('button', { name: '列表视图' })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: '网格视图' }).click();
    await expect(page.locator('article img')).toHaveCount(9);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  await t.test('Demo and error pages hydrate with the correct locale', async () => {
    const response = await page.goto('/zh/milvus-demos');
    assert.match(await response.text(), /观看演示/);
    await expect(page.getByText('观看演示', { exact: true }).first()).toBeVisible();
    for (const lang of ['en', 'zh']) {
      const missing = await page.goto(lang === 'en' ? '/missing-test-page' : '/zh/missing-test-page');
      assert.equal(missing.status(), 404);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('h1')).toContainText(lang === 'en' ? 'Page Not Found' : '页面未找到');
    }
  });

  await t.test('Footer subscription handles HTTP failure and retry without sending email', async () => {
    const testPage = await context.newPage();
    try {
      await testPage.emulateMedia({ colorScheme: 'dark' });
      const attempts = [];
      await testPage.route('https://**/*', route => {
        const request = route.request();
        if (new URL(request.url()).hostname !== 'api.hsforms.com') return route.abort();
        attempts.push(request.postDataJSON());
        return route.fulfill({
          status: attempts.length === 1 ? 500 : 200,
          headers: { 'Access-Control-Allow-Origin': '*' },
          json: {},
        });
      });
      await testPage.goto('/zh/blog');
      const form = testPage.locator('.mv-news');
      const submit = form.locator('button');
      const field = form.locator('.mv-news-field');
      await expect(submit).toHaveCSS('border-top-width', '0px');
      await expect(field).toHaveCSS('background-color', 'rgb(21, 33, 47)');
      assert.equal((await field.boundingBox()).height, (await submit.boundingBox()).height);
      const email = 'newsletter@example.invalid';
      await form.locator('input').fill(email);
      await expect(field).toHaveCSS('outline-style', 'solid');
      await testPage.keyboard.press('Tab');
      await expect(submit).toBeFocused();
      await expect(submit).toHaveCSS('outline-style', 'solid');
      await submit.click();
      const event = name => testPage.waitForFunction(value =>
        window.dataLayer?.some(item => item.event === value), name, { timeout: 5000 });
      await event('newsletter_submit_failed');
      await form.locator('input').fill('retry@example.invalid');
      await submit.click();
      await event('newsletter_submit_success');
      assert.equal(attempts.length, 2);
      assert.deepEqual(attempts[0].fields, [{ name: 'email', value: email }]);
      assert.equal(attempts[1].context.pageUri, new URL('/zh/blog', baseURL).href);
    } finally {
      await testPage.close();
    }
  });

  await t.test('Documentation and SDK trees restore the active path when a branch reopens', async () => {
    for (const route of ['/docs/zh/quickstart.md', '/api-reference/pymilvus/v3.0.x/About.md']) {
      await open(route);
      const current = page.locator('a.mv3-item-link[aria-current="page"]');
      await expect(current).toHaveAttribute('href', route);
      const parent = current.locator('xpath=ancestor::ul[1]/preceding-sibling::button[1]');
      const label = await parent.innerText();
      const toggle = page.getByRole('button', { name: label.trim(), exact: true }).first();
      await toggle.click();
      await expect(current).toHaveCount(0);
      await toggle.click();
      await expect(current).toHaveAttribute('href', route);
    }
  });

  await t.test('API language picker keeps the operation and uses available SDK versions', async () => {
    const picker = page.getByRole('combobox', { name: 'API language' });
    await open('/api-reference/pymilvus/v3.0.x/MilvusClient/Vector/search.md');
    await expect(picker.locator('option')).toHaveCount(8);
    for (const [sdk, path] of [
      ['java', 'v2/Vector/search.md'],
      ['restful', 'v2/Vector%20(v2)/Search.md'],
      ['go', 'Vector/Search.md'],
      ['node', 'Vector/search.md'],
      ['cpp', 'Vector/Search.md'],
      ['rust', 'Vector/search.md'],
      ['csharp', 'Vector/SearchAsync.md'],
      ['pymilvus', 'MilvusClient/Vector/search.md'],
    ]) {
      // Preview and production publish different SDK versions. A fallback must
      // be disclosed by the picker and still open the matching method.
      const option = picker.locator('option[value="' + sdk + '"]');
      await expect(option).not.toContainText('Overview');
      const current = new URL(page.url()).pathname.split('/')[3];
      const version = (await option.innerText()).match(/v\d+\.\d+\.x/)?.[0] ?? current;
      if (version !== current) {
        // Retired versions redirect to /docs through Nginx and return 404 from Next.
        const original = await page.request.get('/api-reference/' + sdk + '/' + current + '/About.md',
          { maxRedirects: 0 });
        if (original.status() === 301) assert.equal(original.headers().location, '/docs');
        else assert.equal(original.status(), 404, sdk + ' should keep the current version if available');
      }
      const method = sdk === 'csharp' && version === 'v2.2.x' ? 'Collection/SearchAsync().md' : path;
      await picker.selectOption(sdk);
      await expect(page).toHaveURL(url => {
        const target = '/api-reference/' + sdk + '/' + version + '/' + method;
        return url.pathname === target || (sdk === 'rust' && url.pathname === target.replace('search.md', 'Search.md'));
      });
      await expect(picker).toHaveValue(sdk);
    }
    await open('/api-reference/pymilvus/v3.0.x/EmbeddingModels/BGEM3EmbeddingFunction/encode_queries.md');
    await expect(picker.locator('option[value="restful"]')).toContainText('Overview');
    await picker.selectOption('restful');
    await expect(page).toHaveURL('/api-reference/restful/v3.0.x/About.md');
    await page.setViewportSize({ width: 390, height: 844 });
    await open('/api-reference/java/v2.4.x/About.md');
    await page.getByRole('button', { name: 'API Reference', exact: true }).first().click();
    await expect(picker.locator('option[value="rust"]')).toContainText('v3.0.x');
    await picker.selectOption('pymilvus');
    await expect(page).toHaveURL('/api-reference/pymilvus/v2.4.x/About.md');
    await expect(picker).toBeHidden();
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  await t.test('Version badges keep readable spacing and stay with the section link', async () => {
    for (const [route, text] of [
      ['/docs/zh/storage-v3.md', '兼容 Milvus 3.0.x'],
      ['/docs/storage-v3.md', 'Compatible with Milvus 3.0.x'],
      ['/docs/ar/storage-v3.md', 'متوافق مع Milvus 3.0.x'],
    ]) {
      await open(route);
      const heading = page.locator('article h1');
      const badge = heading.locator('.beta-tag');
      const link = heading.locator('.anchor-icon');
      await expect(badge).toHaveText(text);
      await expect(badge).toHaveCSS('letter-spacing', 'normal');
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 844 });
        await heading.hover();
        await expect(link).toHaveCSS('transform', 'none');
        const [tag, icon] = await Promise.all([badge.boundingBox(), link.boundingBox()]);
        assert.ok(Math.max(tag.x - icon.x - icon.width, icon.x - tag.x - tag.width) >= 6);
        assert.ok(Math.abs(tag.y + tag.height / 2 - icon.y - icon.height / 2) < 1);
        assert.ok(Math.min(tag.x, icon.x) >= 0 && Math.max(tag.x + tag.width, icon.x + icon.width) <= width);
      }
    }
  });

  await t.test('Mobile outline works in the middle of a Chinese document', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open('/docs/zh/quickstart.md');
    await page.evaluate(() => window.scrollTo(0, 2400));
    const toggle = page.getByRole('button', { name: '目录', exact: true });
    await toggle.click();
    const panel = page.locator('[id="' + await toggle.getAttribute('aria-controls') + '"]');
    const menu = page.locator('.mv-burger');
    await menu.click();
    await expect(panel).toBeHidden();
    await page.locator('.mv-actions .mv-dropdown:has(.mv-langs) > button').click();
    await expect(page.locator('.mv-nav')).toBeHidden();
    await expect(page.locator('.mv-langs')).toBeVisible();
    await page.keyboard.press('Escape');
    await toggle.click();
    const link = panel.locator('a').nth(4);
    const hash = await link.getAttribute('href');
    await link.click();
    await expect(panel).toBeHidden();
    assert.equal(decodeURI(new URL(page.url()).hash), hash);
    const position = await page.evaluate(() =>
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.getBoundingClientRect().top
    );
    assert.ok(position >= 110 && position < 844);
    await expect(page.locator('article .copy-code-btn').first()).toHaveAccessibleName('复制代码');
    await expect(page.locator('article .anchor-icon').first()).toHaveAccessibleName('复制章节链接');
  });

  await t.test('Keyboard navigation restores focus and announces search selection', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open('/');
    const menu = page.locator('.mv-burger');
    const first = page.locator('.mv-nav button').first();
    await menu.press('Enter');
    await expect(first).toBeFocused();
    const trial = page.locator('.mv-nav [data-utm-campaign="milvus_nav_right"]');
    await expect(trial).toBeVisible();
    await expect(trial).toHaveAccessibleName('Free Cloud Trial');
    await expect(trial).toHaveCSS('background-color', 'rgb(0, 124, 187)');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(page.locator('.mv-nav .mv-panel a').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(first).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeFocused();
    await page.keyboard.press('Control+k');
    const input = page.locator('.mv-search input');
    await expect(input).toBeFocused();
    await input.press('ArrowDown');
    const option = page.getByRole('option', { selected: true });
    await expect(option).toHaveAttribute('href', '/docs/overview.md');
    await expect(input).toHaveAttribute('aria-activedescendant', await option.getAttribute('id'));
    await input.fill('HNSW');
    await input.press('Escape');
    await expect(page.locator('.mv-search')).toBeHidden();
  });

  await t.test('Long display equations scroll inside the article on narrow screens', async () => {
    await page.setViewportSize({ width: 320, height: 780 });
    await open('/blog/your-vector-database-already-speaks-hyperbolic.md');
    assert.ok(await page.locator('.doc-style .katex-display').evaluateAll(blocks =>
      blocks.some(block => block.scrollWidth > block.clientWidth && getComputedStyle(block).overflowX === 'auto')));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  await t.test('Embedded videos stay inside the mobile article in both languages', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.route('https://www.youtube.com/**', route => route.abort());
    for (const prefix of ['', '/zh']) {
      await open(prefix + '/blog/announcing-milvus-3-lake-native-vector-search-and-a-more-powerful-retrieval-engine.md');
      const frame = await page.locator('article iframe[src*="youtube.com/embed/"]').first().boundingBox();
      assert.ok(frame.width > 300 && frame.x + frame.width <= 390);
      assert.ok(Math.abs(frame.width * 9 / 16 - frame.height) < 1);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
      const example = page.locator('article pre').filter({ hasText: 'from pymilvus import DataType' }).first();
      await expect(example.locator('code p')).toHaveCount(0);
      await example.locator('.copy-code-btn').click();
      await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('MilvusClient(uri="")');
      assert.match(await page.evaluate(() => navigator.clipboard.readText()), /\n    external_source="s3:\/\/lake\//);
      await page.evaluate(() => navigator.clipboard.writeText(''));
    }
  });

  await t.test('Floating help leaves the footer settings accessible, including in RTL', async () => {
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const route of ['/', '/zh', '/ar']) {
      await open(route);
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
      const settings = page.locator('.mv-legal button');
      await settings.click({ trial: true });
      const chat = page.locator('#inkeep-chat-button');
      if (!await chat.count()) continue;
      const [a, b] = await Promise.all([settings.boundingBox(), chat.boundingBox()]);
      assert.ok(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y);
      assert.equal(b.x < 640, route === '/ar');
      if (route !== '/') await expect(chat).not.toHaveAccessibleName(/Ask AI/);
    }
  });

  await t.test('Language variants keep the navigation on one line at laptop widths', async () => {
    await open('/');
    const routes = await page.locator('.mv-langs a').evaluateAll(links => links.map(link => link.pathname));
    assert.equal(routes.length, 13);
    for (const route of routes) {
      await open(route);
      for (const width of [320, 412, 481, 721, 1141, 1211, 1280, 1341, 1440]) {
        await page.setViewportSize({ width, height: 840 });
        const fits = await page.evaluate(() => {
          const controls = document.querySelectorAll('.mv-nav > a, .mv-nav > .mv-dropdown > button, .mv-actions > a, .mv-actions a[data-utm-campaign]');
          return document.documentElement.scrollWidth <= innerWidth && [...controls].every(control => {
            const { height, left, right } = control.getBoundingClientRect();
            return left >= 0 && right <= innerWidth && height <= 45;
          });
        });
        assert.ok(fits, route + ' at ' + width + 'px');
      }
    }
  });
  assert.deepEqual(errors, []);
});
