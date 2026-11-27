# Preserve STL and explain its parts — 27 November 2026

Implemented the user's direction to improve nontechnical understanding while preserving the Seasonality tab's objective and method. The rejected calendar-month-average mockup was not implemented. Frontend Engineer is accountable, with BI/QA/documentation guidance applied sequentially; self-review, no delegation.

## Delivered

- A short reading guide explains that recorded sales split into long-term direction, repeating seasonal contribution and remaining difference, and that these add back to recorded sales.
- Full-width recorded/trend and seasonal charts retain the full qualifying timeline. The single-year pattern list and its controls were removed. Existing source components, gaps and independently fitted segment breaks remain unchanged.
- “Explain a month” shows the four supplied values in an additive example. Signed contributions use explicit plus or minus operators with their magnitude, so a negative residual is displayed as subtraction. Exact signed amounts stay in titles and source tables. Display rounding is identified. Native keyboard selection or selecting a chart month updates only this example.
- Each of the three sections explains its chart in plain language. The seasonal zero reference is identified as adding/subtracting relative to the long-term direction. Component pesos are explicitly distinguished from sales totals and prior-year changes. Remaining differences are not presented as proven causes or errors.
- The residual chart and source-bound investigation remain available in the third section's disclosure. Original all-history component CSV, exact values, method/settings, source/candidate information and full-history/date-filter distinction remain. Empty, invalid and failed sources show unavailable without substitute values.

## Acceptance and checks

All **34 distinct synthetic Chromium cases have passing results** across scoped runs: 32 combined cases have passing results after the focused Seasonality rerun, and two original STL contract/drilldown cases pass. The final four responsive cases pass again after tightening the phone equation spacing. Counts do not include duplicate attempts. The 13-case Seasonality suite checks widths 1440/824/390/320px, full-history visibility, every component against source rows, signed/zero values, gaps/segments, exact source-month titles, global-date independence, source failures, keyboard controls, pointer selection, full-source CSV/provenance and shared-note restoration across tabs. Growth/Sales trend and other Sales-tab layout cases retain their scope.

Independent controls: the UI displays `₱100 + ₱20 − ₱5 = ₱115` and `₱80 − ₱10 + ₱0 = ₱70` from supplied source rows. No component is recalculated to make the equation fit. The main fixture has 80 supplied observations over 81 calendar months (January 2020–September 2026, February 2023 missing); tests independently look up every observed/trend/seasonal/residual plotted value by source period. Adjacent independently fitted segments retain a null “Segment boundary” slot. Original CSV source rows exclude plot-only gaps; candidate identity/status remain.

Types, focused ESLint, generated closure binding, final production build, CSS parsing, scoped whitespace and unchanged STL CSV contract pass. Production compilation generated five pages. The build used the previously established reviewed permission route for Next.js generated writes. Normal ports 3000/3001/4000 had no project listener; no service was started/stopped. `manage_task` is unavailable; OS task enumeration remains restricted as recorded in prior packets.

Run from `frontend/`, with `PLAYWRIGHT_BROWSERS_PATH=C:\Users\Kerr Atabelo\AppData\Local\ms-playwright`:

```powershell
node node_modules/@playwright/test/cli.js test e2e/seasonality-simple.spec.ts e2e/sales-analysis-readability.spec.ts e2e/growth-simple-workspace.spec.ts e2e/sales-trend-redesign.spec.ts --workers=2 --output=../outputs/seasonality_stl_clarity_20261127/browser-final
node node_modules/@playwright/test/cli.js test e2e/descriptive-chart-integrity.spec.ts e2e/diagnostic-drilldown.spec.ts --grep STL --workers=1 --output=../outputs/seasonality_stl_clarity_20261127/browser-stl-contract
node node_modules/@playwright/test/cli.js test e2e/seasonality-simple.spec.ts --workers=2 --output=../outputs/seasonality_stl_clarity_20261127/browser-verified
node node_modules/@playwright/test/cli.js test e2e/seasonality-simple.spec.ts --grep 'concise, full-width' --workers=2 --output=../outputs/seasonality_stl_clarity_20261127/browser-responsive-final
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/eslint/bin/eslint.js services/api/stl-panel.ts
node e2e/dashboard-script-bindings.cjs
npm run build
```

Initial 19-case and combined 32-case runs each failed the new pointer-selection test. It used document coordinates before scrolling and then an end point at the plot boundary. The final test uses Playwright's canvas-relative click inside the middle month's plot column, retains its expected source-month/value assertions, and passes in the complete 13-case rerun. Probe evidence remains in `browser-click-probe/`; temporary console instrumentation was removed. These failures were fixture targeting, not a change to the STL method. Final responsive screenshots also show the equation without redundant signed amounts beside plus operators.

## Review and identity

The actual implemented [desktop preview](seasonality-desktop.png) and [phone preview](seasonality-phone.png) were visually self-reviewed. Values are synthetic, not live warehouse evidence. Technical checks establish behavior/data preservation; the user's comprehension acceptance remains open for review. No raster generation/editing was used.

Base HEAD for this turn is `720f8fb90fb0606b498661cd4ed2bbfe1ca6916a`; unrelated current changes were preserved. Before snapshots/hashes and `source-identity.json` bind the task scope; `task-only.diff` excludes preexisting work. Run `node outputs/seasonality_stl_clarity_20261127/audit.cjs` at repository root to regenerate the identity/diff and check the unchanged CSV prefix, CSS and whitespace. No source/model notebook, view-model formula, warehouse/API/auth/environment/dependency, publication decision, commit, push or deployment changed.

Applied/reused guidance: worker/execution contract; Frontend Engineer, BI, QA and Technical Writer role guidance; frontend, analytics, coding, testing, technology and documentation standards; UI design rules; affected canonical architecture, descriptive definitions, testing, current state and deployment constraints. This was repository presentation work, not a new connected-data artifact or hosted-site task.

The shared-memory pointer `.codex/obsidian-memory.local.json` is absent, so no Obsidian vault could be read or updated. `TURN_RECORD.md` is the repository fallback. Fresh signed-in/Gold reconciliation, whole-repository suite status and hosted/user acceptance remain outside this local fixture scope. Prior unrelated legacy integrity assertions remain documented separately.
