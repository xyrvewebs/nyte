import { test, expect } from "@playwright/test";

test.describe("on-the-town demo flow", () => {
  test("browse page lists all three sample items", async ({ page }) => {
    await page.goto("/on-the-town");
    await expect(page.getByRole("heading", { name: "Build a night, your way." })).toBeVisible();
    await expect(page.getByText("Diamond Rooftop Soirée")).toBeVisible();
    await expect(page.getByText("Noir & Gold Lounge")).toBeVisible();
    await expect(page.getByText("NYTE Signature Gold Flask")).toBeVisible();
  });

  test("expandable card opens via keyboard and closes on Escape", async ({ page }) => {
    await page.goto("/on-the-town");

    const card = page.getByRole("button", { name: "Diamond Rooftop Soirée" });
    await card.focus();
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
  });

  test("selecting all three updates the package bar and cart", async ({ page }) => {
    await page.goto("/on-the-town");

    const addButtons = page.getByRole("button", { name: "Add to package" });
    await expect(addButtons).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      await addButtons.nth(0).click();
    }

    await expect(page.getByText("3 items selected")).toBeVisible();
    await expect(page.getByText("$415.00")).toBeVisible();

    await page.getByRole("link", { name: "Build my package" }).click();
    await expect(page).toHaveURL(/\/on-the-town\/cart$/);
    await expect(page.getByRole("heading", { name: "Your package" })).toBeVisible();
    await expect(page.getByText("Diamond Rooftop Soirée")).toBeVisible();
    await expect(page.getByText("Noir & Gold Lounge")).toBeVisible();
    await expect(page.getByText("NYTE Signature Gold Flask")).toBeVisible();
    await expect(page.getByText("$415.00")).toBeVisible();
  });

  test("upsell offers the product add-on when it isn't already selected", async ({ page }) => {
    await page.goto("/on-the-town");

    // Select only the event and store — not the product.
    const addButtons = page.getByRole("button", { name: "Add to package" });
    await addButtons.nth(0).click();
    await addButtons.nth(0).click();

    await page.getByRole("link", { name: "Build my package" }).click();
    await expect(page).toHaveURL(/\/on-the-town\/cart$/);

    await expect(page.getByText(/Add.*NYTE Signature Gold Flask.*additional/)).toBeVisible();
    await page.getByRole("button", { name: "Add for $25" }).click();

    await expect(page.getByText("Promo")).toBeVisible();
    await expect(page.getByText("$45.00")).toHaveCount(0); // promo price, not catalog price
  });

  test("remove clears an item and empty cart shows the empty state", async ({ page }) => {
    await page.goto("/on-the-town");
    await page.getByRole("button", { name: "Add to package" }).first().click();
    await page.getByRole("link", { name: "Build my package" }).click();

    await page.getByRole("button", { name: "Remove" }).first().click();
    await expect(page.getByText("Your package is empty")).toBeVisible();
    await expect(page.getByRole("link", { name: "Start browsing" })).toBeVisible();
  });

  test("cart's yes/no gate leads to checkout, which completes and resets", async ({ page }) => {
    await page.goto("/on-the-town");
    const addButtons = page.getByRole("button", { name: "Add to package" });
    for (let i = 0; i < 3; i++) await addButtons.nth(0).click();
    await page.getByRole("link", { name: "Build my package" }).click();

    await page.getByRole("button", { name: "Proceed to checkout" }).click();
    await expect(page.getByText("This is a demo")).toBeVisible();

    // "No" stays on the cart, editing still available.
    await page.getByRole("button", { name: "No, keep editing" }).click();
    await expect(page.getByRole("button", { name: "Proceed to checkout" })).toBeVisible();

    await page.getByRole("button", { name: "Proceed to checkout" }).click();
    await page.getByRole("button", { name: "Yes, proceed" }).click();
    await expect(page).toHaveURL(/\/on-the-town\/checkout$/, { timeout: 10_000 });

    await expect(page.getByRole("heading", { name: "Checkout", exact: true })).toBeVisible();
    await expect(page.getByText("Package details")).toBeVisible();
    await expect(page.getByText("$415.00")).toBeVisible();

    await page.getByRole("button", { name: "Complete demo checkout" }).click();
    await expect(page.getByRole("heading", { name: "Package confirmed" })).toBeVisible();
    await expect(page.getByText("no payment was processed")).toBeVisible();

    await page.getByRole("link", { name: "Start a new package" }).click();
    await expect(page).toHaveURL(/\/on-the-town$/);
    await expect(page.getByRole("button", { name: "Add to package" })).toHaveCount(3);
  });

  test("checkout page reached directly with an empty package shows a fallback", async ({ page }) => {
    await page.goto("/on-the-town/checkout");
    await expect(page.getByText("Nothing to check out yet")).toBeVisible();
  });
});
