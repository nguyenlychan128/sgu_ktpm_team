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
  // Sprint 1 baseline đã được nâng ở Sprint 2-3. Số liệu hiện đo ~73% stmts;
  // threshold đặt thấp hơn một chút để chặn regression, không phải đo trần.
  coverageThreshold: {
    global: {
      statements: 70,
      branches: 78,
      functions: 65,
      lines: 70
    }
  }
};
