import { expect, test, type Page } from "@playwright/test";

// Needs the backend running with the demo catalog (V3). The newest product is «Camiseta oversize
// Asfalto»: black, white and gray, black being the first color with stock.

const productLinks = (page: Page) => page.getByRole("main").locator('a[href^="/producto/"]');

const photo = (page: Page) =>
  page.getByRole("main").getByRole("img", { name: /Camiseta oversize Asfalto/ });

test("the home page leads to a product page in one step", async ({ page }) => {
  await page.goto("/");
  await productLinks(page).first().click();

  await expect(page).toHaveURL("/producto/camiseta-oversize-asfalto");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Camiseta oversize Asfalto");
  await expect(main).toContainText("$69.900");
  await expect(main).toContainText("Camisetas y tops");
  await expect(main.getByRole("radio", { name: "Negro" })).toBeChecked();
  await expect(main.getByRole("radio", { name: "M", exact: true })).not.toBeChecked();
  await expect(photo(page)).toHaveAttribute("src", /asfalto-negro/);
});

test("choosing a color changes the photo and stays in the address after reloading", async ({
  page,
}) => {
  await page.goto("/producto/camiseta-oversize-asfalto");
  const gray = page.getByRole("main").getByRole("radio", { name: "Gris" });

  await gray.check();

  await expect(page).toHaveURL("/producto/camiseta-oversize-asfalto?color=gris");
  await expect(photo(page)).toHaveAttribute("src", /asfalto-gris/);

  await page.reload();

  await expect(gray).toBeChecked();
  await expect(photo(page)).toHaveAttribute("src", /asfalto-gris/);
});

test("a product that does not exist shows the not found page", async ({ page }) => {
  await page.goto("/producto/no-existe");

  await expect(
    page.getByRole("heading", { level: 1, name: "Página no encontrada" }),
  ).toBeVisible();
});

test("going back from a product keeps what «Ver más» loaded and the position", async ({ page }) => {
  await page.goto("/mujer");
  await page.getByRole("main").getByRole("link", { name: "Ver más" }).click();
  await expect(productLinks(page)).toHaveCount(18);

  const last = productLinks(page).last();
  await last.scrollIntoViewIfNeeded();
  const position = await page.evaluate(() => window.scrollY);
  await last.click();
  await expect(page).toHaveURL(/\/producto\//);
  await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();

  await page.goBack();

  await expect(page).toHaveURL("/mujer?pagina=2");
  await expect(productLinks(page)).toHaveCount(18);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(position - 50);
});
