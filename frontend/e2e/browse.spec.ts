import { expect, test, type Page } from "@playwright/test";

// Needs the backend running with the demo catalog (V3): 16 products for men and 18 for women,
// counting the unisex ones.

const productLinks = (page: Page) => page.getByRole("main").locator('a[href^="/producto/"]');

test("the home page leads to both sections and shows the 8 newest products", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main");

  await expect(main.getByRole("link", { name: "Hombre" })).toHaveAttribute("href", "/hombre");
  await expect(main.getByRole("link", { name: "Mujer" })).toHaveAttribute("href", "/mujer");

  // «Recién llegado» (RF-006 of spec 003 replaces the 4 of spec 002).
  const newest = main.getByRole("region", { name: "Recién llegado" }).locator('a[href^="/producto/"]');
  await expect(newest).toHaveCount(8);
  await expect(newest.first()).toContainText("Camiseta oversize Asfalto");
  await expect(newest.filter({ hasText: "Gorra Cumbre" })).toHaveCount(1);
});

for (const section of [
  { name: "Hombre", path: "/hombre", total: 16 },
  { name: "Mujer", path: "/mujer", total: 18 },
]) {
  test(`${section.name} shows 12 products and «Ver más» adds the rest`, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("main").getByRole("link", { name: section.name }).click();

    await expect(page).toHaveURL(section.path);
    await expect(page.getByRole("heading", { level: 1, name: section.name })).toBeVisible();
    await expect(productLinks(page)).toHaveCount(12);

    const more = page.getByRole("main").getByRole("button", { name: "Ver más" }).or(
      page.getByRole("main").getByRole("link", { name: "Ver más" }),
    );
    await more.click();

    await expect(productLinks(page)).toHaveCount(section.total);
    await expect(page).toHaveURL(`${section.path}?pagina=2`);
    await expect(more).toHaveCount(0);
  });
}
