import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { app } from "../server/index.mjs";
import { client } from "./client.mjs";
import seed from "../server/demo-classroom.json" with { type: "json" };

async function fixture(fn) {
  const { server, core } = app({
    file: ":memory:",
    engineUrl: "http://127.0.0.1:1",
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = "http://127.0.0.1:" + server.address().port;
  try {
    await fn(client(base), client(base), core, base);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    core.db.close();
  }
}
test("teacher cohort distinguishes stored practice, seeded evidence and private guided demo", () =>
  fixture(async (a, b) => {
    const attempt = await a.start("it_u4");
    await a.act("enter", {}, "NET1");
    await a.act("claim", { text: "My own explanation." }, "NET1");
    const privateRows = await a.req("teacher?cohort=practice");
    assert.equal(privateRows.metrics.students, 1);
    assert.equal(privateRows.students[0].level, null);
    assert.equal(privateRows.students[0].kind, "saved");
    assert.equal((await b.req("teacher?cohort=practice")).metrics.students, 0);
    await assert.rejects(
      b.req("teacher/students/" + attempt.session),
      /missing_attempt/,
    );
    await assert.rejects(
      b.req("teacher/attempts/" + attempt.id),
      /missing_attempt/,
    );
    await assert.rejects(
      b.req("teacher/attempts/" + attempt.id + "/note", {
        note: "wrong browser",
      }),
      /missing_attempt/,
    );
    await a.start("it_u4", true);
    const demo = await a.req("teacher?cohort=demo");
    assert.equal(demo.metrics.students, seed.length + 1);
    assert.equal(demo.students.filter((s) => s.kind === "guided").length, 1);
    assert.equal(
      (await b.req("teacher?cohort=demo")).metrics.students,
      seed.length,
    );
    assert.equal(demo.metrics.improved, 1);
    assert(demo.metrics.reviews >= 1);
    assert(Object.values(demo.distribution).every((count) => count > 0));
    assert(demo.mistakes.find((row) => row.id === "unsafe").count === 1);
  }));
test("teacher evidence matches the frozen seed log and notes remain per browser and per attempt", () =>
  fixture(async (a, b) => {
    const detail = await a.req("teacher/students/demo-01");
    assert.deepEqual(
      detail.attempts.map((attempt) => attempt.report.practice_level),
      ["U", "D"],
    );
    const data = await a.req("teacher/attempts/demo-01-1");
    assert(data.submitted);
    assert(data.events.some((event) => event.tone === "warning"));
    assert(data.log.some((entry) => entry.type === "hint"));
    const eventIds = new Set(
      data.events.flatMap((event) => event.log.map((entry) => entry.id)),
    );
    for (const req of detail.attempts[0].report.requirements) {
      for (const quote of req.evidence)
        assert(
          eventIds.has(quote.log_id) &&
            data.log.some((entry) => entry.id === quote.log_id),
        );
    }
    await a.req("teacher/attempts/demo-01-1/note", {
      note: "راجع أثر عنوان مكرر.",
    });
    assert.equal(
      (await a.req("teacher/attempts/demo-01-1")).note,
      "راجع أثر عنوان مكرر.",
    );
    assert.equal((await b.req("teacher/attempts/demo-01-1")).note, "");
    assert.equal((await a.req("teacher/attempts/demo-01-2")).note, "");
    await assert.rejects(
      a.req("teacher/attempts/demo-01-1/note", { note: "x".repeat(2001) }),
      /invalid_input/,
    );
    assert.deepEqual(
      await a.req("teacher/engine-summary?cohort=demo&unit=it_u4"),
      { source: "local", focus: null },
    );
  }));
test("teacher details use submitted snapshots from stored attempts without editing them", () =>
  fixture(async (a, b, core, base) => {
    const owner = core.owner();
    let stored = core.create(owner, {
      requestId: randomUUID(),
      unit: "it_u4",
      lang: "en",
      demo: false,
    });
    function act(action, payload = {}) {
      stored = core.mutate(owner, stored.id, {
        requestId: randomUUID(),
        revision: stored.rev,
        task: "NET1",
        action,
        payload,
      });
    }
    act("enter");
    act("claim", { text: "Frozen evidence" });
    act("review");
    act("submit");
    const result = await a.req("teacher?cohort=practice");
    assert.equal(result.metrics.assessed, 0);
    // Access with the original server-issued browser capability.
    const response = await fetch(
      base + "/api/sim/teacher/attempts/" + stored.id,
      { headers: { cookie: "st_owner=" + owner } },
    );
    assert.equal(response.status, 200);
    const resultDetail = await response.json();
    assert.deepEqual(resultDetail.log, stored.snapshot);
    assert(resultDetail.submitted);
  }));
