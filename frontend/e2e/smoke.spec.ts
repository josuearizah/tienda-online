import { expect, test } from "@playwright/test";

test("the home page loads with the demo notice", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByText("Tienda de demostración: no se hacen envíos ni cobros reales."),
  ).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
