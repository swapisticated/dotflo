module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: ['design/', 'android/', 'ios/', 'node_modules/', 'refs/'],
  rules: {
    // sizes and colours come from the theme and the screen scale, so styles are computed inline
    'react-native/no-inline-styles': 'off',
  },
};
