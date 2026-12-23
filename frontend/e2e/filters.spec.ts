import { expect, test, type Page } from "@playwright/test";

// Needs the backend running with the demo catalog (V3). In «Mujer», the black «pantalones y
// shorts» are, newest first: Jean ancho Avenida ($159.900), Jogger Trote ($99.900, sold out) and
// Pantalón cargo Parque ($144.900).

const productLinks = (page: Page) => page.getByRole("main").locator('a[href^="/producto/"]');

/**
 * Phones keep the filters in a panel; wide screens show them beside the list. `endsWithEnter` says
 * that the change already applies and closes the panel.
 */
async function changeFilters(page: Page, change: () => Promise<void>, { endsWithEnter = false } = {}) {
  const open = page.getByRole("button", { name: /^Filtrar/ });
  await expect(page.getByRole("combobox", { name: "Ordenar" })).toBeVisible();
  const inPanel = await open.isVisible();
  if (inPanel) {
    await open.click();
  }
  await change();
  if (inPanel && !endsWithEnter) {
    await page.getByRole("button", { name: "Ver resultados" }).click();
  }
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

const param = (page: Page, name: string) => new URL(page.url()).searchParams.get(name);

async function filterBlackTrousers(page: Page) {
  await page.goto("/mujer");
  await changeFilters(page, async () => {
    await page.getByRole("checkbox", { name: "Pantalones y shorts" }).check();
    await page.getByRole("checkbox", { name: "Negro" }).check();
  });
}

test("filtering keeps only what matches, marked in the address and in black", async ({ page }) => {
  await filterBlackTrousers(page);

  await expect(productLinks(page)).toHaveCount(3);
  await expect(productLinks(page)).toContainText([
    "Jean ancho Avenida",
    "Jogger Trote",
    "Pantalón cargo Parque",
  ]);
  await expect(productLinks(page).nth(1)).toContainText("Agotado");
  await expect(productLinks(page).first().getByRole("img")).toHaveAttribute("src", /avenida-negro/);
  expect(param(page, "categoria")).toBe("pantalones-y-shorts");
  expect(param(page, "color")).toBe("negro");
});

test("price and order narrow and sort the list, and survive a reload", async ({ page }) => {
  await filterBlackTrousers(page);
  await changeFilters(page, async () => {
    const maximum = page.getByRole("textbox", { name: "Precio máximo" });
    await maximum.fill("150000");
    await maximum.press("Enter");
  }, { endsWithEnter: true });
  await page.getByRole("combobox", { name: "Ordenar" }).selectOption("precio-asc");

  const expected = ["Jogger Trote", "Pantalón cargo Parque"];
  await expect(productLinks(page)).toHaveCount(2);
  await expect(productLinks(page)).toContainText(expected);
  await expect.poll(() => param(page, "orden")).toBe("precio-asc");
  expect(param(page, "precio_max")).toBe("150000");

  await page.reload();

  await expect(productLinks(page)).toHaveCount(2);
  await expect(productLinks(page)).toContainText(expected);
  await expect(page.getByRole("combobox", { name: "Ordenar" })).toHaveValue("precio-asc");
});

test("a product opens in the filtered color and going back keeps the filters", async ({ page }) => {
  await filterBlackTrousers(page);
  await expect(productLinks(page)).toHaveCount(3);
  const address = page.url();

  await productLinks(page).first().click();

  await expect(page).toHaveURL("/producto/jean-ancho-avenida?color=negro");
  await expect(page.getByRole("main").getByRole("radio", { name: "Negro" })).toBeChecked();

  await page.goBack();

  await expect(page).toHaveURL(address);
  await expect(productLinks(page)).toHaveCount(3);
});

test("«atrás» leaves the listing instead of undoing filters", async ({ page }) => {
  await page.goto("/estado");
  await filterBlackTrousers(page);
  await expect(productLinks(page)).toHaveCount(3);

  await page.goBack();

  await expect(page).toHaveURL("/estado");
});
