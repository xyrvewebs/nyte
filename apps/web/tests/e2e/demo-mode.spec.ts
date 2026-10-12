import { test, expect, type Page } from "@playwright/test";

// Demo mode exists precisely so these gated dashboards can be browsed with
// zero Supabase — unlike everything else behind requireSession()/requireRole()
// this session, it's fully click-testable.

async function enterDemo(page: Page, role: "member" | "vendor" | "admin") {
  await page.goto(`/api/demo?role=${role}`);
}

test.describe("demo mode entry/exit", () => {
  test("sign-in page offers all three demo roles", async ({ page }) => {
    await page.goto("/sign-in");
    await expect(page.getByRole("link", { name: "View as Member" })).toBeVisible();
    await expect(page.getByRole("link", { name: "View as Vendor" })).toBeVisible();
    await expect(page.getByRole("link", { name: "View as Admin" })).toBeVisible();
  });

  test("an invalid role redirects to sign-in instead of setting a cookie", async ({ page }) => {
    await page.goto("/api/demo?role=nonsense");
    await expect(page).toHaveURL(/\/sign-in$/);
  });

  test("exit clears the cookie and re-gates the dashboards", async ({ page }) => {
    await enterDemo(page, "member");
    await expect(page).toHaveURL(/\/account$/);

    await page.getByRole("link", { name: "Demo mode · Exit" }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.goto("/account");
    await expect(page).toHaveURL(/\/sign-in\?next=%2Faccount/);
  });
});

test.describe("demo mode — member", () => {
  test.beforeEach(async ({ page }) => {
    await enterDemo(page, "member");
  });

  test("account hub renders fixture data with the demo badge", async ({ page }) => {
    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByText("Demo mode · Exit")).toBeVisible();
    await expect(page.getByText("Alex Rivera")).toBeVisible();
    await expect(page.getByText(/3,120/).first()).toBeVisible();
  });

  for (const path of [
    "/account/shop",
    "/account/rewards",
    "/account/activity",
    "/account/book",
    "/account/bookings",
    "/account/cart",
    "/account/concierge",
    "/account/deals",
    "/account/gifts",
    "/account/orders",
    "/account/settings",
  ]) {
    test(`${path} renders without erroring`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("body")).not.toContainText("Application error");
    });
  }

  test("order detail page resolves a fixture order", async ({ page }) => {
    await page.goto("/account/orders");
    await page.getByRole("link").filter({ hasText: "The Aerie Rooftop" }).first().click();
    await expect(page).toHaveURL(/\/account\/orders\/demo-order-/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("clicking a store from the shop grid loads its store page", async ({ page }) => {
    await page.goto("/account/shop");
    await page.getByRole("link").filter({ hasText: "The Aerie Rooftop" }).first().click();
    await expect(page).toHaveURL(/\/account\/shop\/demo-venue-aerie/);
    await expect(page.getByRole("heading", { name: "The Aerie Rooftop" })).toBeVisible();
    await expect(page.getByText("VIP Entry")).toBeVisible();
  });

  test("store page lists live deals only, with fine print", async ({ page }) => {
    await page.goto("/account/shop/demo-venue-aerie");
    await expect(page.getByRole("heading", { name: "Deals" })).toBeVisible();
    await expect(page.getByText(/Skyline Sunset Hour/)).toBeVisible();
    await expect(page.getByText("42% off")).toBeVisible();
    // demo-deal-2 is paused — members must not see it.
    await expect(page.getByText(/Rooftop booth for 4/)).toHaveCount(0);

    await page.getByText("Fine print").click();
    await expect(page.getByText("Ages 21+ only.")).toBeVisible();
    await expect(page.getByText("Not valid on Dec 31, 2026.")).toBeVisible();
  });

  test("store page shows the gallery and external images aren't blocked by CSP", async ({ page }) => {
    const blocked: string[] = [];
    page.on("console", (msg) => {
      if (/img-src/.test(msg.text())) blocked.push(msg.text());
    });
    await page.goto("/account/shop/demo-venue-aerie");
    await expect(page.getByAltText(/The Aerie Rooftop photo \d/)).toHaveCount(2);
    expect(blocked, blocked.join("\n")).toEqual([]);
  });

  test("claiming a deal shows the demo notice instead of calling the API", async ({ page }) => {
    await page.goto("/account/shop/demo-venue-aerie");
    await page.getByRole("button", { name: "Claim deal" }).click();
    await expect(page.getByText("Demo mode — not wired to a backend.")).toBeVisible();
  });

  test("my deals shows a QR for live claims and history for used ones", async ({ page }) => {
    await page.getByRole("link", { name: "My deals" }).first().click();
    await expect(page).toHaveURL(/\/account\/deals$/);
    await expect(page.getByAltText(/Deal QR code/)).toHaveCount(1);
    await expect(page.getByText("Used Sep 26, 2026")).toBeVisible();
  });

  test("add-to-cart shows the demo notice instead of calling the API", async ({ page }) => {
    await page.goto("/account/shop/demo-venue-aerie");
    await page.getByRole("button", { name: "Add to cart" }).first().click();
    await expect(page.getByText("Demo mode — not wired to a backend.")).toBeVisible();
  });

  test("shop search resolves locally instead of hanging on the dead RPC", async ({ page }) => {
    await page.goto("/account/shop");
    await page.getByPlaceholder(/search/i).first().fill("aerie");
    await expect(page.getByRole("link", { name: /The Aerie Rooftop/ }).first()).toBeVisible({
      timeout: 5_000,
    });
  });

  test("gift links out of the dashboard resolve instead of 404ing", async ({ page }) => {
    await page.goto("/account/gifts");
    await page.getByRole("link", { name: "View gift page" }).first().click();
    await expect(page).toHaveURL(/\/g\/demo-gift-/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("the gift creation page loads its venue list", async ({ page }) => {
    const response = await page.goto("/gifting/new");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { name: "Give a night out" })).toBeVisible();
    // Venues populate a <select>, whose <option>s Playwright treats as hidden.
    await expect(
      page.locator("select option", { hasText: "The Aerie Rooftop" })
    ).toHaveCount(1);
  });

  test("onboarding redirects rather than hanging on a profile lookup", async ({ page }) => {
    await page.goto("/account/onboarding");
    await expect(page).toHaveURL(/\/account$/);
  });
});

test.describe("demo mode — public pages reachable from the dashboards", () => {
  test("a public order page renders fixture items", async ({ page }) => {
    await enterDemo(page, "member");
    const response = await page.goto("/o/demo-order-1");
    expect(response?.status()).toBe(200);
    await expect(page.getByText("VIP Entry")).toBeVisible();
  });

  test("a vendor staff invite renders instead of 404ing", async ({ page }) => {
    await enterDemo(page, "vendor");
    const response = await page.goto("/vendor/staff/accept/demo-token");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("The Aerie Rooftop");
  });

  test("membership tiers still list benefits with the backend down", async ({ page }) => {
    const response = await page.goto("/membership");
    expect(response?.status()).toBe(200);
    await expect(page.getByText(/NYTECoin/i).first()).toBeVisible();
  });
});

test.describe("demo mode — write guard", () => {
  test("every mutating API route answers with the demo notice, not a hang", async ({
    page,
    request,
  }) => {
    await enterDemo(page, "member");
    const cookies = await page.context().cookies();
    const cookieHeader = cookies.map((c) => `${c.name}=${c.value}`).join("; ");

    for (const path of ["/api/checkout", "/api/bookings", "/api/create-gift"]) {
      const res = await request.post(path, {
        headers: { "Content-Type": "application/json", Cookie: cookieHeader },
        data: {},
      });
      expect(res.status(), `${path} should be answered, not hang`).toBe(400);
      expect((await res.json()).error).toContain("Demo mode");
    }
  });
});

test.describe("demo mode — vendor", () => {
  test("vendor dashboard renders every panel with fixture data", async ({ page }) => {
    await enterDemo(page, "vendor");
    await expect(page).toHaveURL(/\/vendor$/);
    await expect(page.getByRole("textbox", { name: "Venue name" })).toHaveValue("The Aerie Rooftop");
    await expect(page.getByText("Scan to redeem")).toBeVisible();

    // Analytics fetches via /api/vendor-analytics client-side — wait for it.
    await expect(page.getByText("128", { exact: true })).toBeVisible({ timeout: 10_000 });
  });

  test("profile shows business identity fields", async ({ page }) => {
    await enterDemo(page, "vendor");
    await expect(page.getByRole("textbox", { name: "Legal business name" })).toHaveValue(
      "Aerie Hospitality LLC"
    );
    await expect(page.getByRole("textbox", { name: "Customer support phone" })).toHaveValue(
      "+12125550142"
    );
  });

  test("image uploads are checked against the creative-asset spec", async ({ page }) => {
    await enterDemo(page, "vendor");

    // Real encoded images, drawn on a canvas, so the uploader's decode runs for real.
    async function makeImage(w: number, h: number, type: "image/png" | "image/jpeg", transparent: boolean) {
      const dataUrl = await page.evaluate(
        ({ w, h, type, transparent }) => {
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          const ctx = c.getContext("2d")!;
          ctx.fillStyle = "#C9A227";
          if (transparent) ctx.fillRect(w / 4, h / 4, w / 2, h / 2);
          else ctx.fillRect(0, 0, w, h);
          return c.toDataURL(type);
        },
        { w, h, type, transparent }
      );
      const ext = type === "image/png" ? "png" : "jpg";
      return { name: `test-${w}x${h}.${ext}`, mimeType: type, buffer: Buffer.from(dataUrl.split(",")[1], "base64") };
    }
    const input = (label: RegExp) => page.locator("label", { hasText: label }).locator('input[type="file"]');

    await input(/Add logo/).setInputFiles(await makeImage(100, 100, "image/png", true));
    await expect(page.getByText(/Logo must be at least 512×512px \(this one is 100×100px\)/)).toBeVisible();

    await input(/Add logo/).setInputFiles(await makeImage(512, 512, "image/png", false));
    await expect(page.getByText(/Logo needs a transparent background/)).toBeVisible();

    await input(/Replace hero/).setInputFiles(await makeImage(2400, 1800, "image/jpeg", false));
    await expect(page.getByText(/Hero image must be 16:9 landscape/)).toBeVisible();

    // A valid image passes every check and only then hits the demo guard.
    await input(/Replace hero/).setInputFiles(await makeImage(1920, 1080, "image/jpeg", false));
    await expect(page.getByText("Demo mode — not wired to a backend.")).toBeVisible();
  });

  test("the QR scanner page is allowed to use the camera", async ({ page }) => {
    await enterDemo(page, "vendor");
    const response = await page.goto("/vendor/redeem");
    expect(response?.headers()["permissions-policy"]).toContain("camera=(self)");
  });

  test("deals panel lists deals and publishing hits the demo guard", async ({ page }) => {
    await enterDemo(page, "vendor");
    await expect(page.getByText(/Skyline Sunset Hour/)).toBeVisible();
    await expect(page.getByText("Paused")).toBeVisible();
    await expect(page.getByText(/59 of 200 claimed · 21 redeemed/)).toBeVisible();

    await page.getByRole("button", { name: "New deal" }).click();
    await page.getByRole("textbox", { name: "Headline" }).fill("Test deal");
    await page.getByRole("spinbutton", { name: "Regular price ($)" }).fill("100");
    await page.getByRole("spinbutton", { name: "NYTE deal price ($)" }).fill("50");
    await page.getByLabel("Ends on").fill("2027-12-31");
    await page.getByRole("button", { name: "Publish deal" }).click();
    await expect(page.getByText(/Demo mode/)).toBeVisible();
  });
});

test.describe("demo mode — admin", () => {
  test.beforeEach(async ({ page }) => {
    await enterDemo(page, "admin");
  });

  test("admin console lists pending and verified vendors", async ({ page }) => {
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByText("Nocturne Lounge")).toBeVisible();
    await expect(page.getByText("The Aerie Rooftop")).toBeVisible();
  });

  test("approve action shows the demo notice instead of calling the API", async ({ page }) => {
    await page.getByRole("button", { name: "Approve" }).first().click();
    await expect(page.getByText("Demo mode — not wired to a backend.")).toBeVisible();
  });

  for (const path of [
    "/admin/disputes",
    "/admin/entitlements",
    "/admin/leads",
    "/admin/refunds",
    "/admin/regions",
    "/admin/subscriptions",
  ]) {
    test(`${path} renders without erroring`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("body")).not.toContainText("Application error");
    });
  }
});
