# Sales yearly chart and metric selection — 26 November 2026

Request: fix yearly Sales Analysis and the Monthly performance control remaining highlighted as Net sales after selecting another measure. The supplied screenshots are visual evidence, not additional instructions. They show Gross profit and Gross margin controls; no new gross-sales metric is introduced.

Frontend Engineer owns this bounded frontend fix, with BI, QA and documentation guidance applied in the same turn. Base HEAD: `987d953c5cdb927ed3cdcc33b0def539e39c091c`. Existing unrelated dirty changes were preserved. `before-sha256.json`, the `.before` snapshots, `task.patch` and `after-sha256.json` identify this turn's delta independently of the existing checkout changes.

## Implementation and acceptance

1. PASS — selecting Net sales, Gross profit or Gross margin updates the pressed/highlighted button, chart, axis and exact-value table for the Sales chart. The old hard-coded Overview selector is now scoped to the current chart's prefixed measure group. Overview and Sales retain independent state.
2. PASS — yearly Sales uses the same full-width performance card and annual line as Overview. Monthly uses columns; interval switching preserves the selected metric. Stable event names/DOM IDs and the daily renderer remain.
3. PASS — existing runtime aggregation supplies the annual values and observed-month counts through the shared adapter. Synthetic yearly net totals are ₱7M, ₱48M and ₱51M; profits are ₱3.5M, ₱24M and ₱25.5M. A separate eligible-basis case gives `(10 + 30) / (20 + 100) × 100 = 33.333…%`, displayed as 33.33%, rather than averaging monthly rates or using all net sales. Missing years remain null, observed zero stays zero, signed amounts remain signed, and nonpositive margin bases produce unavailable rates.
4. PASS — shared performance cards fit at 1440/390/320px, with unique IDs, keyboard exact-value access, partial-year labels, unavailable-source display, repeated-refresh focus and chart/table agreement. Desktop and phone yearly previews were self-reviewed. These checks concern the performance card and document overflow; they do not establish a full accessibility audit of every pre-existing page element.

## Verification

Executed 26 November 2026, Asia/Manila, on Windows using installed local dependencies and synthetic browser gateway fixtures. `before-browser/` retains both expected pre-fix failures: profit selected but Net sales still pressed, and no shared yearly card. `browser/` retains the successful run and screenshots: **23 passed, 0 failed**.

From `frontend/`:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = 'C:\Users\Kerr Atabelo\AppData\Local\ms-playwright'
node node_modules/@playwright/test/cli.js test e2e/sales-monthly-trend.spec.ts --workers=2 --grep '1440px|period changes' --output=../outputs/sales_yearly_metric_fix_20261126/before-browser
# Before product edits: 2 failed as expected.
node node_modules/@playwright/test/cli.js test e2e/sales-monthly-trend.spec.ts e2e/overview-monthly.spec.ts e2e/sales-analysis-readability.spec.ts --workers=2 --output=../outputs/sales_yearly_metric_fix_20261126/browser
# After product edits: 23 passed.
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/eslint/bin/eslint.js services/api/performance-chart.ts services/api/sales-monthly-layout.ts services/api/sales-diagnostics-runtime.ts services/api/overview-analytics-runtime.ts
node e2e/dashboard-script-bindings.cjs
npm run build
```

Types, focused lint, executable-script binding and the production build exit 0. The first sandboxed build compiled and type-checked but failed with EPERM creating `.next/server/app/login.segments/login`. Its reviewed retry outside the sandbox succeeded through static generation and tracing. No dev server was detected before the build; `manage_task` was unavailable, CIM was denied, and process/port fallback was used. No service restart was required.

Applied skills: `.skills/frontend-standards.md` (local chart controls and responsive reuse), `.skills/analytics-frameworks.md` (units, eligibility, missing/zero/partial evidence), `.skills/coding-standards.md` (scoped repair and preserved edits), `.skills/testing-standards.md` (pre-fix reproduction and behavioral regressions), `.skills/technology-stack.md` (existing Chart.js/runtime), `.skills/documentation-standards.md` (current behavior and evidence), plus `.agents/rules/ux-ui-design-rules.md`. Review is self-review. No agents were delegated.

No API, warehouse, metric formula, source data, model, secrets, approval status, deployment or remote branch was changed. Browser fixtures establish UI behavior, not fresh Gold reconciliation or signed-in acceptance. The local Obsidian connection file is absent; this repository packet and `TURN_RECORD.md` provide the dated handoff without creating a replacement vault. Next: the user can inspect the updated local Sales Analysis view; signed-in acceptance and any publication remain separate.
