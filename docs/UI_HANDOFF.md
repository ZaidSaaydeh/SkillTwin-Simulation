# UI and interaction handoff

The Skill Intelligence Studio frontend uses React, TypeScript, local IBM Plex fonts and the Twin Core identity. Start at the editorial landing page, open the studio catalog or select a preview to start practice directly. Existing session URLs continue to restore their saved attempt.

## Design system

| Source | Responsibility |
| --- | --- |
| src/tokens.css | Typeface registration, Jade palette, semantic surface and text pairs, spacing, elevations, focus and theme overrides |
| src/studio.css and src/style.css | Navigation, responsive shell, landing, form controls, panels, buttons, notices and reduced motion |
| src/workbench.css, NetworkMap, FinanceTools | Interactive equipment, inspector, native orientation dialog, numeric chart alternatives and technical direction |
| src/SkillSignature.tsx and src/signature.css | Report-based skill modules, accessible result summary, linked requirement evidence and attempt timeline |
| src/teacher | Cohort selector, classroom sections, review queue, heatmap, learner details and notes |

First-time visitors see English and Light mode. The browser stores language and theme preferences. An opened practice session restores its own saved language. Switching perspectives preserves the student component and its pending field notes. Focus the briefing guide and press Escape to dismiss it. The inspector groups optional hints and evidence and opens by default.

## Data boundaries

A cable shows a physical connection. The connectivity console owns the test result. Finance charts use server state and submitted worksheet values. Positive and negative balances extend from a common zero, and risk projections share a range. Both chart types have numeric alternatives.

The signature joins each returned requirement to a skill through its engine-provided skill ID. Buttons expose verified/total counts, status text, cited log IDs and review flags. Missing associations have an explicit unavailable state. The student report compares the prior report and current report side by side. The chronological list uses attempt order, even when the level falls. The teacher can select two assessed attempts in the comparison controls.

Teacher navigation leads to Class Overview, Skill Intelligence, Attempts Directory and Review & Teaching. A learner opens a dedicated detail view. Only records allowed by the selected cohort and existing browser capability appear. Class-summary recommendations and local requirement-based suggestions identify their source. Learner feedback source attribution is available in the student report.

See [asset inventory](ASSET_INVENTORY.md) for ownership, variants, font licenses and local file names. See [visual verification](DESIGN_VERIFICATION.md) for screenshots, test scope and remaining limits.

## Functional screens

- Studio selection with saved attempts and guided DEMO.
- Scenario briefing with optional orientation.
- Persistent mission navigation and independent completion indicators.
- Network topology with touch/click, keyboard buttons and optional dragging.
- Address console with endpoint selection, canonical IPv4 and gateway.
- Virtual terminal with manual command input and four required test shortcuts.
- Security center with simulated credentials, accounts, groups, permissions and access tests.
- Client handover with actual installation summary and simulated future requirement.
- Cash forecast with all seven rows, manual values, calculator and entered-balance chart.
- Break-even classification, contribution, calculation and post-entry cost/revenue chart.
- Late-payment forecast, six intervention projections and committed decision.
- Attempt review, immutable submission, loading, failure/retry and live reports.
- Requirement evidence, source pages, feedback origins, teacher-review flags, exercise recommendations and actual attempt comparisons.

## Reusable components

NetworkMap, Metric, BalanceChart, Evidence, Hints, Notes, Review and ReportView use state supplied by the server. Shared translations preserve technical device and action identifiers. Draft forms keep text in browser session storage. The server stores recorded work.

## States and accessibility

Each action provides a visual state change or textual confirmation. The evidence timeline preserves errors and corrections. Pending submission disables duplicate controls. Outages retain state and show retry. Empty tools show clear entry instructions. Progress and practice levels have separate labels.

Native buttons, labels, selects and textareas support keyboard and touch. Network cables have a two-button alternative to drag. Charts include numeric alternatives. Arabic uses RTL, while addresses and terminal strings retain LTR. The mobile mission strip stays keyboard-focusable after submission disables its buttons. Focus outlines are visible and animations respect reduced-motion settings. Layout checks cover 360, 390, 768, 1024, 1440 and 1920 pixels. Screen-reader certification and user research with actual learners remain future validation activities.

| Design area | Behavior to retain |
| --- | --- |
| Mission navigation | Current mission, activity status and independent practice completion |
| Workbench actions | Visible focus, disabled state while a write is pending, feedback for accepted or rejected actions |
| Evidence and report | Event sequence, quoted evidence, requirement IDs, teacher review and feedback source |
| Finance charts | Numeric alternative, common scale across before/after balances, distinguishable cost and revenue lines |
| Layout | RTL navigation, LTR technical strings, touch controls and optional decorative motion |

## Demonstration

Start guided demo from the catalog. The first installation omits the printer, duplicates an IP address and applies unsafe permissions. Each presenter step performs normal server actions. Submit the resulting evidence and inspect the returned skill gaps. Start corrective practice from the report, complete the second installation, submit, and compare actual requirements and practice levels. The tested service returned U then D for this script. Displayed levels always come from the running engine.

