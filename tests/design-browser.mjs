import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const target = process.env.SIM_TEST_URL || "http://127.0.0.1:4173";
const dir = "test-results/design";
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  chromiumSandbox: true,
});
const issues = [];
let layouts = 0,
  checks = 0;
try {
  for (const lang of ["en", "ar"])
    for (const theme of ["light", "dark"]) {
      const ar = lang === "ar",
        t = (en, arabic) => (ar ? arabic : en);
      const ctx = await browser.newContext({
        viewport: { width: 1440, height: 940 },
        reducedMotion: "reduce",
      });
      const p = await ctx.newPage();
      p.on("pageerror", (err) =>
        issues.push({ screen: "runtime", message: err.message }),
      );
      const b = (name) =>
        p.getByRole("button", { name, exact: typeof name === "string" });
      async function inspect(screen) {
        await p.evaluate(() => document.fonts.ready);
        for (const w of [360, 390, 768, 1024, 1440, 1920]) {
          await p.setViewportSize({ width: w, height: 940 });
          await p.waitForTimeout(32);
          const bad = await p.evaluate(() => ({
            overflow: document.documentElement.scrollWidth - innerWidth,
            broken: [...document.images]
              .filter((i) => i.complete && !i.naturalWidth)
              .map((i) => i.src),
          }));
          if (bad.overflow > 1 || bad.broken.length)
            issues.push({ screen, lang, theme, w, ...bad });
          if (screen === "NET1" && w < 801) {
            const review = await p
              .locator(".mission-nav > button:last-child")
              .boundingBox();
            const nav = await p.locator(".mission-nav nav").boundingBox();
            assert(
              review.y + review.height <= nav.y + 1,
              "Mission nav overlaps mobile review",
            );
          }
          layouts++;
          if (
            (w === 1440 || w === 390) &&
            [
              "landing",
              "NET1",
              "CF",
              "teacher",
              "signature",
              "review",
              "assessment",
            ].includes(screen)
          ) {
            await p.screenshot({
              path: path.join(dir, [screen, lang, theme, w].join("-") + ".jpg"),
              type: "jpeg",
              quality: 84,
            });
          }
        }
        if (process.env.AXE_PATH)
          for (const w of [390, 1440]) {
            await p.setViewportSize({ width: w, height: 940 });
            await p.addScriptTag({ path: process.env.AXE_PATH });
            const flags = await p.evaluate(async () => {
              const report = await window.axe.run(document, {
                runOnly: {
                  type: "tag",
                  values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
                },
              });
              return report.violations.map((v) => ({
                id: v.id,
                nodes: v.nodes
                  .slice(0, 4)
                  .map((n) => ({
                    target: n.target,
                    summary: n.failureSummary,
                  })),
              }));
            });
            if (flags.length) issues.push({ screen, lang, theme, w, flags });
            checks++;
          }
      }
      try {
        await p.goto(target);
        await b("Explore studios").waitFor();
        if (ar) await b("العربية").click();
        if (theme === "dark") await b(t("Dark mode", "الوضع الداكن")).click();
        await p.reload();
        await b(t("Explore studios", "استكشف المختبرات")).waitFor();
        assert.equal(await p.locator("html").getAttribute("lang"), lang);
        assert.equal(await p.locator("html").getAttribute("data-theme"), theme);
        await inspect("landing");
        await b(t("Explore studios", "استكشف المختبرات")).click();
        await inspect("catalog");
        for (const [i, ids] of [
          [0, ["NET1", "NET2", "NET3", "NET4", "NET5"]],
          [1, ["CF", "BE", "RISK"]],
        ]) {
          await b(t("Enter studio", "دخول المختبر")).nth(i).click();
          await b(t("Begin practice", "بدء التدريب")).waitFor();
          await inspect(i ? "cafe-brief" : "office-brief");
            await b(t("How to use your workbench","كيفية استخدام مساحة العمل")).click();
            await p.getByRole("dialog").waitFor();
            await p.keyboard.press("Escape");
            assert(await b(t("How to use your workbench","كيفية استخدام مساحة العمل")).evaluate(e=>e===document.activeElement));
          await b(t("Begin practice", "بدء التدريب")).click();
          for (const [j, id] of ids.entries()) {
            if (j) await p.locator(".mission-nav nav button").nth(j).click();
            await p
              .locator(".workspace-head > span")
              .filter({ hasText: id + " /" })
              .waitFor();
            if (id === "NET1") {
              await p.locator(".inspector summary").first().click();
              assert(!(await p.locator(".inspector").evaluate((e) => e.open)));
              await p.locator(".inspector summary").first().click();
              await b("Router").dragTo(b("Switch"));
              await p.locator(".network-map line").first().waitFor({state:"attached"});
              await p.getByText(t("1 cables","1 كابلات"),{exact:true}).waitFor();
            }
            await inspect(id);
          }
          await b(t("Review attempt", "مراجعة المحاولة")).click();
          await p.locator(".review-list").waitFor();
          await inspect("review");
          if (!i) await b(t("All studios", "جميع المختبرات")).click();
        }
        await b(t("Submit recorded evidence", "إرسال الأدلة المسجلة")).click();
        await p.locator(".report-hero").waitFor({ timeout: 240000 });
        await inspect("assessment");
        await b(t("Teacher", "معلم")).click();
        await b(t("Demo classroom", "الصف التجريبي")).click();
        const student = b(ar ? /طالب تجريبي 01/ : /Demo student 01/);
        await student.waitFor();
        await inspect("teacher");
        await student.click();
        await p.locator(".teacher-shell .signature .skill-modules button").last().click();
        await p.locator(".teacher-shell .signature-detail details summary").first().click();
        await p.locator(".teacher-shell .signature-detail details[open]").waitFor();
        await p
          .locator(".teacher-shell .signature")
          .evaluate((e) => e.scrollIntoView({ block: "start" }));
        await inspect("signature");
        console.log(
          "Checked",
          lang,
          theme,
          "layouts",
          layouts,
          "axe",
          checks,
          "issues",
          issues.length,
        );
      } finally {
        await ctx.close();
        fs.writeFileSync(dir + "/audit.json", JSON.stringify(issues, null, 2));
      }
    }
} finally {
  await browser.close();
}
assert.equal(issues.length, 0, "Review " + dir + "/audit.json");
console.log(
  "PASS",
  layouts,
  "responsive states;",
  checks,
  "accessibility scans",
);
