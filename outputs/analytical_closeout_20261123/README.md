# Analytical closeout — 23 November 2026

Scope: adviser-approved SO1–SO5 (decision 034). Verification of the analytical outputs against the approved Gold release
and saved evidence records, plus one identified isolated local build. Nothing here approves a forecast, a purchase or
client acceptance.

The [continuation](#e14-continuation--24-november-2026) and [live receipt](receipt.json) give the current check status.
The two earlier runs below retain their own build identities and results.

**Result: 14 checks pass, 0 fail, 5 blocked.** All signed-in checks (dashboard values, authenticated gateway routes,
panel CSVs) are blocked: `MEDSHIELD_E2E_USERNAME` / `MEDSHIELD_E2E_PASSWORD` were not set in any process, user or machine
environment, and the gateway answers `401 Authentication token is required` without a session. Login values were not
taken from any file.

## Identity

| Item | Value |
|---|---|
| Build revision | `9da250e` plus 192 uncommitted working-tree paths (shared tree; not all from this session) |
| Isolated build | `next build --webpack` in a temp copy, exit 0 ([build.json](frontend-build.json), [log](frontend-build.log)); served with `next start -p 3100`; dev server on :3000 and its `.next` untouched |
| Gateway | running local gateway on :5000 (`tsx src/server.ts`, started 19:06), `/api/health` 200, Databricks source |
| Source version | `workspace.medshield_warehouse.sales_area_v1` → pinned Gold v0, dataset `e87cae21…ff10`, fact version 0 (decision 030) |
| Receipt | [receipt.json](receipt.json) (every check: filters, expected, observed, CSV, source, status) |
| Reproduce | from `backend/`: `npx tsx ../outputs/analytical_closeout_20261123/verify.ts`; build: `node outputs/analytical_closeout_20261123/isolated_build.cjs` |

## Checks

Gold checks query the approved view with the gateway's server-side Databricks client. Planner checks call
`solvePlanningScenario`, the function behind `POST /api/sales/planning-solve`, with the documented synthetic casebook
inputs. They are not route, dashboard or CSV checks.

| ID | Check | Expected | Observed | Status |
|---|---|---|---|---|
| SO1-01 | Approved total, Jan 2017–Sep 2026 | 40,171 lines, ₱638,015,351.53 | 40,171; ₱638,015,351.53; 2017-01 to 2026-09 | PASS |
| SO1-02 | Observed months / missing periods | 107 of 117 | 107 observed; 10 calendar slots unavailable, not zero | PASS |
| SO1-03 | Gross-margin eligible revenue denominator | ₱566,954,921.92 | ₱566,954,921.92; margin 59.03% | PASS |
| SO1-04 | Jan–Sep 2026 vs Jan–Sep 2025, matched months | same months both years | months 1–9 both years; ₱64,499,873.14 → ₱140,199,402.67, +117.36% | PASS |
| SO1-05 | Delivery-area filter (QUEZON), Jan–Sep Y/Y | +45.55% (E02) | ₱2,869,780.21 → ₱4,176,874.21, +45.55%, months 1–9 both | PASS |
| SO1-06 | Routine vs large orders 2020–Sep 2026 | ₱284,517,337.68 / ₱229,124,850.74 | same; large share 44.6% | PASS |
| SO2-01 | Ten-slot watchlist replay | 301/320 vs 229/320 | 301/320 vs 229/320, 32 months ending Sep 2026 | PASS |
| SO3-01 | Quarterly routine receipts WAPE | 9.99%, 11 quarters | 9.994%, 11 quarters (2024Q1–2026Q3), coverage 81.8% | PASS |
| SO3-02 | Q4 2026 receipts range | 278–378 | 278–378, point 328.5, data through Sep 2026 | PASS |
| SO3-03 | Q4 2026 routine peso range | ₱15.61M–₱36.83M | Early pass used the 2020-start pipeline variant; the registered 2017-start control is checked in the continuation below | SUPERSEDED |
| SO3-04 | Monthly total-sales WAPE, mean_6 | 49.7% | 49.67%, 57 scored months 2022-01–2026-09, lead 1, bias −10.76% | PASS |
| SO4-01 | Readiness reserve verdict | 23/33, 69.7%, missed 70% | 23/33, 69.7%, `chosen_holdout_usable=false` | PASS (verdict kept: failed) |
| SO4-02 | Feasible synthetic allocation | budget ₱16 → ₱16 used, 1/1/1 packs, 100% | same; proof optimal; lead days, pack, pack cost, order/holding cost per row | PASS |
| SO4-03 | Infeasible synthetic scenario | infeasible, 0 allocated | `infeasible`, 0 units | PASS |
| SO1-B1 | Dashboard + route + CSV for Y/Y and area filter | — | — | BLOCKED |
| SO2-B1 | Product/area filter ranking, dates, coverage, export; replay date; unallocated labels | — | — | BLOCKED |
| SO3-B1 | Forecast page ranges, Sep cutoff, day-20 replay label, Medicine Outlook candidate label | — | — | BLOCKED |
| SO4-B1 | Planning page feasible/infeasible flow and export | — | — | BLOCKED |
| SO5-B1 | Signed-in source-unavailable and recovery | — | — | BLOCKED |

## Controlled unavailable/recovery and fixture checks on the isolated build

Existing fixture specs (harness-mounted, no login, mocked gateway responses) ran against the isolated build on :3100
([config](playwright.closeout.config.cjs), [log](fixture-run.log), [rerun](fixture-rerun.log)):
`diagnostic-profile-panels`, `disease-medicine-outlook`, `forecast-workspace`, `month-end-estimate`.

- First run: 15 passed, 1 failed, 1 skipped (signed-in live test). Passing tests include "a failed source shows the
  unavailable state with no values, then recovers on reopening", "a scope refresh clears hidden accuracy and outlook values
  through failure and recovery", the Medicine Outlook labels and its explicit unavailable state, and the month-end
  estimate unavailable state.
- **Discrepancy found and fixed:** "Forecast shows readiness as a trade-off" failed on the build and on the dev server.
  The current Forecast workspace (uncommitted layout in `forecast-workspace.ts`) moved readiness notes into the Outlook
  "Routine & large orders" view; the spec never selected that view. Fixed in the spec
  (`frontend/e2e/diagnostic-profile-panels.spec.ts`); rerun 4 passed, 1 skipped (signed-in).
- These are controlled fixture checks, not the signed-in source-unavailable flow (SO5-B1 stays blocked).

## Other observation

The 2 Nov casebook builder (`outputs/system_first_20261102/planning/build-casebook.cjs`) predates the planner contract that
now requires per-item operating assumptions (annual demand, order and holding cost, lead days, shelf life). Its weighted
cases would now throw "Annual demand is required". The 2 Nov receipt stays a historical record; this run supplies the
casebook's documented EOQ assumptions per item.

## First-run reproduction notes

1. Set `MEDSHIELD_E2E_USERNAME` and `MEDSHIELD_E2E_PASSWORD` in the process environment only (a demo account with planning
   reviewer role).
2. Build and serve the isolated frontend and gateway using the continuation instructions below. Compare the browser
   receipts with the expected values in `receipt.json`.

## Signed-in run — 23 November 2026, later the same evening (supersedes the BLOCKED rows above where stated)

Adrian supplied a demo login; it was held in the process environment only, never written to a file.
[receipt.json](receipt.json) is updated: **15 pass, 1 fail, 3 blocked.**

- **Setup:** the shared gateway (:5000) allows only `http://localhost:3000`, which the dev server occupies. So the isolated
  build was rebuilt with `NEXT_PUBLIC_API_BASE_URL=http://localhost:5100` (BUILD_ID `hU1WPN0Qaj71yOawPbbfz`) and served on
  :3100, against a second local gateway on :5100 with `CORS_ALLOWED_ORIGINS=http://localhost:3100`. Shared services were not restarted.
- **Gateway routes** (saved in [gateway/](gateway/)): summary 40,171 / ₱638,015,351.53 / 59.03%; receipts 9.99%, 11 quarters,
  Q4 278–378, `latest_period` 2026-09; watchlist 301 vs 229, 32 months, replay 2026-08 → 2026-09; day-20 28.75% vs 41.80%.
- **Defect found and fixed:** fresh gateway reads failed `QUARTERLY_RANGE_UNAVAILABLE`. Cause: Databricks
  predictive-optimization ran VACUUM START/END on the pinned table at 22:48 (history in `history_probe.ts`). The source
  guard allowed only SET TBLPROPERTIES / COMPUTE STATS. `backend/src/itemizedPreview.ts` now also allows VACUUM (no data
  commit since Delta 0), and `tests/sourceMetadataHistory.test.ts` covers it (5/5 pass). After a restart the Forecast page loaded.
  **The shared :5000 gateway still runs pre-fix code; restart it.**
- **Control figure corrected (SO3-03 FAIL):** gateway and dashboard show routine ₱15.61M–₱36.83M, the registered range
  (`forecast_alternatives_20261119` part B, 2017-start calibration). The `forecast_pipeline_20261123` variant uses 2020-start history.
- **Dashboard** ([closeout-live spec](../../frontend/e2e/closeout-live.spec.ts), [values](dashboard-values.json)): passed.
  Forecast shows 278–378, ₱15.6M–₱36.8M, total ₱31.7M–₱113.2M and "View day-20 results". Planning shows lead time, pack and
  cost. Outlook shows candidate, not clinically reviewed, authorizes no purchase. The on-screen September cutoff wording was not matched; the gateway confirms 2026-09.
- **Live suites:** planning-workspace 9/9 and system-first "live planning solve and native CSV agree" passed. system-first,
  descriptive-live, delivery-area-live, auth-unavailable-live and quarterly-range-live fail first on the retired topbar
  `#analysisScopeSelect` (hidden in the current UI), not on data. Those suites need updating; until then SO1 dashboard Y/Y and
  area CSV, SO2 filter/export agreement and the signed-in outage flow stay BLOCKED.

## Separate gates (unchanged)

Prospective forecast testing (no month after September 2026 exists), measured inventory outcomes (no stock, batch or
expiry data), clinical review of the Medicine Outlook protocol, and client acceptance remain open and separate.

## E14 continuation — 24 November 2026

The same isolated production build served all continuation browser runs. Build `imox6E3WUzZ_SZohzRceV`
used revision `2dca05c` and the copied frontend snapshot recorded in [build metadata](e14-frontend-build.json).
Chromium used frontend port 3100 and gateway port 5100. The shared services on ports 3000 and 5000 stayed running.

The current receipt records **20 passed, 0 failed and 0 blocked** across the listed evidence checks. The five-spec
browser suite had 15 pass and 2 fail on its full attempt. Both failed cases passed after updating their controls,
yielding 17 distinct passing cases on the same build. [Full attempt](e14-final-results.json) · [Focused reruns](e14-rechecks-results.json)

- **SO1.** Jan–Sep 2025 to Jan–Sep 2026 reconciled across Dashboard, the gateway and native CSV.
  All sectors moved from ₱64,499,873.14 to ₱140,199,402.67 (+117.36%). QUEZON moved from ₱2,869,780.21 to
  ₱4,176,874.21 (+45.55%), with nine matched months. The area checks exported both years at desktop and phone widths.
  [Browser log](e14-yoy.log)
- **SO2.** Products filtered to Medical and Jan–Sep 2026 matched gateway rankings, dates and monthly coverage
  across 668 CSV rows. The 2026 CALABARZON filter matched five confirmed-area ranks and the selected year's
  confirmed-area coverage. The page retained three unallocated labels outside the ranks. The signed-in September
  watchlist matched the August origin and the historical 301/320 versus 229/320 results.
  [Product rerun](e14-rechecks.log) · [Area run](e14-final.log) · [Watchlist run](e14-focused.log)
- **SO5.** A signed-in browser injected separate authentication and analytical-source 503s into the current
  financial dashboard endpoint. Both cleared analytics and exports, showed the expected dependency message and
  recovered through the retry button. Provider services were available throughout. [Browser log](e14-focused.log)
- **Decision 035.** Forecast → Quarterly outlook → Order activity Details showed the same Q4 estimates, ranges,
  error, coverage, September cutoff and approval note as the authenticated segment route. Private accounts
  135.5 (109–158), Quezon 95.5 (81–125), Batangas 40.0 (28–60). Only private accounts passed the registered
  15% rule. All three qualified for planning under the later decision. [Browser log](e14-final.log)
- **Registered range.** A fresh read-only Gold computation reproduced the Q4 routine ₱15.61M–₱36.83M range
  using 32 ratio errors. The 2020-start pipeline variant uses 25. [Offline rerun](offline-rerun.json)
- **Planner.** The updated builder passed 44 synthetic cases and 191 assertions. The 2 November evidence stays
  in its dated folder. [New casebook](planning-casebook/casebook.json) · [CSV](planning-casebook/casebook.csv)
- **Full checks.** Backend 748 passed, 0 failed and 0 skipped. Frontend lint and isolated build both exited 0.
  The temporary dependency junction excluded 27 traced files from the standalone package. Browser verification
  used `next start`. [Backend log](e14-backend-suite.log) · [Build log](e14-frontend-build.log)

To reproduce, run `node outputs/analytical_closeout_20261123/isolated_build.cjs` from the repository root.
Start the current gateway in its own process on port 5100 with CORS allowing `http://localhost:3100`. Set the
demo login variables in the Playwright launcher process only, along with `MEDSHIELD_E2E_FACT_VERSION=0` and
`MEDSHIELD_E2E_POLICY_VERSION=original_source_layers_v1_candidate_only`. Run
`./outputs/analytical_closeout_20261123/run_signed_in.ps1 -RunName e14-rerun` from the root. The launcher uses
the existing build and stops its Next process when Playwright finishes.
