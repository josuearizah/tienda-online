import { expect, test } from "@playwright/test";

test("the home page loads with the demo notice", async ({ page }) => {
  await page.goto("/");

  // The footer says it too; this is the notice that stays on top.
  await expect(page.getByRole("complementary", { name: "Aviso de tienda de demostración" })).toContainText(
    "Tienda de demostración: no se hacen envíos ni cobros reales.",
  );
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("every page carries the RG4L Urban brand and its header", async ({ page }) => {
  for (const path of ["/", "/no-existe"]) {
    await page.goto(path);

    await expect(page).toHaveTitle(/RG4L Urban/);
    await expect(page.getByRole("banner").getByRole("link", { name: "RG4L Urban" })).toBeVisible();
    await expect(page.getByText("TiendaOnline")).toHaveCount(0);
  }
});

test("/estado shows the system status indicator", async ({ page }) => {
  await page.goto("/estado");

  await expect(page.getByRole("heading", { level: 1, name: "Estado de la tienda" })).toBeVisible();
  await expect(page.getByRole("status")).not.toHaveText("Comprobando…", { timeout: 80_000 });
  await expect(page.getByRole("button", { name: "Volver a comprobar" })).toBeVisible();
});
