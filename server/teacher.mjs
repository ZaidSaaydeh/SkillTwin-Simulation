// For the shared, authenticated teacher backend only. No student-facing route.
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
