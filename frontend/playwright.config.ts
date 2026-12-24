import { defineConfig, devices } from "@playwright/test";

// Own port, so the tests never run against another app that happens to use 3000.
const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;

/**
 * Browser tests of the key journeys (specs/002-public-catalog, research.md D3). The frontend is
 * built and started here; the backend must be running separately.
 */
export default defineConfig({
  testDir: "./e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: BASE_URL, locale: "es-CO", trace: "retain-on-failure" },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    // RNF-009 (specs/003-store-design, research.md D16): Safari's engine and Firefox too.
    { name: "mobile-safari", use: { ...devices["iPhone 14"] } },
    { name: "tablet-safari", use: { ...devices["iPad (gen 7)"] } },
    { name: "desktop-firefox", use: { ...devices["Desktop Firefox"] } },
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    env: { BACKEND_URL: process.env.BACKEND_URL ?? "http://localhost:8080" },
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
