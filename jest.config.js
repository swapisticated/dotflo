module.exports = {
  preset: 'jest-expo',
  testPathIgnorePatterns: ['/node_modules/', '/design/', '/android/'],
  setupFiles: ['./jest.setup.js'],
};
