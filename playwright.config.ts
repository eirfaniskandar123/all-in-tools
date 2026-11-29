import { defineConfig, devices } from "@playwright/test";

/** Browser tests run against the production build: `npm run build`, then `npm run test:e2e`. */
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://localhost:3100", trace: "retain-on-failure" },
  // Set PW_CHANNEL=chrome to use an installed Google Chrome instead of downloading Playwright's browser.
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 1000 }, channel: process.env.PW_CHANNEL || undefined },
    },
  ],
  webServer: { command: "npm run start -- -p 3100", url: "http://localhost:3100", reuseExistingServer: !process.env.CI, timeout: 120_000 },
});
