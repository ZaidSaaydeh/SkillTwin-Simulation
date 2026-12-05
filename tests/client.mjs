import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
export function client(base) {
  let cookie = "";
  const f = {
    s: null,
    async req(path, body) {
      const r = await fetch(base + "/api/sim/" + path, {
        headers: { cookie, "content-type": "application/json" },
        ...(body === undefined
          ? {}
          : { method: "POST", body: JSON.stringify(body) }),
      });
      if (r.headers.get("set-cookie"))
        cookie = r.headers.get("set-cookie").split(";")[0];
      const json = await r.json();
      assert(r.ok, JSON.stringify(json));
      return json;
    },
    async start(unit, demo = false) {
      f.s = await f.req("sessions", {
        requestId: randomUUID(),
        unit,
        lang: "en",
        demo,
      });
      return f.s;
    },
    async act(action, payload = {}, task = f.s.mission) {
      f.s = await f.req("sessions/" + f.s.id + "/actions", {
        requestId: randomUUID(),
        revision: f.s.rev,
        task,
        action,
        payload,
      });
      return f.s;
    },
    async finish() {
      await f.act("review");
      await f.act("submit");
      const deadline = Date.now() + 360000;
      while (Date.now() < deadline) {
        f.s = await f.req("sessions/" + f.s.id);
        if (f.s.status === "ASSESSMENT_FAILED")
          throw Error("Assessment service unavailable");
        if (f.s.report && (f.s.feedback || f.s.feedbackError)) return f.s;
        await sleep(350);
      }
      throw Error("Assessment timed out");
    },
  };
  return f;
}
