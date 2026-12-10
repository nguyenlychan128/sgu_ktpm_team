module.exports = {
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/__tests__/setup.js'],
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'controllers/**/*.js',
    'routes/**/*.js',
    'middleware/**/*.js',
    'utils/productQuery.js',
    'utils/order.js',
    '!**/node_modules/**'
  ],
  testMatch: [
    '**/__tests__/**/*.test.js'
  ],
  verbose: true,
  testTimeout: 10000,
  // Ratchet sau phase bổ sung: đo ~77.81 stmts / 88.33 branches / 77.41 funcs.
  // Threshold đặt thấp hơn một chút để chặn regression, không phải đo trần.
  coverageThreshold: {
    global: {
      statements: 76,
      branches: 86,
      functions: 76,
      lines: 76
    }
  }
};
