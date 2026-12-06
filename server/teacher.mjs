import seed from "./demo-classroom.json" with { type: "json" };
import { check, choice, fields, now, units } from "./common.mjs";

// Kept for the shared, authenticated teacher backend integration.
export async function classSummary(
  core,
  engine,
  unit,
  { includeDemo = false } = {},
) {
  const reports = core.db
    .prepare(
      "SELECT a.body FROM attempts a JOIN sessions s ON s.id=a.session WHERE s.unit=? AND s.demo=? ORDER BY a.rowid",
    )
    .all(unit, +includeDemo)
    .map((x) => JSON.parse(x.body))
    .filter((s) => s.report)
    .reduce((latest, s) => latest.set(s.session, s.report), new Map());
  return engine.post("/class-summary", {
    unit_id: unit,
    reports: [...reports.values()],
  });
}

const levels = ["U", "P", "M", "D"];
const unsafe = new Set([
  "disable_firewall",
  "keep_default_admin_password",
  "set_permissions_everyone_full_control",
]);
const address = new Set([
  "duplicate_address",
  "outside_subnet",
  "gateway_mismatch",
  "invalid_ip",
]);
const officialMistakes = {
  it_u4: { R1: "topology" },
  bus_u3: {
    R3: "break_even",
    R4: "cash_flow",
    R7: "interpretation",
    R8: "interpretation",
    R9: "justification",
    R10: "justification",
    R11: "justification",
  },
};

export function summarize(students, eventsFor) {
  const distribution = Object.fromEntries(levels.map((level) => [level, 0]));
  const labs = Object.fromEntries(
    Object.keys(units).map((unit) => [
      unit,
      { assessed: 0, unmet: 0, total: 0 },
    ]),
  );
  const requirements = new Map(),
    skills = new Map(),
    mistakes = new Map();
  let attempts = 0,
    assessed = 0,
    reviews = 0,
    improved = 0,
    comparable = 0;
  const rows = students.map((student) => {
    const done = student.attempts.filter((attempt) => attempt.report);
    const latest = student.attempts.at(-1);
    const report = done.at(-1)?.report ?? null;
    attempts += student.attempts.length;
    assessed += done.length;

    if (done.length >= 2) {
      comparable++;
      if (
        levels.indexOf(report.practice_level) >
        levels.indexOf(done.at(-2).report.practice_level)
      )
        improved++;
    }
    if (report) {
      distribution[report.practice_level]++;
      const lab = labs[student.unit];
      lab.assessed++;
      for (const req of report.requirements) {
        reviews += Number(req.needs_teacher_review);
        lab.total++;
        if (req.status === "VERIFIED") continue;
        lab.unmet++;
        const key = student.unit + "/" + req.id;
        const item = requirements.get(key) ?? {
          unit: student.unit,
          id: req.id,
          name: req.description,
          count: 0,
        };
        item.count++;
        requirements.set(key, item);
      }
      for (const skill of report.skills) {
        if (skill.verified === skill.total) continue;
        const key = student.unit + "/" + skill.id;
        const item = skills.get(key) ?? {
          unit: student.unit,
          id: skill.id,
          name: skill.name,
          count: 0,
        };
        item.count++;
        skills.set(key, item);
      }
    }
    for (const attempt of done) {
      const found = new Set();
      for (const event of eventsFor(attempt)) {
        if (unsafe.has(event.action)) found.add("unsafe");
        if (event.task === "NET2" && address.has(event.code))
          found.add("addressing");
        if (event.task === "NET3" && event.detail?.result === "fail")
          found.add("connectivity");
      }
      for (const req of attempt.report.requirements) {
        const type = officialMistakes[student.unit]?.[req.id];
        if (type && req.status !== "VERIFIED") found.add(type);
      }
      for (const type of found)
        mistakes.set(type, (mistakes.get(type) ?? 0) + 1);
    }
    return {
      id: student.id,
      unit: student.unit,
      kind: student.kind,
      level: report?.practice_level ?? null,
      date: latest.date,
      attempts: student.attempts.length,
      assessed: done.length,
      status: latest.status,
      reviews:
        report?.requirements.filter((req) => req.needs_teacher_review).length ??
        0,
      skills:
        report?.skills.map((skill) => ({
          ...skill,
          review: report.requirements.some(
            (req) => req.skill === skill.id && req.needs_teacher_review,
          ),
        })) ?? [],
    };
  });
  const ranked = (values) =>
    [...values].sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
  return {
    metrics: {
      students: students.length,
      attempts,
      assessed,
      reviews,
      improved,
      comparable,
    },
    distribution,
    labs,
    requirements: ranked(requirements.values()),
    skills: ranked(skills.values()),
    mistakes: ranked([...mistakes].map(([id, count]) => ({ id, count }))),
    students: rows,
  };
}

export function teacherRoutes(core, engine) {
  const { db } = core;
  const all = db.prepare(
    "SELECT a.body FROM attempts a JOIN sessions s ON s.id=a.session WHERE s.owner=? ORDER BY a.num",
  );
  const note = db.prepare(
    "SELECT note,updated FROM teacher_notes WHERE owner=? AND attempt=?",
  );
  const saveNote = db.prepare(
    "INSERT INTO teacher_notes (owner,attempt,note,updated) VALUES (?,?,?,?) ON CONFLICT(owner,attempt) DO UPDATE SET note=excluded.note,updated=excluded.updated",
  );
  function forOwner(owner) {
    const grouped = new Map();
    for (const row of all.all(owner)) {
      const attempt = JSON.parse(row.body);
      const student = grouped.get(attempt.session) ?? {
        id: attempt.session,
        unit: attempt.unit,
        kind: attempt.demo ? "guided" : "saved",
        attempts: [],
      };
      student.attempts.push({
        id: attempt.id,
        num: attempt.num,
        status: attempt.status,
        date: attempt.submitted ?? attempt.created,
        report: attempt.report,
        submitted: !!attempt.snapshot,
      });
      grouped.set(attempt.session, student);
    }
    return [...grouped.values()].sort((a, b) =>
      b.attempts.at(-1).date.localeCompare(a.attempts.at(-1).date),
    );
  }
  const classroom = seed.map((student) => ({ ...student, kind: "seed" }));
  const demoAttempts = new Map(
    classroom.flatMap((student) =>
      student.attempts.map((attempt) => [attempt.id, attempt]),
    ),
  );
  function cohort(owner, name) {
    const saved = forOwner(owner);
    return choice(name, ["practice", "demo"]) === "demo"
      ? [...classroom, ...saved.filter((student) => student.kind === "guided")]
      : saved.filter((student) => student.kind === "saved");
  }
  const entryView = ({ id, num, status, date, report, submitted }) => ({
    id,
    num,
    status,
    date,
    report,
    submitted,
  });
  return async ({ path, method, query, body, owner }) => {
    if (method === "GET" && path === "/api/sim/teacher") {
      const name = query.get("cohort") ?? "practice";
      // Classroom mode also includes the user's guided demo attempts as separate, labeled learners.
      const list = cohort(owner, name);
      return {
        ...summarize(
          list,
          (attempt) => attempt.events ?? core.history(attempt.id),
        ),
        cohort: name,
      };
    }
    if (method === "GET" && path === "/api/sim/teacher/engine-summary") {
      const unit = choice(query.get("unit"), Object.keys(units));
      const name = query.get("cohort") ?? "practice";
      const reports = cohort(owner, name)
        .filter((s) => s.unit === unit)
        .flatMap((s) => {
          const report = s.attempts.findLast((a) => a.report)?.report;
          return report ? [{ ...report, student_id: s.id }] : [];
        });
      if (!reports.length) return { source: "local", focus: null };
      try {
        const summary = await engine.post(
          "/class-summary",
          { unit_id: unit, reports },
          4500,
        );
        check(
          summary?.unit_id === unit &&
            summary.students === reports.length &&
            Array.isArray(summary.heatmap),
        );
        const focus = summary.next_lesson_focus;
        check(
          focus === null ||
            (typeof focus?.en === "string" && typeof focus?.ar === "string"),
        );
        return { source: "engine", focus };
      } catch {
        return { source: "local", focus: null };
      }
    }
    const studentMatch = path.match(
      /^\/api\/sim\/teacher\/students\/([a-z0-9-]+)$/,
    );
    if (method === "GET" && studentMatch) {
      const student =
        classroom.find((s) => s.id === studentMatch[1]) ??
        forOwner(owner).find((s) => s.id === studentMatch[1]);
      check(student, "missing_attempt", 404);
      return { ...student, attempts: student.attempts.map(entryView) };
    }
    const attemptMatch = path.match(
      /^\/api\/sim\/teacher\/attempts\/([a-z0-9-]+)(\/note)?$/,
    );
    check(attemptMatch, "missing_route", 404);
    const [, id, notesRoute] = attemptMatch;
    const demo = demoAttempts.get(id);
    const actual = demo ? null : core.read(owner, id);
    if (method === "POST" && notesRoute) {
      fields(body, ["note"]);
      check(typeof body.note === "string" && body.note.length <= 2000);
      const updated = now();
      saveNote.run(owner, id, body.note, updated);
      return { note: body.note, updated };
    }
    check(method === "GET" && !notesRoute, "missing_route", 404);
    const persisted = note.get(owner, id);
    return {
      id,
      events: demo?.events ?? core.history(id),
      log: demo?.log ?? actual?.snapshot ?? [],
      submitted: demo?.submitted ?? !!actual?.snapshot,
      note: persisted?.note ?? "",
      updated: persisted?.updated ?? null,
    };
  };
}
