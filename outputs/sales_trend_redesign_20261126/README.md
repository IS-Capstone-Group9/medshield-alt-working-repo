# Approved Sales trend redesign — 26 November 2026

The user approved the preceding visual mockup. This implementation uses the existing gateway-derived runtime rows and comparison results. No illustrative mockup rows, amounts, approval labels or design-preview badges were imported into product code.

Frontend Engineer owns this bounded frontend change, with BI, QA and documentation guidance applied in the same turn. Base HEAD: `987d953c5cdb927ed3cdcc33b0def539e39c091c`, plus the pre-existing dirty checkout. Before snapshots, hash manifests and `task.patch` isolate this turn's changes. Existing unrelated edits remain preserved.

## Acceptance and implementation

1. PASS — visible Yearly/Monthly controls dispatch the existing interval select's change event. Effective interval and button state stay synchronized, including automatic filters. Net sales/Gross profit selection remains independent of Overview. Only Sales uses metric-specific titles; Overview retains its performance titles and all three summary measures.
2. PASS — compact peso KPIs retain exact currency titles and explicit selected-period labels, including partial custom dates. The eligible revenue basis and margin coverage remain near the KPI; margin calculations are unchanged. A previous screen-reader-only mobile period label is explicitly restored to visible layout, with width/height/containment assertions.
3. PASS — the existing net-sales comparison node moves below the chart. It displays the existing latest matched peso delta/rate and actual matching period range/count. Zero or negative prior baselines leave the rate unavailable. A hand-solvable fixture compares Jan/Mar current 700 against prior 400: +₱300 / +75%, excluding an unmatched February 900. A zero prior baseline preserves +₱10 and an unavailable rate. An empty source clears amounts and chart values. Gross profit selection leaves this summary explicitly labeled Net sales.
4. PASS — monthly net-sales movement defaults closed in Yearly and open in Monthly. User disclosure state survives unchanged refreshes, and opening the chart resizes the actual canvas. Definitions, source/coverage notes and original breakdowns sit under one named disclosure; Growth and other tabs retain their original nodes/handlers. Growth navigation, CSV action, daily chart, tables and keyboard exact-value access remain functional.
5. PASS — desktop/tablet/phone controls fit at 1440/824/390/320px. Phone group heights align, Sales tab labels wrap, and the final annual/YTD label stays visible on sparse axes. The full-width primary chart and compact tinted comparison match the approved hierarchy. Actual fixture-based desktop/phone screenshots were self-reviewed; a full accessibility audit is not claimed.

## Verification and retained attempts

**34 distinct focused Chromium cases have passing results.** The combined `verified-browser/` run passes 34/34. A final CSS correction makes the previously clipped mobile KPI period visibly readable. Its affected readability/interaction run in `layout-final-browser/` passed 11/12; the remaining 320px assertion measured the card and label during different layout frames. `confirmed-browser/` passes all six interaction/responsive cases after using one atomic geometry measurement, preserving the visibility/containment requirement. These overlapping runs are not added as extra distinct passes.

Types, focused lint, executable-script binding and the final production build pass. The build after the last product CSS change passes compilation, TypeScript, static generation and tracing. It ran through reviewed escalation outside the sandbox because earlier turns established EPERM on generated Next.js directories. No project dev server was detected and no service was restarted. `manage_task` was unavailable; process/port fallback was used.

Retained first attempts: `initial-browser/` was stopped after checks exposed a new display-option parameter colliding with local Chart options; renaming it fixed the regression. `browser/` passed 33/34 and exposed the new test requesting Growth CSV from the Sales trend menu; the corrected test follows the existing Growth export path. `final-browser/` passed 33/34 and exposed date-label ordering differing from the approved day-first custom-date context; the formatter now makes the order explicit. `verified-browser/`, `layout-final-browser/` and `confirmed-browser/` retain later checks and screenshots. Failed evidence has not been discarded.

From `frontend/`:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = 'C:\Users\Kerr Atabelo\AppData\Local\ms-playwright'
node node_modules/@playwright/test/cli.js test e2e/sales-trend-redesign.spec.ts e2e/sales-monthly-trend.spec.ts e2e/overview-monthly.spec.ts e2e/sales-analysis-readability.spec.ts e2e/sales-growth-layout.spec.ts --workers=2 --output=../outputs/sales_trend_redesign_20261126/verified-browser
node node_modules/@playwright/test/cli.js test e2e/sales-trend-redesign.spec.ts --workers=2 --output=../outputs/sales_trend_redesign_20261126/confirmed-browser
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/eslint/bin/eslint.js services/api/performance-chart.ts services/api/sales-monthly-layout.ts services/api/sales-analysis-layout.ts services/api/sales-output-sections.ts services/api/sales-diagnostics-runtime.ts services/api/descriptive-period-runtime.ts
node e2e/dashboard-script-bindings.cjs
npm run build
```

## Supplementary legacy integrity findings

The additional command below passed three and failed two cases; it is not a full-suite pass:

```powershell
node node_modules/@playwright/test/cli.js test e2e/descriptive-chart-integrity.spec.ts --grep 'yearly custom|one peso|leap-day|initial history|observations and estimates' --workers=2 --output=../outputs/sales_trend_redesign_20261126/integrity-browser
node ../outputs/sales_trend_redesign_20261126/baseline-audit.cjs
```

`baseline-audit.json` proves identical outcomes with this turn's pre-edit snapshots and current code. The leap-day series is labeled "YoY net sales change (₱)" and equals `[10, null]` in both phases: 20 minus 10 is ₱10, while the legacy assertion expects a percentage 100. The Overview series remains `[100, 200]`, with identical existing wording "Recorded net sales; gap estimates excluded" rather than the assertion's older "no gap estimates". These are pre-existing assertion/contract mismatches, not regressions from the redesign. QA owns their separate maintenance; they were not weakened or counted as passes here.

## Scope and handoff

Primary changed code: `performance-chart.ts`, `sales-monthly-layout.ts`, `sales-analysis-layout.ts`, `sales-output-sections.ts`, `sales-diagnostics-runtime.ts`, `descriptive-period-runtime.ts` and scoped CSS. The runtime retains a list of the already-matched periods for labels; existing financial calculations, API predicates and CSV populations are preserved. New controls use listeners on existing elements; no new inline/global handler bridge is needed.

Applied/reused guidance: `.skills/frontend-standards.md` (reusable controls and preserved nodes), `.skills/analytics-frameworks.md` (explicit period/measure/eligibility), `.skills/coding-standards.md` (scoped helpers and reversible movement), `.skills/testing-standards.md` (behavior, numerical fixtures, baseline audit), `.skills/technology-stack.md` (existing Chart.js/Next runtime), `.skills/documentation-standards.md` and `.agents/rules/ux-ui-design-rules.md`. Role/execution guidance and affected canonical definitions were consulted. Review is self-review; no delegation.

Browser values are synthetic and establish UI behavior, not fresh signed-in/Gold reconciliation. No API/backend, warehouse, source data, model, secrets, business approval, remote branch or deployment changed. The local Obsidian pointer is absent, so `TURN_RECORD.md` supplies the dated repository handoff. Next: user inspects the local redesign; live acceptance/publication remain separate, and QA can maintain the two legacy assertions using the retained before/after evidence.
