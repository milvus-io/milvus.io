# Milvus website redesign

This directory is an alternative frontend in the milvus.io checkout. It uses Next.js Pages Router so the existing Markdown loaders, interactive demos, REST examples and versioned API references can run unchanged alongside new page templates.

## Run from the repository root

Use Node 22.12 or later and the root pnpm lockfile. Initialize the content submodules and dependencies on a fresh checkout.

```sh
git submodule update --init --recursive
pnpm install --frozen-lockfile
node redesign/site.mjs check
node redesign/site.mjs dev --hostname 127.0.0.1 --port 3000
```

The launcher composes the shared sources and the files in `redesign/src` in a private directory. It replaces the old documentation routes with a single optional catch-all route. Edit the files in `redesign/src` directly. Development mirrors those changes into `.dev`. Restart after changing shared source, configuration, translations from the parent project or content revisions.

## Deploy

Merging into `preview` builds this frontend with `Preview.Dockerfile` and the generated Nginx routes. The production image still uses the original frontend.

```sh
node redesign/site.mjs build
node redesign/site.mjs start --hostname 127.0.0.1 --port 3000
```

Build in a separate checkout for each deployment. Keep that checkout, its dependencies, both content submodules and `redesign/.build` together at runtime. The server reads on-demand documents and articles through symlinks. Rebuilding in a running checkout replaces the active build. The existing environment variables and root production environment file supply optional services. When the CMS is unreachable at build time the use-cases page uses published articles tagged Use Cases or Scenarios.

Run `node redesign/nginx/render.mjs` to generate the port 80 server configuration for a local Next server on port 3000. Install all three files from `redesign/nginx/rendered` in the target Nginx instance's `/etc/nginx/conf.d` in place of the old site config. Run `nginx -t` before reloading. Use an upstream TLS terminator. To test on loopback, pass the two unprivileged ports as arguments, for example `node redesign/nginx/render.mjs 8080 3000`.

```sh
SITE_URL=http://127.0.0.1:8080 TEST_NGINX=1 node --test redesign/test.mjs redesign/fieldPoints.test.mjs
```

Omit TEST_NGINX for a direct Next server. The tests check pre-rendered metadata, heading hierarchy, translations, Markdown responses, search results and legacy redirects.

For local preview updates, set `MILVUS_BUILD_SLOT=blue` or `green` on both the build and start commands. Use the inactive slot and a different Next port. Check the new server before switching Nginx upstreams. The default build directory is unaffected.

## Browser checks and artwork

Run `SITE_URL=http://127.0.0.1:3000 node --test redesign/browser.test.mjs` against a running local server. Set `CHROMIUM_PATH` to use an existing Chromium binary. The tests exercise keyboard input, architecture controls, blog filters and mobile navigation.

The homepage uses the 13 translations in `src/site/homeCopy.ts`. The hero links to Cloud signup, the installation overview and three search guides. The page title combines the Milvus brand with the localized H1. Search metadata, social previews and the WebPage schema share this title. Keep the release version in the summary and SoftwareApplication schema. The three capabilities shown next to customer stories also supply the software feature list.

The managed Cloud offer must match the signup destination. Simplified Chinese links to the [China site](https://docs.zilliz.com.cn/docs/free-trials). Other locales link to the [international site](https://docs.zilliz.com/docs/register-with-zilliz-cloud). Check each site’s work email requirements, currency and trial period when updating the offer.

The homepage announcement bar reads `headlines` from `src/blogs/homepage/index.json` at build time. Matching links in `src/blogs/localization/homepage/{lang}/index.json` supply translated labels and tags. Removing an event from the main feed retires it in all languages on the next build. The Zilliz Cloud offer always appears first, followed by active events in feed order and the release link. Items rotate every eight seconds unless the visitor prefers reduced motion, hovers over the bar or focuses a link or control.

The `#benchmarks` table is a local snapshot of the [VectorDBBench vector search leaderboard](https://zilliz.com/vdbbench-leaderboard?dataset=vectorSearch). To refresh it, use the $1,000 monthly budget table for Cohere 1M and 10M. For each system, take the highest-QPS row and copy its configuration, P99 and recall together into `src/site/Benchmark.tsx`. Update the snapshot date and the expected values in `browser.test.mjs`. Keep hosted results labeled with the service name. The display rounds QPS to whole queries, P99 to tenths of a millisecond and recall to hundredths of a percent. The signup link records the selected dataset in `utm_content` for direct visits and in `entry_button` for all visits, so incoming campaign parameters keep their original meaning.

The API reference language selector uses a cached index of the published SDK and REST paths. It prefers the current version and an exact operation name, then tries the corresponding synchronous or asynchronous method. The menu marks version changes and links to the target overview when a unique match is unavailable. The two upstream page integrations are checked in `site.mjs` when preparing the private build.

The three links in `#demos` open the hosted Milvus demos. Their illustrations are static, and the external apps only load on click.

The architecture diagram illustrates how each node pool can scale independently. Adding nodes changes the illustration locally. At four nodes, the control resets its pool to the initial size. The diagram shows shared object storage and external lake data. The customer stories link to the corresponding Zilliz case studies. The performance table sits directly before the managed Milvus offer.

The centered hero uses a static WebP point cloud with short edges between neighboring nodes. The browser selects portrait artwork through 540 CSS pixels, tablet artwork through 1024 pixels and one of two landscape resolutions on larger screens. An SVG overlay traces a greedy walk on a five-neighbor graph, then highlights the five closest indexed points by exact screen distance. This is an illustration of graph search. It runs entirely in the browser. Idle queries alternate sides on screens at least 741 pixels wide with a fine, hover-capable pointer. Moving the pointer clears stale paths and starts a fresh query once it settles. Touch input never starts a pointer query. Leaving the hero or hiding the tab cancels the demo. Reduced motion skips the demo and shows results immediately on hover. The exposed background links to localized Cloud signup and has its own campaign name.

The image generator and overlay share the deterministic coordinates in `src/site/fieldPoints.mjs`. Run `node --test redesign/fieldPoints.test.mjs` from the repository root to check the nearest-neighbor search. After changing the star layout or palette, run `node redesign/scripts/render-field.mjs` and include the regenerated WebP files. This offline step uses the same Chromium and `CHROMIUM_PATH` setting as the browser tests.

## Content and languages

- The language registry in `src/i18n/routes.ts` keeps English unprefixed, marketing and blog pages under `/{lang}`, and docs under `/docs/{lang}/{version?}`. Version and translation availability constrain the language switcher.
- The shared article and documentation SEO helpers decide which translations are distinct. An English fallback keeps its readable localized URL and points crawlers to the English canonical. Only self-canonical articles publish BlogPosting data.
- The build regenerates content dates, llms.txt, llms-full.txt, robots.txt and sitemaps. The proxy passes through Accept and Vary for Markdown-capable routes. The historical redirects and retired content rules come from the root Nginx config.
