import { defineConfig, devices } from '@playwright/test'

const isCI = Boolean(process.env.CI)

// A fixed port, separate from the dev server's 5173.
const PORT = 4173

// The only place that knows where the app is served. The trailing slash lets
// `page.goto('./')` resolve to the app under its sub-path.
const BASE_URL = `http://localhost:${PORT}/react-invoice-form/`

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: 0,
  reporter: isCI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: BASE_URL,
    // An English browser: the tests prove that the app still opens in Turkish.
    locale: 'en-US',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    // The production build, served on a fixed port. `--strictPort` makes it
    // fail instead of moving to another port when this one is taken.
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    url: BASE_URL,
    // Never test a server that is already running, which could be stale.
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
