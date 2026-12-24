import { expect, test, type Page } from "@playwright/test";

// Moving around the store from any page (specs/003-store-design, HU-1). Needs the backend running
// with the demo catalog. Phones and tablets may show the «Menú» button and wide screens
// «Categorías»; each test follows whichever the screen offers.

const CATEGORIES = [
  { name: "Camisetas y tops", slug: "camisetas-y-tops" },
  { name: "Buzos y chaquetas", slug: "buzos-y-chaquetas" },
  { name: "Pantalones y shorts", slug: "pantalones-y-shorts" },
  { name: "Accesorios", slug: "accesorios" },
];

const header = (page: Page) => page.getByRole("banner");

/** Opens with the keyboard the control that leads to the categories, and says which one it is. */
async function openCategories(page: Page) {
  const menu = header(page).getByRole("button", { name: "Menú" });
  const categories = header(page).getByRole("button", { name: "Categorías" });
  await expect(menu.or(categories).first()).toBeVisible();

  const onPhone = await menu.isVisible();
  const button = onPhone ? menu : categories;
  await button.focus();
  await button.press("Enter");

  const panel = onPhone
    ? page.getByRole("dialog", { name: "Menú" })
    : page.getByRole("navigation", { name: "Categorías" });
  await expect(panel).toBeVisible();
  return { button, panel, onPhone };
}

test("the menu or the categories panel leads to every category", async ({ page }) => {
  await page.goto("/estado");

  const { panel, onPhone } = await openCategories(page);

  for (const { name, slug } of CATEGORIES) {
    await expect(panel.getByRole("link", { name })).toHaveAttribute("href", `/buscar?categoria=${slug}`);
  }
  if (onPhone) {
    await expect(panel.getByRole("link", { name: "Hombre" })).toHaveAttribute("href", "/hombre");
    await expect(panel.getByRole("link", { name: "Mujer" })).toHaveAttribute("href", "/mujer");
  }
});

test("Escape closes the menu or the panel and the focus goes back to its button", async ({ page }) => {
  await page.goto("/estado");

  const { button, panel } = await openCategories(page);
  await page.keyboard.press("Escape");

  await expect(panel).toBeHidden();
  await expect(button).toBeFocused();
});

test("choosing a category goes to it and closes the menu or the panel", async ({ page }) => {
  await page.goto("/estado");

  const { panel } = await openCategories(page);
  await panel.getByRole("link", { name: "Accesorios" }).click();

  await expect(page).toHaveURL("/buscar?categoria=accesorios");
  await expect(panel).toBeHidden();
});

test("the search opens with the focus in its field and Escape gives the focus back", async ({ page }) => {
  await page.goto("/mujer");
  const button = header(page).getByRole("button", { name: "Buscar", exact: true });

  await button.focus();
  await button.press("Enter");
  const field = page.getByRole("searchbox", { name: "Buscar en la tienda" });
  await expect(field).toBeFocused();
  await page.keyboard.press("Escape");

  await expect(field).toBeHidden();
  await expect(button).toBeFocused();
});

test("the header stays in sight after scrolling down", async ({ page }) => {
  await page.goto("/mujer");
  await expect(page.getByRole("main").locator('a[href^="/producto/"]')).toHaveCount(12);

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

  await expect(header(page).getByRole("link", { name: "RG4L Urban" })).toBeInViewport();
});

test("the header gets smaller without moving the page under it", async ({ page }) => {
  await page.goto("/mujer");
  await expect(page.getByRole("main").locator('a[href^="/producto/"]')).toHaveCount(12);
  // Where the content starts in the page, wherever the screen is.
  const contentTop = () =>
    page.evaluate(() => document.querySelector("main")!.getBoundingClientRect().top + window.scrollY);
  const before = await contentTop();
  const height = async () => (await header(page).boundingBox())!.height;
  const tall = await height();

  await page.evaluate(() => window.scrollTo(0, 400));

  await expect.poll(height).toBeLessThan(tall - 10);
  await page.waitForTimeout(500); // the change takes 0.3 s
  expect(Math.abs((await contentTop()) - before)).toBeLessThan(2);
});

test("the first Tab offers to skip to the content, and takes there", async ({ page, browserName }) => {
  await page.goto("/estado");
  const skip = page.getByRole("link", { name: "Saltar al contenido" });

  // Safari leaves links out of Tab unless the visitor turns it on: there it is focused directly.
  if (browserName === "webkit") await skip.focus();
  else await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");

  await expect(page.locator("#contenido")).toBeFocused();
});

test("the footer leads to the store and its categories, and back to the top", async ({ page }) => {
  await page.goto("/mujer");
  const footer = page.getByRole("contentinfo");

  await expect(footer.getByRole("link", { name: "Hombre" })).toHaveAttribute("href", "/hombre");
  await expect(footer.getByRole("link", { name: "Mujer" })).toHaveAttribute("href", "/mujer");
  for (const { name, slug } of CATEGORIES) {
    await expect(footer.getByRole("link", { name })).toHaveAttribute("href", `/buscar?categoria=${slug}`);
  }
  await expect(footer.getByRole("link", { name: /Estado/ })).toHaveAttribute("href", "/estado");
  await expect(footer.getByRole("link", { name: /Unsplash/ })).toHaveAttribute(
    "href",
    "https://unsplash.com/license",
  );
  await expect(footer).toContainText("Tienda de demostración");

  await footer.scrollIntoViewIfNeeded();
  await footer.getByRole("button", { name: "Volver arriba" }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});
