import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createCore } from "../server/core.mjs";
import { app } from "../server/index.mjs";
import { client } from "./client.mjs";
function setup(file = ":memory:") {
  const c = createCore(file),
    owner = c.owner();
  let s = c.create(owner, {
    unit: "it_u4",
    lang: "en",
    demo: false,
    requestId: randomUUID(),
  });
  return {
    c,
    owner,
    get s() {
      return s;
    },
    act(action, payload = {}, task = s.mission) {
      s = c.mutate(owner, s.id, {
        requestId: randomUUID(),
        revision: s.rev,
        task,
        action,
        payload,
      });
      return s;
    },
  };
}
test("Retry keys and stale revisions preserve exactly one action", () => {
  const f = setup();
  f.act("enter");
  const q = {
    requestId: randomUUID(),
    revision: f.s.rev,
    task: "NET1",
    action: "connect",
    payload: { from: "PC1", to: "Switch" },
  };
  const a = f.c.mutate(f.owner, f.s.id, q),
    b = f.c.mutate(f.owner, f.s.id, q);
  assert.equal(a.rev, b.rev);
  assert.equal(a.eventCount, b.eventCount);
  assert.throws(
    () =>
      f.c.mutate(f.owner, f.s.id, {
        ...q,
        payload: { from: "PC2", to: "Switch" },
      }),
    /key_reused/,
  );
  assert.throws(
    () => f.c.mutate(f.owner, f.s.id, { ...q, requestId: randomUUID() }),
    /stale_revision/,
  );
  f.c.db.close();
});
test("Hints, explanations, language, frozen evidence and independent new attempts", () => {
  const f = setup();
  f.act("enter");
  f.act("hint", { requirement: "R1", level: 1 });
  f.act("hint", { requirement: "R1", level: 1 });
  f.act("claim", { text: "My first thought" });
  f.act("claim", { text: "تصحيح اختياري" });
  const state = structuredClone(f.s.state);
  f.act("language", { lang: "ar" });
  assert.deepEqual(f.s.state, state);
  f.act("review");
  f.act("enter");
  f.act("review");
  f.act("submit");
  const frozen = structuredClone(f.s.snapshot);
  assert.equal(frozen.filter((x) => x.type === "hint").length, 1);
  assert.equal(frozen.filter((x) => x.type === "claim").length, 2);
  assert.throws(
    () => f.act("connect", { from: "Router", to: "Switch" }),
    /attempt_frozen/,
  );
  assert.deepEqual(f.c.read(f.owner, f.s.id).snapshot, frozen);
  const s = f.c.read(f.owner, f.s.id);
  s.status = "ASSESSMENT_FAILED";
  f.c.save(s);
  f.act("new_attempt");
  assert.equal(f.s.num, 2);
  assert.equal(f.s.eventCount, 0);
  assert.equal(f.s.lang, "ar");
  assert.equal(f.s.state.links.length, 0);
  f.c.db.close();
});
test("Owner and lab isolation plus atomic rollback on failed storage", () => {
  const f = setup();
  assert.throws(() => f.c.read(f.c.owner(), f.s.id), /missing_attempt/);
  f.act("enter");
  assert.throws(() => f.act("submit_cash_flow", {}, "CF"), /wrong_mission/);
  const before = f.c.read(f.owner, f.s.id);
  f.c.db.exec(
    "CREATE TRIGGER fail_event BEFORE INSERT ON events BEGIN SELECT RAISE(ABORT,'test storage failure'); END;",
  );
  assert.throws(
    () => f.act("connect", { from: "Router", to: "Switch" }),
    /test storage failure/,
  );
  assert.deepEqual(f.c.read(f.owner, f.s.id), before);
  f.c.db.close();
});
test("SQLite restart restores chronological state and history", () => {
  const folder = mkdtempSync(join(tmpdir(), "skilltwin-test-")),
    file = join(folder, "test.sqlite"),
    f = setup(file);
  f.act("enter");
  f.act("connect", { from: "Router", to: "Switch" });
  const s = f.s;
  f.c.db.close();
  const next = createCore(file);
  assert.deepEqual(next.read(f.owner, s.id), s);
  assert.deepEqual(
    next.history(s.id).map((e) => e.seq),
    [1, 2],
  );
  next.db.close();
  rmSync(folder, { recursive: true });
});
test("Unavailable engine keeps snapshot, offers retry, and never creates a report", async () => {
  const { server, core, engine } = app({
    file: ":memory:",
    engineUrl: "http://127.0.0.1:1",
    timeout: 500,
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  try {
    const c = client("http://127.0.0.1:" + server.address().port);
    await c.start("it_u4");
    await c.act("enter");
    await c.act("review");
    await c.act("submit");
    await Promise.all(engine.active.values());
    c.s = await c.req("sessions/" + c.s.id);
    assert.equal(c.s.status, "ASSESSMENT_FAILED");
    assert.equal(c.s.report, null);
    const events = await c.req("sessions/" + c.s.id + "/history");
    await c.act("retry_assessment");
    await Promise.all(engine.active.values());
    c.s = await c.req("sessions/" + c.s.id);
    assert.equal(c.s.status, "ASSESSMENT_FAILED");
    assert.equal(events.filter((x) => x.action === "enter").length, 1);
  } finally {
    await new Promise((r) => server.close(r));
    core.db.close();
  }
});
