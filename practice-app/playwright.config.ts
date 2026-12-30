import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // The app keeps data in memory and tests reset it, so run one at a time.
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4321',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node server.js',
    url: 'http://localhost:4321/login.html',
    reuseExistingServer: !process.env.CI,
  },
});
