module.exports = {
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/__tests__/setup.js'],
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'controllers/**/*.js',
    'routes/**/*.js',
    'middleware/**/*.js',
    'utils/productQuery.js',
    '!**/node_modules/**'
  ],
  testMatch: [
    '**/__tests__/**/*.test.js'
  ],
  verbose: true,
  testTimeout: 10000,
  // Sprint 1 baseline. These values are just below the current measured
  // coverage; raise them in each following sprint as models/utils and the
  // remaining controllers get real tests.
  coverageThreshold: {
    global: {
      statements: 40,
      branches: 45,
      functions: 25,
      lines: 40
    }
  }
};
