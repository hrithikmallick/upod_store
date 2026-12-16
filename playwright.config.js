import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.E2E_BASE_URL || 'http://127.0.0.1:8788';

export default defineConfig({
  testDir: 'e2e',
  // One at a time: the API allows about ten orders and ten sign-ins a minute from one address.
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Starts the store Worker unless one is already running. The API Worker must be running on port 8787.
  webServer: process.env.E2E_BASE_URL ? undefined : {
    command: 'npm run build && npx wrangler dev --port 8788 --ip 127.0.0.1',
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
