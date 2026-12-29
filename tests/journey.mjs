import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import assert from "node:assert/strict";
import { once } from "node:events";
const products = Array.from({ length: 26 }, (_, id) => ({
  id,
  slug: "item-" + id,
  name: "Cleanser " + id,
  brand: id % 2 ? "A" : "B",
  defaultSalePrice: "12.75",
  effectiveSalePrice: 12.75,
  isAvailable: id !== 0,
  images:
    id === 3
      ? ["https://photos.invalid/one.png", "https://photos.invalid/two.png"]
      : [],
  description: "Test description",
  createdAt: new Date(2026, 0, id + 1).toISOString(),
  ...(id === 1
    ? {
        images: Array.from(
          { length: 6 },
          (_, i) => "https://photos.invalid/" + i + ".svg",
        ),
        category: "eye-care",
        skinConcerns: ["acne-pores", "hydration"],
        isFeatured: true,
        seoTitle: "English title",
        seoDescription: "English summary",
      }
    : {}),
  ...(id === 4 ? { category: "acne-cleanser" } : {}),
  ...(id === 6 ? { category: "legacy-care" } : {}),
  ...(id === 2 ? { category: "bundle", isBestSeller: true } : {}),
}));
let catalogGate;
let offline = false;
let cold = false;
let failures = [];
const delays = new Map([
  ["item-5", 30],
  ["item-6", 60],
  ["item-7", 90],
  ["item-8", 120],
]);

const api = createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "http://127.0.0.1:3108");
  await catalogGate;
  const url = new URL(req.url, "http://localhost");
  const lang = url.searchParams.get("lang");
  if (!["en", "ar"].includes(lang)) {
    res.writeHead(400);
    res.end();
    return;
  }
  const slug = url.pathname.split("/")[4];
  if (cold) {
    const seconds = delays.get(slug);
    if (seconds)
      await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
  }
  if (failures.length) {
    const status = failures.shift();
    res.writeHead(status);
    res.end("<html>Waking up</html>");
    return;
  }
  const localized = products.map((p) =>
    lang === "ar"
      ? {
          ...p,
          name: "غسول لطيف للعناية اليومية بالبشرة الحساسة والجافة " + p.id,
          seoTitle: "عنوان عربي",
          seoDescription: "وصف عربي",
          description: "تفاصيل المنتج",
        }
      : p,
  );
  const found = slug ? localized.find((p) => p.slug === slug) : localized;
  res.writeHead(offline || (found ? 200 : 404), {
    "Content-Type": "application/json",
  });
  res.end(JSON.stringify(found));
}).listen(0, "127.0.0.1");
await once(api, "listening");
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", "3108", "-H", "127.0.0.1"],
  {
    env: {
      ...process.env,
      VIORA_API_URL: "http://127.0.0.1:" + api.address().port + "/api",
      VIORA_WHATSAPP: "12025550123",
    },
    windowsHide: true,
  },
);
server.stderr.pipe(process.stderr);
const origin = "http://127.0.0.1:3108";
let browser;
async function fixturePage(options) {
  const page = await browser.newPage(options);
  await page.route("**/products/storefront**", async (route) => {
    const url = new URL(route.request().url());
    assert.notEqual(url.origin, origin);
    if (cold && url.pathname.endsWith("/storefront")) return; // Hold related products pending.
    const response = await fetch(
      "http://127.0.0.1:" + api.address().port + url.pathname + url.search,
    );
    await route.fulfill({
      status: response.status,
      headers: {
        "access-control-allow-origin": response.headers.get(
          "access-control-allow-origin",
        ),
      },
      contentType: "application/json",
      body: await response.text(),
    });
  });
  return page;
}
try {
  browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || "chrome",
  });
  for (let i = 0; i < 250; i++) {
    try {
      await fetch(origin);
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 120));
    }
  }
  for (const [preferences, cookie, expected] of [
    ["ar-LB,ar;q=0.9,en;q=0.8", "", "ar"],
    ["en-US,ar;q=0.8", "", "en"],
    ["en;q=0.4,ar-AE;q=0.9", "", "ar"],
    ["fr,ar;q=0", "", "en"],
    ["ar", "en", "en"],
    ["en", "ar", "ar"],
  ]) {
    const response = await fetch(origin, {
      headers: { "Accept-Language": preferences, Cookie: "language=" + cookie },
    });
    const html = await response.text();
    const dir = expected === "ar" ? "rtl" : "ltr";
    assert(html.includes(`<html lang="${expected}" dir="${dir}"`), preferences);
  }
  for (const locale of ["en", "ar"]) {
    const page = await fixturePage({ locale });
    let resume;
    catalogGate = new Promise((resolve) => {
      resume = resolve;
    });
    try {
      await page.goto(origin + "/collections", { waitUntil: "commit" });
      await page
        .locator("[data-slot=skeleton]")
        .first()
        .waitFor({ timeout: 5000 });
      await page.locator("header").waitFor();
      await page.locator("footer").waitFor();
      assert.equal(
        await page.locator("main [role=alert],main [role=status]").count(),
        0,
      );
    } finally {
      resume();
      await page.close();
    }
  }
  const bot = await fetch(origin + "/products/item-1", {
    headers: { "user-agent": "facebookexternalhit/1.1" },
  });
  const markup = await bot.text();
  assert(markup.includes("<title>English title</title>"));
  assert(markup.includes('property="og:image"'));
  await coldJourneys();
  for (const width of [390, 1366]) {
    products[1].defaultSalePrice = "25.50";
    products[1].discountPercentage = 50;
    products[1].effectiveSalePrice = 13;
    const page = await fixturePage({ viewport: { width, height: 844 } });
    page.setDefaultTimeout(5000);
    page.on("pageerror", (e) => console.error(e.message));
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).click();
    async function fits() {
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    let target;
    await page.route("https://wa.me/**", (route) => {
      target = new URL(route.request().url());
      return route.fulfill({ body: "intercepted" });
    });
    await page.route("https://photos.invalid/*.svg", (route) =>
      route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"/>',
      }),
    );
    const photos = products[1].images;
    await page.goto(origin);
    await page.getByRole("heading", { name: "Viora Picks" }).waitFor();
    await page.getByRole("heading", { name: "Best sellers" }).waitFor();
    await page.getByText("$13.00", { exact: true }).first().waitFor();
    await page.getByText("$12.75", { exact: true }).first().waitFor();
    const help = page.locator(".whatsapp-help");
    await help.waitFor();
    assert.equal(await help.getAttribute("href"), "https://wa.me/12025550123");
    const search = page.locator("header button:has(.lucide-search)");
    await search.click();
    const suggestions = page.getByRole("dialog");
    const query = suggestions.locator("input");
    await query.waitFor();
    assert(await help.isHidden());
    await page.waitForFunction(() =>
      document.activeElement?.matches("[role=dialog] input"),
    );
    await query.fill("Cleanser 1");
    await suggestions.getByText("$13.00", { exact: true }).first().waitFor();
    await suggestions.locator("del").first().waitFor();
    await query.press("ArrowDown");
    assert.equal(
      await page.locator(":focus").getAttribute("href"),
      "/products/item-1",
    );
    await page.keyboard.press("ArrowUp");
    assert(await query.evaluate((el) => el === document.activeElement));
    await click("Clear search");
    assert.equal(await query.inputValue(), "");
    await page.keyboard.press("Escape");
    await suggestions.waitFor({ state: "hidden" });
    await page.waitForFunction(() =>
      document.activeElement?.querySelector(".lucide-search"),
    );
    await page.goto(origin + "/collections");
    if (width < 1024) await click("Filters");
    for (const [name, label] of [
      ["Category", "Eye care"],
      ["Skin concerns", "Hydration"],
    ]) {
      await page.getByRole("combobox", { name }).click();
      await page.getByRole("option", { name: label, exact: true }).click();
    }
    if (width < 1024)
      await page.getByRole("button", { name: /Show results/ }).click();
    await page.waitForURL("**/*category=eye-care*concern=hydration*");
    assert.equal(await page.locator("[data-slot=card]").count(), 1);
    const discounted = page.locator("main [data-slot=card]").first();
    await discounted.getByText("-50%", { exact: true }).waitFor();
    await discounted.locator("del").getByText("$25.50").waitFor();
    await discounted.getByText("$13.00", { exact: true }).waitFor();
    assert.equal(
      await discounted.locator("img").first().getAttribute("src"),
      photos[0],
    );
    await discounted.locator("button[title]").click();
    assert.equal(
      await page.getByRole("dialog").locator("img").first().getAttribute("src"),
      photos[0],
    );
    await page
      .getByRole("dialog")
      .locator(".text-sale")
      .filter({ hasText: /^\$13\.00$/ })
      .waitFor();
    await page
      .getByRole("dialog")
      .getByText("You save $12.50", { exact: true })
      .waitFor();
    await page.getByRole("dialog").getByText("-50%", { exact: true }).waitFor();
    await page.keyboard.press("Escape");
    await page.route("https://photos.invalid/*.png", (route) => route.abort());
    await page.goto(origin + "/products/item-3");
    const gallery = page.locator(".gallery-zoom");
    await gallery.locator(".lucide-image-off").waitFor();
    await gallery.press("ArrowRight");
    await page
      .locator('main button[aria-pressed=true][aria-label$=" 2"]')
      .waitFor();
    await gallery.click();
    await page.getByRole("dialog").getByText("2/2").waitFor();
    await page.keyboard.press("Escape");
    await page
      .locator("main [data-slot=card]")
      .getByText("-50%", { exact: true })
      .first()
      .waitFor();
    await page.goto(origin + "/products/item-1");
    assert.equal(await gallery.locator("img").getAttribute("src"), photos[0]);
    assert.deepEqual(
      await page
        .locator("main button[aria-pressed] img")
        .evaluateAll((imgs) => imgs.map((img) => img.src)),
      photos,
    );
    assert.equal(await page.title(), "English title");
    assert.equal(
      await page.locator("meta[name=description]").getAttribute("content"),
      "English summary",
    );
    await fits();
    await click("Increase quantity");
    await page.getByRole("button", { name: /Add to cart.*26.00/ }).click();
    await page.getByRole("link", { name: "View cart" }).click();
    await page.waitForURL("**/cart");
    await page.reload();
    await page.getByText("USD $26.00").waitFor();
    await fits();
    for (const [button, lang, title] of [
      ["Switch to Arabic", "ar", "عنوان عربي"],
      ["التبديل إلى الإنجليزية", "en", "English title"],
    ]) {
      await click(button);
      await page.locator("html[lang=" + lang + "]").waitFor();
      await page.getByText("USD $26.00").waitFor();
      const name =
        lang === "ar"
          ? "غسول لطيف للعناية اليومية بالبشرة الحساسة والجافة 1"
          : "Cleanser 1";
      await page
        .locator("main")
        .getByText(name, { exact: true })
        .first()
        .waitFor();
      await page.goto(origin + "/products/item-1");
      await page.waitForFunction(
        (expected) => document.title === expected,
        title,
      );
      await page
        .locator("main del")
        .getByText("$25.50", { exact: true })
        .first()
        .waitFor();
      await page.getByText("-50%", { exact: true }).first().waitFor();
      assert.equal(await page.locator("main h1").innerText(), name);
      await fits();
      await page.goto(origin + "/cart");
    }
    await page.getByRole("link", { name: "Checkout" }).click();
    await page.waitForURL("**/checkout");
    await page.getByText("USD $26.00").waitFor();
    await click("Send order on WhatsApp");
    await page.locator("#field-error").waitFor();
    assert(!target);
    for (const [k, v] of Object.entries({
      name: "Test Person",
      phone: "+961 70000000",
      city: "Beirut",
      address: "A & B #4",
      notes: "طابق ٢",
    }))
      await page.fill("#" + k, v);
    await fits();
    assert(
      !(await page.evaluate(() => JSON.stringify(localStorage))).includes(
        "Beirut",
      ),
    );
    let release;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    await page.route("**/products/storefront?*", async (route) => {
      await gate;
      await route.fallback();
    });
    products[1].discountPercentage = 25;
    products[1].effectiveSalePrice = 19;
    await click("Send order on WhatsApp");
    const checking = page.locator("button[type=submit][aria-busy=true]");
    await checking.waitFor();
    assert(await checking.isDisabled());
    release();
    await page.getByText("USD $38.00").waitFor();
    assert(!target);
    products[1].discountPercentage = null;
    products[1].effectiveSalePrice = 25.5;
    await click("Send order on WhatsApp");
    await page.getByText("USD $51.00").waitFor();
    assert(!target);
    products[1].effectiveSalePrice = 13;
    products[1].discountPercentage = 50;
    await click("Send order on WhatsApp");
    await page.getByText("USD $26.00").waitFor();
    assert(!target);
    await click("Send order on WhatsApp");
    await page.waitForURL("https://wa.me/**");
    assert.equal(target.pathname, "/12025550123");
    for (const str of ["2 × $13.00", "USD $26.00", "A & B #4", "طابق ٢"])
      assert(target.searchParams.get("text").includes(str));
    await page.goBack();
    await page.goto(origin + "/cart");
    await page.getByText("USD $26.00").waitFor();
    await click("Remove");
    await page.getByText("Your cart is empty").waitFor();
    products[1].defaultSalePrice = "14.00";
    products[1].effectiveSalePrice = 14;
    products[1].discountPercentage = null;
    await page.goto(origin + "/collections?brand=A&sort=low");
    await page.locator("[data-slot=card]").first().waitFor();
    assert.equal(await page.locator("[data-slot=card]").count(), 12);
    await click("Next");
    await page.waitForURL("**/*page=2*");
    await page
      .locator("[data-slot=card]")
      .nth(1)
      .waitFor({ state: "detached" });
    assert.equal(await page.locator("[data-slot=card]").count(), 1);
    assert.equal(new URL(page.url()).searchParams.get("brand"), "A");
    assert.equal(new URL(page.url()).searchParams.get("sort"), "low");
    await page.goBack();
    await page.locator("[data-slot=card]").nth(11).waitFor();
    await page.goForward();
    await page.waitForURL("**/*page=2*");
    await page.locator("[data-slot=card] a").first().click();
    await page.waitForURL("**/products/*");
    await page.goBack();
    await page.waitForURL("**/*page=2*");
    await page.locator("[data-slot=card]").first().waitFor();
    assert.equal(await page.locator("[data-slot=card]").count(), 1);
    await fits();
    if (width < 1024) await click("Filters (1)");
    await page.getByRole("combobox", { name: "Availability" }).click();
    await page.getByRole("option", { name: "In stock", exact: true }).click();
    await page.waitForURL("**/*stock=in*");
    if (width < 1024)
      await page.getByRole("button", { name: /Show results/ }).click();
    assert(!new URL(page.url()).searchParams.has("page"));
    await click("Next");
    await page.waitForURL("**/*page=2*");
    await page.getByRole("combobox", { name: "Sort by" }).click();
    await page.getByRole("option", { name: "Newest", exact: true }).click();
    await page.waitForURL("**/*sort=new*");
    assert(!new URL(page.url()).searchParams.has("page"));
    await click("Next");
    await page.waitForURL("**/*page=2*");
    await page.fill("input[name=q]", "Cleanser 15");
    await page.press("input[name=q]", "Enter");
    await page.waitForURL("**/*q=Cleanser+15*");
    assert(!new URL(page.url()).searchParams.has("page"));
    await page.reload();
    await page.locator("[data-slot=card]").first().waitFor();
    assert.equal(await page.locator("[data-slot=card]").count(), 1);
    await page.getByRole("button", { name: /Quick view/ }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Add to cart", exact: true })
      .click();
    await page.getByRole("link", { name: "View cart" }).click();
    await page.waitForURL("**/cart");
    const removed = products.splice(15, 1)[0];
    await page.reload();
    await page.getByText("Product no longer listed").waitFor();
    assert.equal(await page.getByRole("link", { name: "Checkout" }).count(), 0);
    products.splice(15, 0, removed);
    await click("Remove");
    await page.goto(origin);
    await page.locator('#brands a[href="/collections/a"]').click();
    await page.waitForURL("**/collections/a");
    if (width < 1024) await click("Filters");
    await page.getByRole("combobox", { name: "Availability" }).click();
    await page.getByRole("option", { name: "In stock", exact: true }).click();
    if (width < 1024)
      await page.getByRole("button", { name: /Show results/ }).click();
    await click("Next");
    await page.waitForURL("**/collections/a?stock=in&page=2");
    await page.locator("[data-slot=card] a").first().click();
    await page.waitForURL("**/products/*");
    await page.goBack();
    await page.waitForURL("**/collections/a?stock=in&page=2");
    await page.goto(origin + "/products/item-0");
    assert(
      await page.getByRole("button", { name: "Out of stock" }).isDisabled(),
    );
    await page.goto(origin);
    await click("Switch to Arabic");
    await page.locator("html[dir=rtl]").waitFor();
    await fits();
    await page.goto(origin + "/collections");
    await page.locator("[data-slot=card]").first().waitFor();
    await fits();
    await click("التالي");
    await page.waitForURL("**/*page=2*");
    await fits();
    await page.goto(origin + "/search?q=" + encodeURIComponent("غسول"));
    await page.locator("button[title]").first().click();
    await page.getByRole("dialog").getByText(/غسول/).first().waitFor();
    await fits();
    assert.equal(
      (
        await fetch(origin + "/products/not-found", {
          headers: { "user-agent": "Googlebot" },
        })
      ).status,
      404,
    );
    offline = width === 390 ? 503 : 403;
    await page.goto(origin + "/collections");
    if (width === 390) {
      await page.locator("[data-slot=skeleton]").first().waitFor();
      // Keep the API offline through the first retry.
      await page.waitForResponse(
        (res) =>
          res.url().includes("/products/storefront") && res.status() === 503,
      );
      assert(await page.locator("[data-slot=skeleton]").first().isVisible());
      offline = false;
    } else {
      await page.getByText("تعذّر تحميل المنتجات.").waitFor({ timeout: 12000 });
      offline = false;
      await page.getByRole("alert").getByRole("button").click();
    }
    await page
      .locator('main a[href^="/products/"]')
      .first()
      .waitFor({ timeout: 10000 });
    console.log("Passed", width);
    await page.close();
  }
  await homeJourneys(origin, products);
} finally {
  await browser?.close();
  server.kill();
  api.close();
}
async function homeJourneys(origin, products) {
  const page = await fixturePage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(10000);
  const hero = page.locator("#campaigns");
  const rail = page.locator("#new [role=group]");
  const cards = rail.locator("[data-slot=card]");
  const dialog = page.getByRole("dialog");
  const touch = await page.context().newCDPSession(page);
  async function swipe(target, rtl = false) {
    await target.evaluate((node) =>
      node.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    const { x, y, width, height } = await target.boundingBox();
    for (let i = 0; i <= 8; i++) {
      await touch.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [
          {
            x: x + width * (rtl ? 0.2 + i * 0.065 : 0.8 - i * 0.065),
            y: y + height * 0.45,
          },
        ],
      });
      await page.waitForTimeout(24);
    }
    await touch.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  }
  async function checkHero(headline, label) {
    await hero.getByRole("heading", { name: headline, level: 1 }).waitFor();
    assert.match(
      await hero.locator("img").getAttribute("src"),
      /hero-img\.jpeg/,
    );
    assert.equal(await hero.locator("button").count(), 0);
    assert.equal(await hero.locator("a").count(), 1);
    assert.equal(
      await hero.getByRole("link", { name: label }).getAttribute("href"),
      "/collections",
    );
  }
  await page.goto(origin);
  await page.locator("#new button[aria-label=Next]").waitFor();
  await checkHero(
    "The best of Korean & global skincare, all in one place.",
    "Shop Now",
  );
  for (const [section, filter] of [
    ["new", "sort=new"],
    ["picks", "featured=true"],
    ["best", "bestSeller=true"],
    ["bundles", "category=bundle"],
    ["categories", "category=eye-care"],
    ["concerns", "concern=hydration"],
  ]) {
    assert.equal(
      await page
        .locator("#" + section + ' a[href="/collections?' + filter + '"]')
        .count(),
      1,
    );
  }
  await hero.getByRole("link").click();
  await page.waitForURL("**/collections");
  await page.goto(origin);
  const next = page.locator("#new button[aria-label=Next]");
  const prev = page.locator("#new button[aria-label=Previous]");
  assert(await prev.isDisabled());
  await next.click();
  await page.waitForFunction(
    () => document.querySelector("#new [role=group]").scrollLeft > 0,
  );
  const offset = await rail.evaluate((e) => e.scrollLeft);
  const card = cards.nth(2);
  const buy = card.getByRole("button", { name: "Add to cart", exact: true });
  const color = await buy.evaluate(
    (el) => getComputedStyle(el).backgroundColor,
  );
  await card.locator("button[title]").click();
  await dialog.getByRole("button", { name: "Add to cart" }).click();
  await dialog.waitFor({ state: "hidden" });
  await page.getByText("Added to cart", { exact: true }).first().waitFor();
  assert.equal(await rail.evaluate((e) => e.scrollLeft), offset);
  const added = card.getByRole("button", { name: "In cart", exact: true });
  assert(await added.isDisabled());
  assert.equal(await page.locator("header [aria-live]").innerText(), "1");
  assert.notEqual(
    await added.evaluate((el) => getComputedStyle(el).backgroundColor),
    color,
  );
  await page.reload();
  await added.waitFor();
  await page.locator('header button[aria-label="Cart"]').click();
  await dialog.getByRole("button", { name: "Remove" }).click();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert(await buy.isEnabled());
  await next.click();
  await page.waitForFunction(
    () => document.querySelector("#new [role=group]").scrollLeft > 0,
  );
  await next.click();
  await page.locator("#new button[aria-label=Next]:disabled").waitFor();
  await prev.click();
  for (const [id, path] of [
    ["categories", "?category=eye-care"],
    ["concerns", "?concern=hydration"],
    ["brands", "/a"],
  ]) {
    await page.goto(origin);
    await page
      .locator("#" + id + ' a[href="/collections' + path + '"]')
      .click();
    await page.waitForURL(origin + "/collections" + path);
    await page.locator("main [data-slot=card] a").first().click();
    await page.waitForURL("**/products/*");
  }
  await page
    .context()
    .addCookies([{ name: "language", value: "ar", url: origin }]);
  await page.goto(origin);
  await page.locator("html[dir=rtl] #new button:disabled").first().waitFor();
  await checkHero(
    "أفضل منتجات العناية الكورية والعالمية، في مكان واحد.",
    "تسوّقي الآن",
  );
  assert.equal(await rail.evaluate((e) => e.scrollLeft), 0);
  await swipe(rail, true);
  await page.waitForFunction(
    () => document.querySelector("#new [role=group]").scrollLeft < 0,
  );
  await page.waitForTimeout(650);
  const visible = await cards.evaluateAll((nodes) =>
    nodes.findIndex(
      (n) =>
        n.getBoundingClientRect().left >= 14 &&
        n.getBoundingClientRect().right <= innerWidth - 14,
    ),
  );
  assert(visible > 0);
  await cards
    .nth(visible)
    .getByRole("button", { name: "أضيفي إلى السلة" })
    .click();
  await page.getByText("تمت الإضافة للسلة", { exact: true }).first().waitFor();
  assert.equal(await dialog.count(), 0);
  await page.locator('header button[aria-label="السلة"]').click();
  await dialog
    .getByText(/12\.75|25\.50/)
    .first()
    .waitFor();
  for (const [lang, label] of [
    ["ar", "غسول لحب الشباب"],
    ["en", "Acne cleanser"],
  ]) {
    await page
      .context()
      .addCookies([{ name: "language", value: lang, url: origin }]);
    await page.goto(origin);
    await page
      .locator("#categories")
      .getByText("legacy care", { exact: true })
      .waitFor();
    await page.locator("#categories").getByText(label, { exact: true }).click();
    await page.waitForURL("**/collections?category=acne-cleanser");
    await page
      .locator('main [data-slot=card] a[href="/products/item-4"]')
      .first()
      .waitFor();
    assert.equal(await page.locator("main [data-slot=card]").count(), 1);
    await page.locator("main button[title]").first().click();
    await dialog.getByText(label, { exact: true }).waitFor();
    await page.goto(origin + "/products/item-4");
    await page
      .locator('main a[href="/collections?category=acne-cleanser"]')
      .waitFor();
  }
  products[1].isFeatured = false;
  products[2].isBestSeller = false;
  products[2].category = null;
  await page.goto(origin);
  await rail.waitFor();
  assert.equal(await page.locator("#best,#picks,#bundles").count(), 0);
  await page.close();
  console.log("Passed homepage journeys");
}

async function coldJourneys() {
  const page = await fixturePage({ locale: "en" });
  let count = 0;
  page.on("request", (req) => {
    if (req.url().includes("/products/storefront")) count++;
  });
  let resume;
  catalogGate = new Promise((resolve) => {
    resume = resolve;
  });
  try {
    await page.goto(origin);
    await page.locator("#campaigns h1").waitFor();
    for (const selector of [
      "header",
      "footer",
      ".whatsapp-help",
      "#categories",
      "#new",
      "#best",
      "#brands",
      "#picks",
    ])
      await page.locator(selector).first().waitFor();
    await page.locator("#campaigns a").click();
    await page.waitForURL("**/collections");
    await page.locator("main [data-slot=skeleton]").first().waitFor();
    assert.equal(count, 1);
    await page.getByRole("button", { name: "Switch to Arabic" }).click();
    await page.locator("html[dir=rtl]").waitFor();
  } finally {
    resume();
    catalogGate = undefined;
  }
  await page.locator("main [data-slot=card]").first().waitFor();
  assert((await page.locator("main").innerText()).includes("غسول"));
  await page.close();
  const retry = await fixturePage({ locale: "en" });
  failures = [503, 200];
  await retry.route(
    "**/products/storefront?*",
    (route) => route.abort("timedout"),
    {
      times: 1,
    },
  );
  await retry.goto(origin + "/collections");
  const card = retry.locator("main [data-slot=card]").first();
  await card.waitFor();
  assert.equal(failures.length, 0);
  offline = 503;
  await retry.goto(origin + "/collections");
  await retry
    .getByRole("alert")
    .getByRole("button")
    .waitFor({ timeout: 12000 });
  offline = false;
  await retry.getByRole("alert").getByRole("button").click();
  await card.waitFor();
  await retry.clock.setFixedTime(new Date(Date.now() + 70000));
  offline = 503;
  const refetch = retry.waitForResponse(
    (r) => r.status() === 503 && r.url().includes("/products/storefront"),
  );
  await retry.context().setOffline(true);
  await retry.context().setOffline(false);
  await refetch;
  assert(await card.isVisible());
  assert.equal(await retry.locator("main [data-slot=skeleton]").count(), 0);
  offline = false;
  await retry.close();
  console.log("Passed navigation, language, temporary errors and stale cache");
  if (process.env.SKIP_LONG_DELAYS) return;
  cold = true;
  try {
    await Promise.all(
      [...delays].map(async ([slug, seconds]) => {
        const page = await fixturePage({
          locale: "en",
          userAgent:
            "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Mobile Instagram 350.0",
          viewport: { width: 390, height: 844 },
        });
        const url =
          origin + "/products/" + slug + "?utm_source=instagram&fbclid=ad";
        let attempts = 0;
        page.on("request", (r) => {
          if (r.url().includes("/storefront/" + slug)) attempts++;
        });
        await page.goto(url, { timeout: 10000 });
        await page.locator("header").waitFor();
        await page.locator("main [data-slot=skeleton]").first().waitFor();
        await page.locator("main h1").waitFor({ timeout: 135000 });
        assert.equal(
          await page.locator("main h1").innerText(),
          "Cleanser " + slug.slice(5),
        );
        assert.equal(attempts, 1);
        assert.equal(page.url(), url);
        assert(
          await page.locator("main [data-slot=skeleton]").first().isVisible(),
        );
        await page.close();
        console.log("Passed delayed detail", seconds);
      }),
    );
  } finally {
    cold = false;
  }
}
