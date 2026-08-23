import { defineConfig, devices } from "@playwright/test";

// Covers only pages/flows that work without Supabase (see CLAUDE.md) — the
// static demo (/on-the-town) and public marketing pages. Anything behind
// requireSession()/middleware (/account, /vendor, /admin) needs a live
// Supabase project to test and isn't covered here.
export default defineConfig({
  testDir: "./tests/e2e",
  // Serial, single worker: this runs against a single `next dev` process
  // (on-demand per-route compilation, not a prebuilt server), and every
  // Supabase-touching page currently pays real network-timeout latency
  // with the project disconnected — parallel workers hammering it at once
  // was enough to destabilize the dev server itself in practice.
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3100",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    // A prebuilt server rather than `next dev` — dev mode's on-demand
    // per-route compilation caused real instability under a sustained
    // test run in this environment; a production server serves every
    // route from the same compiled output, no first-hit stalls.
    command: "npx next build && npx next start -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
