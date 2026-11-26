# Sales trend margin option removal — 26 November 2026

User approved the preceding recommendation: Sales trend keeps Net sales and Gross profit for both Yearly and Monthly; Growth & margin owns the margin-percentage history and drivers; Overview retains all three summary measures.

Frontend Engineer owns this scoped implementation, with BI, QA and documentation guidance applied in the same turn. Base HEAD is `987d953c5cdb927ed3cdcc33b0def539e39c091c` plus the existing dirty checkout. Existing user work was preserved. The before snapshots, SHA-256 manifests and `task.patch` distinguish this turn's delta from prior changes.

## Delivered and checked

1. PASS — shared chart construction accepts a nonempty list of measures. Sales requests only net/profit; the default Overview chart retains net/profit/margin. The Sales margin button is absent in both intervals. Selecting Overview margin does not change Sales' selected peso measure.
2. PASS — the segmented control creates equal columns for the actual number of buttons. Initial visual review found an empty third slot after the option removal; the CSS correction and explicit two/three-column assertions resolve it at 1440/390/320px.
3. PASS — Growth & margin retains yearly/monthly Gross Margin %, eligible summed bases, exact values and its existing calculation/export controls. Its caption now states "All selected recorded months" (recorded days in daily detail). Yearly Y/Y sales comparisons can use matched months while this margin panel retains the selected observed scope; the formula and population are unchanged.
4. PASS — filters, interval changes, page/tab switching, independent measure state, repeated-refresh focus, keyboard exact values, missing/zero/signed amounts, daily renderer, unavailable-source state and existing Growth exports remain covered by the focused suite.

All **28 distinct Chromium cases pass** on the final source. `browser/` retains the first 28-pass run before the empty-slot styling correction; `final-browser/` retains the final 28-pass run and screenshots. These are overlapping runs, not 56 distinct cases. Desktop and phone performance-card previews were self-reviewed. Other inherited page elements were outside this control-removal scope; no full accessibility audit is claimed.

From `frontend/`, using the installed dependencies:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = 'C:\Users\Kerr Atabelo\AppData\Local\ms-playwright'
node node_modules/@playwright/test/cli.js test e2e/sales-monthly-trend.spec.ts e2e/overview-monthly.spec.ts e2e/sales-analysis-readability.spec.ts e2e/sales-growth-layout.spec.ts --workers=2 --output=../outputs/sales_trend_margin_removal_20261126/final-browser
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/eslint/bin/eslint.js services/api/performance-chart.ts services/api/sales-monthly-layout.ts services/api/current-year-runtime.ts
node e2e/dashboard-script-bindings.cjs
npm run build
```

Types, focused lint, executable-script binding and the final production build exit 0. The build ran outside the sandbox through reviewed escalation because the preceding turn established EPERM on Next.js generated directories. An initial successful build preceded the CSS correction; the final build after the correction also passed compilation, TypeScript, static generation and tracing. No dev server was detected, and no service was restarted. `manage_task` is unavailable; process/port fallback was used. Build-generated Next route declarations retain the production `.next/types` paths; they already differed from HEAD at the start of this turn and were not manually edited.

Skills reused from the preceding scoped reads: `.skills/frontend-standards.md` (shared controls and responsive layout), `.skills/analytics-frameworks.md` (amount versus rate, eligibility and scope labels), `.skills/coding-standards.md` (small configurable change), `.skills/testing-standards.md` (behavioral regression coverage), `.skills/technology-stack.md` (existing Chart.js/Next runtime), `.skills/documentation-standards.md` (current status/evidence), and `.agents/rules/ux-ui-design-rules.md`. The worker/execution contracts and Frontend role were rechecked. Self-review only; no delegation.

No API, warehouse, formula, source data, model, secrets or publication approval changed. Fixture checks establish UI behavior, not fresh signed-in/Gold reconciliation. No commit, remote push or deployment was requested or performed. The local Obsidian pointer is still absent; `TURN_RECORD.md` is the dated repository handoff. Next: user reviews the simplified local Sales trend; any live acceptance or publication is separate.
