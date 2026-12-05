import assert from "node:assert/strict";
import { app } from "../server/index.mjs";
import { classSummary } from "../server/teacher.mjs";
import { client } from "./client.mjs";
const { server, core, engine } = app({ file: ":memory:" });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const c = client("http://127.0.0.1:" + server.address().port);
function verify(s) {
  assert(s.report.integrity.quotes_verified);
  assert(
    s.feedback?.items?.every(
      (x) => x.origin === "template" || x.origin === "generated_verified",
    ),
  );
  console.log(
    s.unit,
    "attempt",
    s.num,
    "practice level",
    s.report.practice_level,
    "skills",
    s.report.skills
      .map((x) => x.id + " " + x.verified + "/" + x.total)
      .join(", "),
    "feedback",
    s.feedback.items.map((x) => x.origin),
  );
}
try {
  await c.start("it_u4", true);
  let first;
  for (const i of [1, 2]) {
    if (i === 2) await c.act("new_attempt");
    for (let k = 0; k < 5; k++) await c.act("demo_step");
    const s = await c.finish();
    verify(s);
    const q = (id) => s.report.requirements.find((x) => x.id === id);
    assert.equal(q("R1").status, i === 1 ? "PARTIAL" : "VERIFIED");
    assert.equal(q("R2").status, i === 1 ? "CONTRADICTED" : "VERIFIED");
    assert.equal(q("R4").status, i === 1 ? "PARTIAL" : "VERIFIED");
    const log = (await c.req("sessions/" + s.id + "/history")).flatMap(
      (e) => e.log,
    );
    assert(
      s.report.requirements.every((q) =>
        q.evidence.every((e) => log.some((l) => l.id === e.log_id)),
      ),
    );
    if (i === 1) first = s;
    else
      assert.equal(
        s.previous[0].report.generated_at,
        first.report.generated_at,
      );
  }
  const summary = await classSummary(core, engine, "it_u4", {
    includeDemo: true,
  });
  assert.equal(summary.students, 1);
  await c.start("bus_u3");
  await c.act("enter");
  await c.act("submit_cash_flow", {
    sheet: {
      opening: [100, -50, 10],
      inflows: [750, 1100, 1300],
      fixed: [600, 600, 600],
      variable: [300, 440, 520],
      outflows: [900, 1040, 1120],
      net: [-150, 60, 180],
      closing: [-50, 10, 190],
    },
    shortfall: [1],
  });
  await c.act("claim", {
    text: "يوضح توقع التدفق النقدي متى يمكن للمقهى دفع فواتيره ومتى يحتاج إلى سيولة إضافية.",
  });
  await c.act("enter", {}, "BE");
  await c.act("submit_break_even", {
    contribution: 3,
    units: 200,
    below: [1],
    fixedClass: "fixed",
    variableClass: "variable",
  });
  await c.act("claim", {
    text: "Break-even is the number of cups needed to cover all costs. Selling only 150 cups in the first month leaves the café below its 200-cup threshold.",
  });
  await c.act("claim", {
    text: "The café will make a profit when selling fewer cups than the break-even volume.",
  });
  await c.act("enter", {}, "RISK");
  await c.act("submit_revised_forecast", { balances: [-250, 10, 190] });
  await c.act("explore_decision", { decision: "short_term_overdraft" });
  await c.act("choose_decision", {
    decision: "short_term_overdraft",
    text: "The late payment reduces cash available for month one. The overdraft covers the immediate shortage but adds interest. Running out of cash matters most because the café must pay bills before the customer pays.",
  });
  const s = await c.finish();
  verify(s);
  assert.equal(
    s.report.requirements.find((q) => q.id === "R4").status,
    "VERIFIED",
  );
  console.log(
    "Opposing BE claims preserved; engine R7",
    s.report.requirements.find((q) => q.id === "R7").status,
    "teacher review",
    s.report.requirements.find((q) => q.id === "R7").needs_teacher_review,
  );
} finally {
  await new Promise((r) => server.close(r));
  core.db.close();
}
