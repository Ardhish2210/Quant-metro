import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:43673/'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  use: { baseURL, browserName: 'chromium' },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 43673 --strictPort',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
})
