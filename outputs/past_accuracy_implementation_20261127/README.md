# Sales Forecasts → Past Accuracy Compact Redesign Implementation — 27 November 2026

- **Timestamp:** 2026-11-27 17:31 Asia/Manila
- **Owner:** Frontend Engineer (primary) with BI Specialist presentation guidance
- **Skills & rules applied:** `.skills/frontend-standards.md`, `.skills/analytics-frameworks.md`, `.skills/coding-standards.md`, `.skills/testing-standards.md`, `.skills/technology-stack.md`, `.agents/rules/ux-ui-design-rules.md`, `docs/BUSINESS_DEFINITIONS.md`, `docs/CURRENT_STATE.md`.
- **Approved design reference:** `outputs/past_accuracy_mockup_20261127/past-accuracy-redesign-v2.png`

## Delivered Changes

1. **`frontend/services/api/forecast-validation-runtime.ts`**
   - Compact header with inline model badge (`6-month average`) and concise 1-line predictive takeaway (`Predicts monthly net sales (₱) from prior 6 months · Tested ... · WAPE`).
   - Three compact KPI tiles with plain-language error meanings:
     - **Error rate (WAPE)** (`Lower is better` pill) → plain peso translation (`Off ₱46 per ₱100 of real sales`).
     - **Average miss** → compact `₱10.21M` for ≥ ₱1M values (with exact MAE in `title`, tables, and CSV; exact formatting preserved for < ₱1M and non-peso units).
     - **Direction (Bias)** (`Ran too low` / `Ran too high` / `Balanced` pill) → plain direction summary (`Predicted under actual all 3 months`).
   - Added a **Predicted vs. actual** Chart.js grouped bar chart (`#forecastAccuracyChart`) driven directly by existing `result.backtest` matched pairs, with direct bar labels on desktop (`>= 420px`), per-month miss labels on x-axis (`−₱12.42M low`), and a compact 1-line key (`− = forecast too low · + = forecast too high · Plan with ranges in Outlook`). Properly destroyed and hidden on loading, empty, and unavailable states.
   - Grouped the four existing `<details>` disclosures into one compact hairline accordion (`.forecast-details-group`), preserving all existing table IDs, `<summary>` labels, and CSV exports.
2. **`frontend/services/api/month-end-estimate-panel.ts`**
   - Upgraded `#monthEndEstimate` to **Mid-month check (Day 20)** (`Historical candidate`) with elevated `View monthly replay ›` button in the header and a 1-line plain subtitle.
   - Unified compact 2-column grid (`.me-compact-grid`):
     - Left: `Error vs. 6-month average` grouped bar chart with direct percentage value labels and percentage-point delta ticks (`6.7 pts closer`, `13.0 pts closer`), plus compact inline full/recent stats underneath.
     - Right: calm dashed current-month status card (`This month (November 2026) · No sales data for this month`) stacked above a visual proportional **September 2026 replay** card with estimate/actual bars and explicit peso difference (`+₱3.84M above actual`).
   - Technical Gold/SHA provenance (`#meStatus`) sits cleanly inside a collapsible `Method & Gold verification` disclosure that closes once loaded and opens automatically during loading or source unavailability.
3. **`frontend/app/overrides.css`**
   - Scoped `#page-forecast` compact redesign styles: single-row output hub header with white-on-navy `Exports and links` contrast, standardized full-width segmented `Outlook | Past accuracy | Research` tab bar, inset responsive `.forecast-controls` (3-col → 2-col → 1-col at `<= 560px` with full label room down to `320px`), compact KPI tiles, chart/disclosure styling, and responsive mobile stacking.

## Verification Summary (Self-Review)

| Check | Result | Evidence / Scope |
|---|---|---|
| Focused ESLint (`forecast-validation-runtime.ts`, `month-end-estimate-panel.ts`) | **PASS** | 0 errors / 0 warnings |
| Generated script binding (`node e2e/dashboard-script-bindings.cjs`) | **PASS** | `PASS: generated CSV binding survives a renamed helper and retains scope metadata.` |
| `e2e/month-end-estimate.spec.ts` | **PASS (4/4)** | Waiting, live estimate, before-day, unavailable state, replay drilldown, CSV export, 390px phone fit |
| `e2e/forecast-controls-fit.spec.ts` | **PASS (1/1)** | All 7 widths (`1440, 1280, 1024, 824, 540, 390, 320` px), zero label clipping or overflow |
| `e2e/forecast-validation.spec.ts` (Past accuracy, validation, buyer, unit, CSV cases) | **PASS (13/13)** | All 13 cases pass; 1 unrelated Outlook Monthly estimates test (`line 75`, `#forecastMonthlyMetrics dt`) failed due to concurrent workspace edits by a parallel Outlook session |
| `e2e/forecast-workspace.spec.ts` (task switches, benchmark-only, menu links, outage recovery) | **PASS (4/4)** | All 4 Past accuracy / switching / recovery cases pass; 3 Outlook axe-contrast cases failed on `.forecast-quarter-side` from concurrent Outlook edits |
| Populated Past accuracy captures + WCAG AA (`outputs/past_accuracy_implementation_20261127/capture.cjs`) | **PASS** | `1440px` (`overflow: 0`, `violations: []`) & `390px` (`overflow: 0`, `violations: []`); screenshots visually self-reviewed (`past-accuracy-live-1440.png`, `past-accuracy-live-390.png`) |
| `npx tsc --noEmit` | **Partial (unrelated error)** | Clean on our edited files (`forecast-validation-runtime.ts`, `month-end-estimate-panel.ts`); 2 TS2339 errors in concurrent `forecast-glance-panel.ts` (untouched by this task) |
| `npm run build` | **NOT RUN** | Skipped per repository rule because local `next dev` is running on `:3000` |
| Signed-in live Databricks Gold & human acceptance | **NOT VERIFIED** | Synthetic fixtures verified UI/contract behavior; signed-in live review remains separate |

## Screenshots
- `outputs/past_accuracy_implementation_20261127/past-accuracy-live-1440.png`
- `outputs/past_accuracy_implementation_20261127/past-accuracy-live-390.png`
