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
SITE_URL=http://127.0.0.1:8080 TEST_NGINX=1 node --test redesign/test.mjs redesign/fieldPacing.test.mjs
```

Omit TEST_NGINX for a direct Next server. The tests check pre-rendered metadata, heading hierarchy, translations, Markdown responses, search results and legacy redirects.

For local preview updates, set `MILVUS_BUILD_SLOT=blue` or `green` on both the build and start commands. Use the inactive slot and a different Next port. Check the new server before switching Nginx upstreams. The default build directory is unaffected.

## Browser checks and artwork

Run `SITE_URL=http://127.0.0.1:3000 node --test redesign/browser.test.mjs` against a running local server. Set `CHROMIUM_PATH` to use an existing Chromium binary. The tests exercise keyboard input, copied code, blog filters and mobile navigation.

The home page reuses the original site's localized headline, quickstart link (server section) and managed Milvus signup button. The introduction in `src/site/homeCopy.ts` describes fast vector search for generative AI applications. The page title and summary in `src/site/releaseCopy.ts` describe the product and the current release for search results, social previews and structured data.

The homepage announcement bar reads `headlines` from `src/blogs/homepage/index.json` at build time. Matching links in `src/blogs/localization/homepage/{lang}/index.json` supply translated labels and tags. Removing an event from the main feed retires it in all languages on the next build. The Zilliz Cloud offer always appears first, followed by active events in feed order and the release link. Items rotate every eight seconds unless the visitor prefers reduced motion, hovers over the bar or focuses a link or control.

The `#benchmarks` table is a local snapshot of the [VectorDBBench vector search leaderboard](https://zilliz.com/vdbbench-leaderboard?dataset=vectorSearch). To refresh it, use the $1,000 monthly budget table for Cohere 1M and 10M. For each system, take the highest-QPS row and copy its configuration, P99 and recall together into `src/site/Benchmark.tsx`. Update the snapshot date and the expected values in `browser.test.mjs`. Keep hosted results labeled with the service name. The display rounds QPS to whole queries, P99 to tenths of a millisecond and recall to hundredths of a percent. The signup link records the selected dataset in `utm_content` for direct visits and in `entry_button` for all visits, so incoming campaign parameters keep their original meaning.

The API reference language selector uses a cached index of the published SDK and REST paths. It prefers the current version and an exact operation name, then tries the corresponding synchronous or asynchronous method. The menu marks version changes and links to the target overview when a unique match is unavailable. The two upstream page integrations are checked in `site.mjs` when preparing the private build.

The three links in `#demos` open the hosted Milvus demos. Their illustrations are static, and the external apps only load on click.

The interactive demo in `#playground` uses a deterministic 96-point example. The browser calculates squared L2 distances locally. The equivalent Python example connects to a running Milvus Standalone server on port 19530 and upserts into the dedicated `milvus_search_lab` collection. Equal-distance neighbors can appear in a different order.

The Milvus 3.0 section uses the 13 translations in `src/site/releaseCopy.ts`. The six cards and the structured feature list share the order defined in `src/site/Inside.tsx`. The first five illustrations are schematic. The sparse search card shows the throughput range from the linked release article for SINDI versus MaxScore on four SPLADE datasets.

The examples describe separate workflows. External collections require Storage V3 and a refresh when the source changes. Search aggregation summarizes retained candidates. Adding BM25 to existing data requires Storage V3, an analyzer-enabled VARCHAR field and both schema and storage version compaction. Snapshots restore to a new collection in the same cluster. SINDI is the default for sparse inner product search. Check these claims and the version-specific copy when changing the docs series.

The hero uses a grayscale WebGL point cloud with 9,296 surface points. The shader fades the back face and areas where the projected points crowd together. A blue query particle follows the pointer to highlight nearby vectors while hovering over the illustration. It disappears when the pointer leaves and stays hidden on touchscreens. Click or tap anywhere on the illustration, or focus the link and press Enter, to open the localized Cloud signup page. The managed Milvus button previews a query on hover or keyboard focus. Each Cloud entry has a separate campaign name. The GPU fades links to a sample of 168 moving points by projected distance and orientation. This is a visual illustration. The interactive demo below the hero performs the actual nearest-neighbor search. The animation runs continuously while visible. Rendering stops when the tab or the illustration is out of view. Reduced motion, data saving and browsers without WebGL default to the static poster.

At viewport widths up to 800 CSS pixels, the poster uses only the 480 and 800 pixel sources. Playback targets 30 fps at rest and 60 fps during pointer movement or a tap wave. If the last 30 frames exceed their time budget by over 30%, the renderer samples alternate points and reduces each canvas dimension to 75%. It retries full detail after ten smooth windows, increasing the delay on repeated drops. Run `node --test redesign/fieldPacing.test.mjs` to check the timing logic without a browser.

Each WebP poster is rendered at its own resolution from the first WebGL frame. Static imports give each image a content hash so the browser fetches updated artwork. After changing the shape, particle size or colors in `src/site/fieldMotion.ts`, run `node redesign/scripts/render-field.mjs` before restarting development or building the site. This offline step requires Chromium with WebGL and uses the same `CHROMIUM_PATH` setting as the browser tests.

## Content and languages

- The language registry in `src/i18n/routes.ts` keeps English unprefixed, marketing and blog pages under `/{lang}`, and docs under `/docs/{lang}/{version?}`. Version and translation availability constrain the language switcher.
- The shared article and documentation SEO helpers decide which translations are distinct. An English fallback keeps its readable localized URL and points crawlers to the English canonical. Only self-canonical articles publish BlogPosting data.
- The build regenerates content dates, llms.txt, llms-full.txt, robots.txt and sitemaps. The proxy passes through Accept and Vary for Markdown-capable routes. The historical redirects and retired content rules come from the root Nginx config.
