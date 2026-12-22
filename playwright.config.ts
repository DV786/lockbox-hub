import { defineConfig, devices } from "@playwright/test";

// Not the dev port (5000), so a running `npm run dev` is never tested by mistake.
const PORT = 5100;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Tests run against a production build, because the strict CSP only applies there.
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    // Empty Gmail settings win over .env.local, so a test never sends real email. Links point at this server.
    env: { APP_URL: `http://localhost:${PORT}`, GMAIL_USER: "", GMAIL_APP_PASSWORD: "" },
    timeout: 180_000,
  },
});
