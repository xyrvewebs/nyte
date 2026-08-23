import { test, expect } from "@playwright/test";

// Every public marketing route should load without a redirect or crash, even
// with Supabase unreachable (getSessionUserFast/withTimeout exist precisely
// so these degrade gracefully instead of hanging or 500ing). Anything behind
// requireSession() (/account, /vendor, /admin) is out of scope here.
const PUBLIC_PAGES: Array<{ path: string; heading: string }> = [
  { path: "/", heading: "night out." },
  { path: "/membership", heading: "One membership. Every night, taken care of." },
  { path: "/how-it-works", heading: "From sign-up to last call." },
  { path: "/gifting", heading: "Pool a night out. They never see the bill." },
  { path: "/nytecoin", heading: "Earn the night, never buy it." },
  { path: "/concierge", heading: "Your own concierge, on call." },
];

for (const { path, heading } of PUBLIC_PAGES) {
  test(`${path} loads publicly and shows its hero`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { name: heading, exact: false })).toBeVisible();
  });
}

test("gifting's actual creation flow still requires a session", async ({ page }) => {
  await page.goto("/gifting/new");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fgifting%2Fnew/);
});

test("header Partners link resolves to a real page, not a 404", async ({ page }) => {
  await page.goto("/");
  await page.locator("header").getByRole("link", { name: "Partners" }).click();
  await expect(page).toHaveURL(/\/partners$/);
  await expect(page.getByText("404")).toHaveCount(0);
});
