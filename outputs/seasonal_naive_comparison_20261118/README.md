# Seasonal-naive comparison — 18 November 2026

Open **Forecast → Past accuracy → Models tested → Seasonal naive → View comparison**, or **Forecast → Research → Seasonal-naive routine-sales comparison**. Reload the dashboard if it was already open.

The output shows actual routine sales, seasonal naive (same calendar month last year) and mean_6 in one chart. It includes matched WAPE, MAE/RMSE, signed bias, comparable-month coverage, largest misses, exact monthly values, source identities and a window-matched CSV. [Protocol and acceptance scope](PROTOCOL.md).

## Findings

For **33 one-month-ahead routine itemized net-sales PHP targets, January 2024–September 2026**, seasonal naive has **57.4494% WAPE** versus **32.6732%** for mean_6. Its MAE is **₱2,135,271.17** versus **₱1,214,393.29**, RMSE **₱3,041,376.39**, signed mean error **−₱927,516.92**, and normalized bias **−24.9548%**. It is better in **7/33** months and worse in **26/33**, with no ties. All 33 targets and their lags are available. Development (2022–2023, 24 targets) WAPE is **51.1649%** versus **46.8337%**, with 9 seasonal wins.

Repeating last year's monthly sales is a useful comparison benchmark and an analytical output, but these results favor retaining mean_6. They do not prove that all seasonal effects are absent. Mean_6 also underpredicts this assessment population (normalized bias −20.0268%); being the better comparator does not establish acceptable future accuracy or business benefit.

The earlier **68.6% versus 49.7%** model-list result concerns company **total** sales, a different target. This view concerns **routine itemized** PHP and matches the delivered SARIMA windows. Do not compare those scores as if they used the same target.

## Calculation and source

- Seasonal prediction = recorded routine net sales exactly 12 calendar months before the target. The origin is one month before the target. No compressed-calendar lag or future values.
- Mean_6 = last six recorded observations before the target, matching study A's documented reference. A month needs at least 50 eligible source lines to be recorded. Observed routine zero remains zero; missing source months remain unavailable. Missing seasonal predictions never receive a mean_6 substitution. Expected target rows remain visible even when not scored.
- Routine excludes documents with eligible monthly net sales of at least ₱500,000. Scope is fixed all buyers, independent of dashboard filters; PHP revenue is not physical medicine demand or complete company sales.
- Authenticated `GET /api/sales/seasonal-naive-comparison` calculates directly from validated original Gold inputs. Shared `routineSalesMonthlySql` is unchanged from the SARIMA source query. No optimizer, Python runtime, new warehouse table or warehouse write is needed. No local fallback.
- Source dataset `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`, fact v0; selected calendar history SHA-256 `2e600040f63cf6149ed5b4bc52f8594fe85e2a080fbb3e04cfb8efee9f18e3a6`; policy SHA-256 `5d4b6e4f08c65651434de05b458456183ec838bb0395023822a76a299a3b7df6`. [Fresh evidence](live-evidence.json).
- WAPE = sum absolute errors / sum absolute actuals × 100; normalized bias = sum(prediction−actual) / sum absolute actuals × 100. The signed mean error has PHP units. Zero absolute-actual denominator means unavailable percentages. Common-case and reference-only metrics have separate coverage.

This is retrospective reproduction/presentation of an existing deterministic benchmark on inspected history. No new promotion verdict, fitted model, forecast interval, prospective accuracy or procurement authority is claimed. mean_6 remains the reference; future seasonal forecasts were not added.

## Verification and reproduction

Read-only live capture from `backend`: `npx tsx scripts/verify-seasonal-naive-comparison.ts`. Then from repository root: `python -X utf8 outputs/seasonal_naive_comparison_20261118/verify.py`. The independent verifier reconciles the fresh Gold output to the earlier hash-verified source cells with Decimal arithmetic, checks every calendar lag/reference, all scores, coverage and prior study A results. [Verification receipt](verification.json).

Scoped checks:

- `backend`: `npx tsx --test tests/seasonalNaiveComparison.test.ts tests/sarimaComparison.test.ts tests/http-boundaries.test.ts`: **21 pass**, including calendar/missing/zero/causality-of-input availability probes, unchanged SARIMA query behavior, authenticated/reset/fixed-scope HTTP and explicit source-failure checks.
- `frontend`: `npx playwright test e2e/seasonal-naive-comparison.spec.ts e2e/sarima-comparison.spec.ts --workers=1`: **8 pass** for rendering/window/export, unavailable lag, stale-value clearing/retry, model-row keyboard navigation and unchanged SARIMA.
- `frontend`: `npx playwright test e2e/seasonal-naive-comparison.spec.ts e2e/ui-simplification-structure.spec.ts e2e/forecast-workspace.spec.ts --workers=1`: **16 pass**, including four seasonal cases already counted above and 12 shared Forecast/page-structure regressions. Final frontend lint, frontend/backend/script TypeScript checks and isolated Next.js production compile/static generation **pass**. [Build log](frontend-build.log). The isolated dependency junction caused standalone tracing warnings; deployable standalone packaging remains unverified. No shared dev cache was used for build.
- Signed-in live browser test: `e2e/seasonal-naive-live.spec.ts`, E2E credentials only in process environment. Reconciles all **57** rows across both windows against the gateway/table/export and checks **1440/390px** fit. [Live receipt](browser-live-verification.json). CSVs and screenshots are retained in this packet.
- Initial test attempts and fixture-only corrections are preserved in [attempts.json](attempts.json). No production behavior was weakened to pass them.

Source/code identities, actual final results, skills and limits: [handoff](handoff.json). Review mode is implementer self-review. Existing services and unrelated dirty work were preserved. Working Chapter 4 section 4.0.23 records the comparison; formatted manuscript regeneration, business/adviser acceptance, deployment and prospective validation remain separate. User can inspect/export this research view; the model owner retains promotion gates.
