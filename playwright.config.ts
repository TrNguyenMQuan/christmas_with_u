import { defineConfig, devices } from '@playwright/test';

// Mặc định chạy trên prototype. APP=1 chạy trên bản build của app thật.
const app = !!process.env.APP;
const port = app ? 4173 : 5173;
const camera = {
  // CHROMIUM_PATH: dùng Chromium có sẵn khi máy không tải được trình duyệt của Playwright
  launchOptions: { executablePath: process.env.CHROMIUM_PATH, args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] },
};

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45_000,
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  webServer: {
    command: app ? 'npm run build && npm run preview' : 'npm run proto',
    port,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'laptop', use: { ...devices['Desktop Chrome'], ...camera } },
    { name: 'dien-thoai', use: { ...devices['Pixel 7'], ...camera } },
  ],
});
