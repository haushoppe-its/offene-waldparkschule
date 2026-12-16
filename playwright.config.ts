// Tests im echten Browser gegen die gebaute Seite (dist/, über astro preview). Erst `npm run build`.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://127.0.0.1:4303', ...devices['Desktop Chrome'] },
  webServer: { command: './node_modules/.bin/astro preview --ignore-lock --port 4303 --host 127.0.0.1', url: 'http://127.0.0.1:4303', reuseExistingServer: !process.env.CI },
});
