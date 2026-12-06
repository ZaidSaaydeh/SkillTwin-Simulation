# Testing and quality audit

The [final release verification](RELEASE_2026_12_06.md) records the checks rerun for GitHub publication on 6 December, including a fresh-worktree install/build, 23 passing tests, four browser suites and real local assessment. The sections below retain the earlier verification history.

Executed locally on 5 December 2026 with Node 24, Python 3.12 and Google Chrome. All numbers below refer to executed checks. Local functional verification is complete, subject to the remaining external validation gates below.

## Executed checks

| Check | Observed result |
| --- | --- |
| pnpm build | TypeScript and Vite production build passed |
| pnpm test | 20 tests passed, zero failed or skipped |
| tests/live.mjs | Real Networking attempts U then D, Business D, real feedback templates, evidence IDs and class summary passed |
| tests/browser.mjs | All eight missions, corrections, restore, bilingual switch, real report, failure and retry passed |
| tests/demo-browser.mjs | Guided browser demo U then D and actual comparison passed. Switching to Arabic retrieved real Arabic feedback for the same attempt |
| tests/accessibility-browser.mjs | Keyboard cable, touch controls, lost-response retry, rapid worksheet tab entry and all eight missions at four widths plus Arabic RTL passed |
| tests/nli-unavailable.py | Real engine with unavailable NLI retained rule results and requested teacher review |
| Upstream tests/run_tests.py, lexical retrieval | 37/38 passed, Arabic retrieval failed |
| Upstream tests/run_tests.py, local multilingual retrieval | 38/38 passed |
| tests/early.mjs without claims | Passed after approved engine commit 2b2bf1c. Incomplete R1 PARTIAL, complete and corrected R1 VERIFIED |
| tests/early.mjs with WITH_CLAIMS=1 | Passed all three topology cases with actual written test claims |
| pnpm audit | The npm advisory endpoint reported no known vulnerabilities for the installed dependency graph |

The final post-fix run used the configured multilingual MiniLM index for both the engine regression and live HTTP service. All 38 upstream checks passed. Both Arabic and English claims were assessed by the multilingual NLI model. The browser retrieved reviewed Arabic feedback after a language switch and retained the same attempt. With no Gemini key configured, the engine served its reviewed templates. Live Gemini generation with a valid key remains unverified.

## Coverage

### Final audit against the approved scope

| Master prompt requirement | Implementation and evidence |
| --- | --- |
| NET1 · Cabling, removal and explanations | Keyboard, touch and optional drag entry. Revisioned topology and live claim-free R1 checks for incomplete, complete and corrected graphs |
| NET2 · IPv4, gateway and correction | Address console with canonical formatting, subnet and duplicate checks, and separate gateway behavior |
| NET3 · Virtual terminal and four test pairs | Actual path outcomes, allowlisted commands, diagnostic failure text and stale-result invalidation |
| NET4 · Security and consequences | Virtual firewall, credentials, accounts, groups, permission preview, and retained unsafe evidence after correction |
| NET5 · Client review | Actual installation summary, simulated client feedback and saved improvement notes |
| CF · Three-month cash forecast | Seven manually editable rows, calculator, shortfall selection, entered-value chart and assessed closing balances |
| BE · Break-even analysis | Cost classification, contribution and threshold entry. Post-entry chart and numeric table use the same scenario data |
| RISK · Financial shock and decision | Revised closing balances, six separately modelled interventions, shared comparison scale, break-even change and committed explanation |
| Shared practice journey | Studio briefing, free movement between missions, progressive hints, review, attempt comparison, and a guided demonstration |
| Evidence, privacy and recovery | Server-generated records, SQLite transactions, immutable snapshots, owner isolation, revision checks, replay-safe writes and outage retry |
| Engine and teacher contract | Real student reports, citation IDs, template feedback, NLI fallback and class-summary API. Shared teacher dashboard integration remains a team task |
| Language and accessibility | English and Arabic RTL across the eight missions, keyboard and touch operation, numeric chart alternatives and four viewport sizes |
| Deployment | Local services and live assessment verified. Shared Replit deployment awaits access and authorization |

Network checks cover correct topology, missing/duplicate/self/invalid cables, endpoint forwarding restrictions, missing/duplicate/wrong-subnet/malformed IPs, gateway independence, all four test pairs, stale test invalidation, explicit unsafe actions, correction, group access and client feedback. Trusted ping results cannot be supplied by the browser.

Finance checks cover base and delayed-payment balances, contribution, rounded whole-unit break-even, each of six interventions, varied source data, nonpositive contribution, wrong student values, non-accumulating exploration, committed decision identity and closing-balance correction evidence.

Core checks cover capability isolation, lab isolation, stale revisions, key reuse, duplicate retry, state/event atomic rollback, SQLite restart, chronological history, hint deduplication, verbatim contradictory claims, language preservation, frozen attempts, independent attempts, outage/retry and absence of fabricated reports.

The business live integration deliberately retained opposing claims. The actual engine returned VERIFIED for R7 with needs_teacher_review=true. This is its current entailment-precedence behavior, and the UI shows the review flag.

## Separate audit pass

The following review uses four stakeholder perspectives. It was performed by the implementation assistant. Actual learner research, teacher sign-off and an external independent reviewer remain unverified.

| Perspective | Finding | Correction or outcome |
| --- | --- | --- |
| Software engineer | Rapid blur saves could disable the next cell and lose keyboard focus | Queue actions and save cells without disabling the form. Browser rapid-tab regression passed |
| Software engineer | A closing-balance edit after filing could leave an old assessment record | Emit the edited latest record, including null when cleared. Regression passed |
| Software engineer | Polling could race an action or leave feedback in the previous language | Ignore stale/in-flight poll responses and continue language-specific feedback polling |
| Software engineer | Lost HTTP responses could encourage duplicate actions | Keep the same request key for retry, block uncertain subsequent writes, and verify response-loss replay |
| BTEC student | Fixed SVG coordinates placed the break-even crossing at the wrong sales volume | Derive the coordinates using the same ledger values as the table. Browser regression verified the crossing at 200 cups |
| BTEC student | Before/after bars used different scales | Share one scale and show the threshold change. Browser regression verified 200 → 172 cups after the price increase |
| BTEC student | Cables need accessible alternatives to dragging | Two-device touch and keyboard controls passed |
| BTEC student | Failed ping should support investigation and correction | Show the cause, preserve history, allow free mission navigation and retest |
| BTEC student | Numeric answers must remain the student’s work | Manual worksheet and break-even entry, source data kept separate, post-entry chart |
| Teacher | Completion and mastery can be confused | Separate mission completion from returned skill evidence and practice level |
| Teacher | Unsafe action correction can conceal history | Retain the unsafe event and its assessment action |
| Teacher | Contradictory statements need traceability | Preserve original text and show actual teacher-review flags |
| Hackathon judge | A scripted report cannot demonstrate learning | Demo invokes normal actions and the live engine, showing measured U-to-D improvement |
| Hackathon judge | An outage must leave a credible recovery path | Frozen evidence, honest unavailable state and same-snapshot retry are visible and tested |

## Remaining gates and limitations

1. The shared team engine needs Maria’s integration of the approved empty-claim compatibility patch. The local engine fix is committed and verified. The original failure and its correction remain recorded in development progress.
2. The shared Replit project source/access and deployment authorization are absent. Cold startup, memory limits, shared process startup and disk persistence are unverified there.
3. A valid-key Gemini generation round trip was unavailable. The actual no-key template fallback and the engine’s guardrail regression checks passed.
4. Production school authentication, multi-process worker leases, screen-reader certification and real student usability research are outside this local verification.

## Teacher Dashboard add-on verification

The production build and all **23 simulator tests** passed, including three new API tests for browser scope, demo data, evidence integrity, note isolation, and unavailable engine summaries.

Chrome verified the role toggle beside the language control, the same student mission and unsaved draft after returning, both classroom data sources, all roster filters, real engine teaching focus, report detail, submitted evidence, notes, and U → D comparison. Layout checks covered 360, 390, 768 and 1440 pixels, including the mobile skill cards and Arabic RTL.

The existing student browser, accessibility and guided demo suites passed. Live assessment returned U then D for Networking, D for Finance, and teacher-review flags for contradictory Finance claims. The teacher fixture was generated separately with the real engine and contains five fictional learner series and six assessments spanning U, P, M and D.

Browser checks generate captures in the ignored test-results/ directory. The latest design pass retains selected captures in docs/screenshots. Local preview is available at http://127.0.0.1:4173 while the service is running.

## Skill Intelligence Studio verification

The final design build and 23 regression tests passed. Chrome verified 408 responsive states across English/Arabic, Light/Dark and six viewport widths. The 136 axe-core scans reported zero violations. The student, teacher, keyboard/touch and guided-demo browser suites passed. Live assessment verified both simulation units and claim-free topology evidence. The [design verification report](DESIGN_VERIFICATION.md) records the exact scope, corrected defects, reproducible commands, screenshots and limits.

