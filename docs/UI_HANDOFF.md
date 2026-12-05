# UI and interaction handoff

The presentation layer is independent of server simulation logic. Colors, spacing, borders and typography begin in src/style.css. Existing local presentation images provide illustrative studio cards. Replace those assets and CSS tokens during the visual identity phase.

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

Native buttons, labels, selects and textareas support keyboard and touch. Network cables have a two-button alternative to drag. Charts include numeric alternatives. Arabic uses RTL, while addresses and terminal strings retain LTR. Focus outlines are visible and animations respect reduced-motion settings. Layout checks cover 360, 390, 768 and 1440 pixels. Screen-reader certification and user research with actual learners remain future validation activities.

| Design area | Behavior to retain |
| --- | --- |
| Mission navigation | Current mission, activity status and independent practice completion |
| Workbench actions | Visible focus, disabled state while a write is pending, feedback for accepted or rejected actions |
| Evidence and report | Event sequence, quoted evidence, requirement IDs, teacher review and feedback source |
| Finance charts | Numeric alternative, common scale across before/after balances, distinguishable cost and revenue lines |
| Layout | RTL navigation, LTR technical strings, touch controls and optional decorative motion |

## Demonstration

Start guided demo from the catalog. The first installation omits the printer, duplicates an IP address and applies unsafe permissions. Each presenter step performs normal server actions. Submit the resulting evidence and inspect the returned skill gaps. Start corrective practice from the report, complete the second installation, submit, and compare actual requirements and practice levels. The tested service returned U then D for this script. Displayed levels always come from the running engine.

