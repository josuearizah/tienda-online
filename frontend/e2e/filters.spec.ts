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
    // The button of the panel says how many there are (specs/003-store-design, RF-012).
    await page.getByRole("button", { name: /^Ver (resultados|\d+ prendas?)$/ }).click();
  }
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

// The number under the title; screen readers also get it in a notice of its own.
const shownCount = (page: Page, text: string) =>
  page.getByRole("main").getByRole("paragraph").getByText(text, { exact: true });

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
  await expect(
    page.getByRole("main").getByRole("group", { name: /^Color:/ }).getByRole("radio", { name: "Negro" }),
  ).toBeChecked();

  await page.goBack();

  await expect(page).toHaveURL(address);
  await expect(productLinks(page)).toHaveCount(3);
});

// The listing of specs/003-store-design (HU-3): in «Mujer» there are 18 products, 6 of them accessories.

test("the title says how many there are and the categories are one press away", async ({ page }) => {
  await page.goto("/mujer");
  const main = page.getByRole("main");
  const accesses = main.getByRole("navigation", { name: "Filtrar por categoría" });
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Mujer");
  await expect(shownCount(page, "18 prendas")).toBeVisible();
  await expect(accesses.getByRole("link")).toHaveText([
    "Todo",
    "Camisetas y tops",
    "Buzos y chaquetas",
    "Pantalones y shorts",
    "Accesorios",
  ]);
  await expect(accesses.getByRole("link", { name: "Todo" })).toHaveAttribute("aria-current", "page");

  await accesses.getByRole("link", { name: "Accesorios" }).click();

  await expect(page).toHaveURL("/mujer?categoria=accesorios");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Accesorios");
  await expect(shownCount(page, "6 prendas")).toBeVisible();
  await expect(accesses.getByRole("link", { name: "Accesorios" })).toHaveAttribute("aria-current", "page");

  await accesses.getByRole("link", { name: "Todo" }).click();

  await expect(page).toHaveURL("/mujer");
  await expect(shownCount(page, "18 prendas")).toBeVisible();
});

test("the chosen category is in sight, even at the end of the row", async ({ page }) => {
  await page.goto("/mujer?categoria=accesorios");
  const accesses = page.getByRole("main").getByRole("navigation", { name: "Filtrar por categoría" });

  await expect(accesses.getByRole("link", { name: "Accesorios" })).toBeInViewport({ ratio: 0.95 });
  // Only the row moves, never the page.
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("swiping the row before the page is ready is not undone", async ({ page }) => {
  // A slow connection: the scripts arrive after the visitor has started to swipe.
  await page.route("**/_next/static/**/*.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await route.continue();
  });
  await page.goto("/mujer", { waitUntil: "commit" });
  const row = page.getByRole("navigation", { name: "Filtrar por categoría" }).getByRole("list");
  await expect(row).toBeVisible();
  test.skip(await row.evaluate((list) => list.scrollWidth <= list.clientWidth), "wide screens show the whole row");

  await row.evaluate((list) => list.scrollTo(200, 0));
  await page.waitForLoadState("networkidle");
  // Time for the page to come alive once its scripts are in.
  await page.waitForTimeout(500);

  expect(await row.evaluate((list) => list.scrollLeft)).toBeGreaterThan(0);
});

test("says how many of them are in sight", async ({ page }) => {
  await page.goto("/mujer");
  const main = page.getByRole("main");
  await expect(main.getByText("Viendo 12 de 18")).toBeVisible();

  await main.getByRole("link", { name: "Ver más" }).click();

  await expect(main.getByText("Viendo 18 de 18")).toBeVisible();
});

test("filtering and ordering are announced without moving the focus", async ({ page }) => {
  await page.goto("/mujer");
  const main = page.getByRole("main");
  const notice = main.getByRole("status");
  const order = page.getByRole("combobox", { name: "Ordenar" });
  await expect(notice).toHaveText("");

  await order.focus();
  await order.selectOption("precio-asc");

  await expect(notice).toHaveText("18 prendas, ordenadas por precio: menor a mayor");
  await expect(order).toBeFocused();

  const accessories = main
    .getByRole("navigation", { name: "Filtrar por categoría" })
    .getByRole("link", { name: "Accesorios" });
  await accessories.focus();
  await accessories.press("Enter");

  await expect(notice).toHaveText("6 prendas");
  await expect(accessories).toBeFocused();
});

test("the panel says how many the marks would find before applying them", async ({ page }) => {
  await page.goto("/mujer");
  const open = page.getByRole("button", { name: /^Filtrar/ });
  await expect(page.getByRole("combobox", { name: "Ordenar" })).toBeVisible();
  test.skip(!(await open.isVisible()), "wide screens apply each mark at once");

  await open.click();
  const panel = page.getByRole("dialog", { name: "Filtrar" });
  await expect(panel.getByRole("button", { name: "Ver 18 prendas" })).toBeVisible();
  await panel.getByRole("checkbox", { name: "Pantalones y shorts" }).check();
  await panel.getByRole("checkbox", { name: "Negro" }).check();

  await panel.getByRole("button", { name: "Ver 3 prendas" }).click();

  await expect(productLinks(page)).toHaveCount(3);
});

test("without results it offers to remove the filters and shows 4 new ones of the section", async ({ page }) => {
  await page.goto("/mujer?precio_max=1000");
  const main = page.getByRole("main");
  await expect(main).toContainText("No hay prendas con esos filtros.");
  const newest = main.getByRole("region", { name: "Lo más nuevo" }).locator('a[href^="/producto/"]');
  await expect(newest).toHaveCount(4);
  await expect(newest.first()).toContainText("Camiseta oversize Asfalto");

  await main.getByRole("button", { name: "Quitar filtros" }).first().click();

  await expect(page).toHaveURL("/mujer");
  await expect(productLinks(page)).toHaveCount(12);
});

test("filter and order stay at hand while scrolling", async ({ page }) => {
  await page.goto("/mujer");
  const order = page.getByRole("combobox", { name: "Ordenar" });
  await expect(productLinks(page)).toHaveCount(12);

  await page.evaluate(() => window.scrollTo(0, 1200));

  const open = page.getByRole("button", { name: /^Filtrar/ });
  // Phones keep both buttons in sight; wide screens keep the column of filters.
  if (await open.isVisible()) {
    await expect(open).toBeInViewport();
    await expect(order).toBeInViewport();
  } else {
    await expect(page.getByRole("complementary", { name: "Filtros" })).toBeInViewport();
  }
});

test("«atrás» leaves the listing instead of undoing filters", async ({ page }) => {
  await page.goto("/estado");
  await filterBlackTrousers(page);
  await expect(productLinks(page)).toHaveCount(3);

  await page.goBack();

  await expect(page).toHaveURL("/estado");
});
