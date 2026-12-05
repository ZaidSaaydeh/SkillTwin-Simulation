import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});
const page = await context.newPage();
const b = (name) => page.getByRole("button", { name, exact: true });
async function action(name) {
  const p = page.waitForResponse((r) => r.url().endsWith("/actions"));
  await b(name).tap();
  assert((await p).ok());
  await page.waitForTimeout(100);
}
try {
  await page.goto(process.env.SIM_TEST_URL || "http://127.0.0.1:4173");
  await b("Enter studio").first().tap();
  await action("Begin practice");
  await b("Router").focus();
  await page.keyboard.press("Enter");
  await b("Switch").focus();
  const response = page.waitForResponse((r) => r.url().endsWith("/actions"));
  await page.keyboard.press("Enter");
  assert((await response).ok());
  await page.getByText("1 cables", { exact: true }).waitFor();
  let interrupted = false;
  await page.route("**/api/sim/sessions/*/actions", async (route) => {
    const q = route.request().postDataJSON();
    if (!interrupted && q.action === "connect") {
      interrupted = true;
      await route.fetch();
      await route.abort("failed");
    } else await route.continue();
  });
  await b("Switch").tap();
  await b("PC1").tap();
  await page.getByRole("alert").waitFor();
  await b("Retry").tap();
  await page.getByText("2 cables", { exact: true }).waitFor();
  await page.unroute("**/api/sim/sessions/*/actions");
  for (const [unit, names] of [
    [
      "it_u4",
      [
        "Connect devices",
        "Configure addresses",
        "Test connectivity",
        "Secure the office",
        "Client review",
      ],
    ],
    [
      "bus_u3",
      ["Cash flow forecast", "Break-even analysis", "Financial risk decision"],
    ],
  ]) {
    if (unit === "bus_u3") {
      await b("All studios").tap();
      await b("Enter studio").last().tap();
      await action("Begin practice");
    }
    for (const name of names) {
      const button = page
        .locator(".mission-nav nav button")
        .filter({ hasText: name });
      await button.tap();
      await page.waitForTimeout(100);
      for (const width of [360, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 950 });
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          name + " " + width,
        );
      }
      await action("العربية");
      assert.equal(await page.locator("html").getAttribute("dir"), "rtl");
      await page.setViewportSize({ width: 360, height: 950 });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      );
      await action("English");
    }
  }
  await page
    .locator(".mission-nav nav button")
    .filter({ hasText: "Cash flow forecast" })
    .tap();
  await page.getByLabel("Opening balance 1", { exact: true }).fill("100");
  await page.keyboard.press("Tab");
  await page.keyboard.type("-50");
  await page.keyboard.press("Tab");
  await page.keyboard.type("10");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(900);
  await page.reload();
  await page.getByLabel("Opening balance 3", { exact: true }).waitFor();
  assert.equal(
    await page.getByLabel("Opening balance 3", { exact: true }).inputValue(),
    "10",
  );
  console.log(
    "PASS keyboard cable, touch controls, uncertain-save retry, rapid cell navigation, all missions at four widths and Arabic RTL",
  );
} finally {
  await browser.close();
}
