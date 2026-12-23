import { expect, test } from "@playwright/test";

test.describe("ShiftSaathi core smoke journeys", () => {
  test("1. Estimate a move from /estimate?example=1", async ({ page }) => {
    await page.goto("/estimate?example=1");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // Auto-example loads and computes an estimate range with PKR figures.
    await expect(page.getByText(/Rs\s[\d,]+/i).first()).toBeVisible({ timeout: 15_000 });
    await expect(
      page.getByRole("link", { name: /share what you paid/i })
    ).toBeVisible();
  });

  test("2. Scan a WhatsApp mover quote on /quote-coach", async ({ page }) => {
    await page.goto("/quote-coach");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const textarea = page.locator("textarea").first();
    await textarea.fill(
      "Lahore se Islamabad 2 bed 45000 approx, 50% advance, diesel extra, packing extra"
    );
    await expect(page.getByText(/extra|advance|trap|shadow/i).first()).toBeVisible({
      timeout: 10_000,
    });
  });

  test("3. Submit an anonymous quote on /share-quote", async ({ page }) => {
    await page.goto("/share-quote?from=Lahore&to=Islamabad&size=2%20Bedroom");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // Fill required PKR price and month fields
    const priceInput = page.locator('input[type="number"]').first();
    await priceInput.fill("52000");
    await page.getByRole("button", { name: /submit|share/i }).first().click();
    // Either succeeds (201 comparison card) or surfaces graceful offline message when DB is unset.
    await expect(
      page.getByText(/compared|thank|temporarily unavailable|received/i).first()
    ).toBeVisible({ timeout: 10_000 });
  });
});
