import fs from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { watch } from 'chokidar';

const [mode, ...args] = process.argv.slice(2);
if (!['dev', 'build', 'start', 'check'].includes(mode)) {
  throw new Error('Expected dev, build, start or check');
}
const project = import.meta.dirname;
const root = resolve(project, '..');
const slot = process.env.MILVUS_BUILD_SLOT || '';
if (slot && !['blue', 'green'].includes(slot)) throw new Error('Use blue or green for MILVUS_BUILD_SLOT');
const buildDir = slot ? '.build-' + slot : '.build';
const output = join(project, ['build', 'start'].includes(mode) ? buildDir : '.' + mode);
const bin = command => join(root, 'node_modules/.bin', command);
const run = (command, ...argv) => {
  const result = spawnSync(command, argv, { cwd: output, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
};

// Trim the private copies only. This keeps server rendering, the inline
// dictionary and any later client-side imports on the same set of keys.
function trimLegacyTranslations() {
  const directory = join(output, 'src/i18n');
  for (const locale of fs.readdirSync(directory)) {
    const home = join(directory, locale, 'home.json');
    if (!fs.existsSync(home)) continue;
    const common = join(directory, locale, 'milvus.json');
    const { layout, hackathon, v2, ...current } = JSON.parse(fs.readFileSync(common, 'utf8'));
    const { title, buttons, developSection, subscribeSection, home: label, bannerText, bannerButton } =
      JSON.parse(fs.readFileSync(home, 'utf8'));
    fs.writeFileSync(common, JSON.stringify(current));
    fs.writeFileSync(home, JSON.stringify({
      title, buttons, developSection, subscribeSection, home: label, bannerText, bannerButton,
    }));
  }
}

// Compose a private Next project. The two content submodules are read-only
// inputs. Generated assets, sitemap segments and Next caches stay local.
function prepare() {
  fs.mkdirSync(output, { recursive: true });
  for (const dir of ['src', 'public', 'content', '.doc-sitemap']) {
    fs.rmSync(join(output, dir), { recursive: true, force: true });
  }
  const shared = ['src', 'public', 'content', 'scripts', 'package.json',
    'next-env.d.ts', 'next.config.js', 'sitemap.config.js', 'postcss.config.js',
    'tailwind.config.js', 'tsconfig.json', 'typings.d.ts', '.env.production', 'global-stats.json'];
  const skip = new Set(['src/docs', 'src/blogs', 'src/pages/docs', 'public/docs', 'public/blogs']
    .map(name => join(root, name)));
  for (const name of shared) {
    const source = join(root, name);
    if (fs.existsSync(source)) fs.cpSync(source, join(output, name), {
      recursive: true, filter: file => !skip.has(file),
    });
  }
  for (const module of ['docs', 'blogs']) {
    fs.symlinkSync(join(root, 'src', module), join(output, 'src', module), 'dir');
  }
  // Keep the two upstream Next pages in pages/ so Next can strip server
  // imports. Extend only the private copies, without forking the renderers.
  for (const sdk of ['[language]', 'restful']) {
    const page = join(output, 'src/pages/api-reference', sdk, '[version]/[...slug].tsx');
    let source = fs.readFileSync(page, 'utf8');
    for (const [anchor, addition] of [
      ['menus: FinalMenuStructureType[];', 'sdkLinks: SdkLink[];'],
      ['tree={menus}', 'sdkLinks={props.sdkLinks}'],
      ['menus: stripMenuForClient(menuData),', 'sdkLinks: sdkLinksFor(frontMatter),'],
    ]) {
      if (source.split(anchor).length !== 2) throw new Error('Update API navigation integration in ' + page);
      source = source.replace(anchor, anchor + ' ' + addition);
    }
    fs.writeFileSync(page, "import { sdkLinksFor, type SdkLink } from '@/server/sdkLinks';\n" + source);
  }
  fs.cpSync(join(project, 'src'), join(output, 'src'), { recursive: true });
  trimLegacyTranslations();
  fs.cpSync(join(project, 'public'), join(output, 'public'), { recursive: true });
  for (const file of ['next.config.js', 'sitemap.config.js']) {
    fs.copyFileSync(join(project, file), join(output, file));
  }
  if (mode === 'check' && !fs.existsSync(join(output, 'global-stats.json'))) {
    fs.writeFileSync(join(output, 'global-stats.json'), '{"milvusStars":0,"pipInstall":0}');
  }
  if (mode !== 'check') run(process.execPath, 'scripts/migrateAssets.js');
}

if (mode !== 'start') prepare();

if (mode === 'dev') {
  const watcher = watch(join(project, 'src'), {
    ignoreInitial: true,
    awaitWriteFinish: { stabilityThreshold: 100, pollInterval: 30 },
  });
  const mirror = path => {
    const dest = join(output, path.slice(project.length));
    fs.mkdirSync(resolve(dest, '..'), { recursive: true });
    fs.copyFileSync(path, dest);
  };
  watcher.on('add', mirror).on('change', mirror).on('unlink', path => {
    const relative = path.slice(project.length);
    const shared = join(root, relative);
    if (fs.existsSync(shared)) fs.copyFileSync(shared, join(output, relative));
    else fs.rmSync(join(output, relative), { force: true });
  });
  const { spawn } = await import('node:child_process');
  const server = spawn(bin('next'), ['dev', ...args], { cwd: output, stdio: 'inherit' });
  server.on('exit', status => process.exit(status ?? 1));
  for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => server.kill(signal));
} else if (mode === 'check') {
  run(bin('tsc'), '--noEmit');
} else if (mode === 'build') {
  run(process.execPath, 'scripts/generate-content-freshness.js');
  run(process.execPath, 'scripts/generate-llms-txt.js');
  run(bin('next'), 'build', ...args);
  run(bin('next-sitemap'), '--config', 'sitemap.config.js');
} else if (mode === 'start') {
  run(bin('next'), 'start', ...args);
}
