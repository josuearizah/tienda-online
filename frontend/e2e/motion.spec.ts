import { expect, test, type Page } from "@playwright/test";

// RNF-003 (specs/003-store-design): with «reducir movimiento» nothing moves and nothing is hidden.
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

/** The animations and transitions running right now, by name. */
const moving = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter((animation) => animation.playState === "running")
      .map(
        (animation) =>
          (animation as CSSAnimation).animationName ??
          (animation as CSSTransition).transitionProperty,
      ),
  );

/** Titles and products of the page that cannot be seen at all. */
const unseen = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('main h1, main h2, main a[href^="/producto/"]')]
      .filter((element) => element.offsetParent)
      .filter((element) => {
        for (let node: HTMLElement | null = element; node; node = node.parentElement) {
          const { opacity, visibility } = getComputedStyle(node);
          if (Number(opacity) < 1 || visibility === "hidden") return true;
        }
        return false;
      })
      .map((element) => element.textContent),
  );

for (const path of ["/", "/mujer", "/producto/jean-ancho-avenida"]) {
  test(`with reduced motion everything in ${path} is in sight and still`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("main").getByRole("heading").first()).toBeVisible();

    // Down the whole page, looking at each screen.
    const height = await page.evaluate(() => document.body.scrollHeight);
    const step = page.viewportSize()!.height;
    for (let top = 0; top <= height; top += step) {
      await page.evaluate((y) => window.scrollTo(0, y), top);
      expect(await unseen(page)).toEqual([]);
      expect(await moving(page)).toEqual([]);
    }
  });
}

test("with reduced motion the panels open without moving", async ({ page }) => {
  await page.goto("/mujer");
  const banner = page.getByRole("banner");
  const search = banner.getByRole("button", { name: "Buscar", exact: true });
  await expect(search).toBeVisible();

  const menu = banner.getByRole("button", { name: "Menú" });
  const onPhone = await menu.isVisible();
  const openers = [onPhone ? menu : banner.getByRole("button", { name: "Categorías" }), search];
  // A tablet has the phone menu but the filters in a column, without their button.
  await expect(page.getByRole("combobox", { name: "Ordenar" })).toBeVisible();
  const filters = page.getByRole("button", { name: /^Filtrar/ });
  if (await filters.isVisible()) openers.push(filters);

  for (const opener of openers) {
    await opener.click();
    expect(await moving(page)).toEqual([]);
    await page.keyboard.press("Escape");
    expect(await moving(page)).toEqual([]);
  }
});
