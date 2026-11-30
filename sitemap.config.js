const fs = require('fs');
const { join } = require('path');
const { getLandingSitemapPaths } = require('./src/server/seo-landing-catalog');
const { getLearnMilvusSitemapPaths } = require('./src/utils/learn-milvus-seo');
const { getContentLastModified, readContentFrontMatter } = require(
  './src/server/content-freshness'
);
const landingSitemapPaths = getLandingSitemapPaths();
const landingSitemapByPath = new Map(landingSitemapPaths.map(page => [page.loc, page]));
const learnMilvusSitemapPaths = getLearnMilvusSitemapPaths();
const learnMilvusSitemapByPath = new Map(learnMilvusSitemapPaths.map(page => [page.loc, page]));

// The build records dates for prerendered Docs and API references, and URLs
// for their on-demand pages that are absent from Next's prerender manifest.
const DOC_SITEMAP_SEGMENT_DIR = join(process.cwd(), '.doc-sitemap');

const readDocSitemapEntries = () => {
  try {
    if (!fs.existsSync(DOC_SITEMAP_SEGMENT_DIR)) {
      return [];
    }
    const files = fs
      .readdirSync(DOC_SITEMAP_SEGMENT_DIR)
      .filter(file => file.endsWith('.json'));
    const entries = [];
    files.forEach(file => {
      try {
        const list = JSON.parse(
          fs.readFileSync(join(DOC_SITEMAP_SEGMENT_DIR, file), 'utf-8')
        );
        list.forEach(page => entries.push(
          typeof page === 'string' ? { loc: page, onDemand: true } : page
        ));
      } catch (error) {
        console.error(`Failed to read sitemap segment ${file}:`, error);
      }
    });
    return entries;
  } catch (error) {
    console.error('readDocSitemapEntries error:', error);
    return [];
  }
};

const docSitemapEntries = readDocSitemapEntries();

const DOCS_PATH_RE = /^\/docs(?:\/|$)/;
const LOCALIZED_BLOG_HOME_RE = /^\/(?:fr|de|es|it|pt|ru|id|ar|cn)\/blog\/?$/;
// The retired collections, including historical locale-prefixed URLs,
// must stay out of generated sitemaps.
const RETIRED_REFERENCE_RE = /^\/(?:(?:en|zh-hant|zh|ja|jp|fr|ko|ru|de|es|pt|it|ar|id|cn)\/)?(?:ai-quick-reference|api\/ai-quick-reference|learn-ai-and-vectordb|api\/learn-ai-and-vectordb)(?:\/|$)/i;
const CONTENT_PATH_RE = /^(?:\/docs|\/api-reference|(?:\/[a-z-]+)?\/blog)(?:\/|$)/;
const BLOG_DETAIL_RE = /^(?:\/([a-z-]+))?\/blog\/([^/]+\.md)$/;
const SITE_URL = 'https://milvus.io';

const decodePath = pathname => pathname.split('/').map(segment => {
  try {
    const decoded = decodeURIComponent(segment);
    return /[/\\]/.test(decoded) ? segment : decoded;
  } catch (error) {
    return segment;
  }
}).join('/');

const encodeContentLoc = loc => {
  if (loc.startsWith('/api-reference/')) return new URL(loc, SITE_URL).pathname;
  const blog = BLOG_DETAIL_RE.exec(decodePath(loc));
  if (blog) return `${blog[1] ? `/${blog[1]}` : ''}/blog/${encodeURIComponent(blog[2])}`;
  return loc;
};

// The route builders record only self-canonical documentation and localized
// blog URLs, including eligible pages that use on-demand rendering.
const lastmodByPath = new Map();
for (const { loc, lastmod } of docSitemapEntries) {
  const key = decodePath(loc);
  if (!lastmodByPath.has(key)) lastmodByPath.set(key, lastmod);
}

const getBlogLastmod = pathname => {
  const match = BLOG_DETAIL_RE.exec(pathname);
  if (!match) return;

  const [, lang, id] = match;
  if (lang && lang !== 'en') {
    const localized = `src/blogs/localization/blog/${lang}/${id}`;
    const frontMatter = readContentFrontMatter(localized);
    if (typeof frontMatter?.title === 'string' && frontMatter.title.trim()) {
      return getContentLastModified(localized, frontMatter);
    }
  }
  // Localized blog routes render the English article when no translation exists.
  const english = `src/blogs/blog/en/${id}`;
  const frontMatter = readContentFrontMatter(english);
  if (frontMatter) return getContentLastModified(english, frontMatter);
};

const toPathname = loc => {
  try {
    return loc.startsWith('http') ? new URL(loc).pathname : loc;
  } catch (error) {
    return loc;
  }
};

const isExcludedFromSitemap = loc => {
  const pathname = toPathname(loc);
  const decoded = decodePath(pathname);
  if (DOCS_PATH_RE.test(pathname)) return !lastmodByPath.has(decoded);
  const blog = BLOG_DETAIL_RE.exec(decoded);
  if (blog) {
    if (blog[1] && !lastmodByPath.has(decoded)) return true;
    const canonical = readContentFrontMatter(`src/blogs/blog/en/${blog[2]}`)?.canonicalUrl;
    if (typeof canonical === 'string' && canonical.trim() &&
        URL.canParse(canonical, SITE_URL) &&
        new URL(canonical, SITE_URL).href !== `${SITE_URL}/blog/${encodeURIComponent(blog[2])}`) {
      return true;
    }
  }
  return RETIRED_REFERENCE_RE.test(pathname) || LOCALIZED_BLOG_HOME_RE.test(pathname);
};

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: SITE_URL,
  generateRobotsTxt: true,
  sitemapSize: 5000,
  generateIndexSitemap: true,
  robotsTxtOptions: {
    transformRobotsTxt: async (_config, robotsTxt) =>
      `${robotsTxt.trimEnd()}\n\n# AI documentation index: https://milvus.io/llms.txt\n`,
    policies: [
      {
        userAgent: '*',
        allow: '/',
        // disallow: '*[id]*',
        host: 'https://milvus.io',
        sitemap: 'https://milvus.io/sitemap.xml',
      },
    ],
  },
  // The manifest supplies prerendered URLs. Resolve their content dates before
  // serializing, including routes that Next has percent-encoded.
  transform: async (config, path) => {
    if (isExcludedFromSitemap(path)) return null;
    const landing = landingSitemapByPath.get(path);
    if (landing) return landing;
    const learning = learnMilvusSitemapByPath.get(path);
    if (learning) return learning;
    const pathname = decodePath(path);
    let lastmod;
    if (CONTENT_PATH_RE.test(pathname)) {
      lastmod = lastmodByPath.get(pathname) ?? getBlogLastmod(pathname);
    } else if (config.autoLastmod) {
      lastmod = new Date().toISOString();
    }
    return {
      loc: encodeContentLoc(path),
      changefreq: config.changefreq,
      priority: config.priority,
      lastmod,
      alternateRefs: config.alternateRefs ?? [],
    };
  },
  additionalPaths: async (config = {}) => {
    // Archived API pages are recorded only when they are self-canonical.
    const urls = new Set(docSitemapEntries.filter(page => page.onDemand).map(page => page.loc));
    const docPaths = [...urls]
      .filter(loc => !isExcludedFromSitemap(loc))
      .map(loc => ({
        loc: encodeContentLoc(loc),
        changefreq: BLOG_DETAIL_RE.test(loc)
          ? (config.changefreq ?? 'daily')
          : 'weekly',
        priority: config.priority ?? 0.7,
        lastmod: lastmodByPath.get(decodePath(loc)),
      }));

    return [...docPaths, ...landingSitemapPaths, ...learnMilvusSitemapPaths];
  },
  outDir: './public',
};
