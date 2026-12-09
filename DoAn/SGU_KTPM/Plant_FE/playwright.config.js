import { defineConfig } from '@playwright/test';

// E2E test không cần DB thật: test chặn toàn bộ API bằng Playwright route
// và chỉ kiểm tra tương tác UI + payload gửi đi + header + route.
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30000,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry'
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    env: { VITE_API_URL: 'http://localhost:3000/api' }
  }
});
