# Selectable STL investigation — 27 November 2026

Summary status: recorded. Date context: Asia/Manila. Accountable role: Frontend Engineer with QA and documentation guidance applied in the same turn. Self-review; no separate reviewer.

Request: September 2026 is the latest source month; explain and correct the investigation button remaining on October 2021. Earlier inspection established that both button text and click were bound to the maximum absolute residual, with no investigation-month selection state.

Outcome: changed frontend behavior. A visible Month to investigate selector lists only fitted response months and defaults to the latest one. It stays synchronized with Explain a month and chart selection; Investigate sends the selected calendar month's boundaries and original release identity. The largest-residual finding remains independent. No warehouse/API, STL fit, component values, full-history/date scope, CSV population or publication status changed. Existing unrelated dirty changes were preserved.

Acceptance and evidence:

1. Latest month defaults to September 2026 even with a dominant October 2021 residual: PASS in synthetic desktop/320px browser fixtures.
2. Choosing September 2026, October 2021 or leap-year February 2024 dispatches the exact selected month and release identity: PASS. Native keyboard selection, example synchronization and chart selection also pass.
3. Missing February 2023 and unavailable October/November 2026 are absent from the selector: PASS. Existing unavailable/empty/invalid cases pass without substitute values.
4. Full-history components, gaps, exact exports, date-filter independence and existing diagnostic integration remain correct: PASS in scoped fixture tests.
5. Responsive layout: PASS at 1440/824/390/320px; changed card screenshots at 1440/320px self-reviewed with no overflow.

Final browser command (from frontend, using the existing browser cache):

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = 'C:\Users\Kerr Atabelo\AppData\Local\ms-playwright'
node node_modules/@playwright/test/cli.js test e2e/seasonality-simple.spec.ts e2e/descriptive-chart-integrity.spec.ts e2e/diagnostic-drilldown.spec.ts --grep 'STL|Seasonality|source-month|displayed parts|independently fitted' --workers=2 --output=../outputs/stl_investigate_month_20261127/browser-final
```

Result: 17 passed. Frontend `node node_modules/typescript/bin/tsc --noEmit --incremental false`, focused ESLint on `services/api/stl-panel.ts` and `e2e/seasonality-simple.spec.ts`, and `node e2e/dashboard-script-bindings.cjs` exited 0. Scoped CR-at-EOL-aware whitespace checks pass. The runtime harness bundles the changed frontend; a new production build was not needed for this bounded interaction change.

Retained attempts: `playwright/` failed to launch all 15 cases because the default browser-cache location had no executable. Setting the established PLAYWRIGHT_BROWSERS_PATH resolved that environment issue. `browser-verified/` passed 13 cases; two new tests used getByLabel with exact matching against a wrapping select label and could not locate the control. The accessibility snapshot correctly named the combobox; switching the test to its accessible role/name resolved targeting. All 17 final cases pass in `browser-final/`. No failed analytical assertions were removed.

Changed application/test files: `frontend/services/api/stl-panel.ts`, `frontend/e2e/seasonality-simple.spec.ts`. Canonical behavior/check notes: `docs/CURRENT_STATE.md`, `docs/TESTING.md`. Pre-edit copies and a normalized task-only diff are retained alongside this record; checked base HEAD is `4c447e0` plus existing dirty UI/docs work. Tests use invented reconciled components, not live sales data.

Skills: reused `.skills/frontend-standards.md`, `.skills/analytics-frameworks.md` and `.agents/rules/ux-ui-design-rules.md` from the preceding source check; loaded `.skills/coding-standards.md`, `.skills/testing-standards.md`, `.skills/technology-stack.md` and `.skills/documentation-standards.md` for the smallest scoped repair, interaction verification and current guidance. Execution contract, frontend/QA/technical-writer roles and affected architecture/testing guidance consulted.

Limits: signed-in live Gold readback and deployment are unverified; synthetic tests establish interaction/contract behavior only. No services were started or stopped. manage_task unavailable; fallback process inspection found no visible node/python process before editing. The configured Obsidian pointer remains missing; shared memory cannot be updated, so this is the repository fallback turn record.

Next action/owner: user/frontend operator refreshes the running app with the updated frontend and checks the September 2026 selection. Existing business/model/publication gates are unchanged.
