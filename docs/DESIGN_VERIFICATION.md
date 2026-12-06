# Skill Intelligence Studio verification

Completed locally on 6 December 2026. The redesign extends the student and teacher implementation on `development`. The implementing assistant conducted the review from the six requested perspectives. Independent human usability review remains available as a subsequent validation activity.

## Executed checks

| Check | Observed result |
| --- | --- |
| Production TypeScript and Vite build | Passed. Application JavaScript 327.94 kB, 101.54 kB gzip. CSS 38.40 kB, 9.10 kB gzip. |
| Simulator regression | 23 tests passed, zero failures. Includes persistence, browser isolation, evidence integrity, replay, financial calculations and teacher routes. |
| Student Chrome suite | Passed all eight missions, restored saved state, finance graph calculations, Arabic, assessment submission, outage and original-snapshot retry. |
| Keyboard and touch Chrome suite | Passed device selection, lost-response retry, mission navigation, Arabic and rapid spreadsheet entry. One concurrent run timed out awaiting a language response. The isolated rerun passed. |
| Teacher Chrome suite | Passed real engine teaching focus, private versus demo sources, filters, report evidence, isolated notes, attempt comparisons and preservation of the student draft. |
| Guided demo Chrome suite | Actual engine returned U then D. Arabic engine feedback was retrieved after switching language. |
| Live assessment scripts | Networking U then D, Finance D, teacher-review flag on opposing break-even claims. Claim-free topology returned PARTIAL for incomplete evidence and VERIFIED for complete and corrected evidence. |
| Responsive design matrix | 408 checks across 17 screen states, two languages, two themes and widths 360, 390, 768, 1024, 1440 and 1920 pixels. No detected document overflow or broken loaded images. |
| Accessibility matrix | 136 axe-core 4.14.1 scans at 390 and 1440 pixels, using WCAG 2 A/AA, 2.1 AA and 2.2 AA tags. Zero reported violations. |

The matrix includes landing, catalog, both briefings, all eight missions, review, a freshly assessed finance report, the demo teacher overview and an expanded Skill Signature evidence panel. It checks stored language/theme preferences, reduced-motion mode, the keyboard-dismissed guide, drag connection, inspector collapse, mobile review spacing and engine-backed reports.

Run from the repository root with a built application, Chrome and the separate engine available.

```powershell
pnpm build
pnpm test
$env:SIM_TEST_URL = 'http://127.0.0.1:4173'
node tests/browser.mjs
node tests/accessibility-browser.mjs
node tests/teacher-browser.mjs
node tests/demo-browser.mjs
node tests/live.mjs
node tests/early.mjs
# Optional local copy of the axe-core distribution enables accessibility scans.
$env:AXE_PATH = 'C:\path\to\axe.min.js'
node tests/design-browser.mjs
```

The executed matrix used an isolated in-memory simulator at port 4192. Screenshots and detailed machine output are written to the ignored `test-results/design` directory. Representative screenshots are retained below. The matrix still runs responsive checks when AXE_PATH is omitted, and reports zero accessibility scans in that case.

## Visual and interaction review

| Perspective | Review and outcome |
| --- | --- |
| Product designer | Consistent Twin Core geometry, Jade surfaces, local IBM Plex type and original editorial covers across landing, briefings and workbenches. Original wordmarks use outlined glyphs for portable rendering. |
| Student | Both studios remain directly accessible from the landing previews. Manual answers, unsafe security options, progressive hints and evidence history remain usable. Each device has a labeled click/touch/keyboard target. |
| Teacher | The overview, skill analysis, directory and review sections lead to dedicated learner detail. Counts, flags, recommendations and comparisons use the authorized cohort. The fictional classroom is labeled. |
| Frontend engineer | Server simulation, engine thresholds, financial formulas, evidence mappings and API contracts retain their pre-redesign code. Original browser regressions passed. Final assets and fonts are local and original library dependencies are reused. |
| Accessibility specialist | Corrected a 4.32:1 verified-label contrast pair, a mobile review control covering mission navigation, and keyboard access to the disabled mission strip after submission. The native guide returns focus when dismissed. Technical inputs and terminal output retain LTR direction. |
| Product-quality judge | A complete learning journey remains interactive, with an engine-backed skill signature, cited evidence and actual attempt comparison. Assessment outages retain the submitted snapshot and expose retry. |

Early matrix runs also exposed two test-selector problems. The vertical SVG cable needed an attachment assertion because its geometric width is zero, and the teacher evidence selector needed scoping to the visible teacher page while the student page stays mounted. The final executed matrix includes those corrections.

## Representative captures

These are application screenshots from the final build. The teacher captures use the explicitly fictional demo classroom. The assessed mobile report is a fresh incomplete practice attempt evaluated by the real engine.

| Capture | View |
| --- | --- |
| [English landing](screenshots/landing-en-light-1440.jpg) | Desktop, Light |
| [Arabic landing](screenshots/landing-ar-light-1440.jpg) | Desktop, Light |
| [Arabic mobile landing](screenshots/landing-ar-dark-390.jpg) | Mobile, Dark |
| [Connected network](screenshots/NET1-en-dark-390.jpg) | Mobile, Dark |
| [Finance worksheet](screenshots/CF-ar-dark-1440.jpg) | Desktop, Arabic, Dark |
| [Assessed mobile report](screenshots/assessment-ar-light-390.jpg) | Mobile, Arabic, Light |
| [Teacher overview](screenshots/teacher-en-light-1440.jpg) | Desktop, Light |
| [Expanded skill evidence](screenshots/signature-ar-dark-1440.jpg) | Desktop, Arabic, Dark |

## Integration limits

School-wide teacher access still requires the shared application's authenticated roles and roster authorization. Current teacher views expose the browser's authorized practice series and the labeled demo cohort. The existing teacher endpoints return assessment reports and evidence, while generated-feedback origin and curriculum feedback citations remain available through the student report.

The local service uses the separately approved engine compatibility patch and reviewed feedback templates. Valid-key Gemini generation, shared Replit deployment, Firefox/Safari testing and certification with a human screen-reader user were outside the executed checks. Automated accessibility results cover the scanned states. The photographs are generated representations of fictional workplaces.
