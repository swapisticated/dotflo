// https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// refs/ holds other people's projects for reading (git-ignored); metro must not pick up their files
config.resolver.blockList = [...[config.resolver.blockList ?? []].flat(), /\/refs\/.*/];

module.exports = config;
