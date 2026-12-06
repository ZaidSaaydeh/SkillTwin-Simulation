import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const button = (name) => page.getByRole("button", { name, exact: true });
const heading = (name) => page.getByRole("heading", { name, exact: true });
async function fits(width) {
  await page.setViewportSize({ width, height: 1000 });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    "overflow at " + width,
  );
  const toggle = await page.getByTestId("role-toggle").boundingBox();
  const lang = await page.locator(".topbar .lang").boundingBox();
  assert(
    toggle &&
      lang &&
      Math.abs(toggle.y + toggle.height / 2 - lang.y - lang.height / 2) < 3,
    "role and language must be adjacent at " + width,
  );
}
try {
  await page.goto(process.env.SIM_TEST_URL || "http://127.0.0.1:4173");
  await page
    .getByRole("button", { name: "Enter studio", exact: true })
    .first()
    .click();
  await button("Begin practice").click();
  await button("Router").click();
  await button("Switch").click();
  await page.getByText("1 cables", { exact: true }).waitFor();
  const explanation = page.locator("main textarea").first();
  await explanation.fill("Unsubmitted note preserved when switching views.");
  const attemptHash = new URL(page.url()).hash;
  await button("Teacher").click();
  await heading("Teacher dashboard").waitFor();
  assert.equal(await button("Teacher").getAttribute("aria-pressed"), "true");
  await heading("Class performance summary").waitFor();
  await page
    .locator(".teacher-roster button")
    .filter({ hasText: /Learner/ })
    .click();
  await heading("Evidence explorer").waitFor();
  await page
    .locator("#teacher-evidence")
    .getByText(/Cable connected/)
    .waitFor();
  await button("Back to classroom").click();
  await button("Demo classroom").click();
  await page.getByText(/DEMO · Fictional learners/).waitFor();
  await page.getByRole("button", { name: /Demo student 01/ }).waitFor();
  assert.equal(await page.locator(".teacher-roster li").count(), 5);
  await page
    .getByText("Engine class summary", { exact: true })
    .first()
    .waitFor();
  for (const width of [1440, 768, 390, 360]) await fits(width);
  assert(await page.locator(".teacher-heat-cards").first().isVisible());
  await page.getByLabel("Unit", { exact: true }).selectOption("bus_u3");
  assert.equal(await page.locator(".teacher-roster li").count(), 2);
  await page.getByLabel("Practice level", { exact: true }).selectOption("D");
  assert.equal(await page.locator(".teacher-roster li").count(), 1);
  await page.getByLabel("Needs review only", { exact: true }).check();
  assert.equal(await page.locator(".teacher-roster li").count(), 1);
  await page.getByRole("button", { name: /Demo student 04/ }).click();
  await heading("Assessment report").waitFor();
  await heading("Student explanations").waitFor();
  assert(
    await page
      .getByText("Needs teacher review", { exact: true })
      .first()
      .isVisible(),
  );
  await button("Back to classroom").click();
  await page.getByLabel("Unit", { exact: true }).selectOption("all");
  await page.getByLabel("Practice level", { exact: true }).selectOption("all");
  await page.getByLabel("Needs review only", { exact: true }).uncheck();
  await page.getByLabel("Search students", { exact: true }).fill("demo-01");
  assert.equal(await page.locator(".teacher-roster li").count(), 1);
  await page.getByRole("button", { name: /Demo student 01/ }).click();
  await heading("Attempt comparison").waitFor();
  assert(await page.getByText("U → D", { exact: true }).isVisible());
  await page.getByRole("button", { name: /#1 · U/ }).click();
  await page.getByLabel("Evidence type", { exact: true }).selectOption("hint");
  await page
    .getByText(/L1 · NET1 · Hint/)
    .or(page.getByText(/NET1 · Hint/))
    .first()
    .waitFor();
  await page
    .getByLabel("Evidence type", { exact: true })
    .selectOption("warning");
  await page
    .getByText(/Firewall disabled/)
    .first()
    .waitFor();
  await page
    .getByLabel("Note for this attempt", { exact: true })
    .fill("Revisit addressing with the class.");
  await button("Save note").click();
  await page.getByText("Note saved", { exact: true }).waitFor();
  await page.getByRole("button", { name: /#2 · D/ }).click();
  await page.getByLabel("Note for this attempt").waitFor();
  assert.equal(await page.getByLabel("Note for this attempt").inputValue(), "");
  await page.getByRole("button", { name: /#1 · U/ }).click();
  await page.getByLabel("Note for this attempt").waitFor();
  assert.equal(
    await page.getByLabel("Note for this attempt").inputValue(),
    "Revisit addressing with the class.",
  );
  await button("العربية").click();
  await heading("مقارنة المحاولات").waitFor();
  assert.equal(await page.locator("html").getAttribute("dir"), "rtl");
  await fits(360);
  await button("العودة إلى الصف").click();
  await heading("لوحة المعلم").waitFor();
  await button("الصف التجريبي").click();
  await page.getByRole("button", { name: /طالب تجريبي 01/ }).waitFor();
  await fits(390);
  await button("طالب").click();
  assert.equal(new URL(page.url()).hash, attemptHash);
  await heading("توصيل الأجهزة").waitFor();
  assert.equal(
    await explanation.inputValue(),
    "Unsubmitted note preserved when switching views.",
  );
  await button("English").click();
  await page.getByText("1 cables", { exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS teacher toggle, dashboard, saved data, demo source, real engine summary, filters, reports, evidence, U→D comparison, isolated notes, Arabic RTL, responsive layout, and student state preservation",
  );
} finally {
  await browser.close();
}
