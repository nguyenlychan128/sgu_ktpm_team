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
      // Sprint 1 baseline (2/40/17/2) đã được nâng ở Sprint 2-3; hiện đo
      // ~32.68% stmts / 76.85% branches / 44.04% funcs. Threshold đặt thấp
      // hơn một chút để chặn regression, không phải đo trần.
      thresholds: {
        statements: 30,
        branches: 74,
        functions: 42,
        lines: 30
      }
    }
  }
});
