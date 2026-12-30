import { expect, test, type Page } from "@playwright/test";

// Needs the backend running with the demo catalog (V3). The newest product is «Camiseta oversize
// Asfalto»: black, white and gray, black being the first color with stock.

const productLinks = (page: Page) => page.getByRole("main").locator('a[href^="/producto/"]');

const photo = (page: Page) =>
  page.getByRole("main").getByRole("img", { name: /Camiseta oversize Asfalto/ });

// The colors of the garment in sight: the cards of the similar ones have their own.
const ownColor = (page: Page, name: string) =>
  page.getByRole("main").getByRole("group", { name: /^Color:/ }).getByRole("radio", { name });

test("the home page leads to a product page in one step", async ({ page }) => {
  await page.goto("/");
  await productLinks(page).first().click();

  await expect(page).toHaveURL("/producto/camiseta-oversize-asfalto");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Camiseta oversize Asfalto");
  await expect(main).toContainText("$69.900");
  await expect(main).toContainText("Camisetas y tops");
  await expect(ownColor(page, "Negro")).toBeChecked();
  await expect(main.getByRole("radio", { name: "M", exact: true })).not.toBeChecked();
  await expect(photo(page)).toHaveAttribute("src", /asfalto-negro/);
});

test("choosing a color changes the photo and stays in the address after reloading", async ({
  page,
}) => {
  await page.goto("/producto/camiseta-oversize-asfalto");
  const gray = ownColor(page, "Gris");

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

const wayBack = (page: Page) =>
  page.getByRole("main").getByRole("navigation", { name: "Ruta de regreso" }).getByRole("link");

const related = (page: Page) =>
  page.getByRole("main").getByRole("region", { name: "También te puede gustar" });

test("the way back names the section and the category, only the category when unisex", async ({
  page,
}) => {
  await page.goto("/producto/jean-ancho-avenida");

  await expect(wayBack(page)).toHaveText(["Mujer", "Pantalones y shorts"]);
  await expect(wayBack(page).first()).toHaveAttribute("href", "/mujer");
  await expect(wayBack(page).last()).toHaveAttribute(
    "href",
    "/mujer?categoria=pantalones-y-shorts",
  );

  await page.goto("/producto/camiseta-oversize-asfalto");

  await expect(wayBack(page)).toHaveText(["Camisetas y tops"]);
  await expect(wayBack(page)).toHaveAttribute("href", "/buscar?categoria=camisetas-y-tops");
});

test("the data goes in order: name, price, color, size and description", async ({ page }) => {
  await page.goto("/producto/jean-ancho-avenida");
  const main = page.getByRole("main");
  const parts = [
    main.getByRole("heading", { level: 1 }),
    main.getByText("$159.900").first(),
    main.getByRole("group", { name: /^Color:/ }),
    main.getByRole("group", { name: "Talla" }),
    main.getByText("Tiro alto y pierna ancha."),
  ];
  for (const part of parts) await expect(part).toBeVisible();

  const tops = await Promise.all(parts.map(async (part) => (await part.boundingBox())!.y));

  expect(tops).toEqual([...tops].sort((a, b) => a - b));
});

test("on wide screens the data stays in sight beside the photo", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones show the data under the photo");
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/producto/jean-ancho-avenida");
  const name = page.getByRole("main").getByRole("heading", { level: 1 });
  await expect(name).toBeVisible();

  await page.evaluate(() => window.scrollTo(0, 220));

  // Below the fixed header, however tall it is after getting smaller.
  await expect
    .poll(async () => {
      const header = (await page.getByRole("banner").boundingBox())!;
      return (await name.boundingBox())!.y - (header.y + header.height);
    })
    .toBeGreaterThanOrEqual(0);
});

test("similar garments are of the same category and section, never the one in sight", async ({
  page,
}) => {
  const slugs = () =>
    related(page)
      .locator('a[href^="/producto/"]')
      .evaluateAll((links) =>
        links.map((link) => new URL((link as HTMLAnchorElement).href).pathname.split("/").pop()),
      );

  // Women see garments for women and unisex ones, the newest first.
  await page.goto("/producto/jean-ancho-avenida");
  await expect.poll(slugs).toEqual(["jogger-trote", "pantalon-cargo-parque", "short-denim-verano"]);

  // Men see garments for men and unisex ones.
  await page.goto("/producto/pantalon-cargo-distrito");
  await expect.poll(slugs).toEqual(["bermuda-cancha"]);

  // A unisex garment sees the whole category, four at most.
  await page.goto("/producto/camiseta-oversize-asfalto");
  await expect
    .poll(slugs)
    .toEqual([
      "camiseta-basica-barrio",
      "camiseta-manga-larga-neon",
      "top-acanalado-luna",
      "camiseta-crop-ruta",
    ]);
});
