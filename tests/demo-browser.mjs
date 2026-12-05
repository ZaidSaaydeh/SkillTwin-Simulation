import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
async function action(name) {
  const response = page.waitForResponse(
    (r) => r.url().endsWith("/actions") && r.request().method() === "POST",
  );
  await page.getByRole("button", { name, exact: true }).click();
  const r = await response;
  assert(r.ok(), await r.text());
  await page.waitForTimeout(100);
}
try {
  await page.goto(process.env.SIM_TEST_URL || "http://127.0.0.1:4173");
  await page
    .getByRole("button", { name: "Start guided demo", exact: true })
    .click();
  for (const attempt of [1, 2]) {
    await action("Begin guided installation");
    for (let n = 0; n < 4; n++) await action("Continue demonstration");
    await action("Review demonstration");
    await action("Submit recorded evidence");
    await page
      .getByRole("heading", {
        name: "Your practice, made visible.",
        exact: true,
      })
      .waitFor({ timeout: 240000 });
    assert.equal(
      (await page.locator(".practice-level b").textContent()).trim(),
      attempt === 1 ? "U" : "D",
    );
    await page.waitForFunction(
      () => !document.body.textContent.includes("Retrieving feedback…"),
      { timeout: 240000 },
    );
    await page.screenshot({
      path: "test-results/demo-" + attempt + ".png",
      fullPage: true,
    });
    console.log(
      "PASS guided browser attempt",
      attempt,
      "real level",
      attempt === 1 ? "U" : "D",
    );
    if (attempt === 1) {
      const arabic = page.waitForResponse(
        async (response) => {
          if (
            response.request().method() !== "GET" ||
            !response.url().includes("/api/sim/sessions/")
          )
            return false;
          const value = await response.json();
          return (
            value.feedbackLang === "ar" && value.feedback?.items?.length > 0
          );
        },
        { timeout: 240000 },
      );
      await action("العربية");
      const report = await (await arabic).json();
      assert(
        report.feedback.items.every((item) =>
          /[\u0600-\u06ff]/.test(item.text),
        ),
      );
      console.log("PASS real Arabic feedback after language switch");
      await action("English");
      await page.waitForFunction(
        () => !document.body.textContent.includes("Retrieving feedback…"),
        undefined,
        { timeout: 240000 },
      );
      await action("Run corrective practice");
    }
  }
  assert(
    await page
      .getByText("Practice level comparison · U → D", { exact: true })
      .isVisible(),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
