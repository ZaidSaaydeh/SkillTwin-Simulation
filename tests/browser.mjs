import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { app } from "../server/index.mjs";
const outageApp = app({
  file: ":memory:",
  engineUrl: "http://127.0.0.1:1",
  timeout: 500,
});
await new Promise((resolve) =>
  outageApp.server.listen(0, "127.0.0.1", resolve),
);
const browser = await chromium.launch({ channel: "chrome", headless: true });
mkdirSync("test-results", { recursive: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
const page = await context.newPage(),
  errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const button = (name) => page.getByRole("button", { name, exact: true });
async function action(name) {
  const response = page.waitForResponse(
    (r) => r.url().endsWith("/actions") && r.request().method() === "POST",
  );
  await button(name).click();
  const r = await response;
  assert(r.ok(), await r.text());
  await page.waitForTimeout(90);
}
async function fit(width) {
  await page.setViewportSize({ width, height: 1000 });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    "page overflows at " + width,
  );
}
try {
  await page.goto(process.env.SIM_TEST_URL || "http://127.0.0.1:4173");
  await page
    .getByRole("heading", { name: "IT Networking", exact: true })
    .waitFor();
  await page.screenshot({ path: "test-results/catalog.png", fullPage: true });
  await page
    .getByRole("button", { name: "Enter studio", exact: true })
    .first()
    .click();
  await button("Begin practice").waitFor();
  await action("Begin practice");
  for (const to of ["Router", "Server", "PC1", "PC2", "Printer"]) {
    await button("Switch").click();
    await action(to);
  }
  await page.screenshot({ path: "test-results/network.png", fullPage: true });
  await page.reload();
  await page.getByText("5 cables", { exact: true }).waitFor();
  for (const w of [360, 390, 768, 1440]) await fit(w);
  await action("Open hint 1");
  await page
    .locator("textarea")
    .fill("The switch connects the office devices.");
  await action("Record explanation");

  await page.getByRole("button", { name: /2 Configure addresses/ }).click();
  await page.getByLabel("IPv4 address", { exact: true }).waitFor();
  for (const [device, end] of Object.entries({
    Router: 1,
    Server: 10,
    PC1: 21,
    PC2: 22,
    Printer: 30,
  })) {
    await button(device).click();
    await page
      .getByLabel("IPv4 address", { exact: true })
      .fill("192.168.1." + end);
    await page
      .getByLabel("Office default gateway", { exact: true })
      .fill("192.168.1.1");
    await action("Apply configuration");
  }
  await page.getByRole("button", { name: /3 Test connectivity/ }).click();
  await action("ipconfig");
  await action("PC1 → Server —");
  assert(
    await page
      .locator(".terminal")
      .innerText()
      .then((x) => x.includes("Reply received")),
  );
  await page.getByRole("button", { name: /4 Secure the office/ }).click();
  await action("Disable");
  await action("Enable");
  await action("Change credential");
  await action("Assign account");
  await action("Apply permissions");
  await action("Test access for Clerk");
  await page.getByRole("button", { name: /5 Client review/ }).click();
  await action("Ask the office manager");
  await action("العربية");
  assert.equal(await page.locator("html").getAttribute("dir"), "rtl");
  await fit(390);
  await page.screenshot({ path: "test-results/arabic.png", fullPage: true });
  await action("English");
  await button("All studios").click();
  await page
    .getByRole("button", { name: "Enter studio", exact: true })
    .last()
    .click();
  await action("Begin practice");
  const values = {
    "Opening balance": [100, -50, 10],
    "Cash inflows": [750, 1100, 1300],
    "Fixed costs": [600, 600, 600],
    "Variable costs": [300, 440, 520],
    "Total outflows": [900, 1040, 1120],
    "Net cash flow": [-150, 60, 180],
    "Closing balance": [-50, 10, 190],
  };
  for (const [name, nums] of Object.entries(values))
    for (let i = 0; i < 3; i++) {
      const field = page.getByLabel(name + " " + (i + 1), { exact: true });
      await field.fill(String(nums[i]));
      const response = page.waitForResponse((r) =>
        r.url().endsWith("/actions"),
      );
      await field.blur();
      await response;
      await page.waitForTimeout(100);
    }
  await page.getByRole("checkbox", { name: "Month 1", exact: true }).check();
  await action("File forecast");
  await page.screenshot({ path: "test-results/finance.png", fullPage: true });
  await page.getByRole("button", { name: /2 Break-even analysis/ }).click();
  await page
    .getByLabel("Contribution per cup · JOD", { exact: true })
    .fill("3");
  await page.getByLabel("Break-even · whole cups", { exact: true }).fill("200");
  assert.equal(await page.locator(".be-plot").count(), 0);
  await action("File calculation");
  const points = async (series) =>
    (
      await page
        .locator(`polyline[data-series="${series}"]`)
        .getAttribute("points")
    )
      .split(" ")
      .map((point) => point.split(",").map(Number));
  const [revenue, cost] = await Promise.all([
    points("revenue"),
    points("cost"),
  ]);
  const slope = ([start, end]) => (end[1] - start[1]) / (end[0] - start[0]);
  const crossingCups =
    ((cost[0][1] - revenue[0][1]) / (slope(revenue) - slope(cost)) / 370) * 300;
  assert(Math.abs(crossingCups - 200) < 0.01);
  await page.getByRole("button", { name: /3 Financial risk decision/ }).click();
  for (const [i, v] of [-250, 10, 190].entries())
    await page
      .getByLabel("Revised closing balance " + (i + 1), { exact: true })
      .fill(String(v));
  await action("File revised forecast");
  await action("Project consequences");
  assert(await page.getByText("200 → 172", { exact: true }).isVisible());
  await page
    .getByLabel(
      "Why this decision? Explain its benefit, drawback and your priority.",
    )
    .fill(
      "The price increase improves available cash, but customers may buy less.",
    );
  await action("Commit decision");
  for (const w of [360, 390, 768, 1440]) await fit(w);
  await action("Review attempt");
  await page.getByRole("heading", { name: "Review your attempt" }).waitFor();
  await action("Submit recorded evidence");
  await page
    .getByRole("heading", { name: "Your practice, made visible.", exact: true })
    .waitFor({ timeout: 240000 });
  await page.screenshot({ path: "test-results/report.png", fullPage: true });
  await page.waitForFunction(
    () => !document.body.textContent.includes("Retrieving feedback…"),
    { timeout: 240000 },
  );
  await action("Start another practice attempt");
  await action("Review attempt");
  await action("Submit recorded evidence");
  await page
    .getByRole("heading", { name: "Your practice, made visible.", exact: true })
    .waitFor({ timeout: 240000 });
  await page.goto("http://127.0.0.1:" + outageApp.server.address().port);
  await button("Enter studio").first().click();
  await action("Begin practice");
  await action("Review attempt");
  await action("Submit recorded evidence");
  await page
    .getByRole("heading", { name: "Assessment unavailable", exact: true })
    .waitFor({ timeout: 240000 });
  await action("Retry assessment");
  await page
    .getByRole("heading", { name: "Assessment unavailable", exact: true })
    .waitFor({ timeout: 240000 });
  assert.deepEqual(errors, []);
  console.log(
    "PASS browser interactions across eight missions, restore, bilingual RTL, 4 widths, submission failure and retry",
  );
} finally {
  await browser.close();
  await Promise.all(outageApp.engine.active.values());
  await new Promise((resolve) => outageApp.server.close(resolve));
  outageApp.core.db.close();
}
