import { expect, test, type Page } from "@playwright/test";

// The home page (specs/003-store-design, HU-2). Needs the backend running with the demo catalog.

/** «La calle manda», approved by hand (research.md, D2). */
const STREET = [
  "top-acanalado-luna",
  "pantalon-cargo-parque",
  "short-denim-verano",
  "chaqueta-bomber-metro",
  "camiseta-manga-larga-neon",
  "bermuda-cancha",
];

/** The four newest hoodies and jackets. */
const WARM = [
  "buzo-con-capota-nocturno",
  "chaqueta-rompevientos-cerro",
  "chaqueta-denim-calle",
  "buzo-cuello-redondo-plaza",
];

const block = (page: Page, name: string) => page.getByRole("region", { name });

const cards = (page: Page, name: string) => block(page, name).locator('a[href^="/producto/"]');

async function slugs(page: Page, name: string) {
  const links = await cards(page, name).all();
  return Promise.all(links.map(async (link) => (await link.getAttribute("href"))!.split("/")[2].split("?")[0]));
}

test("shows its blocks in order", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main");

  await expect(main.getByRole("heading", { level: 2 })).toHaveText([
    "Recién llegado",
    "Categorías",
    "La calle manda",
    "Pa’l frío",
  ]);

  const top = async (locator: ReturnType<Page["locator"]>) => (await locator.boundingBox())!.y;
  const inOrder = [
    main.getByRole("heading", { level: 1 }),
    main.getByRole("button", { name: "Pausar" }),
    block(page, "Recién llegado"),
    block(page, "Categorías"),
    block(page, "La calle manda"),
    block(page, "Pa’l frío"),
    main.getByText(/Ropa de calle para moverte por la ciudad/),
  ];
  const positions = [];
  for (const locator of inOrder) positions.push(await top(locator));
  expect(positions).toEqual([...positions].sort((a, b) => a - b));
});

test("shows the 8 newest, marked «Nuevo», the 6 of the street and 4 to keep warm", async ({ page }) => {
  await page.goto("/");

  await expect(cards(page, "Recién llegado")).toHaveCount(8);
  await expect(cards(page, "Recién llegado").filter({ hasText: "Nuevo" })).toHaveCount(8);
  await expect(cards(page, "La calle manda")).toHaveCount(6);
  expect((await slugs(page, "La calle manda")).sort()).toEqual([...STREET].sort());
  await expect(cards(page, "Pa’l frío")).toHaveCount(4);
  expect(await slugs(page, "Pa’l frío")).toEqual(WARM);
});

test("each access leads to its place", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main");

  await expect(main.getByRole("link", { name: "Hombre" })).toHaveAttribute("href", "/hombre");
  await expect(main.getByRole("link", { name: "Mujer" })).toHaveAttribute("href", "/mujer");
  await expect(block(page, "Recién llegado").getByRole("link", { name: "Ver todo" })).toHaveAttribute(
    "href",
    "/buscar",
  );
  for (const [name, slug] of [
    ["Camisetas y tops", "camisetas-y-tops"],
    ["Buzos y chaquetas", "buzos-y-chaquetas"],
    ["Pantalones y shorts", "pantalones-y-shorts"],
    ["Accesorios", "accesorios"],
  ]) {
    await expect(block(page, "Categorías").getByRole("link", { name })).toHaveAttribute(
      "href",
      `/buscar?categoria=${slug}`,
    );
  }
  await expect(block(page, "Pa’l frío").getByRole("link", { name: "Ver todo" })).toHaveAttribute(
    "href",
    "/buscar?categoria=buzos-y-chaquetas",
  );
});

test("all six of the street are reached by scrolling and with the keyboard", async ({ page, context }) => {
  await page.goto("/");
  const products = cards(page, "La calle manda");
  await expect(products).toHaveCount(6);
  const last = products.last();

  // With the keyboard, from the first one to the last one.
  await products.first().focus();
  await expect(products.first()).toBeInViewport();
  await last.focus();
  await expect(last).toBeInViewport({ ratio: 0.9 });

  // By scrolling: the finger sideways on phones, the page down on wide screens. A new tab whose
  // code arrives late, so this never depends on how fast the computer is.
  const late = await context.newPage();
  await late.route("**/_next/static/**/*.js", async (route) => {
    await new Promise((done) => setTimeout(done, 2000));
    await route.continue();
  });
  await late.goto("/", { waitUntil: "commit" });
  const street = block(late, "La calle manda");
  const lastOne = cards(late, "La calle manda").last();
  await expect(cards(late, "La calle manda")).toHaveCount(6);
  // Wide screens pin the block once the code runs; until then it looks like the phone one.
  const wide = await late.evaluate(
    () => matchMedia("(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)").matches,
  );
  const settled = () => expect(street).toHaveAttribute("data-pinned", String(wide));
  await settled();
  if ((await street.getAttribute("data-pinned")) === "true") {
    await street.evaluate((section) =>
      window.scrollTo(0, section.getBoundingClientRect().bottom + window.scrollY - window.innerHeight),
    );
  } else {
    await lastOne.scrollIntoViewIfNeeded();
  }
  await expect(lastOne).toBeInViewport({ ratio: 0.9 });
});

test("never scrolls sideways", async ({ page }) => {
  await page.goto("/");
  await expect(cards(page, "La calle manda")).toHaveCount(6);
  await expect(cards(page, "Pa’l frío")).toHaveCount(4);

  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(await overflow()).toBe(0);
});

test("the moving strip stops and goes on with its button", async ({ page }) => {
  await page.goto("/");
  const state = () =>
    page.locator("[data-marquee]").evaluate((track) => getComputedStyle(track).animationPlayState);
  await expect.poll(state).toBe("running");

  await page.getByRole("button", { name: "Pausar" }).click();
  await expect.poll(state).toBe("paused");

  await page.getByRole("button", { name: "Reanudar" }).click();
  await expect.poll(state).toBe("running");
});
