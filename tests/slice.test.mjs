import test from "node:test";
import assert from "node:assert/strict";
import { createCore } from "../server/core.mjs";
import { randomUUID } from "node:crypto";
export function fixture(unit = "it_u4") {
  const c = createCore(":memory:"),
    owner = c.owner(),
    s = c.create(owner, {
      unit,
      lang: "en",
      demo: false,
      requestId: randomUUID(),
    });
  const f = {
    c,
    owner,
    s,
    act(a, p = {}, t = f.s.mission) {
      f.s = c.mutate(owner, f.s.id, {
        revision: f.s.rev,
        requestId: randomUUID(),
        task: t,
        action: a,
        payload: p,
      });
      return f.s;
    },
    enter(t) {
      return f.act("enter", {}, t);
    },
  };
  return f;
}
test("NET1 corrections append actual topology, preserving rejected and removed links", () => {
  const f = fixture();
  f.enter("NET1");
  for (const to of ["Router", "Server", "PC1", "PC2", "Printer"])
    f.act("connect", { from: "Switch", to });
  assert.equal(f.s.state.links.length, 5);
  assert.throws(
    () => f.act("connect", { from: "Router", to: "Switch" }),
    /duplicate_link/,
  );
  f.act("remove_cable", { from: "Router", to: "Switch" });
  assert.equal(
    f.c
      .snapshot(f.s)
      .filter((e) => e.name === "topology")
      .at(-1).value.length,
    4,
  );
  f.act("connect", { from: "Router", to: "Switch" });
  f.act("review");
  f.act("submit");
  assert.equal(f.s.snapshot.filter((e) => e.name === "connect").length, 6);
  assert.equal(
    f.s.snapshot.filter((e) => e.name === "topology").at(-1).value.length,
    5,
  );
  assert(!f.s.snapshot.some((e) => e.type === "claim"));
  f.c.db.close();
});
