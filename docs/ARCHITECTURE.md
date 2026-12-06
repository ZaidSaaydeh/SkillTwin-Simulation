# Architecture and integration contract

The standalone component uses React, TypeScript and Vite, with a Node 24 HTTP service and built-in SQLite. The available workspace contained presentation assets and no existing application backend. This implementation follows the shared project’s reported Node environment. Maria’s Python/FastAPI engine remains a separate process. Its reference checkout is outside this component at commit 4d80168581b3f509ec9da9cfb74d25b353a916d2.

## Responsibilities

| Module | Responsibility |
| --- | --- |
| server/core.mjs | Validation, action lifecycle, attempts, revisions, evidence |
| server/storage.mjs | SQLite schema and transactions |
| server/network.mjs | Graph paths, IP configuration, security and client feedback |
| server/business.mjs | Student worksheets, calculations and interventions |
| server/hints.mjs | Progressive bilingual hints and requirement mappings |
| server/requirements.json | Requirement labels and original hints from the two approved unit files |
| server/demo.mjs | Explicitly labelled fictional presenter actions |
| server/engine.mjs | Server-to-server assessment and feedback with persisted results |
| server/teacher.mjs | Browser-scoped teacher overview, real reports and evidence, isolated notes, demo cohort and class-summary integration |
| src | Presentation, local drafts and API requests |
| tests | Domain, core, live and browser checks |

No Unit 12 laboratory is exposed. Model, retrieval and assessment ownership remains with Maria.

## State and persistence

A browser receives an HttpOnly SameSite=Strict random owner capability. Each session belongs to one owner and unit, and contains independent numbered attempts. Attempt identifiers are random UUIDs. The database stores the simulation body and append-only event rows. Claims remain verbatim.

An action includes `requestId`, `revision`, `task`, `action` and `payload`. Validation and mutation run in a single SQLite transaction. The service hashes the request signature and records the key atomically. A retry of the same request returns current state without executing the action twice. Reusing a key for different input fails. Stale revisions fail before mutation.

Internal events carry UUID, server timestamp, sequence, attempt/session/task/action, input, outcome, tone, before/after revision and generated evidence entries. Unexpected rejected payloads are omitted from stored inputs to avoid retaining arbitrary secrets. Valid failed pings and unsafe actions retain their actual inputs and outcomes.

The usual state flow is CREATED → ACTIVE → REVIEW → SUBMITTED → ASSESSING → ASSESSED. REVIEW can return to ACTIVE. ASSESSMENT_FAILED can retry the same frozen snapshot. A new attempt starts from initial state and retains links to earlier real reports. Completion markers are independent of assessment status.

The worker resumes a submitted or assessing attempt when it is requested after restart. The single Node process coalesces repeated assessment requests. Use one simulation process per SQLite database. Horizontal worker deployment requires a database-backed lease before scaling.

## HTTP routes

| Route | Method | Result |
| --- | --- | --- |
| /api/sim/units | GET | Approved units and mission identifiers |
| /api/sim/sessions | GET | Current capability’s attempts |
| /api/sim/sessions | POST | New session, using unit, lang, demo and requestId |
| /api/sim/sessions/{attempt} | GET | State, recent events and previous real reports |
| /api/sim/sessions/{attempt}/actions | POST | Validated action |
| /api/sim/sessions/{attempt}/history | GET | Full chronological internal history |
| /api/sim/sessions/{attempt}/report | GET | Persisted report and feedback |

Claims, hints, navigation, language, review, submission, retry and new-attempt operations use the action route. HTTP 409 indicates revision, request-key or attempt-state conflicts. HTTP 422 indicates invalid input. A valid request may return an educational failure such as an unsuccessful ping. Unknown routes return 404. JSON bodies are limited to 24 KB.

## Evidence mapping

| Student action | Assessment log |
| --- | --- |
| Connect cable | NET1 connect and actual topology |
| Remove cable | Updated NET1 topology, internal removal event |
| Apply address | NET2 configure_ip, full ip_addresses and gateway |
| Topology/address change | Empty NET3 ping_results invalidates stale tests |
| Terminal command | NET3 ipconfig or ping, actual current ping mapping |
| Security setting | Exact NET4 action identifier |
| Client consultation | NET5 collect_user_feedback |
| Open finance mission | Corresponding open_* action |
| Submit cash forecast | CF submit_cash_flow, closing_balance_m1..3 and shortfall_months |
| Submit break-even | BE submit_break_even, break_even_units, below_break_even_months |
| Submit revised forecast | RISK submit_revised_forecast and revised_closing_balance_m1/m2 |
| Explore intervention | Internal projection event only |
| Commit decision | RISK choose_decision, decision and verbatim claim |
| Explanation | claim with original task and text |
| Requested hint | hint with requirement and level, once per level |

Evidence entries receive sequential L identifiers and server timestamps. Submission freezes the exact generated log. The adapter controls audience=student and checks report shape, engine quote-integrity status and returned evidence identifiers. It does not accept arbitrary browser assessment logs.

## Simulation assumptions

Network paths use breadth-first traversal. Only Router and Switch forward between endpoints. No packet emulation occurs. Both tested endpoints need unique host addresses on 192.168.1.0/24. The gateway is assessed separately, so same-subnet reachability does not depend on its correctness. A Switch management address is optional and omitted from this interface. Any relevant change invalidates all cached pings. Firewall and folder settings affect the virtual security/access demonstration, not ICMP transport.

The finance scenario uses 100 JOD opening cash, 600 JOD monthly fixed costs, price 5, variable cost 2, and sales of 150/220/260 cups. Calculations use entered student values for evidence. The model computes intervention projections independently from the post-shock baseline. The 200 JOD delay moves receipts from Month 1 to Month 2. Overdraft adds 250 in Month 1 and repays 260 in Month 2. Delayed spending moves 100 between those months. Changing price or unit cost preserves sales volumes for this simplified scenario. Non-positive contribution yields an unavailable operating threshold. Original scenario data stays separate from student answers.

No model output is invented during outages. Reports display real engine training levels, evidence, teacher flags, exercise recommendations and feedback origin. Guided DEMO attempts contain scripted fictional technician notes and use the same validators and evidence rules. Normal practice cannot invoke presenter actions.

## Limits

Capabilities support a local demonstration, without school identity management. Browser-cookie deletion removes access to that browser’s attempts. SQLite durability depends on a persistent deployment volume. In-memory worker coordination is appropriate for one process. The teacher dashboard exposes capability-scoped practice and the labeled demo classroom. School-wide authorization requires the team's authenticated roles and roster mapping. IBM Plex fonts and original generated editorial images are hosted locally. See docs/TEACHER_DASHBOARD.md and docs/ASSET_INVENTORY.md for the current implementation.

