import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ApiReferenceLanguageEnum, ApiReferenceRouteEnum } from '@/types/docs';
import { generateApiReferenceVersionsInfo } from '@/utils/apiReference';
import { BASE_DOC_DIR, validationFileFilter } from '@/utils/docs';

export type SdkLink = {
  category: ApiReferenceRouteEnum;
  version: string;
  href: string;
  overview: boolean;
};

const indexes = new Map<string, Map<string, string>>();
const overview = 'About.md';

// Match equivalent method names, e.g. create_collection, CreateCollectionAsync
// and REST v2/Collection (v2)/Create. Do not guess between ambiguous overloads.
function operation(path: string, rest: boolean) {
  const parts = path.replace(/\.mdx?$/, '').split('/');
  // Older C# pages include empty parentheses in filenames such as SearchAsync().md.
  let method = parts.pop()!.replace(/\(\)$/, '').replace(/[\s_-]/g, '').toLowerCase();
  if (rest && /^(create|drop|describe|list|has|load|release|rename)$/.test(method)) {
    const resource = parts.pop()?.replace(/ \(v\d+\)$/, '').replace(/\s/g, '').toLowerCase();
    if (resource) method += resource + (method === 'list' ? 's' : '');
  }
  return method.replace(/statistics(?=async$|$)/, 'stats');
}

function indexFor(language: ApiReferenceLanguageEnum, version: string) {
  const key = language + '/' + version;
  const cached = indexes.get(key);
  if (cached) return cached;

  const rest = language === ApiReferenceLanguageEnum.Restful;
  const root = join(BASE_DOC_DIR, rest ? 'API_Reference_MDX' : 'API_Reference', key);
  const methods = new Map<string, string>();
  for (const path of readdirSync(root, { recursive: true, encoding: 'utf8' })) {
    if (!/\.mdx?$/.test(path) || !path.split('/').every(validationFileFilter)) continue;
    const route = path.replace(/\.mdx$/, '.md');
    if (route === overview) methods.set('about', route);
    // Prefer the current client APIs over legacy ORM and v1 examples.
    if (/^(ORM|v1)\//.test(route) || route === overview) continue;
    const name = operation(route, rest);
    methods.set(name, methods.has(name) ? '' : route);
  }
  indexes.set(key, methods);
  return methods;
}

type ApiProps = { category: ApiReferenceRouteEnum; version: string; relativePath: string };

export function sdkLinksFor(props: ApiProps) {
  const method = operation(props.relativePath, props.category === ApiReferenceRouteEnum.Restful);
  // Some SDKs only document the async variant. Preserve the exact one when both exist.
  const alternate = method.endsWith('async') ? method.slice(0, -5) : method + 'async';
  const sdkLinks: SdkLink[] = [];
  for (const { language, category, versions, latestVersion } of generateApiReferenceVersionsInfo()) {
    const version = versions.includes(props.version) ? props.version : latestVersion;
    if (!version) continue;
    const methods = indexFor(language, version);
    // Keep the selected entry on its actual page, including legacy APIs.
    const target = category === props.category
      ? props.relativePath.replace(/^\/[^/]+\//, '').replace(/\.mdx$/, '.md')
      : (methods.get(method) ?? methods.get(alternate)) || methods.get('about');
    if (!target) continue;
    sdkLinks.push({
      category, version,
      href: '/api-reference/' + category + '/' + version + '/' + target.split('/').map(encodeURIComponent).join('/'),
      overview: target === overview && method !== 'about',
    });
  }
  return sdkLinks;
}
