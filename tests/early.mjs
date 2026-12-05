import assert from "node:assert/strict";
import { app } from "../server/index.mjs";
import { client } from "./client.mjs";
const { server, core } = app({ file: ":memory:" });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
try {
  for (const mode of ["incomplete", "complete", "corrected"]) {
    const c = client("http://127.0.0.1:" + server.address().port);
    await c.start("it_u4");
    await c.act("enter");
    for (const to of mode === "incomplete"
      ? ["Router"]
      : ["Router", "Server", "PC1", "PC2", "Printer"])
      await c.act("connect", { from: "Switch", to });
    if (mode === "corrected") {
      await c.act("remove_cable", { from: "Router", to: "Switch" });
      await c.act("connect", { from: "Router", to: "Switch" });
    }
    if (process.env.WITH_CLAIMS === "1") {
      await c.act("claim", {
        text: "The switch connects the office devices. I will inspect the current cabling before addressing them.",
      });
    }
    const s = await c.finish(),
      r = s.report.requirements.find((q) => q.id === "R1");
    assert.equal(r.status, mode === "incomplete" ? "PARTIAL" : "VERIFIED");
    const h = await c.req("sessions/" + s.id + "/history");
    const log = h.flatMap((e) => e.log);
    assert.equal(
      log.some((e) => e.type === "claim"),
      process.env.WITH_CLAIMS === "1",
    );
    assert(
      r.evidence.every(
        (e) => log.find((l) => l.id === e.log_id)?.name === "topology",
      ),
    );
    console.log(
      mode,
      r.status,
      JSON.stringify(r.evidence),
      s.feedback?.items.map((x) => x.origin),
    );
  }
} finally {
  await new Promise((r) => server.close(r));
  core.db.close();
}
