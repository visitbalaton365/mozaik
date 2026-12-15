import { defineConfig } from '@playwright/test'
const baseURL = new URL(process.env.MOZAIK_BASE_PATH || '/', 'http://127.0.0.1:4173').href
export default defineConfig({
  testDir: 'tests',
  workers: 1,
  use: {
    baseURL,
    locale: 'hu-HU',
    timezoneId: 'Europe/Budapest',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
  },
})
