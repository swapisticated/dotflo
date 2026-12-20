module.exports = {
  presets: ['module:@react-native/babel-preset'],
  // reanimated 4 runs its animations through worklets; this plugin must come last
  plugins: ['react-native-worklets/plugin'],
};
