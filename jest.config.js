module.exports = {
  preset: 'jest-expo',
  testPathIgnorePatterns: ['/node_modules/', '/design/', '/android/', '/refs/'],
  modulePathIgnorePatterns: ['<rootDir>/refs/'],
  setupFiles: ['./jest.setup.js'],
};
