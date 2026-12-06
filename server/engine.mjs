import { check } from "./common.mjs";
import { atomic } from "./storage.mjs";
export function assessment(core, { url, timeout = 180000 }) {
  const active = new Map();
  async function post(path, body, requestTimeout = timeout) {
    const r = await fetch(new URL(path, url), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(requestTimeout),
    });
    if (!r.ok) throw Error("engine_unavailable");
    return r.json();
  }
  const get = (id) =>
    JSON.parse(
      core.db.prepare("SELECT body FROM attempts WHERE id=?").get(id).body,
    );
  function change(id, fn) {
    return atomic(core.db, () => {
      const s = get(id);
      fn(s);
      s.rev++;
      s.updated = new Date().toISOString();
      core.save(s);
      return s;
    });
  }
  async function run(id) {
    let s = get(id);
    const body = {
      unit_id: s.unit,
      student_id: "practice-" + s.session.slice(0, 8),
      audience: "student",
      log: s.snapshot,
    };
    if (["SUBMITTED", "ASSESSING"].includes(s.status)) {
      change(id, (x) => (x.status = "ASSESSING"));
      try {
        const report = await post("/assess", body);
        check(
          report.unit_id === s.unit &&
            ["U", "P", "M", "D"].includes(report.practice_level) &&
            Array.isArray(report.requirements) &&
            Array.isArray(report.skills) &&
            report.integrity?.quotes_verified === true,
          "invalid_report",
        );
        const ids = new Set(body.log.map((e) => e.id));
        check(
          report.requirements.every((q) =>
            q.evidence.every((e) => ids.has(e.log_id)),
          ),
          "invalid_evidence",
        );
        s = change(id, (x) => {
          x.status = "ASSESSED";
          x.report = report;
          x.feedbackError = false;
        });
      } catch {
        change(id, (x) => (x.status = "ASSESSMENT_FAILED"));
        return;
      }
    }
    if (
      s.report &&
      (!s.feedback || s.feedbackLang !== s.lang) &&
      !s.feedbackError
    ) {
      try {
        const fb = await post("/feedback", {
          ...body,
          lang: s.lang,
          max_items: 3,
        });
        check(Array.isArray(fb.items), "invalid_feedback");
        change(id, (x) => {
          x.feedback = fb;
          x.feedbackLang = s.lang;
          x.feedbackError = false;
        });
      } catch {
        change(id, (x) => {
          x.feedbackError = true;
        });
      }
    }
  }
  function wake(id) {
    if (active.has(id)) return;
    const s = get(id);
    if (
      !["SUBMITTED", "ASSESSING"].includes(s.status) &&
      !(
        s.report &&
        (!s.feedback || s.feedbackLang !== s.lang) &&
        !s.feedbackError
      )
    )
      return;
    active.set(
      id,
      Promise.resolve()
        .then(() => run(id))
        .catch(() => {})
        .finally(() => {
          active.delete(id);
        }),
    );
  }
  return { wake, post, active };
}
