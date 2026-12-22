const shared = require('../../sitemap.config.js');

// next-sitemap invokes the shared callbacks with the staged project as cwd.
// Blog lists have their own localized UI. Bootcamp has just two source texts.
module.exports = {
  ...shared,
  autoLastmod: false,
  transform(config, path) {
    if (/^\/(?!zh\/)[a-z-]+\/bootcamp$/.test(path)) return null;
    if (/^\/[a-z-]+\/blog$/.test(path)) {
      return { loc: path, changefreq: 'weekly', priority: 0.7 };
    }
    return shared.transform(config, path);
  },
};
