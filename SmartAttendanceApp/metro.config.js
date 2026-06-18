// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Force Metro to resolve @vladmandic/face-api to its ESM browser build
// instead of the default CJS Node.js build (which requires @tensorflow/tfjs-node)
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@vladmandic/face-api') {
    return {
      filePath: path.resolve(
        __dirname,
        'node_modules/@vladmandic/face-api/dist/face-api.esm.js'
      ),
      type: 'sourceFile',
    };
  }
  // Fallback to default resolver
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
