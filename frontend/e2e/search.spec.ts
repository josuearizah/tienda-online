import { expect, test, type Page } from "@playwright/test";

// Needs the backend running with the demo catalog (V3): «Pantalón cargo Distrito» is for men
// ($149.900) and «Pantalón cargo Parque» for women ($144.900).

const productLinks = (page: Page) => page.getByRole("main").locator('a[href^="/producto/"]');

/** Opens the header search, writes and sends it with Enter. */
async function search(page: Page, text: string) {
  await page.getByRole("banner").getByRole("button", { name: "Buscar", exact: true }).click();
  // On phones and tablets the field opens full screen, outside the header.
  const field = page.getByRole("searchbox", { name: "Buscar en la tienda" });
  await field.fill(text);
  await field.press("Enter");
}

test("searching from «Mujer» finds the whole store, whatever the accents", async ({ page }) => {
  await page.goto("/mujer");

  await search(page, "pantalon");

  await expect(page).toHaveURL("/buscar?q=pantalon");
  await expect(productLinks(page)).toHaveCount(2);
  await expect(productLinks(page)).toContainText([
    "Pantalón cargo Distrito",
    "Pantalón cargo Parque",
  ]);
});

test("results can be sorted like a listing, keeping what was searched", async ({ page }) => {
  await page.goto("/");

  await search(page, "CARGO");
  await expect(productLinks(page)).toHaveCount(2);
  await page.getByRole("combobox", { name: "Ordenar" }).selectOption("precio-asc");

  await expect(page).toHaveURL("/buscar?q=CARGO&orden=precio-asc");
  await expect(productLinks(page)).toContainText([
    "Pantalón cargo Parque",
    "Pantalón cargo Distrito",
  ]);
});

test("code written in the search is just text and finds nothing", async ({ page }) => {
  let dialogs = 0;
  page.on("dialog", (dialog) => {
    dialogs++;
    return dialog.dismiss();
  });
  await page.goto("/");

  await search(page, "<script>alert(1)</script>");

  const main = page.getByRole("main");
  await expect(main).toContainText("No encontramos prendas con ese nombre.");
  await expect(main.getByRole("link", { name: "Hombre" })).toHaveAttribute("href", "/hombre");
  await expect(main.getByRole("link", { name: "Mujer" })).toHaveAttribute("href", "/mujer");
  await expect(productLinks(page)).toHaveCount(0);
  expect(dialogs).toBe(0);
});

test("searching for nothing shows the whole store", async ({ page }) => {
  await page.goto("/estado");

  await search(page, "");

  await expect(page).toHaveURL("/buscar");
  await expect(productLinks(page)).toHaveCount(12);
  await expect(page.getByRole("main").getByRole("link", { name: "Ver más" })).toBeVisible();
});
