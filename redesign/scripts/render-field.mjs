// Capture the actual WebGL opening frame so reduced motion and playback
// use the same geometry, sampling, lighting and colors.
import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import ts from 'typescript';

const out = new URL('../public/images/field/', import.meta.url);
const source = name => readFile(new URL('../src/site/' + name, import.meta.url), 'utf8');
const motion = ts.transpileModule(await source('fieldMotion.ts'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
}).outputText;
const pacing = await source('fieldPacing.mjs');
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  // Serve both modules in memory, without a Next build or a server.
  await page.route('https://field.test/**', route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({
      contentType: 'text/html',
      body: '<div><canvas style="width:100%;height:auto;aspect-ratio:32/29"></canvas></div>',
    });
    if (path === '/fieldMotion.js') return route.fulfill({ contentType: 'text/javascript', body: motion });
    if (path === '/fieldPacing.mjs') return route.fulfill({ contentType: 'text/javascript', body: pacing });
    return route.abort();
  });
  await page.goto('https://field.test/');
  const posters = await page.evaluate(async () => {
    const { createField } = await import('/fieldMotion.js');
    const canvas = document.querySelector('canvas');
    const field = createField(canvas);
    if (!field) throw new Error('WebGL is required to regenerate the point cloud posters.');
    // Rasterize each size at time zero. Resizing a larger frame blurs the
    // smallest dots and changes the contrast when the live canvas takes over.
    const frames = [480, 800, 1440].map(width => {
      canvas.parentElement.style.width = width / devicePixelRatio + 'px';
      field.start();
      const encoded = canvas.toDataURL('image/webp', 0.82).split(',')[1];
      field.stop();
      return [width, encoded];
    });
    field.dispose();
    return frames;
  });
  for (const [width, encoded] of posters) {
    await writeFile(new URL(width + '.webp', out), Buffer.from(encoded, 'base64'));
  }
} finally {
  await browser.close();
}
