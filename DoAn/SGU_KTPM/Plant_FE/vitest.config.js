import { defineConfig, configDefaults } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    // E2E (Playwright) nằm ở tests/e2e, không chạy bằng Vitest
    exclude: [...configDefaults.exclude, 'tests/e2e/**'],
    setupFiles: './src/__tests__/setup.js',
    reporters: ['verbose'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/__tests__/',
        '*.config.js',
        'dist/'
      ],
      // Sprint 1 baseline: only CartContext is unit-tested so far, hence the
      // low global floor (CartContext itself is at ~96% statements).
      // Raise these numbers as component/E2E tests are added in Sprint 2-3.
      thresholds: {
        statements: 2,
        branches: 40,
        functions: 17,
        lines: 2
      }
    }
  }
});
