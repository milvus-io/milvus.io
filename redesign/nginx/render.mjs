import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Keep the maintained list of historical docs, SDK and blog URLs in one place.
const dir = import.meta.dirname;
const oldConfig = readFileSync(join(dir, '../../conf/conf.d/client.conf'), 'utf8');
const output = join(dir, 'rendered');
mkdirSync(output, { recursive: true });

function fragment(start, end) {
  const from = oldConfig.indexOf(start);
  const to = oldConfig.indexOf(end, from + start.length);
  if (from < 0 || to < 0) throw new Error('Missing legacy Nginx directive near ' + start);
  return oldConfig.slice(from, to);
}

const retired = fragment('  location ~* ^/(?:(?:en|zh-hant', '  location = /api/fp') +
  fragment('  location = /discord', '\n}');
const redirects = fragment('    # redirect deprecated versions', '    expires -1;');
writeFileSync(join(output, 'retired.inc'), retired + '\n');
writeFileSync(join(output, 'redirects.inc'), redirects);

const config = readFileSync(join(dir, 'client.conf'), 'utf8');
const [listen, upstream] = process.argv.slice(2).map(Number);
if (process.argv.length > 2) {
  if (![listen, upstream].every(port => Number.isInteger(port) && port > 1024 && port <= 65535 && port !== 15173 && port !== 15174)) {
    throw new Error('Specify two unprivileged preview ports');
  }
  if (listen === upstream) throw new Error('Use different ports for Nginx and Next');
}
const rendered = listen ? config.replace('listen 80;', 'listen 127.0.0.1:' + listen + ';')
  .replace('127.0.0.1:3000', '127.0.0.1:' + upstream) : config;
writeFileSync(join(output, 'client.conf'), rendered);
