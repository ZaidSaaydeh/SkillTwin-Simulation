// Generates fictional classroom attempts using normal simulation actions and the real engine.
import { writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { createCore } from "../server/core.mjs";
import { demoSteps } from "../server/demo.mjs";
import { assessment } from "../server/engine.mjs";

const core = createCore(":memory:");
const engine = assessment(core, {
  url: process.env.ENGINE_URL || "http://127.0.0.1:8000",
});
const demos = [
  { id: "demo-01", unit: "it_u4", runs: ["errors", "corrected"] },
  { id: "demo-02", unit: "it_u4", runs: ["pass"] },
  { id: "demo-03", unit: "it_u4", runs: ["merit"] },
  { id: "demo-04", unit: "bus_u3", runs: ["conflict"] },
  { id: "demo-05", unit: "bus_u3", runs: ["errors"] },
];
function finance(act, mode) {
  const correct = mode !== "errors";
  act("enter", {}, "CF");
  act(
    "submit_cash_flow",
    {
      sheet: {
        opening: [100, -50, 10],
        inflows: [750, 1100, 1300],
        fixed: [600, 600, 600],
        variable: [300, 440, 520],
        outflows: [900, 1040, 1120],
        net: [-150, 60, 180],
        closing: correct ? [-50, 10, 190] : [250, 310, 490],
      },
      shortfall: correct ? [1] : [],
    },
    "CF",
  );
  act(
    "claim",
    {
      text: "يوضح توقع التدفق النقدي متى يمكن للمقهى دفع فواتيره ومتى يحتاج إلى سيولة إضافية.",
    },
    "CF",
  );
  act("enter", {}, "BE");
  act(
    "submit_break_even",
    {
      contribution: 3,
      units: correct ? 200 : 120,
      below: correct ? [1] : [],
      fixedClass: "fixed",
      variableClass: "variable",
    },
    "BE",
  );
  if (correct)
    act(
      "claim",
      {
        text: "Break-even is the number of cups needed to cover all costs. Selling only 150 cups in the first month leaves the café below its 200-cup threshold.",
      },
      "BE",
    );
  act(
    "claim",
    {
      text: "The café will make a profit when selling fewer cups than the break-even volume.",
    },
    "BE",
  );
  act("enter", {}, "RISK");
  act(
    "submit_revised_forecast",
    { balances: correct ? [-250, 10, 190] : [-50, 10, 190] },
    "RISK",
  );
  act("explore_decision", { decision: "short_term_overdraft" }, "RISK");
  act(
    "choose_decision",
    {
      decision: "short_term_overdraft",
      text: correct
        ? "The late payment reduces cash available for month one. The overdraft covers the immediate shortage but adds interest. Running out of cash matters most because the café must pay bills before the customer pays."
        : "I selected the overdraft because it was available.",
    },
    "RISK",
  );
}
async function capture(demo) {
  const seedOwner = core.owner();
  let attempt = core.create(seedOwner, {
    unit: demo.unit,
    lang: "en",
    demo: false,
    requestId: randomUUID(),
  });
  const apply = (action, payload = {}, task = attempt.mission) => {
    attempt = core.mutate(seedOwner, attempt.id, {
      requestId: randomUUID(),
      revision: attempt.rev,
      task,
      action,
      payload,
    });
  };
  const attempts = [];
  for (const mode of demo.runs) {
    if (attempts.length) apply("new_attempt");
    if (demo.unit === "it_u4") {
      for (let stage = 0; stage < (mode === "pass" ? 4 : 5); stage++) {
        const { task, commands } = demoSteps(stage, mode !== "errors");
        for (const command of commands) {
          if (mode === "merit" && task === "NET4" && command.action === "claim")
            continue;
          apply(command.action, command.payload, task);
          if (
            mode === "errors" &&
            task === "NET1" &&
            command.action === "enter"
          )
            apply("hint", { requirement: "R1", level: 1 }, task);
        }
      }
    } else finance(apply, mode);
    apply("review");
    apply("submit");
    const report = await engine.post("/assess", {
      unit_id: demo.unit,
      audience: "student",
      log: attempt.snapshot,
    });
    if (!report.integrity?.quotes_verified)
      throw Error("Seed assessment evidence did not verify");
    const {
      practice_level,
      practice_level_note,
      skills,
      requirements,
      recommended_exercises,
      integrity,
    } = report;
    const criteria = Object.fromEntries(
      Object.entries(report.criteria).map(([id, criterion]) => [
        id,
        { status: criterion.status, source: criterion.source },
      ]),
    );
    const safeReport = {
      practice_level,
      practice_level_note,
      skills,
      requirements,
      criteria,
      recommended_exercises,
      integrity,
    };
    const events = core
      .history(attempt.id)
      .map(({ id, seq, t, task, action, code, tone, input, detail, log }) => ({
        id,
        seq,
        t,
        task,
        action,
        code,
        tone,
        input,
        detail,
        log,
      }));
    const id = demo.id + "-" + attempt.num;
    attempts.push({
      id,
      num: attempt.num,
      status: "ASSESSED",
      date: attempt.submitted,
      report: safeReport,
      events,
      log: attempt.snapshot,
      submitted: true,
    });
    core.save({ ...attempt, status: "ASSESSED", report: safeReport });
    attempt = core.read(seedOwner, attempt.id);
    console.log(
      demo.id,
      attempt.num,
      practice_level,
      requirements.filter((q) => q.needs_teacher_review).map((q) => q.id),
    );
  }
  return { id: demo.id, unit: demo.unit, attempts };
}
try {
  const classroom = [];
  for (let i = 0; i < demos.length; i += 2)
    classroom.push(...(await Promise.all(demos.slice(i, i + 2).map(capture))));
  await writeFile(
    new URL("../server/demo-classroom.json", import.meta.url),
    JSON.stringify(classroom) + "\n",
  );
} finally {
  core.db.close();
}
