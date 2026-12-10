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
      // Ratchet sau phase bổ sung (Shop/Header component test): đo ~40.37
      // stmts / 79.28 branches / 48.42 funcs. Đặt thấp hơn một chút để chặn
      // regression, không phải đo trần.
      thresholds: {
        statements: 38,
        branches: 78,
        functions: 46,
        lines: 38
      }
    }
  }
});
