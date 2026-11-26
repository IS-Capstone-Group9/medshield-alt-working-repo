# Monthly Sales trend parity — 26 November 2026

Request: make Sales Analysis's monthly Sales trend match the Overview monthly chart. The follow-up explicitly requests pushing this change to `medshield_frontend_05`.

## Delivered behavior

One shared `performance-chart.ts` renderer supplies both pages, with separate IDs and measure state. Monthly Sales has full-width blue columns, net sales/gross profit/gross margin buttons, long-history year labels, peak annotation, short-selection prior-year overlays, keyboard month targets and an exact-value table. The same runtime adapter preserves observed zero, signed adjustments, missing records, eligible margin bases and current-month flags. Sales's all-history monthly calendar starts at January of the first source year. Daily/yearly Sales continue through their existing line renderer. Identical repeated refreshes retain keyboard focus.

## Scope and identity

Base: `a3e1b048d079fcd2334c8381bd9b22510c645002`. The candidate contains only this task's source/test changes, two dated canonical entries and this evidence record. The existing working tree also contains earlier Sales readability, Product and Planning work; those edits are preserved locally and excluded from this commit. Overlapping CSS/runtime/hook/docs files are packaged from HEAD plus this task's delta, then tested in `candidate/`. No environment files, credentials, source data, API/warehouse/model policy or publication approvals are changed.

## Acceptance and verification

1. PASS — monthly charts match in all three measures at 1440/390/320px, with the same series, scales and labels. The source fixture includes a missing April, true zero March and negative August.
2. PASS — exact current/prior values, matched-period overlay, keyboard arrow/Home/End access, unchanged-refresh focus, period filtering and empty-source display.
3. PASS — daily/custom and yearly Sales retain the existing chart, and returning to monthly restores the shared chart. Existing Overview KPI/history/filters/empty-state cases pass.
4. PASS — 13/13 Chromium cases on the isolated candidate, plus focused TypeScript/ESLint and production build. An earlier working-tree run passed 18 cases and a daily-detail follow-up passed six; these overlap and are not added to the distinct isolated count.

Commands from the isolated frontend folder:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = 'C:\Users\Kerr Atabelo\AppData\Local\ms-playwright'
node node_modules/@playwright/test/cli.js test e2e/sales-monthly-trend.spec.ts e2e/overview-monthly.spec.ts --workers=2
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/eslint/bin/eslint.js services/api/performance-chart.ts services/api/sales-monthly-layout.ts services/api/overview-monthly-layout.ts services/api/overview-analytics-runtime.ts services/api/descriptive-period-runtime.ts services/api/sales-diagnostics-runtime.ts hooks/use-dashboard-runtime.ts
npm run build
```

Original attempts and screenshots remain locally in this packet: `browser/` (browser-cache lookup failure), `browser-retry/` (CSS/expectation failures), `browser-final/`, `verified-browser/`, `candidate-browser/` (focus failure), and `candidate-browser-retry/` (13 passed). The focus repair and its explicit repeated-refresh regression are included. Windows sandbox production builds failed with EPERM creating generated `.next` folders; reviewed retries outside the sandbox passed. The isolated candidate links existing dependency directories and reports tracing warnings for dependencies outside its folder; compilation/prerender pass is not standalone artifact/deployment proof. The normal workspace production build also passed.

Self-review used the repository frontend, analytics, coding, testing, technology-stack, GitHub and documentation standards, and UI rules. Actual source-session/client acceptance and hosted deployment were not performed. `manage_task` was unavailable; process/port fallback detected no development server. The local Obsidian connection is absent, so the dated repository turn record preserves the handoff.
