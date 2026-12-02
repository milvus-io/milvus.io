module.exports = {
  hooks: {
    readPackage(manifest) {
      // Inkeep uses the chat client without the SDK's optional Zod 3 helpers.
      // Keep DocSearch's Zod 4 separate from this pinned Inkeep dependency.
      if (manifest.name === 'openai' && manifest.version === '4.78.1') {
        delete manifest.peerDependencies?.zod;
        delete manifest.peerDependenciesMeta?.zod;
      }
      return manifest;
    },
  },
};
