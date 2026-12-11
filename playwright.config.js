import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
const executablePath =
  process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)
export default defineConfig({
  testMatch: '**/*.spec.js',
  use: { launchOptions: { executablePath } },
  webServer: [
    {
      command: 'npm run dev -- --port 3000 --strictPort',
      url: 'http://localhost:3000',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npm run preview -- --base=/satranc-akademi/ --port 4173 --strictPort',
      url: 'http://localhost:4173/satranc-akademi/',
      reuseExistingServer: !process.env.CI,
    },
  ],
})
