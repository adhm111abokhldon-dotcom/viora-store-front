import { chromium } from "playwright";
import assert from "node:assert/strict";
const origin = "http://127.0.0.1:3109";
const products = await fetch(
  "https://viora-store-backend.onrender.com/api/products/storefront",
).then((r) => r.json());
const item = products.find((p) => p.isAvailable && p.images.length);
assert(item, "Need an available product with a photo");
const price = "$" + Number(item.defaultSalePrice).toFixed(2);
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
});
try {
  for (const width of [360, 390, 768, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 850 } });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    let handoff;
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.hostname === "wa.me") {
        handoff = url;
        return route.fulfill({ body: "intercepted" });
      }
      return url.origin === origin ? route.continue() : route.abort();
    });
    async function fits() {
      const bounds = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        ...Array.from(document.querySelectorAll("[role=dialog]")).map(
          (el) => el.scrollWidth,
        ),
      ]);
      assert(
        bounds.every((n) => n <= width),
        width + " overflow " + bounds + " " + page.url(),
      );
    }
    for (const lang of ["en", "ar"]) {
      const ar = lang === "ar";
      await page
        .context()
        .addCookies([{ name: "language", value: lang, url: origin }]);
      await page.goto(origin);
      await page.locator("#picks").waitFor();
      assert.equal(
        await page.locator("html").getAttribute("dir"),
        ar ? "rtl" : "ltr",
      );
      await fits();
      if (width < 1024) {
        await page.locator("header button").first().click();
        await page.getByRole("dialog").waitFor();
        await fits();
        await page.keyboard.press("Escape");
      }
      if (width === 390 && !ar) {
        await page.getByRole("button", { name: "Search", exact: true }).click();
        await page
          .getByRole("dialog")
          .locator("input")
          .fill(item.name.split(" ")[0]);
        await page.getByRole("dialog").locator("input").press("Enter");
        await page.waitForURL("**/search?q=*");
        await page.locator("[data-slot=card]").first().waitFor();
        await fits();
        await page.goto(origin);
      }
      await page.locator('main a[href="/collections"]').first().click();
      await page.waitForURL("**/collections");
      await page.locator("[data-slot=card]").first().waitFor();
      await fits();
      await page
        .locator('a[href="/products/' + item.slug + '"]')
        .first()
        .click();
      await page.waitForURL("**/products/*");
      await page.locator("main h1").waitFor();
      await page
        .locator("main img")
        .first()
        .evaluate((i) => i.decode());
      await page.getByText(price, { exact: true }).first().waitFor();
      await fits();
      if ((width === 360 && ar) || (width === 1440 && !ar)) {
        handoff = null;
        await page
          .getByRole("button", {
            name: ar ? "أضيفي إلى السلة" : "Add to cart",
            exact: true,
          })
          .first()
          .click();
        await page.getByRole("dialog").waitFor();
        await fits();
        await page.getByRole("dialog").locator('a[href="/cart"]').click();
        await page.waitForURL("**/cart");
        await page.reload();
        await page.getByText("USD " + price).waitFor();
        await fits();
        await page.locator('main a[href="/checkout"]').click();
        for (const [key, val] of Object.entries({
          name: "Test",
          phone: "000000000",
          city: "Beirut",
          address: "Test & #2",
        }))
          await page.fill("#" + key, val);
        await fits();
        await page.locator("button[type=submit]").click();
        await page.waitForURL("https://wa.me/**");
        const msg = handoff.searchParams.get("text");
        for (const str of [item.name, price, "Test & #2"])
          assert(msg.includes(str));
        console.log("Verified handoff", width, lang, price);
      }
      console.log("Passed", width, lang);
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
