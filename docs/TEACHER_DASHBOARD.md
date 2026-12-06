# Teacher Dashboard add-on

Switch between **Student** and **Teacher** beside the language selector. The active role is indicated with a pressed button. The student workspace stays mounted in the same tab, so returning to Student preserves the session, mission, in-progress checks and unsaved drafts. The toggle retains the active language and mirrors with the rest of the layout in Arabic.

## Classroom sources

| Source | Content |
| --- | --- |
| Saved practice | The current browser’s non-demo attempt series, with actual stored engine reports when present |
| Demo classroom | Five clearly labeled fictional learners with six assessments captured from the real simulator and engine, plus this browser’s explicitly labeled guided attempts |
| Engine class summary | Per-unit teaching focus from Maria’s /class-summary endpoint for the currently selected cohort |
| Local classroom insights | Aggregations calculated from stored reports and logged events, available when the engine is offline |

Since the simulator has anonymous browser capabilities, a learner label identifies a practice series within one unit. Students who start separate series have independent labels. The overview shows total attempts and assessed attempts. Practice level distribution, review counts, skill gaps, and the heatmap use the latest assessed report per series. Improvement compares the newest two assessments. Common mistakes count each issue at most once per assessed attempt and use recorded actions or explicit unmet requirements. The lab comparison uses the share of unmet requirements.

The demo includes U, P, M and D, an actual U → D improvement, and teacher-review flags from contradictory finance explanations. The bundled fixture contains fictional inputs and their original submitted evidence and assessments. To regenerate it against the real local engine, run `node scripts/seed-classroom.mjs`. The generator uses its own in-memory database. It strips the curriculum criterion prose and keeps evidence IDs, report statuses and source references.

## Endpoints and privacy boundary

| Endpoint | Purpose |
| --- | --- |
| GET /api/sim/teacher?cohort=practice or demo | Overview, report statistics, student list and heatmap inputs |
| GET /api/sim/teacher/engine-summary?cohort=demo&unit=it_u4 | Best-effort engine teaching focus, with an explicit local fallback |
| GET /api/sim/teacher/students/{id} | Attempt history and existing assessment reports |
| GET /api/sim/teacher/attempts/{id} | Chronological events, immutable submitted evidence and the current note |
| POST /api/sim/teacher/attempts/{id}/note | Save or clear a note of up to 2,000 characters for this browser and attempt |

The dashboard and notes share the simulator’s existing same-origin browser capability. A different browser cannot read another browser’s attempts or notes. The role toggle is for demonstration. School-wide access requires the team’s authenticated teacher role and roster authorization before exposing other learners’ records. The additive teacher_notes table is created automatically in SQLite. Notes persist with the configured database and are separate from the attempt’s assessment evidence.

## Replit and UI handoff

Use the existing simulator and engine startup instructions in [Team handoff](TEAM_HANDOFF.md). Teacher routes work on the same origin as the student app. Keep engine connectivity server-side. The Skill Intelligence Studio design provides overview, skill intelligence, directory and review navigation, with a dedicated learner detail page. Desktop heatmaps and mobile skill cards lead to the learner's evidence. The detail view includes the Skill Signature, chronological history, comparison controls and the original notes. Source labels, formative practice levels and review flags remain visible in both themes. See [UI handoff](UI_HANDOFF.md) for components and [design verification](DESIGN_VERIFICATION.md) for screenshots and tests.

