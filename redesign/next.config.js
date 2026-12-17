const base = require('../../next.config.js');
const path = require('node:path');
const fs = require('node:fs');

module.exports = async () => {
  const config = await base();
  // The shared config fetches repository stats on a fresh build. Allow an offline build too.
  const stats = path.join(__dirname, 'global-stats.json');
  if (!fs.existsSync(stats)) fs.writeFileSync(stats, JSON.stringify({ milvusStars: 0, pipInstall: 0 }));
  return {
    ...config,
    // This deployment keeps both content repositories mounted at runtime.
    // Do not trace 60k external Markdown and metadata files per entry point.
    outputFileTracingRoot: __dirname,
    outputFileTracingExcludes: { 'next-server': ['**/src/docs/**', '**/src/blogs/**', '**/public/**'] },
    devIndicators: false,
    env: { NEXT_PUBLIC_MILVUS_STARS: String(require('./global-stats.json').milvusStars || 0) },
    allowedDevOrigins: ['p1.1984.pro', 'p2.1984.pro'],
    experimental: { ...config.experimental, cpus: 3 },
    webpack(config, { dev, isServer }) {
      config.resolve.alias['@'] = path.resolve(__dirname, 'src');
      // Share the original site's stylesheet as an external, page-level CSS import.
      config.resolve.alias['@milvus/docsStyle.css'] = path.resolve(__dirname, '../../src/styles/docsStyle.css');
      if (!dev && !isServer) {
        // Inkeep's shadow DOM helper imports react-dom/server. Next's framework
        // group otherwise pulls both browser renderers into every entry point.
        config.optimization.splitChunks.cacheGroups.browserServerRenderer = {
          test: /[\\/]react-dom[\\/](?:cjs[\\/]react-dom-)?server(?:-legacy)?\.browser(?:\.production)?\.js$/,
          name: 'browser-server-renderer',
          chunks: 'all',
          priority: 50,
          enforce: true,
        };
      }
      return config;
    },
  };
};
