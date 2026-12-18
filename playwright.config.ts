import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results",
  use: { baseURL: `http://localhost:${PORT}`, channel: "chrome" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 120_000,
    // A placeholder so the plain-English box is switched on. Tests mock /api/intake, so it is never sent anywhere.
    // Empty Supabase settings win over .env.local (Next only fills in unset variables), so tests save to the
    // local folder and never write to a real database.
    env: {
      AI_API_KEY: "e2e-placeholder-not-a-real-key",
      AI_PROVIDER: "anthropic",
      LOCAL_DATA_DIR: "test-results/e2e-data",
      SUPABASE_URL: "",
      SUPABASE_SECRET_KEY: "",
    },
  },
});
