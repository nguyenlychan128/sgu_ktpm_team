import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Config tối giản cho Stryker: chỉ chạy test của CartContext (file đang mutate),
// tránh nhiễu từ test file khác khi Stryker chạy trong sandbox.
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/__tests__/setup.js',
    include: ['src/__tests__/CartContext.test.jsx'],
    exclude: ['node_modules/**', 'tests/e2e/**']
  }
});
