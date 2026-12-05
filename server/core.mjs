import {
  units,
  freshId,
  now,
  fields,
  check,
  choice,
  claim,
  result,
  Fault,
  action,
} from "./common.mjs";
import { storage, atomic } from "./storage.mjs";
import { blankNetwork, network } from "./network.mjs";
import { blankBusiness, business } from "./business.mjs";
import { hintFor } from "./hints.mjs";
import { demoSteps, stages } from "./demo.mjs";
import { createHash } from "node:crypto";
export function createCore(file) {
  const db = storage(file);
  const row = (sql, ...args) => db.prepare(sql).get(...args);
  const rows = (sql, ...args) => db.prepare(sql).all(...args);
  const run = (sql, ...args) => db.prepare(sql).run(...args);
  const save = (s) =>
    run("UPDATE attempts SET body=? WHERE id=?", JSON.stringify(s), s.id);
  function read(owner, id) {
    const r = row(
      "SELECT a.body FROM attempts a JOIN sessions s ON s.id=a.session WHERE a.id=? AND s.owner=?",
      id,
      owner,
    );
    check(r, "missing_attempt", 404);
    return JSON.parse(r.body);
  }
  function insert(session, unit, num, lang, demo) {
    const list = units[unit],
      s = {
        id: freshId(),
        session,
        unit,
        num,
        lang,
        demo,
        scenarioVersion: 1,
        created: now(),
        updated: now(),
        rev: 0,
        eventCount: 0,
        logCount: 0,
        status: "CREATED",
        mission: list[0],
        progress: Object.fromEntries(list.map((t) => [t, "NOT_STARTED"])),
        state: unit === "it_u4" ? blankNetwork() : blankBusiness(),
        hints: {},
        claims: {},
        report: null,
        feedback: null,
      };
    run(
      "INSERT INTO attempts VALUES(?,?,?,?)",
      s.id,
      session,
      num,
      JSON.stringify(s),
    );
    return s;
  }
  function create(owner, p) {
    fields(p, ["unit", "lang", "demo", "requestId"]);
    choice(p.unit, Object.keys(units));
    choice(p.lang, ["en", "ar"]);
    check(typeof p.demo === "boolean" && validId(p.requestId));
    return atomic(db, () => {
      const old = row(
        "SELECT * FROM sessions WHERE owner=? AND creation_key=?",
        owner,
        p.requestId,
      );
      if (old) {
        check(old.unit === p.unit && !!old.demo === p.demo, "key_reused", 409);
        return read(
          owner,
          row("SELECT id FROM attempts WHERE session=? AND num=1", old.id).id,
        );
      }
      const id = freshId();
      run(
        "INSERT INTO sessions VALUES(?,?,?,?,?)",
        id,
        owner,
        p.unit,
        +p.demo,
        p.requestId,
      );
      return insert(id, p.unit, 1, p.lang, p.demo);
    });
  }
  const history = (id) =>
    rows("SELECT body FROM events WHERE attempt=? ORDER BY seq", id).map((r) =>
      JSON.parse(r.body),
    );
  function snapshot(s) {
    return history(s.id).flatMap((e) => e.log);
  }
  function append(s, t, a, p, res, before) {
    const time = now(),
      seq = ++s.eventCount;
    const log = res.log.map((e) => ({ ...e, id: "L" + ++s.logCount, t: time }));
    const ev = {
      id: freshId(),
      attempt: s.id,
      session: s.session,
      seq,
      t: time,
      task: t,
      action: a,
      input: p,
      code: res.code,
      tone: res.tone,
      detail: res.detail,
      before,
      after: s.rev,
      log,
    };
    run("INSERT INTO events VALUES(?,?,?)", s.id, seq, JSON.stringify(ev));
    s.updated = time;
  }
  function dispatch(s, t, a, p) {
    check(units[s.unit].includes(t), "wrong_mission");
    if (a === "new_attempt") {
      fields(p, []);
      check(
        ["ASSESSED", "ASSESSMENT_FAILED"].includes(s.status),
        "review_first",
        409,
      );
      const last = row(
        "SELECT id,num FROM attempts WHERE session=? ORDER BY num DESC LIMIT 1",
        s.session,
      );
      check(last.id === s.id, "newer_attempt", 409);
      return insert(s.session, s.unit, last.num + 1, s.lang, s.demo);
    }
    if (a === "language") {
      fields(p, ["lang"]);
      s.lang = choice(p.lang, ["en", "ar"]);
      s.feedbackError = false;
      return result("language_saved");
    }
    if (a === "submit" || a === "retry_assessment") {
      fields(p, []);
      check(
        a === "submit"
          ? s.status === "REVIEW"
          : s.status === "ASSESSMENT_FAILED",
        "review_first",
        409,
      );
      if (a === "submit") {
        s.snapshot = snapshot(s);
        s.submitted = now();
        for (const k in s.progress) s.progress[k] = "SUBMITTED";
      }
      s.status = "SUBMITTED";
      return result("submitted");
    }
    if (a === "retry_feedback") {
      fields(p, []);
      check(s.status === "ASSESSED" && s.report, "review_first", 409);
      s.feedback = null;
      s.feedbackError = false;
      return result("feedback_requested");
    }
    check(
      ["CREATED", "ACTIVE", "REVIEW"].includes(s.status),
      "attempt_frozen",
      409,
    );
    if (a === "review") {
      fields(p, []);
      s.status = "REVIEW";
      return result("review_ready");
    }
    if (a === "enter") {
      fields(p, []);
      s.status = "ACTIVE";
      s.mission = t;
      if (s.progress[t] === "NOT_STARTED") s.progress[t] = "IN_PROGRESS";
      const open = {
        CF: "open_cash_flow_sheet",
        BE: "open_break_even_tool",
        RISK: "open_risk_brief",
      }[t];
      return result("mission_opened", {}, open ? [action(t, open)] : []);
    }
    check(s.status === "ACTIVE" && s.mission === t, "enter_mission", 409);
    if (a === "complete") {
      fields(p, []);
      s.progress[t] = "COMPLETED";
      return result("mission_completed");
    }
    if (a === "hint") {
      fields(p, ["requirement", "level"]);
      const h = hintFor(s.unit, t, p.requirement, p.level);
      const key = [t, p.requirement, p.level].join("/");
      if (s.hints[key]) return result("hint_reopened", h);
      if (p.level > 1)
        check(s.hints[[t, p.requirement, p.level - 1].join("/")], "hint_order");
      s.hints[key] = h;
      return result("hint_opened", h, [
        { type: "hint", task: t, name: p.requirement, value: p.level },
      ]);
    }
    if (a === "claim") {
      fields(p, ["text"]);
      const e = claim(t, p.text);
      s.claims[t] = e.text;
      return result("explanation_saved", {}, [e]);
    }
    const res =
      s.unit === "it_u4"
        ? network(s.state, t, a, p)
        : business(s.state, t, a, p);
    if (res.tone === "warning") s.progress[t] = "NEEDS_REVIEW";
    else if (s.progress[t] === "COMPLETED") s.progress[t] = "IN_PROGRESS";
    return res;
  }
  function mutate(owner, id, q) {
    fields(q, ["requestId", "revision", "task", "action", "payload"]);
    check(
      validId(q.requestId) &&
        Number.isSafeInteger(q.revision) &&
        typeof q.action === "string" &&
        q.action.length < 64 &&
        typeof q.task === "string" &&
        q.task.length < 16,
    );
    fields(q.payload, Object.keys(q.payload || {}));
    const signature = createHash("sha256")
      .update(JSON.stringify([id, q.revision, q.task, q.action, q.payload]))
      .digest("hex");
    const answer = atomic(db, () => {
      let s = read(owner, id);
      const prior = row(
        "SELECT * FROM requests WHERE owner=? AND req=?",
        owner,
        q.requestId,
      );
      if (prior) {
        check(prior.signature === signature, "key_reused", 409);
        return {
          s: read(owner, prior.attempt),
          code: prior.code,
          status: prior.status,
          replay: true,
        };
      }
      check(s.rev === q.revision, "stale_revision", 409);
      const before = s.rev;
      let res,
        status = 200;
      if (q.action === "demo_step") {
        fields(q.payload, []);
        check(
          s.demo &&
            s.unit === "it_u4" &&
            ["CREATED", "ACTIVE"].includes(s.status),
          "demo_only",
          409,
        );
        const n = s.demoStep || 0;
        check(n < stages.length, "review_first", 409);
        const step = demoSteps(n, s.num > 1);
        for (const cmd of step.commands) {
          const prev = s.rev;
          const outcome = dispatch(s, step.task, cmd.action, cmd.payload);
          s.rev++;
          append(s, step.task, cmd.action, cmd.payload, outcome, prev);
        }
        s.demoStep = n + 1;
        save(s);
        run(
          "INSERT INTO requests VALUES(?,?,?,?,?,?)",
          owner,
          q.requestId,
          signature,
          s.id,
          200,
          "ok",
        );
        return { s, status: 200, code: "ok" };
      }
      if (s.demo)
        check(
          [
            "review",
            "submit",
            "new_attempt",
            "language",
            "retry_assessment",
            "retry_feedback",
            "enter",
          ].includes(q.action),
          "demo_only",
          409,
        );
      try {
        res = dispatch(s, q.task, q.action, q.payload);
      } catch (e) {
        if (e.message === "UNKNOWN_ACTION") e = new Fault("unsupported_action");
        if (!(e instanceof Fault)) throw e;
        status = e.status;
        s = read(owner, id);
        res = result(e.message, {}, [], "rejected");
        // Frozen evidence is immutable, including rejected edits. Do not retain unexpected input or secrets.
        if (!s.snapshot && status === 422) {
          append(s, q.task, "rejected", {}, res, before);
          save(s);
        }
      }
      if (status === 200) {
        if (q.action === "new_attempt") s = res;
        else {
          s.rev++;
          append(s, q.task, q.action, q.payload, res, before);
          save(s);
        }
      }
      run(
        "INSERT INTO requests VALUES(?,?,?,?,?,?)",
        owner,
        q.requestId,
        signature,
        s.id,
        status,
        status === 200 ? "ok" : res.code,
      );
      return { s, status, code: status === 200 ? "ok" : res.code };
    });
    if (answer.status !== 200) throw new Fault(answer.code, answer.status);
    return answer.s;
  }
  function view(s) {
    const { snapshot: log, ...safe } = s;
    const events = rows(
      "SELECT body FROM events WHERE attempt=? ORDER BY seq DESC LIMIT 35",
      s.id,
    )
      .reverse()
      .map((r) => JSON.parse(r.body));
    return {
      ...safe,
      events,
      earlier: Math.max(0, s.eventCount - events.length),
      previous: rows(
        "SELECT body FROM attempts WHERE session=? AND num<? ORDER BY num DESC",
        s.session,
        s.num,
      )
        .map((r) => JSON.parse(r.body))
        .filter((x) => x.report)
        .map((x) => ({ id: x.id, num: x.num, report: x.report })),
    };
  }
  return {
    db,
    read,
    save,
    create,
    mutate,
    view,
    history,
    snapshot,
    owner(cookie) {
      if (cookie && row("SELECT id FROM owners WHERE id=?", cookie))
        return cookie;
      const id = freshId();
      run("INSERT INTO owners VALUES(?)", id);
      return id;
    },
    list(owner) {
      return rows(
        "SELECT a.body FROM sessions s JOIN attempts a ON s.id=a.session WHERE s.owner=? ORDER BY a.rowid DESC",
        owner,
      )
        .map((r) => JSON.parse(r.body))
        .map(({ id, unit, num, updated, status, demo, mission }) => ({
          id,
          unit,
          num,
          updated,
          status,
          demo,
          mission,
        }));
    },
  };
}
function validId(id) {
  return typeof id === "string" && /^[a-zA-Z0-9-]{12,80}$/.test(id);
}
