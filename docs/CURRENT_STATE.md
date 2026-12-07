# MedShield Current State

## EOQ and ROP sensitivity restored — 7 December 2026

[Decision 078](DECISIONS.md#078-eoq-and-rop-sensitivity-restored) restores Inventory Planning → `EOQ sensitivity` and authenticated `GET /api/sales/so4-eoq-sensitivity` from the retained v1 candidate. Inventory Planning now has `Stock review`, `EOQ sensitivity`, and `Medicine watchlist`; the later removal of Policy comparison remains in effect. Holding-rate/order-cost/lead-time controls, ROP breakdown, ingredient details, CSV, authentication, hash/version/Gold checks and unavailable states are restored. All figures remain historical routine-replenishment scenarios in PHP at cost; approval flags remain false. No warehouse or model change. Fresh checks: live reader verified; 15/15 gateway cases and 8/8 affected browser cases passed; backend build/script types, frontend lint/fresh types and script bindings passed. Two unchanged broader planning disclosure tests reproduce on HEAD and remain open. [Verification and limitations](../outputs/eoq_rop_restore_20261207/README.md).

## EOQ & ROP feature removed from Inventory Planning and gateway — 6 December 2026

[Decision 077](DECISIONS.md#077-economic-order-quantity-eoq--reorder-point-rop-feature-removed-from-dashboard-and-gateway-supersedes-eoqrop-part-of-076) (superseding the EOQ/ROP part of Decision 076): removed `frontend/services/api/so4-eoq-sensitivity-panel.ts`, unmounted `installSo4EoqSensitivityPanel` in `frontend/hooks/use-dashboard-runtime.ts`, removed the `EOQ sensitivity` tab from `frontend/services/api/planning-workspace.ts` (Inventory Planning now has three tabs: `Stock review`, `Policy comparison`, and `Medicine watchlist`), removed `'so4EoqCanvas'` from `frontend/services/api/chart-business-answers.ts`, deleted `backend/src/so4EoqSensitivity.ts` and `backend/tests/so4EoqSensitivity.test.ts`, removed `GET /api/sales/so4-eoq-sensitivity` from `backend/src/server.ts`, and removed `readSo4EoqSensitivity` from `scripts/ops/smoke-readers.ts`. SO3 Prophet comparison, SO4 Policy comparison, Stock review, Medicine watchlist, historical offline outputs (`outputs/eoq_client_inputs_20261202/`), and legacy Decision 069 backend planning routes remain intact.

- **Verification (6 December 2026, base `575a50e`):** backend `npm run build`, `npm run typecheck:scripts`, and full unit tests **852/852 passed**; live reloaded gateway returned `404` on `/api/sales/so4-eoq-sensitivity`; frontend `npm run lint` clean (0 errors), `node e2e/dashboard-script-bindings.cjs` PASS, `npx tsc --noEmit` 0 source errors (4 known pre-existing `.next/types/` errors for deleted `app/security/mfa/page.tsx`); Playwright Chromium `e2e/so3-so4-panels.spec.ts` **3/3 passed** (including regression verifying `EOQ sensitivity` tab and `#so4EoqSensitivity` are absent, plus `503` fail-closed on Prophet and Policy comparison) and `e2e/planning-workspace.spec.ts` **4/6 passed** (all 3-tab layout/keyboard/mobile/outage cases at `1440/824/390px` passed; 2 pre-existing disclosure-cleanup failures on `#planningSummary` `Large-order history` and hidden `#stockPolicyFamilyDetails` are unrelated). `frontend` `npm run build` skipped while `next dev` runs; signed-in live browser walkthrough remains open.

## Contract totals beside itemized sales — 5 December 2026

Decision 075 (client-approved; first committed as "073", renumbered because 073/074 already record the 4 December
Databricks and Supabase cleanups). New Databricks view `vw_contract_totals_monthly_v1` and stated-totals table
`ref_workbook_stated_totals_v1` (`03_warehouse_refresh/sql/contract_totals_20261205.sql`), new gateway route
`GET /api/sales/contract-totals` (reconciles to 352 rows / ₱118,330,249.95 or returns 503), and contract layers on the
yearly and monthly net-sales charts and the buyer-sector Y/Y card.

**Run on the workspace 5 December 2026:** both objects created (neither existed before), labelled decision 075. Control
query: 352 rows, 118330249.950000, 42 rows dated 31 December. By year: 2020 3 / ₱10,513,752.00; 2024 124 /
₱21,790,618.16; 2025 223 / ₱85,356,863.04; 2026 2 / ₱669,016.75. Stated table: 9 rows. The route's
`readContractTotals()` reconciles against live Databricks (`totals.rows` 352, 24 months); the gateway serves the route
behind sign-in (401 without a session). A signed-in live call was not made.

Validation: backend 847/847 tests; `e2e/contract-totals.spec.ts` 3/3 and `e2e/sector-overview.spec.ts` 7/7 (Chromium,
synthetic fixtures); frontend lint clean. Three pre-existing failures in `sales-monthly-trend.spec.ts` (2) and
`overview-dashboard-grid.spec.ts` (1) were reported as failing identically without this change.

## Manager dashboard chart review - 5 December 2026

The [review packet](../outputs/dashboard_manager_review_20261205/README.md) and
[PDF](../output/pdf/MedShield_Dashboard_Manager_Review_2026-12-05.pdf) contain an
88-entry chart/native-output audit and same-input before/after screenshots.
Selected-scope performance answers, shared Chart.js readings and exact values,
inventory share bars and denominator labels, dynamic seasonal findings, Product
source-loss states and useful evidence access are implemented. The final combined
Chromium fixture run passes 34/34; script-binding/lifecycle checks pass 2/2 and
share-bar edge cases pass eight assertions. Source-only types, focused lint and
CRLF-aware whitespace pass. Earlier failures and corrections remain recorded.

This verifies the real dashboard runtime with synthetic gateway inputs. The live
browser reached sign-in; no authenticated session was available, and the gateway
initially reported a Databricks network failure. Current signed-in Gold,
role-specific, hosted, manager/adviser acceptance and a production build remain
unverified. A legacy annual-copy assertion and stale generated route types are
separate recorded check limitations. No analytical source, formula, forecast
activation, approval or procurement gate changed; mean_6 remains the reference.

## Company-history diagnostics loading repaired — 4 December 2026

The SO1 reader rejected the sealed diagnostic package because the current release
adds `itemized_classification`. It now validates that annotation's pinned serving
binding before comparing the remaining release identity. Dataset, receipt,
checksum, classification snapshot, monthly sales and financial checks remain
required. Focused backend tests pass 32/32 and backend TypeScript passes. Fresh
Databricks readback passes both 1,032-row reconciliations; the signed-in localhost
panel renders its monthly chart with 107 recorded months across the 117-month
January 2017–September 2026 calendar. No warehouse writes or approval changes.
[Evidence and limits](../outputs/so1_loading_fix_20261204/README.md).

## Supabase cleanup applied — 4 December 2026 (decision 074)

**Live:** PostgREST exposes only `public, graphql_public, medshield_identity`; migration `20261117020000_planning_decisions.sql` (G06) and `20261204120000_archive_legacy_analytical_schemas.sql` are applied. The 5 legacy schemas are now `medshield_archive_<name>` (57 relations, 2 routines, 478 rows, manifest counts match, no API role access). A rolled-back service-role planning save wrote the decision and its audit entry. Not yet: a signed-in dashboard save.

Local code no longer writes to the legacy Supabase analytical schemas: the yearly sync route returns `410 YEARLY_SYNC_RETIRED`, `databricksYearlySync.ts` and `supabaseWarehouse.ts` are removed, and the offline Python writer is disabled. Migration `20261204120000_archive_legacy_analytical_schemas.sql` (rename to `medshield_archive_<name>`, manifest, no API access) and the read-only check `supabase/verification/legacy_analytical_retirement_check.sql` are written and parse with the PostgreSQL 18 grammar; the native fixture harness was extended but not run (no local PostgreSQL). Backend 843/843, Python pipeline 18 OK. [Evidence](../outputs/supabase_cleanup_20261204/README.md).

## Databricks workspace and warehouse cleanup — 4 December 2026 (decision 073)

`/Workspace/medshield/` is numbered by stage: `01_sales_intake/`, `02_warehouse_build/`, `03_warehouse_refresh/`, `lib/`, `90_source_files/`, `99_archive/`. 273 objects moved; only `/Workspace/...` strings in 10 active notebooks changed; the five Jobs keep their IDs and point to the new notebooks; a read-only Databricks check run imported the shared modules and parser from `lib/`. 43 unused warehouse objects (37 legacy restart tables, 6 old views) were deep-cloned into `workspace.medshield_archive` with matching row counts, then dropped. None appeared in 1,272 distinct gateway/offline queries of the last 30 days; an `EXPLAIN` replay passed the same 1,243 queries before and after; no missing-table error since. Every MedShield schema has a role comment (table metadata left untouched because pinned readers require Delta version 0). The prescriptive unit-cost reference now comes from `medshield_warehouse.reference_prescriptive_unit_cost_v1` (version 0, pinned SHA-256) via `backend/src/unitCostReference.ts`; live policy output for 7/14/30-day leads is identical to the removed embedded copy. Backend 843/843, `databricks_updated_2` Python 315 OK (9 skipped), `tsc` clean. Warehouse Jobs were not re-run. [Evidence](../outputs/databricks_cleanup_20261204/README.md).

## Analytical loading latency and failure categories — 3 December 2026

Diagnosis: on the development machine, about two-thirds of new TCP connects to the Databricks host are blackholed, against 30/30 for a control host. This, not SQL, queue or concurrency, drives the intermittent failures. A cold warehouse adds about 12 s; cold source validation measured 18.9 s and warm sequential validation 5.8–6.3 s. Gateway changes: `Server-Timing` stages `auth`, `validation`, `snapshot`, `sectors`; additive `failure_category` on analytical failures; connect retries default 2 (`DATABRICKS_CONNECT_RETRIES`); read-only CTE statements now receive connect retries; independent source checks overlap (`DATABRICKS_VALIDATION_OVERLAP=0` restores sequential order); all checks are still required. The frontend gives only the initial snapshot call a 90 s budget. Checks: backend 837/838 (1 environmental 8.3-path failure), frontend budget contract PASS. Live runs after the change still failed 3 of 4 on connect timeouts, so no latency improvement is claimed until the network is stable. Open: network fix by the operator; signed-in live timings; `next build`. Evidence: [loading latency](../outputs/loading_latency_20261203/README.md). Record: `turns/2026-12-03-221500-loading-latency-fix.md`.

## QA remediation — 3 December 2026

Build type error fixed (`gap-drivers` request family). Disclosure cleanup no longer hides drop-downs that hold controls or provenance. SO5 SUS marked Open (not measured). A2 ordering cost base is the approved ₱1,000; register policy `sales_external_scenario_v2_candidate_only`. "Itemized" UI wording replaced (decision 030); October 2026 wording aligned with decision 070. Gateway sends no `X-Powered-By`; product-scoped gap-driver requests skip the shared cache. Checks: backend 833 tests, frontend tsc/lint clean, tournament-opening 3/3. Record: `turns/2026-12-03-qa-remediation.md`.

## Simulated prospective test, service targets and policy net value — 3 December 2026

Two pre-registered studies, each run once. The client accepted the system (reported by Adrian, 3 Dec 2026; written record to be added).

- **A1, simulated prospective ([outputs/simulated_prospective_20261203/](../outputs/simulated_prospective_20261203/README.md)):** methods and 80% ranges frozen at Sep 2025, scored on Oct 2025–Sep 2026. Quarterly receipts 12.5% WAPE (3/4 in range), monthly receipts 13.9% (10/12), routine pesos range 10/12 (point 33.7%). G1–G3 all PASS; every method beat naive. Bias −8% to −22% (lags growth). Frozen-origin replay, not blind: the months were seen in earlier backtests.
- **B1/B3, service value ([outputs/service_value_20261203/](../outputs/service_value_20261203/README.md)):** critical-ratio service targets of 95% for smooth/erratic/lumpy, 90% for intermittent, order on demand for rare (base case; the lost-sale share drives the worst case). SINGLE has the highest net value in all 6 client cells, +₱1.7M–₱3.0M a year over SEGMENT, robust in 53/54 cases. Simulated expiry at cost ₱0.27–0.81M a year, consistent with the client's ₱0.5–1M. Capital cost and lost-sale share are assumptions.
- **Verification:** both runs completed once with recorded hashes. No system code changed; no tests run.
- **Why the forecast missed card (3 December 2026):** Added `GET /api/sales/forecast-gap-drivers` (`backend/src/forecastGapDrivers.ts`, `backend/src/server.ts`) and `#forecastGapDriversCard` below `#forecastAccuracyChartCard` (`frontend/services/api/forecast-validation-runtime.ts`, `dashboard-engine.ts`, `dashboard-interactions.ts`) with labeled stacked monthly miss breakdown, emphasized Conclusion proportion-bar cards (aggregate routine mix/volume/price; no pie chart; zero product/customer names), Copy link + hash scroll/focus, and fail-closed unavailable state. Verified: backend `tests/*.test.ts` **833/833 passed** (including 6 new unit + oracle parity tests in `tests/forecastGapDrivers.test.ts`), `frontend/e2e/dashboard-script-bindings.cjs` PASS, frontend `npm run lint` clean, Playwright `e2e/forecast-validation.spec.ts` **15/15 passed**. `npm run build` not run.

## Scenario planner removed from Inventory Planning — 2 December 2026

[Decision 069](DECISIONS.md#069-scenario-planner-removed-from-the-dashboard-supersedes-the-scenario-builder-part-of-041): the manual Scenario planner tab and the anomaly inspector's "Build this Scenario" button are removed. Inventory Planning now has two tabs, Stock review and Medicine watchlist. The planner gateway routes remain but are unused by the dashboard.

- **Verification (2 December 2026):** frontend `npm run lint` clean; `npx tsc --noEmit` clean apart from stale `.next/types` entries for a missing `app/security/mfa` page; Playwright `planning-workspace`, `exploratory-anomaly-panel`, `dashboard-recovery`, `graph-clarity` 18/19 pass. The one failure (`graph-clarity` annual-totals copy, `#salesTrendReading`) is in sales-trend code this change does not touch. `e2e/dashboard-script-bindings.cjs` PASS. `e2e/request-cancellation-contracts.cjs` fails at its api-client abort check (line 32); the committed version fails at the same line. `next build` not run because `next dev` was running.

## Client operating inputs and SO4 replay re-run — 2 December 2026

The client answered the business-information request (verbal): supplier lead time at least 1 week, worst about 1 month; delivery to clients 2–3 days after receipt; shelf life on receipt 2–3 years; storage about ₱50,000 a month; actual expired stock ₱0.5M–₱1M a year; buying is contract-driven (the full contract must be delivered). No per-order processing cost or average stock value was given; post-turnover data was not committed. See [Decision 068](DECISIONS.md#068-client-operating-inputs-replace-shelf-life-and-lead-time-assumptions-for-so4).

- **Post-hoc replay ([outputs/so4_client_inputs_20261202/](../outputs/so4_client_inputs_20261202/README.md)):** 278 medicine ingredients (catalog v2), lead 7/14/30 days × shelf life 12/24/36 months. At the client's settings SINGLE serves 84.8–91.4%, holds ₱12.3M–₱26.0M and simulates 1.5–3.7% expiry (₱0.66M–₱1.99M a year), against 6.6–10.8% at the old 12-month assumption. Every policy stays under the SO4 ≤5% expiry target. Policy ordering unchanged; registered verdicts unchanged.
- **System:** `config/planning_assumptions.json` A1/A2/A3/A6 carry `client_reported_20261202` notes (labels stay Assumed; runtime defaults stay disabled). `backend/src/prescriptivePolicy.ts` adds the study to the G05 validation crosswalk (shown as not evaluated for the served family cohort).
- **Verification (2 December 2026):** register loader OK; `services.tests.test_planning_assumptions` 2/2 OK; backend `tests/prescriptivePolicy.test.ts` + `tests/baselinePlan.test.ts` 14/14 pass; `npx tsc --noEmit` clean. Full suites: fixtures PASS (73); backend `tests/*.test.ts` 824/827 (the 3 failures are the known pre-existing `http-boundaries` and `regionalCodeRollback` ones; `http-boundaries` fails identically with this change removed); Python `services/tests` 710/710 OK with system Python 3.13 (the `.venv-predictive` interpreter lacks flask/pulp/requests and is not the test environment); frontend `npm run lint` clean. Frontend build and live Databricks readback not run.


## Disease & weather evidence program and two-track DSS integration — 1 December 2026

Completed all five phases of the Disease & Weather Evidence Program ([outputs/disease_weather_program_20261201/](../outputs/disease_weather_program_20261201/)) and formalized the strict two-track architecture in [Decision 067](DECISIONS.md#067-two-track-disease--weather-architecture-and-literature-validated-track-2) (`DOH / PAGASA / NASA POWER / PSA → Bronze → Silver → Gold → bridge views → Express gateway → Next.js dashboard`, separated into **Track 1: Sales forecast** on client sales / `mean_6` and **Track 2: Seasonal preparedness** validated against territory disease data and peer-reviewed literature):
- **Phases 0–2 (Offline evidence):** Inventoried 17 prior studies and all live Track 2 assets (`INVENTORY.md`), compiled 17 verified literature sources with DOIs/PMC IDs (`LITERATURE_EVIDENCE.md`, `literature_table.csv`), and benchmarked 10 local Track 2 patterns against published ranges (**5 Consistent, 5 Partly Consistent, 0 Inconsistent**, `BENCHMARK.md`).
- **Phase 3 (Pre-registered private-channel sales-link test):** Locked `registration.json` (SHA-256 `1a17c6c46d9e…`) and `run.py` (SHA-256 `deac0e17404d…`) before single execution on `private_accounts` + `house_accounts` routine orders (`< ₱500k`, 21,888 rows, `₱120.33M`, 100 recorded months 2018-01–2026-09) for directly indicated outpatient generics from `protocol_map_v0_1.csv` (`sodium chloride` excluded). **Result: FAIL (0 of 6)** after Holm correction (`Dengue` paracetamol+ORS lag 0 ρ −0.1146 / lag 1 −0.1094, Holm 1.00; `Leptospirosis` doxycycline `INSUFFICIENT_SAMPLE`, 1 positive month / ₱225; `Typhoid` azithromycin+cefixime lag 0 −0.0684 / lag 1 +0.0994, Holm 1.00). Registered in [MODEL_REGISTER.md](MODEL_REGISTER.md).
- **Phase 4 (System integration):** Loaded and readback-verified Databricks Gold table `workspace.medshield_warehouse.reference_disease_literature_benchmarks_v1_candidate` (5 rows, SHA-256 `d3e7a0d7848e…`, `databricks_updated_2/medshield_project/load_disease_literature_benchmarks_20261201.ts`); added authenticated, fail-closed `GET /api/planning/disease-evidence` (`backend/src/diseaseEvidence.ts`, `backend/src/server.ts`, `docs/API.md`) and enriched `GET /api/planning/disease-medicine-outlook` with `literature_consistency` per disease (`backend/src/diseaseMedicineOutlook.ts`); split sidebar navigation into **Sales forecast** (`Sales Forecasts`, `Inventory Planning`) and **Seasonal preparedness** (`Seasonal & Health`) in `frontend/services/api/dashboard-navigation.ts` and added one concise Track 2 evidence line (`#seasonalEvidenceLine`) in `frontend/services/api/seasonal-outlook-workspace.ts` + per-disease literature labels in `disease-medicine-outlook-panel.ts`.
- **Phase 5 (Paper):** Delivered Chapters 2–5 manuscript additions (`outputs/disease_weather_program_20261201/PAPER_CHAPTERS_2_TO_5_UPDATE.md`) and updated `docs/chapters/MedShield_Chapters_1_to_5_Proposed_Objectives_Draft_20261106.md`.
- **Verification (1 December 2026):** `scripts/restore_test_fixtures.py` PASS (73 files); `sales_link_test/verify.py` VERIFY OK (6/6 rules & hashes); Python `services/tests` 710/710 OK, `databricks_updated/medshield_project/tests` 171/171 OK, `test_descriptive_stl` 3/3 OK; `dashboard-script-bindings.cjs` PASS; backend `tsc --noEmit` clean, `diseaseEvidence.test.ts` + `diseaseMedicineOutlook.test.ts` 8/8 OK, full gateway suite 824/827 passed (3 failures in `http-boundaries.test.ts` and `regionalCodeRollback.test.ts` with `401 !== 503` tied to pre-existing uncommitted auth/MFA changes); frontend `npm run lint` clean, Playwright Chromium `two-track-disease-evidence.spec.ts` + `disease-medicine-outlook.spec.ts` 4/4 passed (desktop + `390px` zero overflow + `503` fail-closed). `npm run build` skipped because `next dev` (PID 31028) is running. Candidate evidence; authorizes no purchase.

## Business Answers v9 — peso-miss matrix, lead-time what-if & calm UI redesign — 1 December 2026

Extended the Business Answers cards ([INSIGHT_CARDS.md](INSIGHT_CARDS.md), [API.md](API.md#business-answer-cards--30-november-2026)) with two new analytical visuals and a calmer, higher-contrast 2026 card layout while keeping MedShield's `#0F2A44` dark-navy headers, real Unicode currency/dashes, fail-closed readers, and wording rules:

- **Card 05 (Sales Forecasts — `miss-matrix`):** `/api/insights` now passes the cached `readCategoryForecasts` reader (`category-forecasts`) optionally to `buildForecastCard` (a failure drops only the matrix, never the card). Excludes rollups (`Company total`, `All medical`, `All non-medical`), splits quadrants at the 50% decision-066 gate and live median monthly peso miss, drops non-finite points (and the visual if fewer than 3 remain), adds the costliest-category sentence and cash-buffer decision clause when unforecastable, adds a live percent-vs-peso example to `model.defend`, and renders an inline SVG scatter with plain-English quadrant labels and zero `WAPE` jargon on the card.
- **Card 07 (Inventory Planning — `lead-time-compare`):** Confirmed `readPrescriptivePolicy` / `POLICY.leadDays` supports `7`, `14`, and `30` days (no 21-day value invented). `/api/insights` reads all three under `prescriptive-policy:<days>` via `Promise.allSettled`, keeps 14 days as the main answer and confidence capped at 2, omits failed lead times (falling back to `target-meter` if fewer than 2 rows remain), adds the lead-time sensitivity sentence to `meaning`, and renders a client-side segmented toggle (`7 / 14 / 30 days`) updating stock and the 95% coverage meter with no refetch plus the note *"Lead time to be confirmed with the client."*
- **Verification on 1 December 2026:**
  - Backend focused (`tests/insight-cards.test.ts`, `tests/businessCategoryAnalytics.test.ts`): **27 / 27 passed**.
  - Backend full suite (`tests/*.test.ts`): **821 / 824 passed**; the only 3 failures are the known pre-existing failures (`http-boundaries` and `regionalCodeRollback` from other uncommitted work).
  - Backend `npx tsc --noEmit`: clean (0 errors).
  - Frontend `npm run lint`: clean (0 errors/warnings). `npx tsc --noEmit`: 0 errors in changed files (only 4 pre-existing `.next/types` references to deleted `app/security/mfa/page.tsx`).
  - Playwright `e2e/insight-cards.spec.ts`: **10 / 10 passed** (including `miss-matrix` on Business Answers & Sales Forecasts, client-side lead-time toggle, missing-visual resilience, and zero horizontal overflow at `1440px`, `390px`, `320px`). `e2e/overview-workspace.spec.ts`: **2 / 3 passed** (same pre-existing docked-card failure noted on 30 November).
  - Not run: `npm run build` (not executed per shared dev-server guard); live Databricks readback and client sign-off remain open.

## Margin drivers and no post-September data — 2 December 2026

The client confirmed that Total TP is the full landed purchase cost, so the 59.03% margin stands as transaction gross margin before operating expenses. The client did not know why the margins fell or why the families shrank. [outputs/margin_drivers_20261202/](../outputs/margin_drivers_20261202/README.md) gives the likely explanations from the records: recorded unit costs barely change for years, so same-product margin falls come from lower selling prices. ZINACARE's price fell about 80% for about 9× government volume, and its gross profit in pesos held. SPEEDA's fall is mostly price, possibly a box-versus-vial recording issue, and it is no longer shrinking (₱19.6M in Jan–Sep 2026). EVAPROST, EUROXONE and LACTAMOX were replaced by other brands of the same drug (ENDOPROST, HAIXONE/EFXONE, ENHAMOX). The first two replacements carry about 49% margin, compared with 60–81% for the brands they replaced. The client confirmed these explanations the same day. Because SPEEDA 2019 was priced per box but costed per vial, the true 2019 margin is about 65.7% (fall about −16 points instead of −21.3; estimate, warehouse unchanged). Live check of the Business Answer cards, signed in (non-MFA): all seven served from live Gold and rendered ([outputs/insight_cards_live_20261202/](../outputs/insight_cards_live_20261202/insights.json)). Two wording fixes: the Y/Y answer now says "up 117.4%" instead of "were 117.4%", and the planning decision no longer asks for lead time and shelf life, which the client already gave. Insight-card tests 22/22, `tsc` clean. Cold-cache panel load took about a minute after a gateway restart. Decision 070: the client cannot provide October 2026 onward, so SO3 stays retrospective and the frozen forecasts stay PENDING.

## SO1 robustness checks — 1 December 2026

[outputs/so1_robustness_20261201/](../outputs/so1_robustness_20261201/README.md) ran once with pre-registered rules. Two of three statements were FALSE, and both are reported. (1) Large-order share depends on the cut: 64.1% at ₱250k, 44.6% at ₱500k, 21.6% at ₱1M. The ₱1M calendar p = 0.032 comes from the partial 2026 year; on complete years 2020–2025 (post-hoc) p ≥ 0.12 at every cut. (2) Routine-only company sales show no hidden seasonality (STL strength 0.21, calendar p 0.64). (3) Median pesos per receipt rose 1.9× (₱8,000 → ₱15,260), not the 3.6× of the mean, so most order-size growth is large orders. [OBJECTIVE_EVALUATION_TABLE.md](OBJECTIVE_EVALUATION_TABLE.md) SO1 rows now carry these results, an area-differences row, the actual matched-period Y/Y result, margin population/definition caveats and "mainly mix" wording (−17.1 mix, −4.2 same-family). No forecast, decision or dashboard code changed.

## Privileged-access hardening — 1 December 2026

The local working tree now limits detailed sales records to administrators, managers and analysts. Financial and itemized CSV exports require an administrator or manager role, verified Supabase MFA (`aal2`), and a durable server-side export audit event before an attachment is released. Audit-log and acceptance-survey summaries, and administrator annual sync, also require MFA. Aggregate sales summaries remain available to viewers unless a text search requests detailed records.

The frontend includes Settings → Account authenticator enrollment and verification, routes MFA-required responses to that screen, and applies a production report-only Content Security Policy. Controlled Databricks ingestion requires a distinct `DATABRICKS_INGESTION_TOKEN`; acceptance-survey signing requires a distinct server-only `MEDSHIELD_SURVEY_SIGNING_KEY` of at least 32 bytes. Focused gateway tests passed 95 of 95, frontend lint and production build passed, privileged Chromium tests passed 2 of 2, and a production-CSP assertion passed. These are local results only. Before release, the deployment owner must configure independent secrets and Databricks identities, enroll/recover named privileged users in staging, exercise allowed and denied actions with real Supabase accounts, review CSP reports, and capture durable audit records. Hosted deployment and external package distribution review remain open.

## Business answer cards — 30 November 2026

Plain-language answer cards are implemented ([INSIGHT_CARDS.md](INSIGHT_CARDS.md)). Overview has a fourth tab, **Business Answers**, with seven cards. Sales Analysis, Sales by Area, Product Sales, Sales Forecasts, Seasonal & Health and Inventory Planning each show their matching card at the top. `GET /api/insights` composes existing cached Gold readers, enforces the ten validation wording rules, and fails closed per card.

Verification on 30 November 2026:
- Backend: full gateway suite 812 of 812 passed, including the 14 new `insight-cards` tests. `tsc --noEmit` is clean.
- Frontend: `npm run lint`, `npm run build` (no dev server running) and `node e2e/dashboard-script-bindings.cjs` passed. Playwright `insight-cards.spec.ts` passed 7 of 7 and `overview-workspace.spec.ts` passed 2 of 3, with the tab-order expectation updated. The remaining failure, "Where sales come from docked card …", also fails on the unchanged HEAD files, so it predates this work.
- Not verified: live Databricks values in the cards, signed-in check against the live gateway, and client readability review (Adrian).

## Senior QA remediation — 30 November 2026

The remediation is in the local working tree based on `494eedc`. Sales by Area retains aggregate results and reviewed mapping explanations. The draft client directory and its export were removed from the browser application. The Automatic Baseline Plan and CSV now give the estimated acquisition cost of the stock target and the historical Government large-order net-sales range as separate amounts with their own time periods and coverage.

The gateway distinguishes client telemetry from server-signed acceptance responses. The manager/admin summary counts only verified submissions and reports excluded unsigned or invalid records. The read-only Supabase login lookup retries transient errors within its existing bound. Quarterly forecasts preserve their pre-quarter origin as partial-quarter actuals arrive. The rolling monthly reference can use those actuals. The category forecast reader checks that its stored cutoff matches active sales.

The production-mode standalone application authenticated against configured Supabase and used the pinned Gold v2 classification `catalog_ece3e324e4fadfef`. Observed itemized net sales reconciled to **₱638,015,351.53 across 107 months** from January 2017 through September 2026. Anonymous access was denied, the authenticated survey summary was served with `no-store`, and sign-out restored the login redirect. The production scan checked 46 browser and prerendered assets for client-directory markers. A read-only `warehouse_head` check reconciled the promoted Delta version to 39,286 eligible rows and the same total. Compose resolves the classification pin. Docker execution, a separate staged new-month promotion and rollback, and the client walkthrough remain open.

Release owners should confirm the exact build in CI and review where earlier assets were served before approving public release. The warehouse owner needs an authorized new-month file and a separate staging target to capture ingest, duplicate handling, reconciliation, and rollback receipts. The business owner needs to validate the planning figures and obtain client acceptance. Prospective forecast scoring awaits October 2026 onward actuals. Operational procurement retains its separate input and approval gates. [Testing](TESTING.md#senior-qa-remediation--30-november-2026) · [Warehouse turnover runbook](WAREHOUSE_RELOAD_RUNBOOK.md) · [Objective evaluation](OBJECTIVE_EVALUATION_TABLE.md)

## Gold v2 taxonomy & category forecasts wired across all 4 analytics layers — 30 November 2026

Wired the Decisions 064–066 Databricks Gold v2 marts (`workspace.medshield_warehouse.mart_business_category_monthly_v1` and `forecast_business_category_v1`) through the Express gateway and across all four dashboard analytics layers without altering `mean_6`/`mean_2` references, Decision 017, or publication gates:
- **Gateway (`backend/src/businessCategoryAnalytics.ts`, `backend/src/server.ts`):** Added authenticated, fail-closed `GET /api/sales/business-category-analytics` (cent-level yearly reconciliation to pinned Gold v2 `₱638,015,351.53`, `routine + large = net` check, zero-denominator margin `null` guard, matched-period YoY driver decomposition with `₱0.00 diff`, and last-12m prescriptive category posture) and `GET /api/sales/category-forecasts` (Decision 066 `mean_6` routine forecasts separating 4 forecastable series from 10 irregular series).
- **Dashboard UI (`frontend/services/api/gold-v2-analytics-panels.ts`, `frontend/services/api/category-forecast-panel.ts`, `frontend/services/api/product-sales-workspace.ts`, `frontend/hooks/use-dashboard-runtime.ts`):**
  1. **Descriptive (`#bizTaxonomyPanel` on Product Sales → Sales summary):** Gold v2 scope KPI strip (`Medical`, `Non-medical`, `Unclassified`, `Not a product`), period & scope filters, gross margin %, routine vs ≥₱500k order-mix bars, and CSV export.
  2. **Diagnostic (`#bizCategoryDriversPanel` on Sales Analysis → Investigate changes):** Matched-period YoY drivers (`Jan–Sep 2026 vs Jan–Sep 2025`, `+₱75.70M`, `₱0.00 diff` across 23 categories) split into Routine Δ, Large-order Δ, and Margin Δ pts, with CSV export.
  3. **Predictive (`#catForecastPanel` on Sales Forecasts → Quarterly outlook):** Decision 066 routine forecasts for the 4 forecastable series (Company total `₱7.45M` / Q4 `₱22.35M`, All medical `₱6.30M` / Q4 `₱18.91M`, Medicines `₱3.34M` / Q4 `₱10.01M`, Supplements `₱15.1k` / Q4 `₱45.2k`) with bias warning and collapsible disclosure for the 10 irregular categories (WAPE 62–184%), with CSV export.
  4. **Prescriptive (`#bizCategoryPosturePanel` on Inventory Planning → Stock review):** Last-12m category stock posture (`Routine core`, `Tender / large-order reserve`, `Order on demand`, `Keep separate (non-medical)`) with non-binding guidance and CSV export.
- **Verification:** Backend `tsc --noEmit` clean; `businessCategoryAnalytics.test.ts` 3/3 passed; live Databricks Gold v2 readback reconciled `₱638,015,351.53` (`Medical ₱603,455,719.33`, `Non-medical ₱31,932,342.36`, `Unclassified ₱2,566,697.52`, `Not a product ₱60,592.32`, matched YoY `₱0.00 diff`, 14 forecast series = 4 peso + 10 irregular); focused frontend ESLint clean; Playwright Chromium `frontend/e2e/gold-v2-four-analytics.spec.ts` 2/2 passed (all 4 panels, `390px` mobile zero overflow, `503` fail-closed). `npm run build` not run; signed-in live browser walkthrough and publication/procurement approvals remain open.

## Ingredient segment reconciliation restored — 30 November 2026

The Decision 060 catalog refresh changed the resolved-medicine scope for October 2024–September 2026. Regenerating the study under its registered rules and reloading its two derived Databricks tables restored the gateway reader. The live reader returned 256 candidate ingredients and reconciled ₱185,282,839.82 exactly. The dashboard retains its unavailable state when reconciliation fails. The shared GET client now cleans up handled request failures without creating an uncaught rejection. [Study refresh and evidence](../outputs/ingredient_segments_20261120/README.md#rerun-after-brand-identifications--30-november-2026)

## Signed-in accessibility audit passes on all ten pages — 29 November 2026

The live audit (`frontend/e2e/step3-accessibility-live.spec.ts`) now covers the current **ten** pages (Seasonal & Health added) and the renamed Planning and Product tabs. It passes **7/7**: every page at 1440/824/390px with all sections expanded, plus expanded Planning fields and the Products/Forecast research regions. axe (WCAG 2.1 AA) found 7 real issues, all fixed:
- Overview pie legend: invalid `dl` structure (`summary-headlines.ts`).
- Sales monthly-change table: scroll region not keyboard-focusable (`sales-diagnostics-runtime.ts`).
- Area "exploratory ranking" label: amber at 3.2:1 → `#B45309` (`overrides.css`, `sales-sectors-runtime.ts`).
- Planning Stock review intro: grey on navy at 1.9:1 → inherits the header text (`planning-guidance.ts`).
- Products segment badges and Benchmark bar: white on 3.6–4.4:1 → darker shades of the same hues (`ingredient-segment-panel.ts`, `summary-headlines.ts`).

Checks: frontend source typecheck clean (only dev-generated `.next` types error), focused lint clean, related fixture specs pass (20 passed). Pre-existing and unrelated: `planning-guidance.spec.ts` fails 9/9 with or without these changes (likely the retired "Seasonal plan" tab), and 3 `descriptive-chart-integrity` cases plus 1 `margin-drivers` duplicate-ID case remain open. Adrian decided (29 November) not to run a manual NVDA pass; screen-reader testing is listed as a Chapter 5 limitation and accessibility rests on the automated audit (adviser memo SO5 standard updated). No production build (`next dev` running).

## Analytics completion pass: Automatic Baseline Plan (SO4), v2 policy replay (G05/R6), CPI-deflated growth, and PhilGEPS tender-lag study — 29 November 2026

Completed all four code-ready analytics enhancements on existing Gold and external reference data without altering `mean_6`/`mean_2` forecast references, Decision 017, or publication gates:
- **Forecast-linked Automatic Baseline Plan (`frontend/services/api/automatic-baseline-plan-panel.ts`, `frontend/hooks/use-dashboard-runtime.ts`):** Added an automatic, zero-manual-input planning header card at the top of **Inventory Planning → Stock review** (Decision 041 follow-up), synthesizing live `/api/sales/quarterly-range`, `/api/sales/receipt-forecast`, `/api/sales/prescriptive-policy?lead_days=14`, and `/api/sales/readiness` into a 3-column ledger (Routine Demand & Workload, A-Class Family Stock Target `v2`, Government Large-Order Reserve) with combined working-capital envelope, CSV export, and fail-closed `503` handling.
- **Stock-Policy `v2` Cohort Replay — G05/R6 closed (`outputs/v2_policy_replay_20261129/`, `backend/src/prescriptivePolicy.ts`):** Pre-registered offline replay (registration SHA-256 `30559aa7dc82…`) on the exact served `45`-family `sales_led_family_policy_v2` cohort (mapping `8b96ff67…`, first-observation history gates, recorded family TP cost ratios, Gold control `₱638,015,351.53`). **T1 Calibration PASS:** `93.9%` cycle service vs `91.6%` target at `14d` (`94.4%` at `7d`, `93.5%` at `30d`; `75.0%` peso fill rate across `4,250` family-months). **T2 Prescriptive Value PASS:** `32.8%` less stock than uniform months-of-cover (`5.68` mo) at `14d` (`38.7%` first half, `34.1%` second half; `42.4%` at `7d`, `23.6%` at `30d`). **T3 FEFO Screen (12-mo assumed shelf life):** `62.9%` simulated fill rate, `3.4%` simulated expiry share. Registered in `POLICY_STUDIES` so `policyValidationCrosswalk()` reports `evaluated_on_matching_population` for the `45`-family `v2` cohort while keeping earlier `v1` studies non-transferable.
- **Pre-registered PhilGEPS Public Tender-Lag Study (`outputs/philgeps_tender_lag_20261129/`):** Tested `12` pre-registered hypotheses (`7_provinces` & `Quezon` × `unique_awards` & `contract_amount_php` × lags `1–3` months; `45` paired months `2022-01..2025-09`, `19` non-zero Government large-order target months; `10,000` within-year block permutations, Holm correction; strictly aggregate public awards, zero buyer matching per Decisions 026 & 036). **Result: 0 of 12 passed** (strongest positive: 7-province `unique_awards` lag 3, within-year `ρ = +0.1992`, perm `p = 0.2123`, Holm `p = 1.0000`). Confirms PhilGEPS remains descriptive regional market context (Decision 040) and MedShield’s own dated tender/PO pipeline (`docs/FORECAST_DATA_REQUIREMENTS.md`) remains the required lever for peso error.
- **CPI-Deflated ("Real") Revenue Growth Benchmark (`frontend/services/api/growth-inflation-context.ts`):** Extended the **Sales Analysis → Growth & Margin** PSA `06.1.1` Medicines CPI disclosure to pair CALABARZON annual deflators with live Gold annual net sales (`/api/sales/margin-drivers`), displaying Nominal vs. Real (`2021 ₱`) sales, full-year Nominal vs. Real YoY %, and explicit `YTD (9 mo)` separation on partial years (fail-closed on CPI `503`).
- **Verification:** Backend `tsc --noEmit` clean; `prescriptivePolicy.test.ts` `12/12` passed (including new G05 `45`-family `v2` crosswalk test); focused frontend ESLint clean; Playwright Chromium `analytics-enhancements.spec.ts` + `regional-market-context.spec.ts` `6/6` passed (including `390px` zero overflow and `503` fail-closed checks). `npm run build` skipped while `next dev` is running.

## Objective closeout workarounds, prospective scorer and analytics rescore — 29 November 2026

Defense-week closeout. *Superseded 2 Dec (decision 070): the client cannot provide October 2026 onward, so prospective scoring is not expected; the scorer stays as a ready capability.*
- **Prospective scorer:** `scripts/score_frozen_forecasts.py` scores the 29 frozen September-cutoff targets ([packet](../outputs/frozen_forecasts_20261127/README.md), SHA-256 `a4d0d39d…`) once actuals arrive. It refuses to run if the hash fails and keeps targets without actuals as PENDING. Tests 4/4.
- **SO4 sensitivity (post-hoc):** lead time 7–30 days × shelf life 6–24 months. The policy ordering holds in 12/12 cells, and the 14-day / 12-month cell reproduces the registered 87.0% / ₱12.58M / 7.8% ([README](../outputs/so4_segment_policy_20261121/README.md#post-hoc-sensitivity-lead-time--shelf-life-29-november-2026)).
- **Rescore:** [analytics completion 26/40 = 65.0%](ANALYTICS_COMPLETION_ASSESSMENT_20261129.md) (was 57.5%). G8, F7 and F8 are newly earned. The 14 open checkpoints need client data, reviewers or post-turnover time.
- **Overview e2e:** six stale cases repaired. The fixture now applies the mobile drawer state, padding follows `--overview-inset`, and the topbar title is the single h1. The Overview set has 47 passed, 7 skipped and 0 failed. No product code changed.
- **Docs:** `OBJECTIVE_EVALUATION_TABLE.md` drops the removed Growth Scenario from SO4 and cites 782 backend tests.

Not run: production build (`next dev` running), live Databricks, full backend suite. Open before the defense: client walkthrough/SUS, hosted deployment.

## 16-province NASA POWER weather & disease seasonal calendar wired into Regional Health Market — 29 November 2026

Extended the **Regional Health Market** card (decision 040) with full 16-province **disease- and weather-informed planning** context (decisions 012, 017, 033 — never sales forecast inputs):
- **Databricks (`databricks_updated_2/medshield_project/load_regional_weather_disease_20261129.ts`):** Loaded and verified `workspace.medshield_warehouse.reference_regional_weather_disease_v1_candidate` (`16` rows, `12` provinces on Oct 2026 `+0.5 °C+` dengue watch, SHA-256 `c28f7d659b9f…`), combining NASA POWER `2018–2026-10` wettest 3-month seasons (Habagat `Jun–Sep` 3 provinces, Central `Oct–Dec` 9 provinces, Bicol East `Nov–Jan` 4 provinces) with region-matched DOH Dengue/Leptospirosis/ILI peak windows.
- **Gateway & UI (`backend/src/regionalMarketContext.ts`, `frontend/services/api/regional-market-context-panel.ts`):** Joined `weather_season` per province (fail-closed `16`-row guard), added the **Wet Season** column (`Oct–Dec (prep Jul)` + amber `Watch` pill + disease-peak tooltip), summary line above the table, and CSV export columns.
- **Verification:** Backend `tsc --noEmit` clean; `regionalMarketContext.test.ts` 3/3 passed; live Databricks join verified (`16 provinces | watch: 12`); focused ESLint clean; Playwright Chromium `regional-market-context.spec.ts` 3/3 passed (desktop + `390px` zero overflow + fail-closed `503`). `npm run build` skipped while `next dev` is running.

## Growth & Margin CPI deflator, Regional Health Market v3 polish, and isolated production build — 28 November 2026

Completed the Analytics + System optimization pass on top of decision 040:
- **Analytics (`backend/src/regionalMarketContext.ts`, `frontend/services/api/growth-inflation-context.ts`):** Exposed annual PSA `06.1.1` Medicines CPI averages, YoY inflation, and `2021 = 1.00×` deflators (`medicines_cpi_annual`, zero extra SQL queries) and added a collapsed **Medicine price inflation benchmark (PSA 2021–2026)** disclosure under **Sales Analysis → Growth & Margin** (CALABARZON deflator `1.00×` in 2021 → `1.18×` in 2026 YTD, Jan 2021–Oct 2026 `+23.6%`; fail-closed on `503`, Gold sales and forecasts unchanged).
- **UI/UX standardization (`frontend/services/api/regional-market-context-panel.ts`, `frontend/app/overrides.css`):** Upgraded **Regional Health Market** to the approved 2026 minimalist v3 layout with the exact flush full-bleed `#0f2a44` dark-navy header bar matching **Sales by confirmed area**, and fixed all 5 dark-header `<select>` dropdown `<option>` styles across Topbar, Sales by Area, Inventory Planning, and Product Sales to clean white menus (`#ffffff` / `#0f172a`).
- **System verification:** Backend `tsc --noEmit` clean + `regionalMarketContext.test.ts` 3/3 passed; live Databricks readback reconciled all 6 CALABARZON annual CPI rows (2021–2026); focused ESLint clean; Playwright Chromium `frontend/e2e/regional-market-context.spec.ts` 3/3 passed (desktop + `390px` zero overflow + Growth & Margin inflation benchmark + fail-closed `503`); isolated production `next build --webpack` on a scratch copy exited `0` (`Compiled successfully`, TypeScript clean, `4/4` static pages; running `next dev` cache untouched).

## Regional open-data market & inflation context implemented (IV-A, IV-B, V) — 28 November 2026

Implemented decision 040 across all 4 phases (offline marts → Databricks Unity Catalog → Express gateway → Sales by Area UI):
- **Phase 1 (`outputs/regional_open_data_20261128/`):** Consolidated 23 official PhilGEPS quarterly CSVs (2022 Q1–2026 Q3; 79,581 broad medical lines / ₱47.80B reconciled to ₱0.00 diff; 69,128 strict human-medical lines / ₱37.48B or 78.43%), PSA 2024 Census population (26.24M across 16 provinces with HUCs Lucena & Puerto Princesa merged), PSA monthly Medicines CPI `06.1.1` (Jan 2021–Oct 2026: +23.6% IV-A, +20.5% IV-B, +19.9% V), and HDX/DOH health facilities (16-province Oct 2026 hospital/PHC counts + 485 municipality rows) into three hash-pinned CSVs + `manifest.json` + `CHAPTER_4_5_OPEN_DATA_NOTE.md`. Upstream caveats recorded: PhilGEPS 2021 links serve 2024 Q4 files (deduplicated); 2026 award dates are incomplete (fiscal calendar uses complete 2022–2025 full years); `dpri.doh.gov.ph` returned HTTP 521 on 28 November 2026.
- **Phase 2 (`databricks_updated_2/medshield_project/load_regional_open_data_20261128.ts`):** Loaded and read-back verified `workspace.medshield_warehouse.reference_regional_market_scorecard_v1_candidate` (16 rows), `reference_regional_procurement_calendar_v1_candidate` (48 rows), and `reference_regional_medicines_cpi_v1_candidate` (210 rows) with exact budget parity.
- **Phase 3 (`backend/src/regionalMarketContext.ts`, `backend/src/server.ts`):** Added authenticated, fail-closed `GET /api/external/regional-market-context` (`?region=ALL|IV-A|IV-B|V`, `?medical_scope=strict|broad`, `?format=json|csv`) wrapped in `cachedRead`.
- **Phase 4 (`frontend/services/api/regional-market-context-panel.ts`, `frontend/hooks/use-dashboard-runtime.ts`):** Added on-demand read-only **Regional Market & Inflation Context** card under **Sales by Area** with region/scope pills, KPI strip, 12-month fiscal procurement calendar, PSA Medicines CPI benchmark, 16-province scorecard table, CSV export, and fail-closed `503` handling.

Verification: backend `tsc --noEmit` clean; `backend/tests/regionalMarketContext.test.ts` 3/3 passed; live Databricks readback reconciled 16/48/210 rows and exact strict/broad budgets; frontend ESLint clean on new files; `frontend/e2e/regional-market-context.spec.ts` 2/2 passed (desktop + 390px zero overflow + fail-closed unavailable state). `npm run build` skipped while `next dev` is running. Gold sales, `mean_6`/`mean_2` forecasts, and publication gates are unchanged.

## Codex batch verified and committed — 28 November 2026

This commits Codex's pending batch: decision 039 (forecast windows start after the latest sales month), longer gateway read and query caches, a Supabase verified-session cache (SHA-256 token keys, 15 s TTL, no caching of failures, invalidated on logout and reset), shared `cachedRead` on slow pinned routes, and sales panel and spec updates. Fixes made before committing:
- 13 actual-route test harnesses now pass a no-op `cachedRead` into the extracted route. The routes were wrapped in the shared cache, which the harnesses did not provide, so every route returned 503. The cache itself is covered by `readCache.test.ts`; failures are never cached.
- `diagnostic-drilldown.spec.ts` adds `panel-kit` to its isolated modules (now imported by `stl-panel`).
- `forecast-outlook-redesign.spec.ts` has a 120 s budget for its six axe scans.

Verification: backend 782/782; frontend typecheck and full lint clean; the 8 changed and new frontend specs pass (53 passed, 1 skipped); production `next build` passed on an isolated copy. Excluded from the commit: dev-generated `next-env.d.ts`, stray `frontend/1/` screenshots, and untracked `outputs/` packets (some may hold confidential client material).

## Faster-reacting quarterly comparison shown; adoption and PhilGEPS proposals — 28 November 2026

`/api/sales/quarterly-range` routine and total series now include `last_quarter_comparison` (next quarter = last full quarter's actual; research only, not adopted). It reproduces the tournament live on Gold: routine 28.8% (bias −20.4%), total 28.5% (−24.0%), against the official 32.0% and 35.8%. The Forecasts headline shows it as a "Research only" card (2026 Q4: routine ₱29.5M, total ₱67.1M), beside, never replacing, the official range. Proposals for decision: [quarterly peso method](proposals/QUARTERLY_PESO_FORECAST_PROPOSAL.md) (keep, adopt with a bias exception, or prospective test, recommended) and [PhilGEPS tender signal](proposals/PHILGEPS_TENDER_SIGNAL_SCOPE.md) (aggregate public awards only, no buyer matching).

## Quarterly peso model tournament — 28 November 2026

Pre-registered and hashed before scoring ([outputs/quarterly_peso_tournament_20261128](../outputs/quarterly_peso_tournament_20261128/README.md)); retrospective, test 2024 Q1–2026 Q3. Ten methods were compared with the 2-quarter mean on routine and total quarterly pesos. **No method passed the standard win rule.** For total pesos, ARIMA(1,1,1) (26.0%), Holt damped (27.9%) and last quarter (28.5%) reduced error significantly against the reference (35.8%), but every method under-forecast by 17–31% and failed the 15% bias limit. Growth-driven bias, not model choice, is the main problem. The reference stays; the planning message ("plan toward the upper end while growth continues") is reinforced. Adoption of a faster-reacting method would need a new pre-registered test on future quarters.

## G02 technical checks complete; comprehension check ready — 27 November 2026

Signed-in live checks on Gold now cover all of G02's technical scope:
- STL chart, equation and gateway rows agree for four selected months.
- The downloaded STL CSV matches all 81 gateway rows to the centavo, and the exact-values table has 81 rows.
- A simulated STL source failure clears the charts, the month explanation and the export, with no substitute; after reload they recover.
- Growth Scenario calculates, exports and invalidates when an input is edited.

The remaining half is user comprehension, which needs an actual intended user. The script, record form and scoring rule are in [outputs/g02_comprehension_check_20261127/CHECK.md](../outputs/g02_comprehension_check_20261127/CHECK.md) (8 questions, about 5 minutes; met when at least 7 of 8 are correct unaided, including the residual and no-forecast questions). No responses have been recorded.

## Overview Planning brief CSS collision fixed and minimalist v3 redesign implemented — 27 November 2026

Fixed a layout-breaking CSS collision on **Overview → Planning brief** (`#mgmtSummary`) and redesigned the panel to match the minimalist v3 analytical standard:
- **Root cause fixed:** `frontend/services/api/summary-headlines.ts` injected unscoped `.ms-grid`, `.ms-card`, `.ms-bars`, `.ms-bar`, `.ms-big`, and `.ms-mid` rules that collided with `#mgmtSummary`, forcing all five Planning brief sections into cramped horizontal columns and breaking the scenario bar chart. All headline rules are now scoped under `.ms-sum`, and `#mgmtSummary .ms-grid` explicitly enforces `grid-template-columns: minmax(0, 1fr)`. Also removed the stale dark-navy `.ms-banner` override for `#mgmtSummary` from `frontend/app/overrides.css`.
- **Minimalist v3 redesign (`frontend/services/api/management-summary-panel.ts`):** Clean white hairline-separated header with `Planning review` pill and subtle `Print or save as PDF` button; balanced 2-zone `Season watch` hairline strip; side-by-side `Extra-stock scenario` (slim rounded horizontal bars + tabular amounts + mobile endpoint-only axis ticks) and `Government order range` (open-ended warm-stone range hairline + frequency bar); 3-zone hairline-divided `Candidate stock target` ledger strip with proportional base/buffer bar; collapsed `Details and simple example` disclosure and planning-review guardrail preserved intact.

Validation: focused ESLint clean on `management-summary-panel.ts` and `summary-headlines.ts`; 9/9 Chromium cases in `frontend/e2e/capstone-panels.spec.ts` (`planning brief`) pass across `320px`, `390px`, `580px`, `1024px`, and `1440px` (including print media, partial/full degradation, and visual self-review of desktop/mobile captures in `outputs/planning_brief_redesign_20261127/`). `npm run build` skipped while `next dev` is running.

## Simplified page headlines implemented from the approved mockup — 27 November 2026

`frontend/services/api/summary-headlines.ts` implements the approved design ("MedShield simplified dashboard mockup"): one headline per page with three confidence labels (Tested and kept · Planning estimate (assumed inputs) · Research only). It is additive: the existing detail panels stay below and are unchanged. Every figure is live from the gateway; a failed source shows "Summary unavailable" with no substitute.

- **Overview:** recorded sales ₱638.0M (2017–2026), 2026 gross margin 50.1% on 90% costed sales, 231 large orders ₱229.1M, routine/large split (55.4% / 44.6%), yearly cost-coverage bars with flagged shifts, and why margin moved (2025 → 2026 +0.7 pts: mix +0.2, inside types +0.5).
- **Forecasts (Quarterly outlook):** delivery workload Oct–Dec 2026 278–378 receipts with a drift warning, and past error by year (7.8% / 8.0% / 14.7%).
- **Forecasts → Research:** 46 register entries split kept/failed/benchmark/waiting, monthly bias drift by year, and the latest pre-registered tests with the data lever.
- **Inventory Planning → Seasonal plan:** the four-step flow, the rain-season headline (6 of 7 provinces in their wettest window), province groups with prepare-by months, and ENSO and temperature context.

Verification: signed-in live check of all four sections passed with screenshots; frontend typecheck and full `npm run lint` clean; production `next build` passed on an isolated scratch copy (exit 0; the running `next dev` cache was not touched).

## System recommendations 1–4 and 10–12 — 27 November 2026

1. **Risk calendar on province seasons:** Seasonal plan's calendar now calls a month rainy when at least 4 of 7 provinces are in their own wettest window (NASA POWER, early warning). It adds a "Provinces in wettest window" row and keeps Metro Manila rainfall only as a labelled proxy row. If province seasons cannot load, the existing proxy stays, labelled. Surge spec 3/3.
2. **Frozen forecasts:** [outputs/frozen_forecasts_20261127](../outputs/frozen_forecasts_20261127/README.md) freezes the September-cutoff forecasts for October 2026 and 2026 Q4 (receipts, peso ranges, segments, Government readiness range, 21 province disease rows), read live and read-only (SHA-256 `a4d0d39d…`). Committing it timestamps the freeze for any later prospective scoring.
3. **Register dates in the UI:** Forecast → Research method details show study date, status authority and planning-use status; the version line shows the review date, the decisions checked and the sales cutoff.
4. **Peso plan readiness labelled:** the figure is now "Government large-order readiness". An all-buyer context line follows: 231 large orders, ₱229.1M, in 54 of 81 months since January 2020; only the Government range is tested.
10. **Catalog review priority:** [outputs/catalog_review_priority_20261127](../outputs/catalog_review_priority_20261127/README.md) ranks the 902 open review sets by value. The top 20 reach 38.7% of A-class value (of 71.2% in the queue); the top 50 reach 48.1%.
11. **Margin caveat on screen:** Growth & margin states in words which years' margin changes need care (2019, 2020, 2021, 2025), not only with ⚠.
12. **Forecast drift warning:** the Peso plan opens with "Recent forecasts ran low (2026 workload bias −10.3% over 3 quarters)…" whenever the latest yearly window's bias is −5% or lower.

Signed-in live check passed for 1, 4, 11 and 12; frontend typecheck and focused lint clean.

## Phase 3 and 6 preparation: temperature context, protocol v1 review pack, client facilitator sheet — 27 November 2026

- **Temperature:** `avg_temperature_c` was already in `medshield_silver.weather_nasa_power_monthly_candidate`; no ingestion was needed. Early warning now returns each territory's latest temperature, its usual value for that calendar month (historical median) and the anomaly. When the anomaly is +0.5 °C or more (a fixed descriptive threshold, not tested), it gives a "watch dengue from" month two months later, reflecting the passed temperature → dengue lead (ρ +0.41, `climate_disease_test_20261118`). This is context only; the dengue case model found no added weather skill. Live October 2026: Cavite +0.6, Quezon +0.6 and Marinduque +0.5 °C, so watch from December.
- **Protocol v1 review pack (G04 preparation):** [outputs/protocol_v1_review_pack_20261127](../outputs/protocol_v1_review_pack_20261127/README.md) has 31 rows: 12 from v0.1, plus 19 candidates for ILI/SARI, diarrhoea and animal bite. It holds catalog facts and MedShield patterns only, and every clinical field is left blank for the reviewer. 15 of 19 candidates are in catalog v2 by exact name. Awaiting clinical review.
- **G06:** a read-only check confirms `public.planning_decisions` does not exist in Supabase; migration `20261117020000_planning_decisions.sql` is still unapplied. Applying it needs explicit approval.
- **G03 preparation:** [outputs/client_session_pack_20261127/FACILITATOR_SHEET.md](../outputs/client_session_pack_20261127/FACILITATOR_SHEET.md) gives current task locations, optional tasks 6–7 and reference values for checking exports. The existing checklist remains the record.

Backend 778/778; signed-in live check passed.

## Products that come in large orders — 27 November 2026

New `GET /api/sales/large-order-products` and an Inventory Planning → Stock review panel list the products that repeatedly arrived inside large orders. A large order is a delivery receipt (month + DR) of ₱500,000 or more, the same rule as the registered routine/large split. Products need at least 2 large orders; the top 25 are shown. The large-order total must reconcile or the route fails with no substitute. Live check: 231 large orders since January 2020, **₱229.12M, matching the registered SO1 figure exactly**. The top 25 products carry 33% of that value; leaders include SPEEDA, SEROALBUMIN, MONOWEL 1G IV, SHARJVAX and CEFOXITIN, several 88–100% sold through large orders. This is descriptive history for pre-positioning review, not a forecast or purchase quantity.

## Disease preparedness Phase 2 (items 5–8) — 27 November 2026

- **Item 5, province rain seasons:** `/api/external/early-warning` territories carry `climate.observed_season` from each province's own NASA POWER rainfall. The rule: the 3 consecutive calendar months with the highest mean over complete years since 2018, and "prepare by" one quarter earlier (RA 12009 planning lead). The PAGASA type appears only where the RRL (B1) names the province. Live result: Batangas, Laguna, Quezon, Camarines Norte, Camarines Sur and Marinduque are wettest **Oct–Dec** (prepare by July); Cavite **Jul–Sep** (prepare by April). The earlier risk calendar's Jun–Oct Metro Manila proxy is too early for most of the territory. Shown under Sales by Area → Seasonal context.
- **Item 6, ENSO context:** the early-warning response adds `enso.context` text (El Niño: heat and water storage, dengue context; La Niña: floods, leptospirosis and water-borne context). This is context only, with no skill claimed. Live phase: El Niño.
- **Item 7, watchlist season badges:** each watchlist family carries its catalog generics (exact label → `generic_inn`), and the panel's "Season need" column matches them exactly to Medicine Outlook diseases. Ranking and pilot counts are unchanged. Live: no current watchlist family contains an outlook generic, so the badges read "–" (the paracetamol + B-vitamin combination is correctly not matched).
- **Item 8, calendar ↔ outlook:** Medicine Outlook places its month on each province's season. October 2026 is inside the wettest window for 6 provinces and past it for Cavite.

Signed-in live checks passed; outlook UI 2/2; backend 774/774. Seasons are historical rainfall description, not forecasts; decision 017 is unchanged.

## Medicine Outlook shows how MedShield should prepare — 27 November 2026

Item 4 of the disease-preparedness plan. `GET /api/planning/disease-medicine-outlook` now attaches MedShield's own demand pattern to each needed generic. The pattern comes from ingredient segments v1 (decision 024 candidate attribute, Oct 2024–Sep 2026), matched by **exact generic name only**: no fuzzy match, unmatched rows say `not_classified`, and if the segments table cannot be read every row says `unavailable` while the outlook still serves. The Seasonal plan → Medicine Outlook table adds "How MedShield should prepare".

Signed-in live check passed. 11 of 12 rows matched:
- paracetamol and ceftriaxone: erratic, so prepare with a larger buffer
- doxycycline and cefixime: large-order-led, so plan tender readiness
- azithromycin: lumpy, so order on demand
- ORS and benzylpenicillin: too few MedShield sales to classify
- sodium chloride: not classified

The stale `disease-medicine-outlook.spec.ts` now opens the Seasonal plan tab (2/2 pass). Full backend suite 771/771. Territory need remains decision 033 need, not a sales forecast; protocol v0.1 is still not clinically reviewed.

## Forecast window starts after the latest recorded sales — 27 November 2026

Sales Forecasts → Monthly estimates previously began at the current Manila month (November 2026) and showed October 2026 as a "Missing / No data" gap. September 2026 is the final client sales month, so there will never be October data. The gateway (`backend/src/databricksDashboard.ts`, `getDatabricksForecastValidation`) now starts every 3/6/12-month window at the month after the latest recorded month (origin + 1): October 2026–December 2026 for the default view, with true leads 1–3. The display-window labels read "N months after latest sales". The frontend `Missing` timeline step, chart "No data" shading and `#forecastGapNote` caption were removed (`forecast-validation-runtime.ts`, `overrides.css`, two e2e specs updated). No method, `mean_6` reference or publication gate changed. See decision 039.

## Sales Forecasts → Outlook minimalist v3 redesign implemented — 27 November 2026

Implemented the user-approved minimalist v3 redesign across all three **Sales Forecasts → Outlook** sub-views (`Quarterly outlook`, `Monthly estimates`, and `Routine & large orders`) without changing any analytical calculation, `mean_6` reference, gateway API, or publication gate:
- **Navigation & header:** Full-width 3-column navy segmented primary tabs (`Outlook | Past accuracy | Research`), white-framed Outlook sub-tabs with a soft-blue active pill (`Quarterly outlook | Monthly estimates | Routine & large orders`) paired with a rounded revenue-planning guardrail pill, and high-contrast `Exports and links` button in the compact `#page-forecast` output hub.
- **Quarterly outlook:** Unified 3-zone hairline-divided ledger strip (`All sales`, `Routine sales`, `Past quarters in range`) with dynamically scaled shared horizontal range tracks and quarter coverage ticks; `Sales by quarter` upgraded with direct bar/range labels and a synced `[All sales | Routine sales]` pill toggle; `Order activity outlook` kept directly visible (`data-summary-keep`) beside a vertically split `Monthly routine sales reference` + Day-20 stack (preserving the new `Peso plan` card above it).
- **Monthly estimates:** Compact pill buyer-scope filter strip, chronological hairline timeline ribbon (`Recorded` → 3 `Candidate` months; the `Missing` gap step was removed under decision 039), unified hairline-divided `Sales by month` + `Past forecast error` panel with proportional comparison bars, and a single-row Day-20 footer strip.
- **Routine & large orders:** Removed double-nested card borders; 3-zone hairline strip with a dynamic 12-tick large-order frequency indicator; uniform-width stacked bars (`maxBarThickness: 78` on both series in slate-navy and muted warm stone) with synced `[Quarter | Month]` pill toggle; open-ended government large-order range hairline and frequency bar.

Validation: `frontend` `tsc --noEmit` and focused ESLint clean; 30/30 scoped synthetic Chromium cases pass across `forecast-outlook-redesign.spec.ts` (new), `forecast-workspace.spec.ts`, `forecast-glance.spec.ts`, `analytics-output-hub.spec.ts`, and `ui-simplification-structure.spec.ts` (`Forecast`), including zero WCAG 2.1 AA `axe-core` violations and zero overflow at `1440px`, `824px`, and `390px`. Desktop/phone screenshots were self-reviewed. `npm run build` was skipped while `next dev` is running; signed-in live Gold verification, production packaging, and human usability acceptance remain open. [Implementation evidence and captures](../outputs/forecast_outlook_redesign_20261127/README.md).

## Peso plan card on Forecast — 27 November 2026

`frontend/services/api/peso-plan-panel.ts` adds a **Peso plan** card at the top of Forecast → Quarterly outlook. It combines three tested outputs without adding a model:
- the routine-sales quarterly range
- the next-quarter routine receipt workload
- the Government large-order P10–P90 readiness range

Value per receipt is derived (routine point ÷ receipt point) and labelled. If the routine range or receipts fail, the card is unavailable with no substitute; if readiness fails, only that figure says unavailable. Signed-in live check passed: Q4 2026 routine ₱15.6M–₱36.8M (point ₱22.3M), 278–378 receipts, Government large orders in 17 of the last 24 months with October P10–P90 ₱0.0M–₱6.6M.

## Predictive strengthening study — 27 November 2026

Two pre-registered, retrospective studies ([outputs/predictive_strengthening_20261127](../outputs/predictive_strengthening_20261127/README.md); registration hashed before scoring) tested whether the predictive layer could be made stronger from the existing ledger. **No candidate passed the standard win rule.**

- Split peso forecast (receipts × recent value per receipt + expected large orders): 50.8% vs mean_6 49.7%.
- Growth-adjusted receipts: monthly 17.7% vs 16.6%; quarterly 11.6% vs 9.99%. It reduced the 2026 under-forecast but over-corrected 2024.

mean_6 and mean_2 remain the references. Forecasts from the September cutoff are unchanged: October 109.5 receipts, Q4 328.5. The main remaining lever is data, not models: dated large-order pipeline data would bring total-peso error toward the 20.7% bound ([docs/FORECAST_DATA_REQUIREMENTS.md](FORECAST_DATA_REQUIREMENTS.md)). Two failed entries were added to `modelRegister.ts` and `docs/MODEL_REGISTER.md`.

## Signed-in live checks for G02/G12 and the new gap outputs — 27 November 2026

`frontend/e2e/capability-gaps-live.spec.ts` ran signed in as the local test account (credentials from git-ignored `frontend/.env.e2e.local`) against the running `next dev` and `tsx watch` gateway on live Databricks Gold (dataset `e87cae21986d…` v0). **7 of 7 passed in one run (72 s).**

- **G02 STL:** 81 fitted months (2020-01 to 2026-09). For four source months (latest 2026-09, largest positive and negative residuals, a negative seasonal month), all four displayed component amounts match the gateway rows to the centavo, the +/− operators match the signs, trend + seasonal + residual = recorded, and the chart highlight moves to the selected month.
- **G02 Growth Scenario:** live 2026Q4, +20% Government, cash-first calculated 362.1 receipts against a 328.5 baseline. The CSV contains the quarter, and editing an input clears the result and disables export.
- **G08 live:** missing-cost sales reconcile with value coverage every year. Value and row coverage differ, and the cohort-shift flag fires for 2019, 2020, 2021 and 2025. In 2025, value coverage fell from 98.9% to 90.3% while row coverage fell only from 99.4% to 97.7%, so part of that year's margin change reflects which sales have costs.
- **G10 live:** the receipt forecast reproduces the registered result, and the yearly reliability table matches the response.
- **G05 live:** no earlier benefit is transferable, and all retained studies are listed.
- **G11 live:** the Forecast summary JSON lists native outputs with null identity and reasons when unavailable.
- **G12 recovery:** a simulated 503 on the receipt forecast hides metrics and reliability with no substitute; after the route is restored and the page reloaded, values return.

Not covered: the G09 robustness section in a live scenario (it needs entered product inputs), screen-reader navigation, hosted staging, the full frontend suite, and user comprehension of the STL explanation (G02's human part).

## Capability-review gaps G05, G07, G09 implemented — 27 November 2026

- **G05 policy-cohort crosswalk:** `/api/sales/prescriptive-policy` now returns `validation_crosswalk`, comparing the served `sales_led_family_policy_v2` with four retained studies (O4, benefit sensitivity, family rerun, SO4 segment replay). Every family study used mapping v1 `df9050d7…`; the served policy uses `8b96ff67…`, adds first-observation history gates and uses family TP cost ratios. The result: no earlier benefit figure (94.4% service, 15–52% less stock, 96.2% safety-stock service) carries over to the current cohort; each is labelled "not evaluated for this cohort" with its differences. Shown under Inventory Planning → Stock review → "Which earlier studies apply to these levels?".
- **G09 robustness pack:** new `POST /api/sales/planning-robustness` (same auth, scope and Databricks shortlist as planning-solve; `?format=csv` downloads the grid). It re-solves the entered scenario while one assumption moves at a time: budget ×0.5/0.75/1.25/1.5, plus A3 lead time (7–30 days) and A6 shelf life (180–1,095 days) for products with EOQ/ROP inputs. The base row is the unchanged solver result. It reports feasibility, spend, coverage, unmet units, the shelf-life screen, whether the purchase changes, and the values where it changes. Shown after each successful scenario calculation as "Does the plan hold if assumptions change?", with a CSV, and cleared when inputs change. Scenario rows only: no receipt, decision, benefit or purchase.
- **G07 mapping sensitivity:** offline study [outputs/mapping_sensitivity_20261127](../outputs/mapping_sensitivity_20261127/README.md) compares raw labels with candidate alias keys. Company A items 627 → 608; 27 labels (₱2.61M) change class company-wide, 30 within medicines; no change outside medicines. Linked top-50 labels move a median 26 ranks, unlinked labels at most 3. 71.2% of company A-class value (83.8% for medicines) is in open review sets. The dashboard is unchanged. The whole-catalog alias packet is present locally.

Validation: full backend suite 770/770 pass (new `planningRobustness.test.ts`, G05 case in `prescriptivePolicy.test.ts`); frontend typecheck and focused lint clean. New panels and the robustness route are not browser- or live-Databricks-verified.

## Capability-review gaps G01, G08, G10, G11 implemented — 27 November 2026

Follows the 27 November capability review (gaps G01–G12). No study, formula, model or warehouse object changed; no analytical fallback was added.

- **G01 register metadata:** `modelRegister.ts` version 2026-11-27 with a `reviewed` block (date, decisions checked, sales cutoff 2026-09). Each entry now carries `study_date` (from its dated evidence folder, null when undated), `status_authority` (named decision or study verdict), `planning_use_approved`, and `forecast_approved`/`procurement_approved` fixed at false.
- **G08 cost coverage:** `/api/sales/margin-drivers` years now return `coverage` with value coverage, row coverage, missing-cost sales split by sign, year-on-year value-coverage change and a cohort-shift flag (above 5 points). The Growth & margin year table previously labelled value coverage as "Rows with margin"; it now shows "Sales with cost (value)", "Lines with cost" and "Sales without cost" separately. Unknown costs are not imputed.
- **G10 time-local reliability:** `/api/sales/receipt-forecast` month and quarter series return calendar-year windows (WAPE, bias, coverage, range width, under-forecast count, low-count flag) that reconcile exactly to the registered backtest. Shown under Forecast → Order activity outlook → Past error by year. Historical finding: bias moves from +2.8% (2024) to −9.1% (Jan–Sep 2026) monthly and +3.4% to −10.3% quarterly; 2026 quarterly coverage is 2 of 3. This is historical description, not future performance.
- **G11 summary manifest:** displayed-summary JSON adds `native_outputs` (label, control, availability at capture, reason when unavailable, `source_identity: null`). Top-level `source_identity` stays null; no common release is inferred.

Validation: full backend suite 766/766 pass (new tests in `modelRegisterMetadata.test.ts`, `marginDrivers.test.ts`, `receiptForecast.test.ts`); backend and frontend typecheck and focused lint clean. The updated Playwright assertion in `e2e/analytics-output-hub.spec.ts` and the new panel rows have **not** been run in a browser, and no live Databricks query was made. Gaps G02–G07, G09 and G12 remain open (G03/G04/G06 need people).

## Selected STL month highlighted — 27 November 2026

Selecting a source month now highlights its position on all three STL charts with an amber band, dashed guide, month label and outlined source-value points. Both month selectors and chart clicks share this state; the highlight survives opening the residual chart and resizing. Canvas descriptions name the selected month. Full-history components, source data and exports are unchanged.

Nineteen scoped synthetic browser cases pass, including rendered July 2023 highlights at desktop/phone widths, moving markers to another month and unchanged chart arrays. Types, focused lint and generated-script binding pass. Screenshots are self-reviewed; live Gold and deployment remain unverified. [Evidence and turn record](../outputs/stl_month_highlight_20261127/TURN_RECORD.md).

## STL investigation month selection corrected — 27 November 2026

The residual investigation now defaults to the latest fitted source month (September 2026 for the current history) and offers any fitted month through a visible Month to investigate selector. It synchronizes with Explain a month and chart selection. Previously, the label and click always targeted the largest absolute residual, explaining the fixed October 2021 button. The largest-residual finding remains separate; unavailable months are not offered. No decomposition, source, API, export population or publication gate changed.

Seventeen scoped synthetic Chromium cases pass, including exact selected-month boundaries/release identity, leap February, unavailable months, responsive fit, component/export integrity and existing diagnostic integration. Types, focused lint and generated-script binding pass. Desktop/phone screenshots are self-reviewed; live Gold and deployment are unverified. [Evidence and turn record](../outputs/stl_investigate_month_20261127/TURN_RECORD.md).

## Seasonality STL presentation preserved and explained — 27 November 2026

The Seasonality tab now explains its existing STL analysis through three named sections: long-term sales direction, repeating seasonal pattern, and remaining differences. Recorded/trend and seasonal charts both show the full qualifying timeline by default. The prior single-year pattern list is removed; the rejected calendar-month-average proposal is not implemented. An “Explain a month” example displays the four provider values with explicit plus/minus/equal signs, showing how the three components reconstruct recorded sales. Choosing a source month, including by chart interaction, updates this example without changing history, date scope or export rows. Signed exact amounts remain in titles and the component table; display amounts identify rounding.

Plain explanations beside each chart identify component pesos, the zero reference and the meaning of remaining differences. The unusual-month review retains its chart and source-bound investigation behind one disclosure. Exact values, STL settings, candidate/source metadata, gap/segment boundaries and original all-history CSV remain available. No model fitting, analytical formula, provider input, warehouse/API or publication contract changed.

All 34 distinct scoped synthetic Chromium cases have passing results across the combined/contract run and focused correction; the final four responsive cases also pass after phone equation spacing was tightened. Checks include every plotted component against supplied source rows, independent additive examples with signed/zero values, full-history gaps/adjacent segments, unavailable/invalid inputs, exact export provenance, keyboard controls, chart selection and cross-tab restoration. Types, focused lint, generated-script binding, CSS/whitespace and production build pass. Desktop/phone previews are self-reviewed. Technical verification does not close the user's comprehension acceptance; signed-in/live Gold validation and deployment remain separate. [Evidence, attempts and previews](../outputs/seasonality_stl_clarity_20261127/README.md). This supersedes the 26 November pattern-year presentation below while preserving its dated record.

## Seasonality plain-language redesign — 26 November 2026

**Usability remains open:** after reviewing the implemented design, the user reports that they still do not understand it. The technical fixture checks below establish behavior and data handling, not nontechnical comprehension. On 27 November the user rejected the subsequent average-month mockup because it changed the purpose of the Seasonality analysis. That mockup is withdrawn as the proposed replacement. Further presentation work must retain the existing STL decomposition, full qualifying history, source components and distinctions between observed sales, trend, seasonal effect and residual. Simplify labels and explain the additive relationship; do not replace the method with calendar-month averages or silently reduce its history to one year. No application behavior changed during these discussion/mockup turns. [Initial feedback](../outputs/seasonality_usability_feedback_20261126/TURN_RECORD.md) and [method-preservation correction](../outputs/seasonality_method_correction_20261127/TURN_RECORD.md).

Seasonality now leads with the latest underlying monthly sales and the selected pattern year's largest seasonal lift/dip. The full-width sales-history line distinguishes recorded sales from its smoothed direction. A separate full-width January–December list uses signed horizontal bars with readable month names and amounts; the source-driven Pattern year dropdown defaults to the latest fitted year. Missing fitted months remain explicitly unavailable, observed zero effects stay zero, and years with no positive or negative effect show None for that headline. No calendar-month averaging, new fit or forecast is introduced: all effects are the existing STL candidate values for the named year.

Full-history scope, contracts exclusion where applicable, under-review status and the historical/forecast distinction remain visible. Exact components/calculation, unusual-month investigation and general definitions/source notes are collapsed; unrelated sales/order breakdowns are hidden only in this tab. Exported source rows and provenance remain unchanged, including all history when an older pattern year is selected. Invalid, empty and unavailable sources show an explicit unavailable state with no substitute values.

All 32 distinct scoped synthetic Chromium cases pass, including desktop/tablet/phone layouts (1440/824/390/320px), keyboard year selection, positive/negative/zero/missing effects, gap-preserving component plots, exact CSV/source identity, date-filter independence, unusual-period investigation, and Growth/Sales trend restoration. Types, focused lint, serialized-script binding, CSS/whitespace checks and production build pass. Desktop/phone previews were self-reviewed. Initial fixture type and native-date-picker keyboard failures remain documented. Signed-in/live Gold acceptance, broader test-suite maintenance and deployment are separate. [Implementation, previews and verification evidence](../outputs/seasonality_simple_20261126/README.md).

## Growth & margin full-width redesign — 26 November 2026

The approved plain-language mockup is implemented locally, with the user's full-width chart adjustment. Growth & margin now starts with the latest matched sales period, Net sales, Sales growth and a separately scoped Gross margin card. The margin example explains pesos remaining per ₱100 of sales before operating expenses, using the existing eligible cost basis. The sales-change bar chart and gross-margin line chart each occupy a separate full-width section in Yearly and Monthly views. Visible interval controls update the existing filters; Monthly offers explicit Last 12 months and All history choices without silently truncating the selected range. Margin changes, sales/order contributions and definitions/source notes start collapsed; existing exact-value tables and exports remain available.

All 46 distinct scoped synthetic Chromium cases have passing results across the combined run and focused fixes, including 1440/824/390/320px layouts, interval/range controls, keyboard/export/navigation, unequal matched-month and margin populations, negative/zero/missing inputs, source unavailability and the supporting margin chart. Types, focused lint, generated-script binding and production build pass. Two first-attempt failures (a non-atomic layout measurement and a retired detail-summary selector) are retained with their corrections. Self-review includes desktop and phone previews. These fixture checks do not establish fresh signed-in Gold or client acceptance; no hosted publication/deployment is claimed. [Source identity, commands, previews and limitations](../outputs/growth_margin_fullwidth_20261126/README.md). This supersedes the wide-screen side-by-side Growth chart layout described in the 25 November presentation entry below.

## Approved Sales trend redesign — 26 November 2026

The approved [Sales trend mockup](../outputs/sales_trend_mockup_20261126/sales-trend-yearly-mockup.png) is now implemented locally using the existing analytical inputs. Yearly/Monthly controls sit beside Net sales/Gross profit and update the existing interval filter. Chart titles name the selected measure. KPI amounts use compact notation with exact values in their title, and all three cards identify the selected date range; eligible-margin coverage remains visible. A compact, explicitly net-sales comparison below the chart shows the existing matched-period peso change, rate, actual matching month range/count and Growth & margin navigation. Nonpositive comparison baselines keep the rate unavailable.

Monthly net-sales changes default closed in Yearly and open in Monthly; the disclosure retains user state across unchanged refreshes. Definitions, coverage, source notes and original breakdowns are consolidated without replacing their nodes or export handlers. The full-width trend, daily renderer, signed/missing/zero data and Growth & margin's dedicated percentage analysis remain. Overview keeps its three measures. Annual labels retain the final YTD year on narrow charts; phone controls and Sales tab labels wrap without overlap.

All 34 focused Chromium cases have passing results; the final label-visibility change was rechecked by the affected readability/interaction cases and a six-case responsive follow-up. Types, focused lint, executable-script binding and the final production build pass. A separate five-case legacy integrity probe passes three cases; two existing assertion failures reproduce identically against the pre-edit snapshots (percentage expectation against a peso series, and stale Overview wording). They were not changed or counted as passes. Browser values are synthetic; fresh signed-in/Gold, client acceptance, remote publication and deployment remain separate. [Current scope, attempts and evidence](../outputs/sales_trend_redesign_20261126/README.md). Earlier [margin-option removal](../outputs/sales_trend_margin_removal_20261126/README.md), [yearly/selection repair](../outputs/sales_yearly_metric_fix_20261126/README.md) and [monthly publication](../outputs/monthly_sales_trend_20261126/README.md) remain dated historical evidence.

## Product records category dropdown — 26 November 2026

Product Sales → Find a product now places Search product names on the left and the Product category dropdown to its right: All categories, Medical, Non-Medical and Unclassified. It uses the existing source category and shares selection with Filters; sales-summary scope, records, pagination and the full selected-cohort export remain aligned. Search still narrows only the table. Missing categories remain Unclassified. The records panel stays in its workspace during refresh so keyboard focus survives category changes.

All 22 focused Chromium cases pass, including four keyboard/responsive widths (320/390/824/1440px), mixed-category search, page reset, synchronized controls, exact category CSV membership and source unavailability. Types, focused lint, two renderer/script contracts and whitespace checks pass. Desktop/phone fixture previews were self-reviewed; initial keyboard-focus failures are retained. No source classification, backend, environment, model, live acceptance or publication change. [Implementation identity and evidence](../outputs/product_category_filter_20261126/README.md).

The same-day control-order follow-up passes all four existing keyboard/responsive checks at 320/390/824/1440px; the desktop preview confirms search left, category right. [Follow-up record](../outputs/product_filter_order_20261126/TURN_RECORD.md).

## Frontend 05 teammate update combined — 26 November 2026

Fetched and fast-forwarded `medshield_frontend_05` from `d1bb3dc` to teammate commit `a3e1b04`, then restored the existing local frontend/docs work. Ten overlapping files were resolved by retaining the new Growth Scenario, Medicine watchlist, segment receipt outlook, delivery-period controls and analytical records alongside the local Planning guidance, Product card explanations and Sales readability improvements. Local changes remain uncommitted. The three ignored environment files are byte-for-byte unchanged; the original local work is retained in a recovery stash and a private temporary backup.

Fresh scoped checks have passing results for 56 distinct synthetic Chromium cases (48 in the combined run, two focused retries and six Growth Scenario cases), 18 gateway tests, 12 renderer/runtime contract checks, frontend/backend source types, focused lint, CSS parsing and CRLF-aware whitespace. Initial stale-navigation, supporting-note selector and chart-label-limit failures remain in the evidence packet; the lifecycle fixture now models the incoming Chart defaults/plugin registry. No application server, production build, deployment, signed-in Gold validation or publication decision was performed. [Integration identity, recovery, commands and limits](../outputs/frontend05_pull_20261126/README.md).

## Sales Analysis readability — 25 November 2026

Sales Analysis now uses balanced desktop/phone spacing, consistent white cards and heading sizes, short chart findings and Details for methods/exact values. Growth charts share a wide-screen row and retain readable year labels after tab activation/resizing. All Sales tabs share Filters/Exports; independent studies identify their scope and start with their own content. Territory baseline controls and the primary chart open immediately; supporting comparisons and assumptions remain in Details. Existing analytical calculations, gateway sources, filters, exports, missing/zero distinctions and approval/causal limits are preserved.

Self-contained Chromium regression checks pass 28 cases, with four existing retired-selector cases skipped; affected layout checks are rerun after the final phone-label correction. Types and focused lint pass. The production build passes outside the sandbox after sandbox allocation/output-permission failures. Six original capture-dependent cases remain unverified because their source files are absent. No new live warehouse or business acceptance is claimed. [Scoped evidence, previews and limits](../outputs/sales_cleanup_20261125/README.md).

## Product Sales card clarity — 24 November 2026

The Product Sales summary now puts its figure guide beside the headline cards, explains gross margin with a simple peso example, distinguishes sales-value and product-name bars, and shows review actions without opening each product. The third headline is corrected to Records with costs: its existing source metric is record-count coverage, not a percentage of net sales. Neither calculation nor denominator changed. Planning studies use plain questions, a clearly named headline measure, a short purpose/limit and a direct Read this study button opening/focusing the matching evidence. Ingredient headline extraction excludes supporting small text so ingredient counts are not concatenated into the percentage. Full source findings, periods, candidate status and study details remain available.

Fresh controlled Chromium checks pass 29 cases; one signed-in live case is skipped because E2E credentials are not supplied. Frontend types, focused lint and scope/whitespace checks pass. Phone/desktop previews were self-reviewed. Four old test routes targeted a retired button and two new assertions expected different decimal formatting; fixes retain the current tab navigation and original precision. Browser inspection reached the actual login screen only, so no new authenticated usability/client acceptance is claimed. Existing Planning changes and running services remain. [Evidence, hand-worked count control and previews](../outputs/product_card_clarity_20261124/README.md).

## Objective 5 Planning guidance and common frontend review — 24 November 2026

Inventory Planning now puts its task tabs before the long overview and keeps Build a scenario focused on scenario inputs. Three plain steps, clearer field labels, explicit blank-versus-zero guidance, linked/focused field errors and a Reload product list action support the existing calculate → compare → edit → export flow. Source refresh removes obsolete field errors; source failure clears dependent results/exports. Calculations, entered-assumption acknowledgment, source/version boundaries, draft handling and procurement limits are preserved. No gateway, warehouse, model or analytical-policy change.

The common controlled Chromium run passes 101/101 cases across Sales, Product, Area, Forecast, Planning and the shell/output hub. A 20/20 focused follow-up retains matching synthetic Planning/Area CSVs and adds shared-capacity field assertions; it repeats cases rather than adding to the distinct count. Frontend types/lint pass. Initial fixture-race, missing historical/Python fixture and omitted-layout-controller failures are recorded with their fixes; no Sales production change was needed. Current dirty-source identities and preservation checks are in the [Objective 5 packet](../outputs/objective5_frontend_20261124/README.md).

The frontend is ready for signed-in current-source and actual client task review. Controlled fixtures use the actual TypeScript scenario solver but do not establish live Gold/auth acceptance or client interpretation. The [five-task checklist](../outputs/objective5_frontend_20261124/ACCEPTANCE_CHECKLIST.md) leaves actual client responses/survey, hosted staging and assistive-technology checks open. Approved objective scope follows decision 034; no new percentage or full Objective 5 sign-off is assigned. Local shared memory is unavailable; a dated repository turn record preserves the handoff. Changes remain local and uncommitted.

## Sales forecast challenger rule (SO3) — 24 November 2026

[Decision 038](DECISIONS.md#038-sales-forecast-challenger-bias-limit-is-15) sets the absolute normalized bias
limit for future sales forecast challenger studies at **15%**. Completed studies retain their registered
thresholds and verdicts. The sales forecast reference remains mean_6.

## Client-growth limitation and Growth Scenario (SO1 and SO4) — 24 November 2026

*(Removed 29 November 2026, [decision 041](DECISIONS.md#041-growth-scenario-removed-supersedes-037).)*

- **SO1, decision 036.** Eligible recorded net sales rose from ₱28,468,701.72 in 2024 to ₱88,570,398.25 in 2025 (3.1×).
  Government (+₱30.38M) and hospital (+₱29.86M) account for the increase. Private accounts were roughly flat.
  The MS-series document serial span rose from ~518 to ~758 (+46%). Government delivery blocks rose from 35
  across 19 delivery days to 101 across 22 days. Value per order roughly doubled. Both years have partial
  itemization (decision 026), and 2025 recorded net was 42% above 2023. Customer-level attribution (O2.02) remains
  limited by source confidentiality. Chapter 5 recommends stable coded customer IDs in future sales records.
  [Decision 036](DECISIONS.md#036-customer-level-analysis-is-limited-by-source-confidentiality)
- **SO4, decision 037.** Inventory Planning › Growth scenario uses planner-entered growth and the selected buyer
  segments' recorded net-sales share to scale existing routine receipt and peso baselines and the readiness
  proxy. It compares the costs of preparing for growth that does not arrive and the gaps if growth arrives
  above preparation. The reserve is the existing next-month Government large-order P90 sales-value proxy.
  Live Gold reader checks passed for +50% cash-first and +50% with a +20% stock stage. Signed-in browser
  verification remains open pending process-environment credentials. The scenario authorizes no purchase.
  [Decision 037](DECISIONS.md#037-growth-scenario-supports-so4-what-if-planning) · [Verification](../outputs/growth_scenario_20261124/README.md)

## ARIMA second chance (SO3) — 24 November 2026

[Pre-registered test](../outputs/arima_receipts_20261124/README.md), one run: ARIMA(1,1,1) loses to the two-quarter mean on seven pooled receipt series (17.7% vs 16.0%; interval entirely above zero). The reference and decisions 032/035 are unchanged.

## Activity breakdown forecasts (SO3) — 23 November 2026

[Pre-registered study](../outputs/activity_breakdown_20261123/README.md), one run on the approved sales view. One new usable forecast: **private-account routine receipts per quarter, 9.7% WAPE** (coverage 81.8%; Q4 2026 135.5, range 109–158). Government (56.7%), hospital (27.5%) and house-account (28.2%) receipts, area receipts (QUEZON 15.6%, BATANGAS 18.8%), lines per receipt (21.1%), distinct products (28.8%), gross margin % (4.8 pts) and large-order chance by buyer type all failed their rules; no challenger beat the simple averages. **Decision 035:** Adrian approved private accounts, Quezon (15.6%) and Batangas (18.8%) for planning under a 20% bar set after the results; the study verdict stays (only private accounts met 15%). Live at `GET /api/sales/segment-receipt-forecast` with a section in the Forecast "Order activity outlook" card; backend 3/3 and Playwright fixtures 2/2 pass. Live Gold reproduces all three; Q4 2026: 135.5 (109–158), 95.5 (81–125), 40 (28–60). The shared :5000 gateway needs a restart to serve the route.

## Analytical closeout under approved SO1–SO5 (E14) — 23 November 2026

The initial 23 November run reconciled Gold and `/api/sales/summary` at 40,171 lines, ₱638,015,351.53 and a margin denominator of ₱566,954,921.92 (59.03%). Jan–Sep Y/Y: company +117.36% and QUEZON +45.55%, each across nine matched months. Signed-in Forecast showed 278–378 receipts and routine ₱15.6M–₱36.8M. Outlook retained the candidate, clinical and purchase limits. Planning showed lead time, pack and cost, and the live solve matched the CSV. The watchlist route reported 301 vs 229 across 32 months and replayed 2026-08 → 2026-09. Readiness missed its rule at 23/33 (69.7%). [Initial checks and continuation](../outputs/analytical_closeout_20261123/README.md)

- **Source guard:** a predictive-optimization VACUUM on the pinned Gold table at 22:48 on 23 November caused the earlier gateway to reject fresh reads. The tested guard accepts VACUUM START/END and rejects OPTIMIZE and data/schema operations. E14 verified the current code on an isolated gateway.
- **Registered range:** Q4 2026 routine sales are ₱15.61M–₱36.83M (32 ratio errors, 2017-start history, part B of `forecast_alternatives_20261119`). The 2020-start pipeline variant uses 25 errors. A fresh Gold-backed computation reproduced the registered range.
- **24 November continuation:** E14 has 20 passed, 0 failed and 0 blocked. Browser, gateway and CSV agreed for the nine Jan–Sep company and QUEZON month pairs, 668 Medical product rows, and five CALABARZON area ranks. Both signed-in 503 simulations cleared analytics and recovered on retry. The five legacy specs have 17 distinct passing cases on one isolated build, including two corrected reruns. [E14 receipt](../outputs/analytical_closeout_20261123/receipt.json)
- **Decision 035:** the signed-in Forecast page's Order activity Details matched the segment route for all three Q4 estimates, ranges, WAPE, coverage, recorded-sales cutoff and usage limits. Only private accounts passed the pre-registered 15% rule. The later 20% bar authorizes bounded planning use for all three. [Signed-in result](../outputs/analytical_closeout_20261123/README.md#e14-continuation--24-november-2026)
- **Regression checks:** full backend suite 748 passed, 0 failed and 0 skipped. Isolated frontend lint and build exited 0. The dated planner casebook rerun passed 44 synthetic cases and 191 assertions. [Verification record](../outputs/analytical_closeout_20261123/README.md#e14-continuation--24-november-2026)

## Local DSS defense verification — 23 November 2026

Sales Diagnostics now compares the sealed SO1 research package with the pinned release independently of the recorded-sales approval annotation from decision 030. Databricks reconciled 1,032 area-month controls. Signed-in Chromium reconciled the matched-profit and 2026 ledger exports. The same pass verified the receipt outlook within Sales Forecasts, the three Inventory Planning views, the stock export, and the scenario calculation and export using synthetic inputs. Read-only source outage simulations verified explicit unavailability and recovery.

Fixed sidebar and Area Help contrast, Products metric markup, scope-region labeling, keyboard access to seasonal tables, and focus in the Help dialog. Signed-in Chromium and axe passed nine pages at 1440, 824 and 390 px, with zero automated violations, document overflow or runtime errors in those default views. Expanded Planning and Research/Help checks passed at all three widths. Twenty focused workspace and Products browser fixtures and four current Overview fixtures passed. Backend passed 25 planning/receipt cases and 21 SO1/approval cases. Frontend and gateway type checks and focused frontend lint passed.

An isolated Next.js build installed from the lockfile and produced a standalone package. The package served login and static assets and redirected anonymous requests. Signed-in checks used the local dev frontend and live gateway. One older Overview parity case still expects the retired global controls, so full-suite status remains open. Actual screen-reader review and the client walkthrough/SUS remain open. Medicine Outlook remains candidate preparedness evidence.

## Selective medshieldnicolai frontend integration — 24 November 2026

Integrated compatible additions from `medshieldnicolai` at `cf44a060a25d77b82533627fb527ca9da13eb5d6` into the `medshield_frontend_05` code based on `13b0e5f`. The model list gains Study focus, an original-test archive and links to existing supported planning/review views. Research keeps original verdicts and source-bearing exports. Product charts hide an empty adjustments series and show each sales group's amount alongside the existing name counts. The ABC shortcut was adapted to open the current Planning studies tab and wait for its live section to move before focusing it.

Our three-tab Product Sales workspace, Planning brief, shared shell, current sales scopes and gateway/warehouse rules are preserved. The incoming contract-review page and multi-scope controls were superseded by decisions 026/029 and were not restored. This is a selective frontend integration, not a full-tree Git merge. Fresh browser regressions establish 49 passing cases across the combined run and focused catalog retry; a separate model-filter/readiness smoke passes. Original failures and navigation repairs remain recorded. Frontend types/lint and actual-renderer checks pass; live signed-in/model acceptance, deployment and publication remain separate. [Comparison, checked identities and limits](../outputs/nicolai_frontend_merge_20261124/README.md).

## Product catalog activity chart — 24 November 2026

Following user approval, Product Sales → Find a product → Product catalog now shows one horizontal bar chart of four recorded-sales activity groups, with plain first/last-recorded labels and exact counts. Total product names and grouping coverage stay separate. A closed Details table retains exact group counts and source notes; the full-list CSV remains. Counts use the existing catalog gateway summary and must reconcile to the supplied total; invalid or unavailable data clears values and disables download. Confirmed zero/empty data has a separate state. The period comes from the response, and first recorded is explicitly distinguished from a product launch/current stock.

Nine isolated actual-model/renderer contracts, frontend TypeScript, focused lint and whitespace checks pass. Eight browser cases are prepared/discovered only; fresh geometry, keyboard, CSV and live checks remain unverified because the earlier automatic approval-review account usage-limit failure is unresolved. No backend, API, source pipeline, model or approval change. [Evidence, commands and handoff](../outputs/catalog_activity_chart_20261124/README.md).

## Product Sales plain-language pass — 24 November 2026

Following the user's request for a page understandable to nontechnical users, Product Sales now matches its sidebar title and uses Sales summary / Find a product / Planning studies tabs. Each tab starts with a short question and purpose. A closed What these figures mean guide explains net sales, gross margin, cost coverage, recorded names, A/B/C groups, candidate results and K/M amounts, with clearly illustrative examples. Missing-cost messages explain why a margin cannot be calculated. Table/filter/chart labels use product names and sales before adjustments, while candidate status, exact values, source evidence and calculations are retained. Planning cards use plain topics and preserve their research/purchase boundary.

The reference comparison used the existing Overview and Sales by Area source patterns: task-oriented tabs, summaries first, plain coverage explanations and supporting details on request. Actual-renderer/complete-script syntax checks, frontend TypeScript, focused lint and whitespace checks pass. Browser expectations were updated for the new copy and guide, but remain unrun under the existing automatic approval-review usage-limit failure. No fresh visual, keyboard or live analytical acceptance is claimed. [Comparison, changes and limits](../outputs/product_plain_language_20261124/README.md).

## Product evidence simplified for everyday use — 24 November 2026

After the user's approval, the full-width Product evidence panel now leads with four plain fields: Sales before adjustments, Adjustments, Months with recorded sales and Category. Inspect records stays directly available. Original source IDs, policy/version, provenance, cumulative share, raw status codes and full lineage remain in a closed Technical details disclosure. Other recorded names appear in their own closed section only when they differ from the displayed product name. Conditional identity/pack-quantity limitations and a short coverage/adjustment note remain visible.

The isolated actual-renderer check passes for the four-field summary, all 15 original technical fields, closed disclosures, useful aliases, conditional notes, zero versus unavailable values, expansion cleanup and drilldown parameters. Frontend types, focused lint and whitespace checks pass. Browser checks remain unrun under the previously reported automatic approval-review usage-limit failure; no fresh visual or keyboard pass is claimed. [Evidence and recovery](../outputs/product_evidence_copy_20261124/README.md).

## Product Explorer evidence expansion repair — 24 November 2026

In the three-tab Product Explorer, View evidence now inserts a separate row spanning all six columns below the selected product. The original row stays compact; the evidence uses a responsive field grid with no inner scrollbar. All existing values, aliases, provenance and Inspect records parameters are retained. Closing removes the added row; paging, searching or losing the source clears old evidence. The workspace table can also shrink below its legacy minimum width.

Local verification passes: the actual renderer executes against an isolated DOM model, retaining 15 field/value pairs and confirming full-width row structure, close/reopen, cleanup, drilldown parameters and unchanged non-workspace behavior. Frontend types, focused ESLint and whitespace checks pass. Seven browser regressions are prepared for 320/390/768/1024/1440/2148px plus cleanup, but were not executed: automatic approval review could not complete because the account usage limit was reached. Visual/keyboard geometry remains unverified; no browser pass is claimed. [Evidence and recovery](../outputs/product_evidence_layout_20261124/README.md).

## Shared navigation color and header alignment — 24 November 2026

The top bar and sidebar logo row share deep navy (`#0b1a28`). The gradient fades to slate blue below the logo row in the desktop sidebar and mobile drawer. The logo row and topbar share an 80px height, with centered 44px menu controls, consistent horizontal insets and wrapped long titles. Mobile drawer branding fits beside its close button, and expanded/collapsed desktop navigation and source-details placement remain functional. The Product Sales tabs and earlier Planning brief changes are retained.

Fresh shell checks pass at 320/390/768/1024/1440px, covering matching colors, header edges/heights, mobile drawer closure, the desktop icon rail, all dashboard destinations and no sideways page overflow. Final desktop/phone/drawer previews were self-reviewed; frontend TypeScript, focused lint and CRLF-aware whitespace checks pass. No shared-cache build, commit/push or fresh signed-in analytical acceptance. [Evidence and recovery](../outputs/shell_alignment_20261124/README.md).

## Product Sales three-tab design restored — 24 November 2026

The user selected the saved three-view Product Sales design: Sales overview, Product explorer and Planning studies. It is now restored on `medshield/medshield_frontend_04` with the current Overview / Sales by Area Inter typography, 17px card headings, responsive title, 20px desktop / 16px phone insets and equal mobile header controls. Overview has four source-derived figures, Top 3/6 ranking, the full-population sales/name comparison and a review queue. Explorer keeps search, five-row paging, exact sales, ingredient/catalog/area evidence and full-cohort export. Planning studies has four summaries and closed supporting evidence. The gateway, analytical definitions, model decisions and existing Planning brief remain unchanged.

Fresh checks: 28 Product browser cases pass, including all eight analytical contracts and two evidence-policy cases; 36 Overview/Area/capstone cases pass; seven final filter/tab-state, Home/End and responsive-preview checks pass. Frontend TypeScript, focused lint and whitespace checks pass. Desktop/phone previews of all three views were self-reviewed. [Source identity, fixture previews, rollback and limits](../outputs/product_three_tab_20261124/README.md). No production build, commit/push, fresh authenticated analytical acceptance or publication approval.

## Frontend 04 adopted with the local UI fixes — 24 November 2026

The active local branch is `medshield/medshield_frontend_04`, tracking origin at `2dca05cbc5be45572ef49eb7935fe8a47bbb4b3a` (31 commits beyond `update_10`). The Planning brief redesign, Product Sales typography/spacing fixes and existing zero-file source-history fix are carried over as uncommitted changes. Incoming production files and both incoming status summaries are preserved. One documentation conflict was resolved by retaining both sets of notes; the original work remains in a byte backup and retained stash.

Fresh checks: 48 browser cases passed initially; three stale tests targeted a retired Overview summary / Seasonal plan tab and pass after being aligned to the current KPI strip and visible Medicine Outlook. All 31 scoped gateway tests, frontend/backend source types and focused lint pass; gateway health is 200. Desktop/phone fixture screenshots were self-reviewed. No shared-cache build, commit, push, deployment or fresh signed-in analytical acceptance. [Integration identity, recovery and evidence](../outputs/frontend04_integration_20261124/README.md).

## Product Sales typography and spacing aligned — 24 November 2026

Product Sales now follows the fixed Overview / Sales by Area type scale: shared Inter family, responsive page title, 17px card headings, 13px labels/body text, consistent navy/gray colors, 20px desktop card insets/gaps and 16px phone insets/gaps. Phone Filters and Exports have equal widths and 44px touch heights, with the export menu kept within the viewport. The current four sections, source status, analytical values, filters, detail controls and exports are retained; the filter explanation is shorter and compact expansion buttons identify their controlled panels.

Verification: the affected Product suite passes 13/13 Chromium fixtures after correcting title line spacing and legacy chart-font inheritance. A further five responsive cases pass after the phone-control alignment, covering 320/390/580/1024/1440px, expanded tables/studies, export-menu fit and computed comparison with Overview. The 34 reference/analytical cases passed in the broader run; its five original visual failures and subsequent fixes remain recorded. Frontend types and focused lint pass. Synthetic screenshots establish UI behavior, not fresh signed-in analytical acceptance. No production build while `next dev` runs. [Evidence and fixture previews](../outputs/product_sales_uniform_20261124/README.md).

## Planning brief aligned with Overview — 24 November 2026

The Overview Planning brief now uses the same white header, navy text, gray outlines, 17px section title, card spacing and responsive insets as the surrounding dashboard. A short purpose sentence explains the review task. One closed, keyboard-accessible "Details and simple example" section holds the definition, a clearly illustrative ₱100,000 × 40% = ₱40,000 example, exact category values, source/method notes and supporting sales/family details. The government readiness figure shows its existing lower–upper historical range, and the stock target identifies the assumed lead time and sales-value basis. Prepared dates, source periods, API calls and model/calculation inputs are retained. An incomplete category scenario now withholds its total instead of treating a missing value as zero; genuine zero remains visible.

Fresh verification: 24/24 Planning brief and Overview Chromium fixtures passed, followed by five clean-preview cases and the final print-source-note case. Checks cover 320/390/580/1024/1440px, alignment with the sales calendar, keyboard details, all/partial source failure, zero versus missing values, exact evidence, print behavior, filters and interval switching. Desktop/phone fixture screenshots were inspected; frontend TypeScript, focused lint and whitespace checks passed. Stale generated route types left by the branch switch were preserved locally and regenerated with `next typegen`; the active dev cache and original dev type references were retained. No production build, fresh signed-in analytical acceptance, warehouse/source/model change or purchase approval. [Preview, evidence and limitations](../outputs/planning_brief_redesign_20261124/README.md).

## Pinned Gold validation after zero-file cleanup — 24 November 2026

The local `medshield/update_10` gateway rejected fact history versions 4/5 (`VACUUM START` / `VACUUM END`, 23 November) even though the recorded cleanup selected zero files/bytes and deleted zero files. The reader now accepts only adjacent, completed zero-file pairs with explicit metrics, alongside the existing metadata operations. Unknown operations, incomplete evidence, file deletion and data/schema writes still fail closed. All analytical reads remain pinned to Delta 0 with unchanged receipt/key/eligibility/count/value checks; the retention-plan inspector preserves the cleanup evidence too.

Fresh read-only verification reproduces all 40,171 unique rows, 39,286 eligible rows, the original receipt/source-key hashes and ₱638,015,351.53 eligible net. The actual source, dashboard and summary readers pass; source histories remain unchanged at fact v5 / receipt v0. Local gateway health returns 200 and anonymous financial-dashboard access remains 401. All 27 focused source/preview/adapter/retention checks pass after correcting one new test's resealing fixture; backend source types and the changed maintenance script's types pass. Full script type checking still fails on the branch's retired contract-review/scope verification scripts. Signed-in UI verification stopped because Computer Use could not confidently determine the Windows browser URL. No warehouse write, fallback, source pin, publication approval or model change. [Evidence and limits](../outputs/source_history_recovery_20261124/README.md).

## Weather/disease follow-up and Medicine Outlook (decisions 033, 034) — 23 November 2026

- **Seasonal timing test** ([results](../outputs/preseason_procurement_test_20261123/README.md), pre-registered `6d49b80`, one run): infection-medicine sales Apr–Jun 1.16× (Holm p 0.44; vs chronic control Holm 0.066) and Jul–Oct 0.99× (p 0.54) of the rest of the year; both FAIL, 0 of 14 secondary. Decision 017 stands.
- **Exploratory charts** ([descriptive](../outputs/weather_disease_descriptive_20261123/README.md)): no rainy-season lift in infection medicines (antibiotics 0.82×, respiratory 0.74× within year); large orders drive monthly swings; vaccines & sera Jun–Sep is a lead only. Merged monthly dataset with `_lag1`/`_lag2` columns.
- **Decision 033:** new Disease & Weather Medicine Outlook targets territory medicine need, never MedShield sales. **Stage 1** ([results](../outputs/disease_outlook_stage1_20261123/README.md), pre-registered `c02f371`): dengue 1-month case forecast 27.5% WAPE vs 47.2% best simple rule (both years), but rain adds no skill (sign test p 0.29) → CASE_FORECAST_WITHOUT_WEATHER_SKILL; leptospirosis FAIL; typhoid secondary. **Step 2** protocol map v0 ([draft](../outputs/disease_outlook_20261123/README.md)): 12 regimens, all 10 generics found in catalogue v2 (ORS and zinc were sold); no clinical reviewer available.
- **Decision 034:** adviser approved SO1–SO5. RRL for the outlook: [30 sources](../outputs/paper_draft_20261112/rrl_medicine_outlook_20261123.md), to verify before citing.
- **Outlook live path (Steps 3–6):** [October 2026 outlook](../outputs/disease_outlook_20261123/README.md) (dengue mid 1,194 cases; leptospirosis 46 and typhoid 86 as calendar scenarios; protocol v0.1 source-checked, not clinically reviewed). Databricks table `reference_disease_medicine_outlook_3aa6f7a932a7c4a1_candidate` created (version 0, hash verified, live read OK); `GET /api/planning/disease-medicine-outlook` (4/4 tests; 503 with no substitutes); Medicine outlook panel in Planning › Seasonal plan (Playwright 2/2; surge spec 3/3). Full backend suite 722/725: the 2 failing tests (`fullModelReview`, `originalSo1` release fixture lacking decision-030 `sales_approval`) predate and do not touch this work. Frontend checked with tsc and eslint only; `npm run build` not run because `next dev` was running.

## Failed-test workarounds, pipeline value and planning amount — 23 November 2026

- The 14 failed register rows now name their replacement ("Instead: …"). Products › "Do new products last?" adds year-2 survival by months sold in the first 6 (P3 workaround). Forecast › "Getting ready for large orders" adds the Government large-order amount range (P1 size rule; offline parity 77.8% / 78.8%, served live from `normalized_area`).
- [Pipeline value and planning amount](../outputs/pipeline_value_planning_20261123/README.md) (pre-registered `e216e79`, retrospective, one run): a perfect large-order pipeline would cut lead-1 WAPE from 49.7% to 20.7%; timing alone gives 45.7%. Cost-based planning amounts: only the 90% level is calibrated (87.9%) and lowers pinball loss; lower levels fail. mean_6 stays the reference.
- Register adds XGBoost watchlist (P5, kept), the 90% planning amount (kept, scenario), global XGBoost forecast (benchmark, lost) and the perfect-pipeline bound (benchmark).

## Inventory Planning redesign — 23 November 2026

[Inventory Planning](ANALYTICS_TAB_OUTPUTS.md#presentation-and-downloads) opens on Stock review with interactive past-sales coverage. Medicine watchlist shows the searchable September replay and historical rule comparison. Seasonal plan pairs the selected calendar month with company-wide extra-stock estimates and the existing Scenario Builder handoff. The three views use the existing gateway contracts and candidate status. Eighteen focused Chromium fixture checks passed, including 390, 824 and 1440 px layouts, source unavailability, lead-time refresh, exports and scenario state retention. Frontend TypeScript and focused lint passed. Signed-in verification is recorded under Local DSS defense verification.

## Sales Forecasts workspace redesign — 23 November 2026

The [Sales Forecasts workspace](ANALYTICS_TAB_OUTPUTS.md#presentation-and-downloads) opens with the quarterly planning range. Monthly estimates and routine sales have dedicated Outlook views. Past accuracy separates the selected monthly evidence from the day-20 replay, which has a source-bearing CSV. Research opens with the searchable model register. All use the existing gateway contracts and publication labels. Signed-in Chromium checked the quarterly figures against the gateway and opened all six views at desktop or phone width. Focused browser fixtures covered filter and chart retention, exports, missing data, model navigation and keyboard access. Frontend type and focused lint checks passed.

Monthly estimates now leads with dated amounts and displays the selected method’s historical error, test period and a matched-month example beside the chart. The chart keeps missing months blank and separates recorded sales from unpublished estimates. Signed-in Chromium checked the July–September repeat-last-year error and the visible October gap at 1440 and 390 px. Forecast fixtures passed 21 checks, including model and window changes, chart positions, CSV parity and source failure.

## Receipt forecast adopted for activity planning (decision 031) — 23 November 2026

[Model redirect](../outputs/model_redirect_20261123/README.md): 23 model families on receipts, lines and pesos; none beat the simple averages on any target. [Receipt forecast](../outputs/receipt_forecast_20261123/README.md): October 2026 109.5 routine delivery receipts (80% range 83–140), Q4 2026 328.5 (278–378); backtest 14.0% / 10.0% error, ranges covered 81.8%. The receipts × value-per-receipt peso range failed (36.4% coverage); the registered quarterly peso range stays. View `workspace.medshield_warehouse.sales_routine_activity_v1` created and verified (107 months match). Paper §4.13 step 2b and recommendation 1 added. Sales Forecasts shows the signed-in order activity outlook within Quarterly outlook.

## Count-target study: delivery receipts 14.0% vs pesos 32.7% — 23 November 2026

Pre-registered [study](../outputs/count_target_20261123/README.md) (`131db9a`). Same six-month mean on the same 33 test months: routine delivery receipts per month 14.0% WAPE (bias −3.7%), routine lines 27.1%, routine pesos 32.7% (−20.0%). The receipts hypothesis is supported (97.5% interval of the difference −27.3 to −8.6 points, lower in both halves); lines are not significant. From 2024 to 2026, receipts rose 19% while value per receipt nearly tripled (₱20.6k → ₱57.3k): peso error comes from order size. Separate pandas code reproduces all three errors.

## Forecasting pipeline and Q4 2026 planning figures — 23 November 2026

[`outputs/forecast_pipeline_20261123`](../outputs/forecast_pipeline_20261123/README.md) applies previously tested rules. It reproduces the headline quarterly backtest scores (routine 72.7% coverage / 32.0% WAPE, total 72.7% / 35.8%). Figures from data through September 2026: October routine ₱7.45M (mean_6); Q4 routine point ₱22.35M and registered 80% range ₱15.61M–₱36.83M (2017-start calibration); Q4 all sales in the 2020-start pipeline variant ₱55.57M (₱26.65M–₱119.23M); large-order chance 66.7% a month, reserve ₱13.91M; October watchlist of 20 medicine families. Every figure carries its backtest bias (about −20% to −31%). External factors did not improve accuracy. These figures support planning within their stated limits. A byte-exact pre-028 catalog copy (`catalog_standardized_v2_pre028.csv`) lets five 21–22 November studies that pin the old catalog hash be rerun.

## Decision-grain study — 23 November 2026

Pre-registered [study](../outputs/decision_grain_20261123/README.md) (`1f21449`) of the error at the grain of each planning decision (routine sales, test 2024Q1–2026Q3). Reference errors: company rolling 3-month total 27.8% (the lowest recorded for a company-level figure), company quarter 32.0%, company month 32.7%, region × quarter 33.8%, buyer type × quarter 42.1%, ingredient × quarter 78.2%. All four challengers selected on 2022–2023 failed. Bias stays about −20% at every grain: choosing the grain lowers random error but not the 2024–2026 level shift. Separate pandas code reproduces two key figures to four decimals.

## Sales approved; contract wording removed; sales views — 23 November 2026

[Decision 030](DECISIONS.md#030-recorded-sales-approved-as-the-dashboards-sales-data-contract-wording-removed): pinned Gold v0 (40,171 lines, Jan 2017–Sep 2026, ₱638,015,351.53) is approved as the dashboard's sales data through a gateway record bound to its dataset and receipt. The live dashboard shows "Sales approved" and the scope line "All buyers · Jan 2017–Sep 2026", with no "contracts excluded" text (checked signed in). Databricks views `sales_v1`, `sales_area_v1` and `sales_generic_v1` match their sources exactly. Checks: backend approval and scope tests 15/15; frontend typecheck and lint clean; affected Playwright specs: the wording checks pass; 13 Overview, Products and UI-structure failures come from `main`'s newer Overview and Products changes (for example the heading is now "Sales overview"), not from this change.

## Area Prioritization tabs and simpler wording - 22 November 2026

Readability follow-up: tabs use a white strip with a navy selected state and blue keyboard focus; the coverage notice is pale blue. The summary header shares a row with filters on wide screens. Ranking and follow-ups have bordered sections at matching heights, with ranking bars distributed through the available space; Details is a separate bounded row. Phone/desktop state, exports and two-area boundaries are covered. Historical compact-layout evidence remains in the [follow-up turn record](../outputs/area_tabs_20261122/compact-boundaries-turn.md).

Implemented the user's accepted three-tab direction: Sales summary, Sales history and Seasonal context. The existing page/menu names are retained. Summary shows three amounts, visible confirmed-area coverage, a signed-sales ranking beside short follow-ups, and one closed Details disclosure; Advanced ranking settings stays optional and closed. History keeps interpreted-province shares distinct and labels all-history metric periods. Seasonal context keeps source dates and comparison denominators visible, with separate rainfall and disease charts; both disease series share one cases-per-100,000 scale. Tabs retain filters/live nodes and support arrow/Home/End navigation. Mobile stacks content without horizontal page overflow.

Fresh verification: 24/24 Chromium fixture cases, frontend TypeScript and focused ESLint passed; desktop/phone screenshots inspected. Missing/zero chart readings, source failure/recovery, native exports and unchanged 60/40 weighting behavior are covered. The production build compiled, passed its type phase and generated pages, then failed standalone packaging with Windows EPERM creating a Next Babel plugin directory. Full production packaging and signed-in live analytical acceptance remain unverified. No analytical source, calculation, mapping, model or publication approval changed. [Evidence and commands](../outputs/area_tabs_20261122/README.md).

## Final verification — 22 November 2026

After decisions 026–029, round 4 and the SO4 third test: gateway 733/733 (typecheck clean); Databricks current suite 310 run, 0 failed, 9 retired-scope tests skipped; historical Databricks suite 171/171; services 650 tests with the same 19 environment errors as earlier (missing `flask` and `pulp`, frozen-environment and existing-output guards); frontend lint clean; production build passed. Playwright, full run with e2e credentials and without `tournament-opening` (its capture file is absent): 372 passed, 77 failed, 10 skipped. The isolated-module harness error is fixed (`d1875aa`), and the scope-selector geometry test now checks the fixed label (`012b3c9`, passes). Remaining failures: 14 missing fixture files, 3 Python imports (`flask`), and about 59 assertions or timeouts, mostly live specs (navigation redesign, system-first, T09, step 3 accessibility, QA remediation), not compared with a pre-session baseline. Catalog v2 with decision-028 unit statuses is loaded in the warehouse (`ab485be`; 5,717 rows, view 40,171 rows, ₱638,015,351.53, pass). The two Overview tests noted earlier now pass (`0588672`).

## SO4 third test: occurrence × size stock target — 22 November 2026

Pre-registered [replay](../outputs/so4_occurrence_size_20261122/README.md) (`96c4af3`, exploratory; third SO4 test on the same months). OCC sets each ingredient's stock from an XGBoost sell-next-month probability and its recent selling-month sizes. At a 12-month shelf life it served 88.5% of routine demand vs 87.0% for the single policy, but held ₱19.68M (+56%) with 17.8% expired (vs 7.8%), so it **failed** on stock and expiry. Expiry was higher at every shelf life. The classifier was calibrated (32.4% predicted vs 30.5% observed; Brier 0.122 vs 0.130). The single policy reproduces both earlier tests exactly and stays the reference; OCC becomes the highest-service, highest-stock row in the SO4 trade-off table.

## Forecast by business category — 30 November 2026

[Decision 066](DECISIONS.md#066-routine-forecast-by-business-category-on-the-corrected-categories) and [report](../outputs/category_forecast_20261130/README.md): October 2026 routine forecast company ₱7.45M (Q4 ₱22.35M), all medical ₱6.30M (Q4 ₱18.91M), Medicines (Rx & OTC) ₱3.34M (Q4 ₱10.01M), each with a 2024–2026 backtest (31–34% WAPE, −13% to −20% bias) and an 80% range. Other categories are too irregular for a peso forecast. Medicine scope rerun: 74.3% of sales, October ₱5.42M.

## Gold v2 served — 30 November 2026

[Decision 065](DECISIONS.md#065-classification-release-v2-corrected-categories-stored-in-gold-and-served): corrected categories stored in Gold v2 (`…_catalog_ece3e324e4fadfef_itemized_v2`, PASS_CANDIDATE) and served by the gateway (`DATABRICKS_ITEMIZED_CLASSIFICATION=catalog_ece3e324e4fadfef`). Dashboard split Medical ₱603.46M / Non-Medical ₱31.93M / Unclassified ₱2.63M. Warehouse job on Gold v2 passed; manifest re-approved (watchlist 301/320 vs 229/320); segments and planning refreshed. Gateway 787/787.

## Business taxonomy v2 — 30 November 2026

[Decision 064](DECISIONS.md#064-all-products-kept-with-business-taxonomy-v2-and-corrected-categories-supersedes-063s-removal) supersedes decision 063's removal: all products stay in the warehouse with corrected categories (219 corrections from an item-by-item review) and business taxonomy v2. Medical ₱603.46M (94.6%), non-medical ₱31.93M, unclassified ₱2.57M. [Scope and categories](../outputs/core_scope_20261130/README.md). Job run 685908114537921 passed.

## Non-medical removed from the warehouse — 30 November 2026

[Decision 063](DECISIONS.md#063-non-medical-items-removed-from-the-analytical-warehouse): warehouse marts and the analysis view now hold medical scope only: 4,797 names, ₱604.17M (94.7%). 896 non-medical names (₱33.85M, many company purchases) are in the audit table `excluded_non_medical_products_v1`; 18 medical items kept by override. [List](../outputs/core_scope_20261130/README.md). The gateway-read views and dashboard still include them until the backend hand-over.

## Approved estimates and excluded-items list — 30 November 2026

[Decision 062](DECISIONS.md#062-approved-estimates-for-unpriced-delivery-lines-separate-from-recorded-sales): 191 unpriced lines get approved estimates (₱2,928,434) in `adj_unpriced_estimates_v1`, visible only in `vw_itemized_generic_adjusted_v1`; recorded sales unchanged. [Excluded items](../outputs/core_scope_20261130/README.md): 914 non-medical names (₱38.69M) listed by subcategory; 18 of them (₱4.84M) are medical and await the next classification release.

## Core medical view and brand round 2 — 30 November 2026

[Decision 061](DECISIONS.md#061-non-medical-items-excluded-from-the-core-analytical-view): `vw_itemized_core_medical_v1` excludes non-medical items (914 labels, ₱38.69M) from analysis without deleting them; core = ₱599.33M (93.94%). [Decision 060](DECISIONS.md#060-second-round-of-brand-identifications-top-45-lookup): 14 more generics proposed (awaiting verification), 3 category changes deferred to the next classification release. Client request for 112 possibly unpriced receipts prepared in `outputs/client_requests_20261130/` (not yet sent).

## Data-quality follow-ups — 30 November 2026

[Decision 059](DECISIONS.md#059-data-quality-follow-up-tables-in-the-warehouse): job task `dq_followups` builds `dq_unpriced_receipts_v1` (112 receipts, 220 lines, ₱0.93M at cost to confirm with the client), `dq_uom_inconsistent_products_v1` (215 products) and `dq_brand_lookup_v1` (805 labels, ₱23.63M; 45 cover half). Job run 945885360563462 passed all seven tasks.

## Equivalent-product groups — 30 November 2026

[Decision 058](DECISIONS.md#058-equivalent-product-groups-in-the-catalog-and-warehouse) and [report](../outputs/equivalent_products_20261130/README.md): 509 medicine labels in 291 equivalent-product groups (same generic, strength, form; brands kept), 102 with several labels selling, ₱113.66M. Warehouse table `dim_equivalent_product_v1`; job run 232839798915835 passed.

## Warehouse refresh job — 30 November 2026

[Decision 057](DECISIONS.md#057-warehouse-layer-rebuilt-by-one-databricks-job-on-gold-v1): Databricks job `medshield-warehouse-refresh` (1086024686425733) verifies Gold v1 and rebuilds the area and catalog references, `dim_product_v1`, `mart_business_category_monthly_v1` and `data_quality_checks_v1`; run 758035642541790 passed all six tasks. The area view SQL reads Gold v1. [Runbook](WAREHOUSE_RELOAD_RUNBOOK.md) rewritten around the job. Business-category shares in the mart: Medicines 59.40%, Hospital & surgical supplies 10.87%, Vaccines & biologics 10.79%.

## Release manifest — 29 November 2026

[Decision 054](DECISIONS.md#054-release-manifest-replaces-hardcoded-check-values): `release_manifest_v1` holds the expected values the gateway checks against (approved by Adrian; identical to the previous code pins). Catalog loader checks against live Gold; data-quality and product-planning windows derive from the data. Reload runbook step 6 is now `build.ts` (dry run, then `--approve`). Gateway 784+ tests pass; six dependent readers load live. Gold release identity stays a deliberate code pin.

## Data-quality checks — 29 November 2026

[Decision 053](DECISIONS.md#053-data-quality-checks-table-in-the-warehouse) and [report](../outputs/data_quality_20261129/README.md): `data_quality_checks_v1` (15 checks + 25 Gold rule codes): 7 pass, 3 warn, 5 info. 2023 lines without a selling price are mostly relabel/transfer pairs (₱2.35M net at transfer price; 55 lines ₱0.81M need the client); price outliers are unit-of-measure mixes. Contract summaries are absent from itemized Gold.

## Databricks Gold classification published to the local dashboard — 29 November 2026

Databricks run `352264592325790` applied the reviewed catalog in Silver and materialized Gold v1. Adrian approved dashboard publication in [Decision 055](DECISIONS.md#055-publish-reviewed-itemized-product-categories-from-gold-v1). The local gateway serves the verified Databricks warehouse copy for release `5df98130b9ec13ef`, and the area and generic views use the v1 categories. Gold retains 40,171 records, 39,286 technically eligible records and ₱638,015,351.53 eligible net. Classification changed on 3,606 records with exact parity across the other 34 columns. The manifest dry run reported zero differences, six dependent live readers passed, and the signed-in local dashboard reported the approved classification identity. Gold v0 remains available to frozen studies. See the [runbook and evidence](../databricks_updated_2/medshield_project/original_source_20261129/README.md).

## Classifications verified — 29 November 2026

[Decision 052](DECISIONS.md#052-client-side-verification-of-the-catalog-classifications): Adrian verified the decisions 043–046 classifications on the client side (1,190 catalog rows noted; 23 brand generics now `verified`). Catalog reloaded (view = Gold ₱638,015,351.53). No figure or pin changes; 812 unknown labels (₱16.5M) remain unresolved.

## Defense warehouse frozen — 29 November 2026

[Decision 056](DECISIONS.md#056-mindoro-and-bicol-are-confirmed-region-level-areas): MINDORO = MIMAROPA and BICOL = Region V as confirmed region-level areas; region known for 93.99% of sales, province 93.77%. The warehouse is frozen as git tag `defense-warehouse-20261129`; [WAREHOUSE_RELOAD_RUNBOOK.md](WAREHOUSE_RELOAD_RUNBOOK.md) gives the reload order (Gold and release pin → area SQL ×6 → catalog → ingredient segments → product planning → watchlist pins → verify). Classifications remain researcher-assigned (812 labels, ₱16.5M await client confirmation).

## Remaining fixes and build — 29 November 2026

Frontend production build passes (dev server stopped for the build, then restarted); dashboard-script binding check passes. Sales Analysis page title is now consistent when opened via `showPage` (base script title map). The base dashboard script shows proper-case area names (`displayAreaName`, decision 049). SO1 tests open Territory baseline on Sales by Area, where the area workspace moved it (`so1-panel` 5/5; the SO1 readability case passes). Still failing and not caused here: `dashboard-shell-alignment` ×3, `sales-growth-layout` ×1 and `sales-analysis-readability` ×3, from other sessions' uncommitted frontend work (they also fail with the committed `overrides.css`).

## Catalog categories everywhere — 29 November 2026

[Decision 050](DECISIONS.md#050-dashboard-product-categories-follow-the-reviewed-catalog): the dashboard category filter and breakdowns use the reviewed catalog (Medical 93.08%, Non-Medical 6.06%, Unclassified 0.85%; totals unchanged). crisp_semma and the forecast_pipeline watchlist refreshed; accuracy_round3 rerun saved as sensitivity (outcomes unchanged); decision_grain and bias_correction_round4 keep their single executions. STUDY_OVERVIEW notes the current split. Area names are proper case in the SO1 panel and delivery-area cards too. Checks: gateway 783/783 and build; frontend lint; Databricks project tests OK; compose OK. Not run: frontend production build (next dev running). Local `.venv-predictive` lacks flask/pulp and differs from the frozen package versions, so 14 `services/tests` errors are environmental. Pre-existing, not from this work: 4 `sales-analysis-readability` and 5 `so1-panel` Playwright tests fail because the SO1 tab is no longer rendered.

## Proper-case area names — 29 November 2026

[Decision 049](DECISIONS.md#049-proper-case-area-names-as-warehouse-data-quality): `area_name` added to `reference_area_classification_v2` and `vw_itemized_area_classified_v2` (all 22 labels, none in capitals; view = Gold). Delivery-area, area-ranking and catalog-area panels show it; exports keep recorded labels. Three Sales by Area Playwright tests that failed before this change are fixed (minus-sign format `-₱`, and the Seasonal context tab that now exists only without a separate Seasonality page, `00fff42`); area-readability 10/10.

## Product planning — 29 November 2026

[Decision 048](DECISIONS.md#048-product-planning-reduce-predict-forecast) and [study](../outputs/product_planning_20261129/README.md): Products → Planning studies shows reduce (633 keep labels = 85.7% of 24-month sales; 76 consolidate, 989 slow movers, 880 non-core, 3,045 dormant), predict (P5 rule: 27 of 127 class-A families likely to sell in Oct 2026) and forecast (14 steady ingredients, ₱411,231 routine; backtest 40.5% error, −0.5% bias, 87% inside range). [Decision 047](DECISIONS.md#047-pharma-area-label-is-quezon-province): PHARMA is Quezon; province known for 93.77% of sales, Quezon 80.55%. Gateway 783/783; Products specs 57/57.

## Product category panel — 29 November 2026

Products → Sales summary shows **Sales by product category** (`GET /api/sales/product-categories`, reconciled to Gold ₱638,015,351.53): Medicines 59.4%, Hospital & surgical supplies 10.9%, Vaccines & biologics 10.8%, Non-medical goods 6.0%, Vitamins & supplements 5.3%, Medical equipment 2.3%, IV fluids 2.2%, Antiseptics & infection control 1.5%, Unclassified 0.9%, others under 0.5%; subcategories open per category; year filter and CSV. These Gold shares supersede the raw-export estimates in decision 045. [Decision 046](DECISIONS.md#046-researcher-identification-of-top-unresolved-brands): 23 top unresolved brands identified from internal evidence (₱8.7M). The 7 Products Playwright failures found here are fixed: two real UI bugs (study-card buttons now align to the card bottom; rebuilding study cards keeps keyboard focus) and three stale assertions updated to intended designs (header date-range scope text and framed header card from `6ff72d1`; category filter between search and paging from `720f8fb`). Products specs 55/55.

## Warehouse dependants refreshed — 29 November 2026

After decisions 043–045: `vw_itemized_generic_v2` now carries `catalog_reporting_category`, `therapeutic_group`, `product_subcategory`, `business_category` and `business_subcategory`; `reference_area_classification_v2` writes MIMAROPA as `Region IV-B (MIMAROPA)`. [Ingredient segments](../outputs/ingredient_segments_20261120/README.md) rerun under the same rules SHA (255 ingredients, 76.0% of value, was 227 / 71.7%; C1 fail, C2 pass, C3 fail unchanged) and reloaded (table = live ₱182,746,608.40). Medicine watchlist pins updated: category SHA `311fa8d0…`, replay 300/320 vs 228/320 after decision 046 (was 301 vs 229), 1,145 eligible sellers (was 1,030). All six dependent gateway readers load live; gateway 779/779.

## Business categories — 29 November 2026

[Decision 045](DECISIONS.md#045-business-category-hierarchy-for-a-pharmaceutical-distributor): the catalog and `reference_generic_v2` gain `business_category` / `business_subcategory` (Medicines 65.1%, Hospital & surgical supplies 12.1%, Vitamins & supplements 6.2%, Vaccines & biologics 6.0%, Non-medical goods 3.8%, Medical equipment 2.6%, Antiseptics & infection control 1.8%, IV fluids 1.0%, others under 1%). Loaded 29 November 2026 (5,717 rows, view = Gold). [Area check](../outputs/area_quality_20261129/README.md): all 22 Gold area labels are mapped; raw typos (BATNGAS, HOPITAL, LEGASPI, …) occur only on excluded `#REF!` rows; on-screen area names now use proper names (Camarines Sur, etc.).

## Whole-catalog classification — 29 November 2026

[Decision 044](DECISIONS.md#044-whole-catalog-classification-atc-corrections-therapeutic-groups-and-subcategories): 368 systemic products that had eye/ear ATC codes are corrected, 363 medicines gain an ATC code, 122 labels change category, and the catalog gains `therapeutic_group` and `product_subcategory` columns. Counts: medicine 2,868, medical supply 1,464, non-medical 929, equipment 204, unclassified 252; 587 medicines still lack a therapeutic class; [brand_lookup_sheet.csv](../outputs/catalog_standardization_20261119/brand_lookup_sheet.csv) ranks the 835 unresolved labels (₱25.2M; top 29 = half, top 136 = 80%) for registry or client lookup. Loaded to `reference_generic_v2` 29 November 2026 (5,717 rows, view = Gold ₱638,015,351.53, 74.6% of net sales with an ATC; [receipt](../outputs/catalog_standardization_20261119/warehouse_receipt.json)). [Medicine scope rerun](../outputs/medicine_scope_20261121/README.md): medicines 72.9% of 2020–2026 sales; October routine medicine candidate ₱5.38M (was ₱4.90M), antiinfectives 48.7%, sensory organs 0.6% (was 14.9%); medicine total WAPE 32.3%, bias −18.6%.

## Unclassified medicines and vitamins promoted — 29 November 2026

[Decision 043](DECISIONS.md#043-unclassified-medicines-and-vitaminssupplements-promoted-to-medicine): 517 unclassified catalog labels become medicine (287 generic known, 110 strength/form, 120 vitamins/supplements). Catalog counts are now medicine 2,866, medical supply 1,388, non-medical 891, equipment 200 and unclassified 372. Non-product rows stay ignored (decision 029). Only `reporting_category` and `research_note` changed in `catalog_standardized_v2.csv`; the warehouse reference table is unchanged until `load_warehouse.ts` runs.

## No-product lines excluded; client requests closed — 22 November 2026

[Decision 029](DECISIONS.md#029-no-product-lines-excluded-permanently-units-stay-a-limitation-so4-stays-in-pesos): the 651 no-product lines (₱32.3M) are excluded permanently and request 1c is withdrawn, so no client request remains open. Units stay a limitation (approved estimates, 60.5% of drug value; non-drug separate) and SO4 stays in pesos. Noted, not fixed: two Overview Playwright tests fail (`overview-hero-layout.spec.ts` evidence toggle at line 104 and period ranking at line 128), most likely since the flat Overview redesign (`eee4281`).

## Billing-unit estimates approved — 22 November 2026

[Decision 028](DECISIONS.md#028-all-price-based-billing-unit-estimates-approved-for-analysis) approves every remaining price-based billing-unit estimate for analysis (1,813 catalog labels, previously working estimates). Every label with a determined unit is now approved (about 60.4% of value). Undetermined labels carry no pieces. Units remain estimates, not client-confirmed and not procurement quantities. Only `unit_status` changed in `catalog_standardized_v2.csv`. The warehouse reference table is unchanged until `load_warehouse.ts` runs.

## Accuracy round 4 and model jobs — 22 November 2026

Pre-registered [round 4](../outputs/bias_correction_round4_20261122/README.md) (`f8f796f`) tested bias corrections for the two near-misses on the 33 routine-PHP lead-1 months. Smeared log mean_6 scored 31.2% (bias −16.9%), ratio-corrected global XGBoost 30.1% (−15.2%) and Tweedie global XGBoost 45.3% (+2.1%), against mean_6 at 32.7%. All failed, so mean_6 stays the reference (decision 017). Separate pandas code reproduces REF and LOG_SM to four decimals. [Decision 027](DECISIONS.md#027-models-move-to-decision-support-jobs-mean_6-stays-the-forecast-reference) gives each model a decision-support job (range baseline, current-month estimate, sell-next-month classification and watchlist, readiness, description, ABC–XYZ, buffers) instead of next-month forecasting.

## Stock-preparation watchlist evaluation — 22 November 2026

The [offline test](../outputs/stock_watchlist_20261122/README.md) ranks eligible medicine families by activity over six months. At 10 review slots monthly it captured 301/320 sellers versus 229/320 for last-month activity. At 20 slots it captured 572/640 versus 472/640. Both compare 32 historical months ending September 2026. BUPIRIGHT Hospital ampoule WAPE independently reproduced the archived scores on six one-month and four three-month targets.

Prescriptive Planning includes a ten-family candidate watchlist replay for September 2026, ranked using sales through August. The gateway reads pinned itemized Gold and verifies the combined results against the pilot before returning the list. All ten families selected for September recorded a sale that month. This is historical review evidence. A current watchlist requires a newer reconciled basis, and operational replenishment requires separate approvals and verified inputs. The monthly routine mean_6 and quarterly planning range remain in Forecast for peso budgeting.

## Medicine-family forecast aggregation test — 22 November 2026

The [comparison](../outputs/family_forecast_comparison_20261122/README.md) applied 55 point-forecast settings to five medicine families and 14 component series. It compared direct forecasts with summed component forecasts on identical routine itemized peso actuals. Thirty-nine settings covered all 165 paired family-months. None passed the full historical rule for a winning grain. Mean-6 tied at 85.69% WAPE. Capped-history Theta had the lowest complete-case WAPE (77.81% direct, 79.05% rollup) with bias below −44% either way. The independent verifier reconciled 9,075 comparison cases. Zero cases satisfied the strict observed-component-history sensitivity; reported scores apply to the recorded-sales accounting target. Forecast reference and approvals remain unchanged.

## Whole-catalog alias review — 22 November 2026

The [offline crosswalk](../outputs/whole_catalog_alias_review_20261122/README.md) covers all 5,623 sold labels in Gold v0. It links 55 labels in 24 candidate groups, resulting in 5,592 provisional analysis keys. The separate queue flags 2,254 distinct labels in 902 overlapping sets for review. Independent reconstruction verifies all 21,662 monthly analysis cells against 39,286 source lines and ₱638,015,351.53 in signed sales. Exact sellable SKU count, billing-unit and publication approvals remain open.

## Same-brand presentation alias pilot — 22 November 2026

The [alias pilot](../outputs/presentation_alias_pilot_20261122/README.md) screened 13 medicine presentations and 29 raw labels. For routine recorded peso sales, the six-month forecast had 18 scorable linked-series cases versus zero using only the dominant pre-2024 label. The three-month comparison had four paired cases (50.53% pooled versus 51.89% dominant-label WAPE). Independent arithmetic verified 1,716 case records. This establishes a coverage gain. The paired sample is too small to establish an accuracy gain, and candidate aliases and pack units retain their separate review gates.

## Forecast preprocessing and association retest — 21 November 2026

The [retest](../outputs/pharma_retest_20261121/README.md) reconciles coverage and buyer totals and scores 188 method/scope settings on 33 held-out-in-time historical targets per scope. No challenger met the full rule. Routine medicine log mean-6 WAPE was 29.45% versus 31.94% raw, with −12.19% bias. Routine supply fixed-alpha smoothing was 63.13% versus 72.58%, with −7.45% bias. Alias sensitivity reproduced 204/297 medicine presentation-months. The mapped-month association screen returned 0 Holm-supported results across 120 estimable of 128 combinations. The evidence packet indexes all 36 earlier register entries and verifies 28 historical replay artifacts. Exact raw DII/RSI inputs and unseen outcomes remain unavailable. Decision 017 and forecast approval gates still apply.

## Contracts excluded at every layer — 21 November 2026

[Decision 026](DECISIONS.md#026-contracts-excluded-at-every-layer) supersedes decision 009's scope switch. Databricks Gold
drops contract lines (the receipt keeps only a count), the gateway accepts only `financial_scope=itemized` (contract
scopes return 410 `CONTRACTS_EXCLUDED`), and `/api/sales/contract-review` is removed. The dashboard scope dropdown and
the `/contract-review` page are replaced by a fixed "Itemized sales — contracts excluded" label. Existing remote
contract tables are kept but never read (option a). Dashboard totals are unchanged. Checks: gateway suite 712/713 (the
remaining test, the role matrix, timed out under parallel load and passes 21/21 serially); Databricks suite 310 run, 0
failed, 9 retired-scope tests skipped; lint clean. Playwright: affected specs pass except two Overview hero tests (evidence
toggle and period ranking) that do not touch scope and were not checked against HEAD.

## Medicine and medical-supply forecast pilot — 21 November 2026

The [retrospective pilot](../outputs/pharma_scope_pilot_20261121/README.md) compared five lead-one methods on 33 matched months per scope (routine and all-itemized medicines and medical supplies). Routine medicine WAPE was 31.94% for `mean_6` and 30.85% for the three-month mean. Routine supply WAPE was 72.58% for `mean_6` and 63.13% for exponential smoothing. All 16 challengers failed the full guard. Ten frozen recorded labels had 0/330 matched cases. A post-hoc alias sensitivity recovered 204/297 medicine presentation-months across eight groups, at 44.73% `mean_6` WAPE. The supply anchor has no mapped presentation. Python checks and independent Decimal reconstruction verify the category and shortlist outputs. The itemized coverage gap and 2026-09 cutoff limit interpretation. Decision 017 and the data, model, and procurement gates still apply.

## Client data limits confirmed — 21 November 2026

Adrian confirmed: (1) the 352 contract lines (₱118.3M) are additional sales but are under a non-disclosure agreement, so they stay excluded from all analysis and the 2024–2025 itemized coverage gap (about half of stated sales) is permanent; (2) September 2026 is the last month obtainable. Consequences: no forward test on unseen months is possible; the day-20 card remains a replay of past months; the mid-month and post-September requests are withdrawn. Only the question of where the 651 no-product lines' products are recorded stays open. Paper limitations 4 and 7, §4.6 and the register row are updated.

## Analysis by CRISP-DM and SEMMA — 21 November 2026

[`outputs/crisp_semma_analysis_20261121/run.py`](../outputs/crisp_semma_analysis_20261121/report.md) runs the analysis through the Chapter 3 methodology on pinned Gold v0 and catalog v2: business questions Q1–Q5, data understanding by year and quality checks, a data-preparation lineage (₱638.0M → 2020+ ₱513.6M → routine ₱284.5M / large ₱229.1M → medicines with generic and ATC), SEMMA Sample and Explore computed fresh, and Modify / Model / Assess read from the pre-registered studies with rules hashes checked. New finding from the Sample step: development and test have similar levels but opposite trends (−36.9% vs +86.2% a year), CV 0.52 vs 0.71 and large-order share 33.4% vs 52.3%, which explains why development-chosen settings fail on test. Explore: seasonal strength 0.39 (2020–2023) and 0.11 (2020–2026). Separate pandas code reproduces the partition, concentration and lineage figures. The dashboard methodology card added earlier today was removed at Adrian's request (`9de8cb8`). Paper §4.1 updated.

## Transformation round 2 — 21 November 2026

Pre-registered [round](../outputs/transformation_round2_20261121/README.md) (`241aa6a`) of transformations not tried before: Box-Cox, STL seasonal adjustment, quantity × price and hierarchical reconciliation over 13 ATC groups. None passed (33.4%, 49.0%, 32.7%, 33.8% vs mean_6 32.7%); seasonal adjustment was significantly worse. The selected quantity × price setting was algebraically identical to mean_6, a design flaw disclosed in the README. Its data audit found no negative routine months and 1.7% return rows; routine sales fell 45% in 2024 and rose 108% in 2025, which the 6 November reconciliation attributes largely to recording (itemized rows held 48.5% / 47.7% of stated sales in 2024 / 2025 vs 98.5% in 2026). The data issue is coverage, not scale; client request A2 covers it. Separate code reproduces three cells. Paper §4.3.1 updated.

## Day-20 month-end estimate on the Forecast page — 21 November 2026

The day-20 estimate that passed in [accuracy round 2](../outputs/accuracy_round2_20261111/README.md) is now a Forecast card (`frontend/services/api/month-end-estimate-panel.ts`) served by `GET /api/forecast/month-end-estimate` (`backend/src/monthEndEstimate.ts`). The gateway recomputes the 33-month evaluation from pinned Gold v0 on every read and fails closed unless it reproduces 28.75% vs 41.80% WAPE; it did on live data. Pinned Gold ends at 2026-09, so the card shows a waiting state for the current month plus 12 replayed months (30.3% vs 37.0% for mean_6; single months −58.8% to +57.2%). A live estimate appears only when current-month sales through day 20 reach the warehouse, which needs timely entry and a serving source beyond pinned Gold v0. Checks: 7 unit tests, full gateway suite 741/741, 4 Playwright cases (including 390 px), lint and types clean. Retrospective candidate; `forecast_approved` is false.

## Multi-scale benchmark — 21 November 2026

Pre-registered [benchmark](../outputs/multiscale_benchmark_20261121/README.md) (`7484a43`) of 23 model families (naive to Prophet, per-series and pooled random forest, gradient boosting, XGBoost and LightGBM) at five scales, from the company quarterly total to the 50 largest ingredients. No challenger passed at any scale; simple methods ranked first everywhere, machine learning in the lower half. mean_6 accuracy falls from 32.7% (company routine) to 53.9% (drug group) and 86.2% (ingredient). The ingredient six-month median cut absolute error significantly (80.2%) but under-forecast by 40.7% and failed. Separate code reproduces seven cells to four decimals. mean_6 stays the reference; paper §4.3.1 has a new paragraph and Table 4.3c.

## Preprocessing and scale round — 21 November 2026

Pre-registered [round](../outputs/preprocessing_round_20261121/README.md) (`72bc664`): log, PSA medicines price index, outlier capping and working-day preprocessing for mean_6, Theta, Ridge and the global XGBoost model, selected on 2022–2023 development months and tested once on the 33 routine months. All selected challengers failed (Theta inflation-adjusted 33.5%, Ridge log 39.6%, global squared-error 92.5% with +58% bias, against mean_6 32.7%). A log transform gives the lowest test errors (30.7% / 30.3%) but is worse in development; it shifts bias upward by about 6–9 points (helps in growth, hurts in decline). Separate code reproduces the key cells. mean_6 stays the reference; paper §4.3.1 is updated.

## Accuracy round 3 — 21 November 2026

Pre-registered [round](../outputs/accuracy_round3_20261121/README.md) (`17fcac6`) of approaches not tried before, on the same 33 routine-PHP lead-1 months: an equal-weight ensemble 35.7%, method per ingredient pattern 38.9% and a global XGBoost model across ingredients 46.2% WAPE, against mean_6 at 32.7%. All failed the Bonferroni-adjusted win rule. The global model was more accurate per ingredient (85.2% vs 94.1%), but its median objective under-forecast the summed total (bias −40.8%). The reference and ingredient baseline reproduce from separate code. mean_6 stays the reference; paper §4.3.1 is updated. The search among sales-only methods is closed; only advance order data can address large orders and growth.

## SO4 second test: routine-stock policy and XGBoost buffer — 21 November 2026

Sequential pre-registered [replay](../outputs/so4_hybrid_xgb_20261121/README.md) (`6897be1`, exploratory; designed after the first SO4 test failed). At a 12-month shelf life: the routine-stock policy (buffer for every ingredient, large orders bought to order) served 76.1% of routine demand vs 87.0% for the single policy and **failed** the service rule (stock −47%). An XGBoost 95% quantile buffer (XGBoost 3.4.1, retrained each December on past data) served 88.3%, was calibrated (94.4% coverage) and **failed** on stock (₱14.93M, +19% vs single) and expiry (14.8%). The single policy reproduced the first test exactly; a separately written calculation, including its own stock targets, matches HYBRID to four decimals. The single policy stays the reference; paper §4.11.5 now gives a five-policy stock–service–expiry trade-off table. A 90th-percentile large-order cash reserve covered 78.4% of months (descriptive). The decision brief is updated; Adrian's decision is still unrecorded.

## SO4 segment stock policy, expiry exposure and billing units — 21 November 2026

Pre-registered [replay](../outputs/so4_segment_policy_20261121/README.md) (`9fbf32f`, rules SHA `a6308adc…`) of 246 medicine ingredients, Jan 2022–Sep 2026, monthly review, 14-day lead time, first-expiry-first-out, lost sales. The segment policy (decision 024 readings; large orders supplied to order) **failed** the service rule: routine fill 68.5% vs 87.0% for the single policy (limit 2 points), with 61% less stock (₱4.96M vs ₱12.58M) and less expiry (4.1% vs 7.8% at a 12-month shelf life). Post hoc, the loss sits in intermittent/lumpy ingredients without safety stock (52% vs 85%). First calculated expiry exposure: the single policy expires 18.6/7.8/4.7/2.7/1.4% of stock received at 6/12/18/24/36 months of shelf life (about ₱3.6M a year at sales value at 12 months), and only 47% of large-order value is served from its stock. 58.3% of the September 2026 prescription value converts to billing units on an approved/accepted basis; co-amoxiclav 500/125 mg is flagged as implausible (₱886 per piece). A separately written simulator matches to four decimals. The single policy stays the reference; a hybrid needs its own pre-registration. Paper §4.11.5 is added. A [decision brief](../outputs/so4_segment_policy_20261121/decision_brief_2026_09.md) awaits Adrian's recorded decision. The `planning_decisions` Supabase migration is not applied, so in-app recording is unavailable.

## Warehouse documentation, refresh runbook and late-November studies — 21 November 2026

**System.** `DATABASE.md` and `API.md` now document every analytical object and route added 17–21 November (area v1/v2, catalog v2 with standard products and units, segments, decomposition payload, external `ext_*` tables; quarterly-range, area-classification, active-ingredients, decomposition and early-warning routes; the shared read cache `GATEWAY_READ_CACHE_TTL_MS`). The new [refresh runbook](NEW_MONTH_REFRESH_RUNBOOK.md) maps each dashboard card to its route, warehouse object and build script, and lists the ordered steps when a new Gold release lands; pinned outputs fail closed until rebuilt. The hand-applied catalog steps are now scripted (`finalize_catalog.py`); re-running the full catalog chain reproduces the committed files exactly. Scripts, SQL and the runbook are mirrored to `/Workspace/medshield/medshield_project/analytics_20261121/` (25 files, receipt in `outputs/analytics_workspace_sync_20261121/`).

**Studies (all pre-registered, retrospective).** History window: fixed-start averages lose (49–54% routine WAPE vs mean_6 32.7%), 3–9-month windows tie, Holt-Winters 40.6–47.1%. Untested models: TimesFM 36.5%, Chronos 38.1%, ensemble 38.1%, DeepAR-style LSTM 39.1%, hierarchical 53.5%, pooled LightGBM 56.5%, N-BEATS-style 63.3% — none beats mean_6; monthly conformal ranges pass (81.8% / 84.8%). PhilGEPS (15 quarterly exports, 2,512 Quezon medicine line items): awards do not lead large government deliveries (30 months, Holm p 0.09 same month); a bid-publication one-month signal is a candidate only; bid-augmented forecast, procurement calendar and opportunity list give no gain; MedShield ≈ 5% of Quezon public medicine award value; box sizes could be checked from public prices only for rabies vaccine (direction supported). Decision 025 accepts price-based box sizes for ten products (46.8% of value now has usable units). mean_6 and the quarterly range remain the forecast outputs.

## Quarterly range as the Forecast headline — 20 November 2026

The Forecast page now opens with "Next quarter's sales: a planning range" (`GET /api/sales/quarterly-range`, [backend/src/quarterlyRange.ts](../backend/src/quarterlyRange.ts)). The gateway recomputes the pre-registered quarterly method (forecast_alternatives part B, rules SHA `a0464609…`) live from pinned itemized Gold and fails closed unless the backtest reproduces the registered result: 8 of 11 quarters inside the 80% range (72.7%), quarterly WAPE 32.0% routine / 35.8% total. Oct–Dec 2026: all sales ₱31.7–113.2M (forecast ₱55.6M), routine ₱15.6–36.8M (₱22.3M); monthly reference (mean_6, routine) ₱7.4M. Candidate planning range, not a procurement quantity; mean_6 stays the monthly reference. Trust tiers and the segment-to-policy reading were already delivered by the ingredient segments card (decision 024). Tests: `quarterlyRange.test.ts` (2) and live `e2e/quarterly-range-live.spec.ts` (values match the gateway, 390 px fits; screenshots in `outputs/quarterly_range_20261120/`).

## Ingredient demand segments and analytics improvement plan — 20 November 2026

Pre-registered [ingredient segment study](../outputs/ingredient_segments_20261120/README.md) (rules SHA `769d5506aff8…`, one execution) on catalog v2 generics (71.7% of Oct 2022–Sep 2026 value, 227 ingredients; W1 Oct 2022–Sep 2024 → W2 Oct 2024–Sep 2026). C2 **passes**: Syntetos–Boylan demand pattern kept for 79.1% of value (labels 58.6%). C1 **fails**: 55.7% of W2 A-class value was A in W1 (rule 70%; labels 13.0%). C3 **fails** strict order: mean_6 WAPE smooth 50.4%, erratic 88.5%, intermittent 119.0%, lumpy 114.2%. A-class large-order-led ingredients hold ~54% of W2 medicine value. Independent pandas recomputation reproduces C1–C3. Candidate evidence; mean_6, stock rules and approvals unchanged.

The [four-branch improvement plan](../outputs/analytics_improvement_plan_20261120/PLAN.md) proposes no new sales-only forecast models; it prioritizes ingredient grain, routine/large-order split, quarterly ranges and trust tiers, a segment-to-policy matrix, three pre-registered studies (143-product PVM, level-shift monitor, unit challenger) and warehouse/gateway/card work for segments. Applied the same day (decision 024): warehouse tables `reference_ingredient_segment_v1`/`_checks_v1` (receipt: W2 net equals the live view, ₱172,922,410.10), gateway `GET /api/sales/ingredient-segments` (fails closed on mismatch) and a Products card "How to plan each active ingredient". The catalog v2 loader dropped the apostrophe from 200 labels (Spark reads `'a''b'` as `ab`); it was fixed and reloaded (generic share 74.0% → 74.7%, ATC 60.4% → 61.0%). Checks: 730/730 gateway tests (5 new), backend and frontend types, focused lint, 3 new Playwright cases plus area-classification regression, CSV-binding check, live module read against the warehouse, anonymous 401 on the running gateway. Signed-in browser view not checked. G1 (price–volume) is partly covered by the parallel `decomposition_20261120` study. Other plan items remain proposals.

## Area label meanings, catalog v2 and demand by active ingredient — 20 November 2026

Decision 022: ADMIN, EQUIPMENT, SUPPLIES, PHARMA, EAST and EASTERN are classified by meaning in `reference_area_classification_v2` / `vw_itemized_area_classified_v2` (SQL uploaded to `/Workspace/medshield/medshield_project/`); the area card reads v2. Catalog v2 (`reference_generic_v2` / `vw_itemized_generic_v2`, workbook `MedShield Sales Catalog Review 2017-2026 v2.xlsx`) standardizes INN, strength, form and WHO ATC: 74.0% of eligible net has a generic (was 65.1%), 60.4% an ATC class; 312 ingredients. Billed unit is estimated from price and not verified. New gateway route `GET /api/sales/active-ingredients` and a Products card rank the top 15 ingredients; products with an unresolved generic and non-drug items are excluded and shown as an excluded share (26.0%). Candidates, not client-confirmed. Tests: `activeIngredientDemand.test.ts` and `areaClassification.test.ts` pass; backend and frontend type-checks clean; the card was not opened in a browser.

## Historical forecast synthesis finalized — 19 November 2026

[Final comparison](../outputs/historical_model_closeout_20261119_7a5ab6d6/README.md) is in Forecast → Research → Historical model comparison and largest misses. Nine methods share33 routine-PHP one-month targets; all settings, monthly errors and five ranked misses with signed buyer/product contributions are inspectable/exportable. Ridge31.7942% versus mean_632.6732% WAPE remains exploratory and fails full guards; weighted averaging remains the overall development choice and mean_6 the reference. Five misses explain56.8136% of reference absolute error. October is unavailable per Adrian; no new accepted month or synthetic actual.

New immutable Delta0 research candidate passes prepare/apply/separate readback and107 current Gold controls.867 independent source/Decimal assertions,22 gateway/HTTP tests,15 browser fixtures and final3-case screenshot/export rerun pass; types and focused lint pass. Signed-in live/real-role UI and formatted manuscript review were not repeated. Working Chapter4§4.0.28 and Chapter5§5.0.3/§5.2/evidence E64 now match. Existing36-entry review, source facts, serving pointer, model choices, frozen gates and approvals are unchanged.

## Dependency and rollback QA remediation — 19 November 2026

[Targeted remediation](../outputs/qa_remediation_20261119_dab64545/README.md) updates the gateway to `body-parser` 1.20.9 and frontend TypeScript ESLint 8.73.0/nested `minimatch` 11.0.9. Both complete dependency audits now report zero vulnerabilities. The earlier `picomatch` high advisory was withdrawn upstream, not patched locally. Package manifests, runtime analytical contracts, source/model pointers and scores are unchanged.

Rollback readiness now uses a 30-second monotonic deadline, bounded health requests and early spawn/exit diagnostics; its auth/source/no-write/rollback assertions remain intact. Three consecutive rehearsals, compressed-body gateway checks, lint and types pass; the packet owns the final full-suite receipt. The local dev gateway reloaded and passes health/anonymous-denial probes. Standalone packaging, hosted rollout and signed-in Gold/real-role acceptance remain outside this repair and unverified.

## October sales unavailable — 19 November 2026

Adrian reports that October2026 sales can no longer be obtained, superseding the earlier statement that they were obtainable. This is a user-reported availability constraint, not a new source extraction. Retained analytical history continues to end September2026; October must not be entered as zero, estimated actuals or an accepted validation month. Complete existing historical comparisons with their exploratory labels and uncertainty; mean_6 remains reference and Ridge remains a research candidate. Later untouched-month acceptance is unavailable with the current inputs; preserve frozen retest requirements rather than claiming historical retuning satisfies them. No model, score, runtime source or approval changed.

## Available-data sales-only adaptation tests — 18 November 2026

Executed a [bounded nine-setting/four-family comparison](../outputs/sales_only_improvement_20261118_2f24b69e/README.md) using the retained routine-PHP Gold capture, same24 development and33 assessment targets. Development-selected settings yield assessment WAPE: recent-weighted mean **32.5446%**, nonseasonal fixed-alpha smoothing **32.7971%**, residual-corrected mean **35.8556%**, and local-scale Ridge **31.7942%**, versus mean_6 **32.6732%**. Revised Ridge improves the earlier same-target reported **41.9798%**, but training/features changed. The overall development choice is the recent-weighted mean, not Ridge; all nine settings remain visible and no assessment-selected substitution occurred.

All four fail paired/bias/both-halves numerical guards. Ridge bias is−15.1562%; its90% paired error-difference interval crosses0 and first-half error is slightly worse. All513 candidate cases (including171 Ridge solves) and57 reference cases are available. Ten focused pre-fit tests,33,556 independent source/forecast/metric/selection/bootstrap/CSV assertions and the actual run-once guard pass. Local desktop/mobile comparison checks and visual review pass. This is exploratory already-inspected history; source capture is reused, no new accepted month, future accuracy, runtime source/model/pointer change or acceptance. Frozen R1/R4 and prior outputs are unchanged; mean_6 remains reference. Source entry vintages remain unverified. Model owner retains sealed settings and later untouched-data/model acceptance requirements.

## Broad local system QA — 18 November 2026

[Fresh QA packet](../outputs/system_qa_20261118_b3b8e8ee/README.md): 133 browser fixtures, 706 offline service/model tests and 310 canonical warehouse tests pass; types/lint/bindings and isolated production compilation pass. Gateway broad run is 714/715 with a scratch-startup failure; the isolated rollback retry passes. Preserve the first failure rather than claiming a green full run.

Dependency acceptance remains open: installed production `body-parser` 1.20.8 has a high-severity DoS advisory (fixed range starts 1.20.9); frontend audit reports 15 development dependency entries (9 high/6 moderate). Backend/Security owns parser remediation first. The temporary dependency-junction build omits 27 standalone traced files; deployable packaging and authenticated live/real-role/cloud acceptance were not checked. Active dirty worktree and concurrent commit are identified in the packet; no product/cloud/model change or approval occurred.

## Populated historical SARIMA input — 18 November 2026

Delivered a [one-sheet SARIMA sales-history workbook](../outputs/sarima_sales_input_20261118_bfb57b51/README.md) from the retained registered comparison input: **117** calendar months, January2017–September2026, **104** recorded routine-PHP values and **13** missing months preserved as blanks. SARIMA needs sales history; the advance-order log remains a separate requirement only for an order-informed challenger. No order amounts, availability dates, confirmations or receipts were inferred from deliveries.

All117 calendar/date/status/stage rows and104 saved values reconcile to the payload; independent original-CSV financial/coverage reconstruction and source hashes pass, with saved-value tolerance₱0.000001. Zero-versus-blank recalculation and formula scan pass; start, assessment-boundary and end views visually reviewed. The original order workbook hash is unchanged. Native Excel interaction is unverified. This is an offline readable export, not a fresh extraction, model refit, byte-exact training reproduction, lower WAPE, runtime fallback or activation. Use the original registered packet/runner for exact numerical reproduction; mean_6 remains reference.

## Forecast source review and dated order intake — 18 November 2026

Prepared a [two-sheet review workbook and empty canonical order CSV](../outputs/forecast_review_20261118_302c48f2/README.md) from the retained five-miss diagnosis. Five comparisons and all 33 assessment cases reconcile; 20 source-review responses remain unanswered and no real order records or operator receipt were supplied. The order log preserves anonymous event/revision IDs, documented availability, capture time, planned month, compatible net PHP, source evidence and cancellation/reschedule history. Company itemized scope must not be assumed routine-only scope.

**Subsequent user clarification:** Adrian confirms genuine sales, correct delivery month and consistent export coverage in response to the four general review questions. Documented advance knowledge is **unknown**. Retain the spikes and treat demand variability as the working explanation rather than proposing unsupported data corrections. The [attributed response](../outputs/forecast_review_20261118_302c48f2/user-confirmation.json) is a user statement, not an independent month-level source audit or order-availability archive; the original workbook remains an unchanged blank template. Sustained growth and predictive order access are not established. No WAPE change or new model fit follows from the clarification.

**Requested technical sign-off:** the [order-log structure](../outputs/forecast_review_20261118_302c48f2/technical-review.json) is ready for prospective capture within its 20 reserved rows. All 28 independent saved-file/cutoff checks passed again; no saved order entries exist. Sign-off covers the template only. Source attestation, complete compatible archives/operator receipt, model eligibility and business publication remain unapproved. No workbook edit or model activation occurred.

31 artifact-engine workflow/arithmetic checks and 28 independent saved-XLSX/decimal/canonical-cutoff checks pass; both sheets were visually reviewed. Native Excel interaction is unverified. This reused historical capture, not a fresh warehouse extraction or Sales confirmation. Mean_6 WAPE stays **32.6732%**. Source steward/Sales completes permitted timing/coverage replies and prospective archives; analyst verifies normalization, receipt and compatible scope before registering an order-aware challenger. No source/runtime/model change, new fit, new-month validation or publication approval.

## Calendar-only SARIMAX challenger — 18 November 2026

Executed one pre-frozen SARIMAX(0,1,1)(0,1,1,12) with a known-in-advance Monday–Friday calendar-weekday-count regressor, plus a same-specification no-X control. Same33 routine-PHP one-month assessment targets (2024-01–2026-09): SARIMAX WAPE **37.6467%**, mean_6 **32.6732%**, fresh no-X control **38.3366%**; SARIMAX bias **−14.0847%**, wins16/33. The90% paired absolute-error-difference interval crosses0, bias and both-halves guards fail. All57 candidate and57 control fits are available;23/24 starting-parameter UserWarnings retained. Calendar weekdays are a proxy, not verified operating days, advance orders or disease/weather inputs. This tests one calendar specification; order-aware SARIMAX remains untested without verified dated snapshots.

Fresh read-only Gold capture,13 focused tests,1,852 current-experiment source/feature/metric/bootstrap/CSV and stored-parameter filtering assertions, script types and run-once refusal pass. Prior no-X forecasts are not cent-identical: older CSV/fresh Gold inputs differ at most₱0.000000004; maximum forecast drift₱1,173.75. Two fixed no-X diagnostic replays at the worst origin reproduce each respective stored forecast. Initial frozen-verifier equality failure is preserved; separate verifier reports the drift without changing candidate/guards. [Full result, warnings, numerical erratum, chart and CSV](../outputs/sarimax_challenger_20261118/README.md). No improvement/promotion, prospective result, source-fact/active-pointer or runtime/dashboard change. Working Chapter4§4.0.27 added; formal acceptance unchanged.

## Additional Theta challenger and order-input feasibility — 18 November 2026

Executed one pre-frozen non-seasonal Theta specification (θ=2, OLS+SES, no seasonal adjustment/search) on the same routine-PHP one-month targets and mean_6 references. All 57 fits available, zero warnings. On 33 January 2024–September 2026 assessment targets, Theta WAPE **33.3752%** versus mean_6 **32.6732%**; bias **−16.7174%** versus **−20.0268%**. Theta wins 17/33 months, but the 90% paired mean absolute-error-difference interval spans **−₱155,134.30 to +₱185,914.80** and both-halves/bias guards fail. Numerical guard not met; no lower WAPE or promotion. Theta uses the latest contiguous calendar run from January 2020, rather than compressing earlier gaps.

Fresh read-only Gold identity/history reconciles with earlier routine evidence. Scoped repository/warehouse metadata checks find no verified issue-time order archive: advance-event CSV is header-only and the matching contract table contains delivered financial outcomes, not advance snapshots. No order-aware regression fitted or confidential product details requested. Eight focused tests, 1,016 independent Decimal/source/origin/metric/bootstrap/CSV checks, script types and the actual run-once guard pass. [Frozen experiment, chart, CSV and feasibility](../outputs/theta_challenger_20261118/README.md). Offline result only; existing dashboard/API register, active pointers, source facts and approvals unchanged. Working Chapter 4 section 4.0.26 updated; zero new accepted months, prospective confirmation remains 0/12.

## Full model-register outputs and fresh backtests — 18 November 2026

Expanded the initial ten-method review to **all 36 Models tested entries**: 13 retained, 14 failed, five waiting and four benchmark groups. **Forecast → Research → Model results and test review** now supplies scoped findings, 27 meaningful charts, 14,322 exact evidence rows, CSVs, next actions and explicit fresh-test status. Every register row links to its review; SARIMA/seasonal detail links remain. Historical kept labels now read “Retained method” so they do not imply operational approval.

Executed **19 isolated historical rerun jobs**, original ABC development and both frozen XGBoost comparator refits, logistic/history comparison and all 15 PD3 interval cells. Original outputs are preserved. Fresh/original reconciliation passes **84,697** field assertions with no material differences; 14,312 payload source/lineage checks and 692 Python model/service tests pass. This does not establish a new winner or lower WAPE. DII/RSI raw reconstruction is unavailable from its Markdown-only retained evidence. Fresh Gold still ends September 2026; R1/R2/R4/R5 guards return 0/12 new months, and R3/R6 have no later targets to score.

The authenticated research-outcomes route now reads `model_review_v2` from a new immutable Delta0 candidate, verifies its hash/history and reconciles 107 Gold monthly controls. Prepare/apply/readback and separate verify pass; no source fact or active pointer changed. 32 focused gateway/HTTP tests and comparison/full-register fixture checks pass; signed-in full review, exports and layout evidence are retained in the [full packet](../outputs/all_models_20261118/README.md). Lint/types and isolated compilation pass; dependency-junction standalone packaging remains unverified. The original O4 registered T2 failure and later supplementary simulation remain distinct, and the old cohort does not validate current policy v2. No forecast/model/business/adviser/procurement approval or original-objective credit changed. The earlier ten-method section below records its initial delivery, not the current response size.

## Ten-method research comparisons and improvement review — 18 November 2026

Delivered **Forecast → Research → Tested methods and next steps**, with model-register links for all ten requested failed methods. Each retains its own population, metric, matched comparison, exact evidence/CSV, limitations and improvement dependencies. Split total, day-15, DII/RSI, category links, surge alerts, weather ranges, disruption, segment chance, product survival and readiness reserves are covered. No unlike-metric accuracy ranking or invented monthly predictions.

Improvement investigation preserves the final failed day-15 retry, identifies existing day-20/Government-range alternatives with their narrower timing/tasks, leaves R2 waiting for 12 unseen months, and records source/vintage/identity/local-exposure prerequisites elsewhere. Diarrhoeal raw statistical success remains visible but unusable because of trend confounding; zero-event Other is not a useful success claim. DII/RSI is documented exploratory evidence from a retained Markdown result, not a new raw-data recomputation. Disease/weather remain planning context under decision 017. Zero new fits or new accepted months; no lower WAPE demonstrated.

Authenticated fixed-scope `GET /api/sales/research-outcomes` verifies the new immutable Databricks candidate hash/Delta0 and all 107 original Gold monthly row/net controls. Staging and separate readback verification pass; runtime source failure returns 503 without substitute values. 522 source-field assertions, 17 gateway/HTTP cases, 24 fixture-browser cases and one signed-in live case pass. All ten exact tables and both CSV kinds reconcile live, with 1440/390px fit. Lint/types and isolated compilation pass; junction-related standalone tracing omissions leave deployment packaging unverified. [Protocol, evidence and full per-method next steps](../outputs/research_outcomes_20261118/README.md). Working Chapter 4 section 4.0.24 updated; no forecast activation, source-fact change, business/adviser approval, procurement authority or new objective credit.

## Sales-led product and pricelist logic — 18 November 2026

Implemented `sales_led_product_reference_v1` across catalog review, Sales Diagnostics, original-itemized forecast research and stock-policy contracts. Eligible sales-only products remain included. Stock policy v2 separately reports unmapped labels, applies first-recorded-history gates, calculates costs from matching live Gold rows, and does not infer physical order quantities from family references. Dashboard and CSV retain reference-only and coverage limitations.

Fresh read-only Gold verification for September 2026 yields **45** prescribed families, **45/45** cost-share arithmetic checks, **0** unmapped labels and **1,028** mapped families lacking the required prior-year/error history. The earlier 65-family implementation used different eligibility rules; its results do not validate this revision. All physical-order estimates remain null. 37 focused gateway tests, existing nine Planning fixture cases and two new desktop/mobile coverage/export cases pass; backend/frontend typechecks and scoped lint pass. No application build ran alongside the active development server.

No forecast fit, accuracy improvement, new PDF extraction, product-identity promotion, warehouse write or operational approval. Existing catalog references were reused as dated assumptions/reference context. Saved forecast-score checks remain unchanged; independent acceptance of the revised planning policy and exact product/unit evidence remain open. [Scope, commands and live source identity](../outputs/product_evidence_policy_20261118/README.md).

## Five routine-PHP underforecast diagnosis — 18 November 2026

Fresh read-only Gold aggregates reproduce the same 33-case mean_6 **32.6732% WAPE** and **−20.0268% normalized bias**. September 2025, July/September 2026, December 2025 and August 2026 carry **56.8136%** of absolute error. Buyer-label contributions reconcile: Government/Hospital increases explain essentially all net misses, with negative offsets elsewhere. The ≥₱500,000 document exclusion does not make the remaining target a verified steady-demand segment. Date concentration (September 13, 2025: 69.60%; December 31, 2025: 41.16% of routine value), document count/value changes and unreviewed 2026 source status localize the issue without proving order timing, demand growth or a source defect.

[Source-bound diagnosis, calculations and handoff](../outputs/routine_error_diagnosis_20261118/README.md): all signed contributions and monthly/day/provenance controls reconcile; 4,040 independent assertions and three focused tests pass. No source/runtime/model change or WAPE improvement was made. Latest captured month remains September 2026 (zero unseen months); no challenger was fitted. Source steward/Sales review permitted timing/coverage evidence; analyst/model owner needs issue-time eligible order information and later untouched months for a new order-aware challenger. Confidential contract product detail is not required or requested, existing itemized/contract overlap gates remain, and registered ETS/blend queues are unchanged.

## Seasonal-naive analytical comparison — 18 November 2026

Delivered **Forecast → Research → Seasonal-naive routine-sales comparison**, also reachable from **Past accuracy → Models tested → Seasonal naive → View comparison**. One chart compares actual routine itemized sales, last year's same calendar month and mean_6; matched errors/bias, coverage, largest misses, exact values and source-bearing CSV accompany development/assessment windows. The authenticated fixed-scope gateway computes arithmetic directly from validated Gold inputs; missing observations stay unavailable, and source failure returns 503 without substitute predictions. No new warehouse write or runtime training.

Same 33 lead-1 routine-PHP assessment months as SARIMA (2024-01–2026-09): seasonal naive **57.4494% WAPE**, **₱2,135,271.17 MAE**, **−24.9548% normalized bias**, wins **7/33**; mean_6 **32.6732% WAPE**, **₱1,214,393.29 MAE**. Development WAPE **51.1649%** versus **46.8337%**. All expected cases are available. This reproduces the prior study A scores and preserves the distinction from the older company-total 68.6%/49.7% figures. Failure of this benchmark does not prove all seasonality absent. [Evidence, protocol and actual checks](../outputs/seasonal_naive_comparison_20261118/README.md). Retrospective comparative output only; no model activation, future seasonal-forecast option, objective credit, business/adviser approval or procurement authority changed. Working Chapter 4 text is updated; formatted manuscript review remains separate.

## SARIMA analytical comparison and reliability check — 18 November 2026

Delivered **Forecast → Research → SARIMA routine-sales comparison**, also reachable from the SARIMA row's **View comparison** in Past accuracy. The fixed one-month-ahead routine itemized net-sales PHP comparison includes actual/SARIMA/mean_6 chart, development/assessment windows, errors and bias, coverage, largest misses, exact monthly values, fit warnings and source-bearing CSV. Authenticated `GET /api/sales/sarima-comparison` reads an immutable Delta0 candidate, verifies its hash and reconciles the origin history to current pinned Gold; unavailable/mismatched evidence returns 503 with no substitute predictions.

The original implementation's extreme development WAPE was reproduced: a reported-converged fit predicted about ₱1.0183 × 10¹⁸. One separately frozen safer specification (origin-local scaling, invertibility/stationarity enforcement, finite/convergence rejection) produced 57/57 available fits, with 24 starting-parameter warnings retained (23 development, one assessment). On the 33 January 2024–September 2026 assessment months, SARIMA WAPE **38.3353%** versus mean_6 **32.6732%**, MAE **₱1,424,840.27** versus **₱1,214,393.29**, normalized bias **−14.7346%**; wins in **11/33** months. Paired error-difference 90% bootstrap interval **₱32,396.68–₱482,632.51** remains above zero. No improvement/promotion gate passed. Earlier 35.9296% SARIMA results remain historical evidence from a different numerical specification.

[Reproduction, protocol, receipts and limitations](../outputs/sarima_comparison_20261118/README.md): independent Decimal/input/origin/metric/bootstrap checks; 5 Python, 12 gateway/HTTP, 8 fixture-browser and 1 signed-in live browser checks pass; lint/types and isolated production compilation pass. Live CSV reconciles all 33 rows to gateway/Gold; desktop/mobile screenshots reviewed. Temporary-junction standalone tracing warnings limit packaging claims. Working Chapter 4 text updated; formatted manuscript and human/model/business acceptance remain separate. mean_6 remains the reference; no new prospective accuracy or procurement authority.

## Customer-list join feasibility — 18 November 2026

The locally retained customer reference contains 136 distinct normalized account names across five supplied groups. A read-only scan of the ten original CSV exports (2017 through September 2026) finds no complete-cell normalized customer-name matches. The exports lack a verified billed-customer key; the sparse 2026 DOCTOR field is not one. Customer-level row/revenue coverage, inactive accounts and missing accounts are therefore unavailable, rather than zero sales. Source owner must supply a source-year/DR-to-customer crosswalk or customer-bearing transaction export before customer joins. This is offline feasibility evidence, not live Gold validation or mapping approval. Reproduction and aggregate receipt are retained in the ignored `data/medshield/client_reference/check_customer_links.py` and `customer_link_check_20261118.json`.

## Descriptive analytics: margin drivers, catalog, products by area, disease beside sales, summary-first layout — 17 November 2026

New authenticated gateway routes (no query parameters; each reconciles in-request to pinned original itemized Gold v0 and returns 503 with no substitute values): `GET /api/sales/margin-drivers` (exact mix/rate split of yearly gross-margin change by buyer label and product type, low-margin products, order regularity), `GET /api/sales/catalog-review`, `GET /api/sales/area-products` and `GET /api/sales/disease-sales`. Their sources are the isolated candidate schema `workspace.medshield_descriptive_20261117`, created from [descriptive_20261117.sql](../databricks_updated_2/medshield_project/descriptive_20261117.sql) and also uploaded to `/Workspace/medshield/medshield_project/`; [receipt](../outputs/descriptive_databricks_20261117/README.md): 8/8 checks, every object equals the fact total ₱638,015,351.53 (2017–September 2026).

Findings (candidate evidence, not business approval): gross margin fell in two steps, 2023 (−11.3 pts, mostly lower Government margins) and 2025 (−7.2 pts, mostly sales shifting from the Batangas and Quezon territories to Government and Hospital); January–September 2026 is 50.1%. The 2026 DOCTOR column is blank on 3,324 of 3,338 eligible lines, so prescriber analysis is not possible; no names are stored. DOH cases and sales of the matching product groups move together only weakly (r −0.13 to 0.30, 2021–2025), consistent with decision 017. The catalog holds 5,623 source labels (1,133 new in 2026; about 580 with a candidate therapeutic category).

Dashboard: [UX rule §5](../.agents/rules/ux-ui-design-rules.md) (summary first, plain and short, one owner per measure) is applied by [descriptive-summary-layout.ts](../frontend/services/api/descriptive-summary-layout.ts) to every runtime analytics card on Overview, Sales Diagnostics, Products and External context: status, a live finding sentence, up to four numbers and one chart stay visible; tables and notes sit in one closed Details disclosure. New cards: "Why margin fell", "Top products in each area", product catalog (numbers plus full-list CSV) and "Do disease outbreaks move sales?". Paper Chapter 4 gained the two-step margin timing (4.2.1) and §4.2.4.

Verification: backend 665 tests with 663 passing in a full parallel run; the two failures were gateway-spawning tests that timed out under load and passed serially (22/22). Frontend harness Playwright 43 passed, 1 skipped; lint and production builds pass; live signed-in check against Gold on all changed cards, which caught and fixed one wrong finding. Not run: the two `ui-simplification-audit` live specs. Area Prioritization now follows the same rule: its ranking table, recommended actions and the allocation line that the page summary already shows move into Details, its three existing disclosures stay in place, and declines read in pesos (₱2,784,651) instead of raw decimals; its harness and live specs pass (43 and 6).

## Prescriptive Planning Trade-Price (`TP`) Cost, Tiered Unit References, and Surge-to-Scenario Bridge — 17 November 2026

Implemented **WP1–WP3** across `outputs/prescriptive_unit_cost_reference_20261117/`, `backend/src/prescriptiveUnitReference.ts`, `backend/src/prescriptivePolicy.ts`, `frontend/services/api/prescriptive-policy-panel.ts`, `frontend/services/api/prescriptive-planning-runtime.ts`, and `frontend/services/api/surge-preparedness-panel.ts`:

- **WP1 (`Stock estimates` / `GET /api/sales/prescriptive-policy`):** Replaced the flat `0.4097` company-wide cost approximation with each A-class family's actual recorded acquisition-cost ratio (`SUM(acquisition_cost) / SUM(net_sales)` on margin-eligible rows across all `65 / 65` A-class families) to expose `order_up_to_cost_php` and `safety_stock_cost_php` at recorded Trade Price (`TP`), plus a **Tiered Pack / Unit Reference** column covering `61 / 65` families (`1` `confirmed_scope` for `BUPIRIGHT`, `6` `catalog_single_container` and `7` `catalog_multi_container` from the 2026 MedShield Price List, and `47` `historical_modal_cp` families; `4` remain `unresolved` peso-only).
- **WP2 (`Build a scenario` source-informed preset):** Added `#chipScenarioSource` (`Recorded Qty & trade price (candidate)`) inside `Try example inputs`, populating blank scenario inputs from 12-month (`2025-10` to `2026-09`) recorded `Qty`, median `TP/UNIT` (or 2026 Price-List `pack_cp`), and `assumed_units_per_pack` while preserving the 85-blank-field initial load guard and keeping `#planAcknowledged` unchecked until reviewed.
- **WP3 (`Outbreak and typhoon season` → `Build a scenario` bridge):** Added `#surgePrepApplyScenario` (`Use buffer in Scenario Builder`) in `#surgePrep` to switch to `Build a scenario` and apply the selected `+20% / +40% / +60%` seasonal buffer to candidate demand assumptions under Decision 017.
- **Verification:** `npm --prefix backend run build`, `npm --prefix frontend run lint`, `frontend` `tsc --noEmit`, 10 backend unit tests (`prescriptivePolicy.test.ts`, `planning-shortlist-reader.test.ts`, `planningGateway.test.ts`), and 19 Playwright E2E tests (`planning-workspace.spec.ts`, `newer-analysis-panels.spec.ts`, `prescriptive-planning.spec.ts`, `capstone-panels.spec.ts`) passed. `procurement_approved` remains `false`; target Supabase migration (`WP4`) and client unit-verification replies remain with their named owners.

## Surge preparedness, weather tests, readiness, model register and acceptance survey — 17 November 2026

Decision 017 records the logic: DOH/PAGASA/NASA POWER data **inform planning** (risk calendar, risk indicator, buffer
scenario) and do not drive forecasts. mean_6 stays the reference forecast.

- **Surge preparedness** (`outputs/surge_preparedness_20261117`): observed calendar (Jul–Nov main window); 0 of 8 alerts
  usable (the diarrhoeal pass is trend-confounded). Planning panel "Outbreak and typhoon season" reads the pinned table;
  live gateway values match the offline packet.
- **Weather prediction tests** (`outputs/weather_prediction_tests_20261117`), pre-registered: W1 weather-regime ranges
  66.1% coverage (rule 75–85%) and W2 typhoon delivery disruption p = 0.43. Both failed.
- **New prediction targets** (`outputs/new_prediction_targets_20261117`), pre-registered: government large-order range
  passed (77.8% / 78.8%); late-reorder flag passed (88% vs 7%, inflated by dormant labels; active areas 42% vs 7%,
  exploratory); segment chance, budget-cycle model and the survival model failed.
- **Benefit and sensitivity** (`outputs/benefit_sensitivity_20261117`), simulated: 15–52% less stock than a uniform
  months-of-cover rule at equal service.
- **Backtest replay** (`outputs/backtest_replay_20261117`): in tender months the day-20 estimate cut error from −62% to
  +11% (September 2025) and from −51% to +20% (July 2026).
- **Dashboard:** Forecast Outlook "Month-end estimate and tender readiness" (live: day-20 WAPE 30.3% vs 37.0% over the
  last 12 months; October 2026 government range up to ₱6.63M); Past accuracy "Models tested" (36 models); Data Source
  "Client feedback survey" (no responses yet); Overview printable "Management summary".
- **Objective table:** `docs/OBJECTIVE_EVALUATION_TABLE.md`.
- **Verification:** 678 gateway tests pass; 25 focused Playwright cases pass (new panels plus the Planning/Forecast
  workspace suites) with synthetic fixtures; frontend types and lint are clean. Not yet viewed in the running app with a
  real login; client survey responses, adviser approval and hosted checks remain open.

## Warehouse PSGC/contract helpers and offline routing/readiness modules — 17 November 2026

Added offline analytical modules (`horizon_routing.py`, `abc_cold_start_hybrid.py`,
`tender_snapshots.py`, `external_signal_readiness.py`) with unit tests under
`services/tests/`, warehouse helpers (`validate_psgc_codes`, `build_contract_facts`)
with unit tests in `databricks_updated_2/medshield_project/`, and bounded PSA
reference notes in `docs/DIAGNOSTIC_ANALYTICS.md`,
`docs/AREA_PRIORITIZATION_AND_BUYER_SECTOR_REFERENCE.md`, and
`docs/PAPER_REVISION_GUIDE.md`. Under decision 017, `mean_6` remains the
reference forecast and external signals inform planning only.

Fresh local verification on 17 November 2026:
- `python scripts/restore_test_fixtures.py`: `PASS_RETAINED_TEST_FIXTURES` (73 files, 63,226,167 bytes).
- `python -B -X utf8 -m unittest discover -s services/tests -v`: **686 tests passed** in 69.101 s.
- `python -B -X utf8 -m unittest discover -s databricks_updated/medshield_project/tests -v`: **171 tests passed** in 148.604 s.
- `python -B -X utf8 -m unittest discover -s databricks_updated_2/medshield_project/tests -v`: **309 tests passed** in 257.029 s.

No runtime source, active forecast selection, publication status, or approval gate changed.

## Forecast task simplification and Planning review ? 14 November 2026

Forecast now opens on **Outlook**, with **Past accuracy** and **Research** as
separate keyboard-accessible tasks. Outlook keeps the chart, dated estimates,
publication status and units together. Error metrics and supporting evaluation
tables belong to Past accuracy. Fixed company/regional/unit studies and disease
and weather research retain their independent controls in Research. Routine-sales
context and large-order readiness open on demand. The header leaves findings in
the selected task; shortcuts select their task before focusing the output.
Switching preserves controls, chart state, results and complete native exports.
The executable forecast script is identical to the preserved pre-change source.

The matched synthetic baseline shows 647 visible Forecast words before and 237
in the default Outlook after (63.4% fewer); desktop height changes from 2,325 to
1,294px. These are presentation measurements, not human comprehension evidence.
Planning's two tasks retain their previous word counts/heights in the same
fixture review, with no horizontal overflow at 1440/390px. Fresh production
captures also review both Planning tasks at 1440/824/390px. The scenario input
table retains its own horizontal scroll region; no new Planning behavior changed.

Fifty-one distinct focused UI/runtime cases pass across the selected runs:
38 hub/workspace/layout/panel/Planning/control cases and 13 forecast contracts.
Nine Forecast task/width automated accessibility observations pass in both the
synthetic harness and production artifact. Lint, TypeScript, generated-script
bindings and a separate current-source three-trial DOM workload pass. The old
2 November frozen-presentation performance comparison fails on changed labels,
links and readouts, including Overview differences already present in the saved
pre-change source; QA owns a separately aligned benchmark. No historical
performance improvement is claimed. The earlier Planning simulated-DOM capacity
mock limitation remains inherited, not rerun here.

A fresh isolated build passes. Standalone login, 11 assets, public logo and three
anonymous protected redirects pass. Two distinct production browser cases pass
across the main run and focused retry: the Forecast/Planning workspace check and
117-month API/chart/table/CSV parity. Forecast CSV is identical across task switches;
all 15 task/width layout captures fit, nine Forecast accessibility observations
have zero automated violations, and the workspace records no page errors. The
first parity attempt hit a local sign-in request connection reset; bounded GET
retries in the external routing harness resolved it. Sanitized failure evidence
is retained. Both owned frontend/gateway pairs exited; the existing test server
was preserved. These are request-routed local artifact checks with normal gateway
auth/CORS, not hosted or real-role-matrix acceptance.

Evidence and dirty-source snapshots remain outside Git in local temporary folders
`ms-forecast-tasks-c89f0615` and `ms-forecast-build-c89f0615`. Adrian owns readability
acceptance of both tasks; QA owns the legacy harness maintenance. Actual assistive
technology/native zoom and hosted release checks remain separate. No source,
model, publication, procurement approval or deployment changed.

## Planning task simplification — 14 November 2026

Planning now separates **Stock estimates** (default) from **Build a scenario**.
The header no longer repeats the scenario finding. Examples open on demand;
weighted controls and shared-cap unit labels appear only when applicable. Empty
result tiles are hidden until calculation. The existing calculations, input/draft
identity, candidate status, acknowledgement and complete native exports remain.

Fifty-one distinct focused browser cases pass across the selected groups,
including seven workspace cases, the real solver and six capacity cases. Frontend
types, lint, generated CSV bindings and draft validation (8 accepted / 87 rejected)
pass. The separate legacy `planning-capacity-contracts.cjs` simulated-DOM runner
fails because its mock lacks the renderer's `classList.toggle` support; the same
failure reproduces against the preserved pre-change source. That mock needs QA
maintenance; actual-browser capacity/solver checks pass.

The isolated production build and standalone login/11 assets/logo/three protected
redirect checks pass. Two distinct optimized browser cases pass across the full
run and focused retry: 117-month API/chart/table/CSV parity, and the task UI with
full stock-policy CSV unchanged from the prior baseline. Six task/width captures
at 1440, 824 and 390px have no page overflow; three scenario accessibility audits
have zero automated violations and the browser records no page errors. The first
task smoke targeted a now-hidden shared-unit field; the corrected test targets
the required demand input. Initial failure evidence is retained. Both runs stopped
their owned standalone/gateway processes; no existing service was replaced.
These use the documented frontend-only routing and temporary loopback gateway,
not a hosted environment. Human/actual-AT acceptance remains separate.

Evidence, dirty-source snapshots and screenshots are outside Git in local
temporary folders `ms-planning-simple-6a84208e` and
`ms-planning-build-6a84208e`. The task pilot is a presentation change, not an
analytical/model/source approval or demonstrated human comprehension improvement.

## Forecast control labels fit narrow layouts — 14 November 2026

Forecast scope controls now use a separate buyer row and four, two or one select
columns as space narrows. The delivered-unit option says "eligible only" while
retaining its source-unit meaning and existing eligibility checks. Before/after
live font and width measurements at 320, 390, 540, 824, 1024 and 1440px reproduce
the earlier clipping and then find no clipped current option labels or page
overflow. Fourteen focused fixtures pass, including a new regression at seven
widths. Lint, generated-script bindings and the isolated production build pass.
The executable forecast script is identical; calculations, selected values,
source contracts and exports are unchanged.

The final standalone login/assets/redirect checks and two production-artifact
browser cases also pass on this source (117-month API/chart/table/CSV parity,
nine headers, supporting details, Help keyboard behavior and full policy CSV).
The first browser attempt found the local gateway had stopped and failed with
connection refused. The passing retry used an owned temporary loopback gateway
without replacing another service. Both owned servers were stopped afterward.
The browser retains the documented frontend-only routing and temporary
local-network permission; this is local artifact evidence, not hosted acceptance.

The [dated audit follow-up](UI_QA_AUDIT_20261110.md#residual-review--14-november-2026)
reviews C3/C8/T3/T8/T10 as retained estimates and presentation tradeoffs, using
current source plus explicitly inherited measurements. It does not claim new
product-table geometry or human acceptance. Evidence is outside Git in the local
temporary folders `ms-ui-fit-3b3ab37d` and `ms-ui-fit-build-3b3ab37d`.

## Isolated frontend production build verified — 14 November 2026

The current frontend passes `next build --webpack` in a separate Windows
workspace with copied installed dependencies and an independent `.next` cache.
All 169 original application/configuration/asset files remain byte-identical;
the installed dependency lock also matches. Only approved browser-public build
settings were supplied in memory; environment files were not copied.

The assembled standalone package serves login, 11 linked static assets and a
public logo, and redirects three anonymous protected routes to login. Two
production-artifact browser checks pass: the 117-month native CSV reconciles to
live API/chart/table values and source identity, while all nine shared headers,
supporting disclosures, Help keyboard behavior, mobile fit and the full stock
policy CSV pass against the saved baseline.

The test browser routes frontend requests to the temporary artifact while
retaining the approved `localhost:3000` logical origin and unchanged gateway.
Its temporary context explicitly grants localhost local-network access. Earlier
login timeouts were traced to Chromium's loopback permission denial in this
routed setup; hostname/header hypotheses did not resolve them. Failed receipts
are retained and sanitized. No application auth, CORS or shared browser settings
changed. This is request-routed artifact verification, not natural new-origin,
hosted, real-role or human acceptance.

The owned standalone server was stopped; existing dev/gateway processes were
preserved. Logs, source/dependency hashes, build ID and cleanup receipts are in
the local temporary folder `ms-ui-prod-6ff0c4ff` (passing browser run `retry-3`).
No application source, model, source publication or deployment changed.

## Dashboard header and supporting details — 14 November 2026

The nine pages now share one header with a Help disclosure for the page guide,
interpretation and glossary. Evidence tags and limits remain visible. Forecast
leads with monthly validation; supporting sales tables and Area rainfall evidence
open on demand. Planning's stock-family table opens separately with ten-row
paging and a full-cohort CSV. Newer panels reuse the existing spacing tokens.
Lead-time changes clear old stock values immediately; Area reloads clear old RSI
rows before their replacement source is ready.

The 54 existing focused fixtures and five new panel fixtures pass, as do frontend
TypeScript, lint and generated CSV bindings. Fresh live before/after probes cover
nine pages at 390, 824, 1024 and 1440px with zero document overflow. All 12 standard
and nine newer-panel sample groups match exactly, including full stock-policy CSV.
At 1440px the Forecast chart starts at 622px instead of 1,731px; default page
heights fall from 2,727 to 1,957px (Forecast), 2,778 to 2,348px (Planning), and 1,959
to 1,524px (Area). These are presentation measurements, not changed analytics.
The panel sampler's initial console label incorrectly said ten groups; its JSON
contains nine, all independently compared.

Nine live regression cases have passing evidence across the full run and a
focused retry: 27 default-page accessibility observations, expanded Planning and
research/Help keyboard checks, browser-simulated 503/network failure recovery,
27 settled visual captures, compact controls/ledger, and the current Forecast
flow. The first Forecast check matched both its guide and a nested external
guide; its selector now identifies the Forecast guide explicitly and the retry
passes. No production behavior was changed to satisfy that assertion.

Raw captures, hashes, initial failed assertions and passing retries are retained
outside Git in the local temporary folder
`medshield-ui-continuation-20261114-7e0ef3dd`. No source/model/approval change or
deployment occurred. The original UI pass deferred the production build; the
isolated follow-up above closes that local verification gap.

## Dashboard plain-language pass — 13 November 2026

First-screen wording now uses plain terms: page questions, header readout labels, the nine Limit lines, the Area and Products findings, the Forecast summary, KPI labels and chart legend names. Technical names stay in the KPI subtitles and method notes; evidence tags, Unpublished and Candidate labels, and every Limit meaning are kept. Exports and their text columns are unchanged.

Verification (live, 13 November): displayed values identical to the 7 November sample except two renamed Forecast legend labels with identical data; live suites step 3 visual, step 3 accessibility, system-first and predictive-research all pass. The accessibility pass needed `role="img"` on the routine/large-order bars in `sales-streams-panel.ts`. Visible words at 1440px fell on Overview (304→249) and Products (390→232). Forecast (712), Planning (1,221) and Area (514) are longer than on 7 November because of panels added since, not this pass.

Follow-up, 14 November: the routine/large-order, stock-policy and rainfall (RSI) panels now show a short plain summary with method detail in closed sections. Longest visible paragraph fell from 101 to 32 words; Forecast 712→660, Planning 1,221→1,098 (mostly table cells), Area 514→498. Live suites (15) and Area/filter fixture specs (19) pass.

## O4 data-driven stock levels — 13 November 2026

Prescriptive Planning gains a "Recommended stock levels from sales history" panel (`GET /api/sales/prescriptive-policy`).
Demand comes from mean_6, service targets from family ABC–XYZ (X/Y 95%, Z 90%) and safety stock from each family's past
forecast errors; lead time 7/14/30 days is assumption A3. Live on pinned Gold (2026-09, 14 days): 65 A-class families,
₱6.35M monthly demand, ₱7.84M safety stock, ₱17.15M order-up-to at sales value. Backtest 6,908 family-months: 94.5% service
vs 91.1% target; peso fill rate 97% steady, 90% variable, 64% erratic; 34% less stock than a uniform months-of-cover rule
(40% at 7 days, 27% at 30 days). Retrospective and exploratory: [O4 study](../outputs/o4_prescriptive_policy_20261113/README.md);
queued as re-test R6 (pending). The offline study and the endpoint agree to floating-point precision on the same inputs.
Gateway 648/648, frontend types/lint pass; browser check pending; uncommitted. Not purchase quantities; no procurement approval.

## Databricks warehouse, upload pipeline and signals — 10 November 2026

Branch `medshield/update_05`, pushed through `3c94366`. Details: [audit](../outputs/warehouse_audit_20261107/README.md),
[decisions 010–014](DECISIONS.md), [intake runbook](CONTROLLED_SALES_INTAKE.md), [database](DATABASE.md).

- **Upload pipeline:** CSV → Bronze → Silver → Gold as separate Job tasks, live in workspace `dbc-470e400f-fa68`.
  The real 2026 export reproduced the seeded months exactly (3,322 line keys, 0 different). Intake is enabled locally.
- **Warehouse:** current release `5df98130b9ec13ef` holds the itemized 2017–2026 history (39,286 rows, ₱638,015,351.53),
  reconciled to pinned Gold in all 107 months, with marts, territory signals, DII (PSA population) and RSI (NASA proxy).
- **Dashboard source:** `DATABRICKS_ITEMIZED_SOURCE=warehouse` reads exact copies of pinned Gold stored with that release,
  proven equal before serving and refused if stale (decision 014). Endpoint responses matched Gold mode.
- **Analysis:** with the multi-year trend removed, DII and RSI show no significant association with monthly sales in the
  8 confirmed territories ([findings](../outputs/signal_analysis_20261110/README.md)). Only 18.1% of net has a territory.
- **Workspace cleanup:** 37 unused objects dropped (recoverable); in-use generations kept.
- **Open:** browser check of warehouse-backed pages; tokens rotated but not least-privilege (service principals pending);
  contracts unreconciled; no delivery location for Government/Hospital sales.

## D3 large-document split and territory RSI — 11 November 2026

[Offline split study](../outputs/large_document_split_20261111/README.md) at ₱500,000 per document (231 documents,
44.6% of net): the base series reaches 37.1–38.4% lead-1 WAPE against 49.7% for the total, but forecasting the total as
base plus trailing large-order mean fails the unchanged win rule at leads 1/3/6. mean_6 stays selected. The Territory page
gains an RSI proxy table from the current warehouse release (`GET /api/sales/territory-signals`); DII stays withheld
pending DOH territory mapping approval. Gateway suite 633/633; browser check pending; uncommitted.

[Models 1–5 test](../outputs/models_1_to_5_20261111/README.md): base-series ranges (69–71% coverage) and 95% safety stock
(82% achieved) miss their registered rules; ABC–XYZ persistence passes narrowly but is unstable; TSB is much worse than
mean_6 on 366 intermittent products; reconciliation is a no-op on linear mean_6 forecasts. No model is activated. Shared
blockers: product-family mapping and unit/order-timing data.

Forecast page gains a routine vs large-order panel (`GET /api/sales/sales-streams`, reconciled to the cent; base 36.7% vs
total 46.6% retrospective lead-1 WAPE over recorded months). [Product-family draft](../outputs/product_family_draft_20261111/README.md):
3,515 rule-based families from 5,623 labels, awaiting catalog review. Commits `85e8888`, `f818fd5`; gateway 637/637.

Decision 015: family mapping v1.1 (3,508 families, AI-reviewed candidate) is stored in
`reference_product_family_8b96ff67b9134688_candidate` (version 0, hash verified, created by Adrian 11 Nov). The Products
page family ABC–XYZ (`GET /api/sales/family-abc-xyz`) reads it live: 728 families in 2025; 8 AX (3.4% of net), 91 AZ
(72.8%). Catalog-owner confirmation and generic names remain open. Commits `b3977a2`, `81c584d`; gateway 641/641.

## Dashboard presentation QA — 10 November 2026

The phased UI audit is implemented and rechecked on the local signed-in
Databricks dashboard at branch `medshield/update_05`, base `d32df95`. The
[audit](UI_QA_AUDIT_20261110.md) records 37 fixed and five partly fixed issues.
The settled probe covers nine pages at five widths and records no page overflow,
numeric typography flags, or table alignment mismatches. All 12 before/after
value sets match byte for byte.

TypeScript, lint, generated bindings, and the production build passed. The
fixture group passed 35 cases with four existing skips. All 14 live cases
passed across the full run and a focused rerun of the visual timeout. The
[verification entry](TESTING.md#dashboard-presentation-qa--10-november-2026)
records the remaining presentation limits and local evidence location.

The Overview follow-up gives each analytics card one chart control. The
selected chart, scope notes and actions open together below the card row.
At 1440px the closed section shrank from 333px to 210px and the diagnostic
chart widened from 238px to 1,102px. The [follow-up checks](TESTING.md#overview-analytics-disclosures)
confirm exact before/after matches for the Overview and cross-page samples.

The padding follow-up uses 16px insets on regular dashboard cards and 12px
vertical by 16px horizontal insets on compact cards and filters. Compact
cards use 12px all around at 540px and below. Product Performance search
now has 12px of horizontal padding and stacks above paging at 680px and
below. The [padding checks](TESTING.md#dashboard-padding-and-product-search)
cover all nine views and confirm exact value parity.

## Quezon September sales and drivers — 10 November 2026

Adrian confirmed September as the 2026 collection month. The [17 November company-level close](../outputs/sales_close_202609_verified_20261117/README.md) reconciles the original CSVs, live pinned Gold and current warehouse head through 30 September 2026. The 619 eligible September itemized lines total ₱26,054,378.81, up 61.01% from September 2025. Source-owner review remains pending. The [corrected Quezon report](../outputs/quezon_september_20261110/README.md) compares September 2025 with September 2026 on original itemized Gold v0. Recorded net sales fell from ₱309,424.00 to ₱212,303.09 (−₱97,120.91, −31.39%). Paired gross margin moved from 63.37% to 59.77%. The fresh month, product and delivery reads reconcile to the same totals. September 2026 retains its unreviewed source flag, and exact product labels differ between the two months.

The [January–September warehouse comparison](../outputs/quezon_analytics_20261110/README.md) is superseded for reporting. Its 535 earlier dated 2026 Quezon lines remain separate, with unreviewed provenance. The source steward reconciles the earlier rows and verifies label equivalence with the catalog owner before broader reporting. Adrian and the source steward verify collection coverage for any controlled November-close forecast snapshot.

The [output and spike audit](../outputs/quezon_spike_diagnosis_20261110/README.md) reconciles all nine chart pairs and their underlying gross profit, eligibility, product and delivery figures. The earlier dated 2026 Quezon records share the September source-file hash and unreviewed status. June 9's nine references and August's 21.40-point margin drop lead the source-review questions. Each month has a recorded-evidence question and an owner. September remains the confirmed collection scope.

## Model accuracy assessment scorecard — 10 November 2026

The [offline assessment](../outputs/model_scorecard_20261107/README.md) covers 79 model cells and 5,123 paired rows across company PHP, area totals, the confirmed ampoule pilot, company intervals and ABC. The 7 November pinned Databricks reads reconciled 39,286 eligible itemized rows and ₱638,015,351.53 to the frozen histories. The lead-1 company reference reproduced 49.67% WAPE. The two longer-lead bias recipes lowered WAPE by 19.60% and 18.47% relative to seasonal naive on inspected analogues. Both underforecast by over 36% and their paired intervals cross zero. The lowest WAPE was 18.10% on BATANGAS 12-month totals. The below-15% target was **not met** on assessed cases. The prospective gate is **not yet verifiable**.

The 10 November recheck reproduced the pinned Gold controls and passed 86 focused tests, 5,393 independent metric comparisons, 293 independent prediction checks, five verifier failure probes and the one-shot run guard. Adrian reviews the [sealed addenda](../outputs/model_scorecard_20261107/prospective-addenda.json), confirms the November issue disposition and prepares the controlled November-close snapshot for December 1–3. The proposed 12-window cohort needs a versioned calendar extension. The client and source steward own the dated order archive. [Verification receipt](../outputs/model_scorecard_20261107/verification.json).

## Forecast accuracy study, company PHP lead 1 — 7 November 2026

Offline development research in `outputs/forecast_accuracy_study_20261107/`; no production, gateway, dashboard or model-pointer change. Live read-only check reconciled pinned original itemized v0 (39,286 eligible rows, ₱638,015,351.53; frozen series diff ₱0) and reproduced `mean_6` exactly (57 cases, WAPE 49.67%, bias −10.76%); it remains the strongest simple reference. Two registered sales-only challengers (seasonal index, damped level) failed (−0.16% and −0.43% relative WAPE change; intervals span zero). PAGASA, DOH and NASA POWER fail readiness (unapproved mappings, coverage ending 2024/2025, no issue-time vintage); no order/tender object exists. The 15% goal is **not yet verifiable**: no untouched cases remain, and the remaining error looks like institutional purchase timing that needs a dated order archive (client via source steward). Next: run the existing forward protocol from the 1–3 Dec 2026 window.

## Dashboard layout continuation — 7 November 2026

Overview, Forecast and Products now show one initial chart. Supporting
charts and research open on demand, with one Forecast study open at a
time. An earlier manual authenticated audit confirmed these chart counts
and sampled desktop and phone layouts.

A later density pass moved KPIs and charts higher, cut header rows and
applied a 12px text floor. Live measurement against `36aa42b` shows all
six page-height targets met, for example Forecast 6,682 to 1,663px and
Overview 5,416 to 1,592px, and 54% fewer visible words overall. Sampled
KPIs, chart data, tables and CSVs are identical, and the live visual,
accessibility and system suites pass. The user accepted the remaining
misses in [decision 012](DECISIONS.md): six pages stay above the per-page 50%
word cut, charts start at 789px on Sales and 696px on Products against 650px,
and View Sales Data's first KPI starts at 658px against 480px. The user
opted to skip the client walkthrough. Help no
longer shows the objectives section, so the 12.5/33 assessment, the
proposed 25/25 checklist and the unrecorded adviser approval are stated
only in this document and the capstone records.
See [the dashboard audit](TESTING.md#dashboard-layout-audit--7-november-2026)
and the [verification packet](../outputs/ui_simplification_20261107/README.md).

## Per-model accuracy table — 6 November 2026

The [offline accuracy table](../outputs/model_accuracy_table_20261106/README.md) reports each model separately, retrospectively, from retained cases. It adds one new descriptive measure, the on-target rate: the share of predictions within ±15% of the actual. This is a reporting band, not an agreed client tolerance. Across the 15 scored recipes, 90 pooled predictions per scope land on target 6.7–15.6% of the time for company PHP and 28.9–46.7% for CALABARZON. Lowest pooled WAPE is 61.1% and 24.9% respectively, so the 10–15% target remains unmet. ABC pooled accuracy is 61.9–64.7% against a 61.7% majority floor, with pooled A recall 25.5–36.4%.

All 284 forecast rows and 21 ABC rows reconcile to the retained 551-row table, and 3,834 separate exact-fraction checks pass under same-agent self-review. No model was fitted or selected. No source, score, runtime or approval changed, and no live read was run. Prospective accuracy remains unmeasured, and Prophet, external-signal, MIMAROPA/Bicol and territory-unit models have no current score. Existing model, source and D1 owners are unchanged.

## Phase 5 local technical verification — 6 November 2026

The [Phase 5 packet](../outputs/improvement_phase5_20261106/README.md) records 67 frontend fixture cases (65 affected plus two environment-login checks), 100 backend cases and 35 offline Python cases passing, along with frontend/backend types, lint, bindings, cancellation and frozen-study integrity. Five authenticated Forecast loads pass in 9.020–15.513 seconds, all observed gateway GETs 200 and no retired-route request. All eight direct numerical repeat checks and prior source-identity checks pass after repairing two omitted metadata fields in the checking harness; the initial failed receipt is retained. Both owned service trees stopped, ports 3000/5000 free. Test-helper login fallbacks were removed; login requires temporary environment variables. No source/model activation, accuracy improvement, approval, formal score or deployment change. Separate reviewer/user-role acceptance, D1/D2/D3, source/catalog inputs and prospective gates keep the overall project open.

## Analytics page meaning and objective alignment — 6 November 2026

The [Phase 4 packet](../outputs/improvement_phase4_20261106/README.md) records plain-language introductions for all nine dashboard pages and nested external research: decision, evidence type, limit and evidence location. Help visibly separates original 12.5/33 (37.9%) from proposed 25/25 technical delivery credit and unrecorded adviser approval. Forty-one selected Chromium fixture checks, TypeScript and lint pass; Forecast-guide screenshots were reviewed at 390/1440 px. No analytical values, formulas, exports, source pins, model activation or approval changed. Separate reviewer interpretation remains unverified; the subsequent Phase 5 local technical result is recorded above.

## Registered volatility-scaled interval retry — 6 November 2026

The single [PD3 retrospective attempt](../outputs/volatility_intervals_20261106/README.md) meets its unchanged aggregate guard narrowly: mean coverage 75.7081%, with 12/15 cells in 70–90%. Same-case recent-24 conformal reaches 76.1247% and 11/15 cells. Candidate ranges are broader relative to their point forecasts (191.65% versus 164.54% mean width/forecast). Company lead 6 covers only 13/24 cases; HOSPITAL and three-area lead 6 each cover 11/17. Pre-2026 sensitivity fails (11/15 cells in band). This is a retrospective candidate, not uniform/future calibration or a point-accuracy improvement; no runtime activation or publication is authorized.

Twenty-nine tests passed before freezing/scoring; separate Decimal reconstruction passed 5,593 checks under same-agent self-review. Frozen inputs, implementation and references remain unchanged. The programme now records two new recipes across 19 cell evaluations, zero point-estimator fits; PD2 remains negative. Stop the PD3 search. Subsequent Phase 4 wording and Phase 5 local verification are recorded above; D1/D2/D3, controlled all-recorded/base inputs and prospective calendar gates remain with their named owners. Formal objective scores and adviser status are unchanged.

## CI target and setup profile aligned — 6 November 2026

CI now tests `databricks_updated_2`, and `.env.example` selects `original_itemized_v1`. Six named inputs joined the retained fixture package (73 files) so the suite runs on a clean checkout with no test skipped. A clean Windows replica in CI order passed 215 Databricks, 10 fixture and 3 STL tests. Hosted CI has not run on this change and nothing is committed. `lessons/` is absent from this repository, so six guidance links are broken here. [Changes and limits](../outputs/outdated_files_fix_20261106/README.md).

## PD0 measurement and registered stable-total comparison — 6 November 2026

The offline [PD0/PD2 packet](../outputs/improvement_step4_20261106/README.md) reconstructs 18 itemized reference cells and reproduces the company mean_6 lead-1 WAPE of 49.6729% on 57 cases. One fixed halfway-shrunk growth recipe was registered and hashed before evaluation on four BATANGAS/QUEZON 6/12-month total cells. None passed the registered uncertainty, bias and two-period guards. BATANGAS 12-month point WAPE fell but its bias exceeded 5%, its interval crossed zero and its later-period difference reversed; it is not a qualifying result. The reference methods and source/model publication state remain unchanged.

Twenty-one tests and 1,336 separate Decimal/case/bootstrap recomputations passed; the same agent performed self-review. No model estimator was fitted, source/Gold/dashboard runtime/pin changed, or adviser/business decision recorded. All outcomes are retrospective. [D1/D2/D3 target packet](../outputs/improvement_step4_20261106/TARGET_DECISION.md) is ready for the named owners. All-recorded sensitivity is inherited aggregate evidence; fresh per-case scoring remains unverified without controlled monthly inputs. Base-series work retains its target/input gates; the subsequent PD3 result is recorded above. Original objective scores are unchanged.

## Analytical improvement plan and workbook reconciliation — 6 November 2026

A 25-page [implementation plan](../output/pdf/MedShield_Analytical_Improvement_Plan_2026-11-06.pdf) now covers all four analytics layers under proposed SO1–SO5. A new read-only profile fitted no model and changed no source, Gold table, runtime code, score or approval. All outcomes were already inspected, so its findings are hypotheses for registered tests.

Every stated workbook net total for 2020–2026 reconciles to rows held, residual ₱0.00 (2018 −₱0.04, 2019 −₱0.08; 2017 has no footer). The itemized series behind forecasts and ABC holds 83.4/99.6/99.7/83.1/48.5/47.7/98.5% of stated sales for 2020–2026. The remainder is 352 contract rows (₱118.3M) and withheld rows, including 651 no-product rows (₱32.3M, mostly GOVERNMENT, 2023–2025 files) that are outside the 6 November queues. The “2024 dip” and much of the “2026 jump” are therefore recording effects, and company year-over-year on the itemized scope compares unlike populations from 2023 through 2026. Stated totals are source figures, not audited, and overlap between row types is unverified.

An all-recorded sensitivity moves mean_6 bias from −27.7% to −0.5% for 2026 targets, but raises overall WAPE from 49.7% to 53.3%. Target inconsistency explains much of the recent bias; document size explains WAPE: 231 documents of ₱500,000 or more (2.6%) carry 44.6% of net, and 77% of log monthly variance is mean document value. For ABC, 35–61% of actual A labels had no prior-year sales under the same text. No accuracy improvement is established.

Adrian and the adviser own the error-target wording (D1). Adrian, the client and the source steward own the reporting and forecast target series (D2). Model owner starts the PD0 harness; data steward reviews the 651 no-product rows, then the existing queues. [Evidence, method and limits](../outputs/analytical_improvement_plan_20261106/README.md).

## Source technical triage — 6 November 2026

Local source technical triage passed on base revision 2292400: all 62,065 physical lines were preserved through canonical parsing; the 40,171 itemized rows, eligible signed totals and reconstructed pinned runtime record-key checksum matched. All six buckets covering 3,343 unreviewed itemized records reproduced exactly. The technical sweep found 416 priority itemized rows: five net-measure exclusions, 87 financial checks, 32 quantity-meaning checks and 292 date checks. A separate 77 physical lines remain withheld by existing parser dispositions (29 identity review, 48 possible-repeat review). These are review findings, not automatic source corrections.

Three source copies have exact-hash-verified newline/BOM differences from the runtime manifest. Normalized content agrees, but local byte/dataset identity is different; source files and runtime pins were not rewritten. Sixteen 2025-dated itemized entries in the 2026 export remain backfill candidates; no exact cross-file repeats involving the kept review population were found. That does not close the withheld duplicate-review lines. Recognized physical-unit/SKU identity fields were absent in the inspected 2026 header schema. Business source review and unit/model acceptance remain open; no accuracy improvement or approval is inferred.

Data steward/source owner reviews the five net-measure exclusions first using the supplied file/physical-row locators and supporting evidence, then the other priority and withheld-line queues. Catalog owner confirms billed unit/pack and stable SKU meaning. Accepted corrections require controlled new-candidate ingestion and model/source re-evaluation; existing pinned Gold and historical model targets stay unchanged.

[Exact controls, locators and limitations](../outputs/source_review_20261106/README.md). No runtime, warehouse, raw-source or approval changes occurred.

## Local data/model validation — 5 November 2026

User direction is to keep deployment local and continue historical data/model validation. Fresh validation passed 29,876 checks across all 551 retained score rows; 444 served groups matched current API captures. Origin-local checks covered 720 transparent baseline predictions and 3,960 seasonal scales. No model was fitted, selected anew, promoted or shown to improve accuracy.

The catalog retained 40,171 unique source IDs with no duplicate/missing IDs. Eligible signed net reconciled exactly to ₱638,015,351.53. There are 107 observed months of a 117-month span, 432 negative eligible-net records, 885 records without an eligible net measure and 3,343 unreviewed-source records. Ten absent months are all before the current 2020 training start; they remain unavailable, not zero. The general catalog has 5,693 source-label keys but no approved physical SKU/unit/pack fields. The separately confirmed ampoule scope remains bounded research. MIMAROPA/Bicol histories retain exclusions (56/81 and 38/81 months).

Data steward/source owner reviews the six area/year buckets covering 3,343 records and confirms source coverage/dispositions. Catalog owner provides source-linked SKU/pack decisions. Model owner retains frozen research choices and registers any further development-only experiment before execution; already inspected audit/extension windows cannot become untouched tests. Actual client/pilot acceptance remains separate; hosted work is deferred by user direction.

[Model table, source queue and exact checks](../outputs/local_data_model_validation_20261105/README.md). The preceding [local Compose recovery](../outputs/compose_recovery_20261105/README.md) also passed.

## Local load and image verification — 5 November 2026

Broader local QA passed: 32 catalog reads across eight rounds with four client workers, followed by six mixed ABC/forecast/STL reads. Source identities and catalog row hashes remained consistent; anonymous access returned 401. Docker Desktop was started through its CLI, both application images built, and three critical live browser flows passed against the configured frontend and production-mode Supabase-auth gateway containers. Images were checked for local environment-file absence. Named QA containers were stopped and removed; local images are retained and Docker Desktop remains running.

Compose now forwards the selected source adapter, concurrency, CORS and seven optional validated analytical selectors. Both configured and example/override profiles resolved correctly without retaining secret values. Backend/frontend Docker ignore files exclude credentials and generated local files. These configuration changes do not grant data/model publication approval.

This finite local envelope uses one test identity, not distinct-role production capacity or an agreed SLA. Cold four-client catalog reads were 64–70 seconds; warm reads were 2.1–8.2 seconds (median 5.3). The preceding 150 gateway tests are inherited, not rerun; no gateway runtime source changed this turn. The full 43-case browser suite was not rerun; three image-backed flows were fresh. Compose orchestration, hosted target/auth/CORS/proxy, approved rollback and actual client/pilot acceptance remain unverified. No remote deployment or model accuracy improvement occurred.

Release operator identifies the approved staging target/origin, operator scope and approved rollback image; Backend/QA then verifies hosted configuration, roles, source/model/approval parity, proxy limits and rollback/reapply. Latency and intended production load still need explicit acceptance targets. Source/catalog and client/operations retain their separate data and pilot gates.

[Actual checks and release handoff](../outputs/load_release_review_20261105/README.md). Earlier assessments retain their dated scope.

## HTTP connection recovery verified — 5 November 2026

The repeated-read ECONNRESET is resolved in the tested local scope. A large-response synthetic control reproduced the idle-close race without Databricks: three baseline trials failed, while three matched trials using the compiled fix passed. The gateway now advertises five seconds of keep-alive and waits ten idle seconds before closing. All 150 gateway tests and ten authenticated catalog reads across five two-client rounds passed. Every catalog contained the same 40,171 ordered rows as the prior evidence; anonymous access returned 401.

Cold client reads took about 81–82 seconds and warm reads 1.5–3.5 seconds in this run. This is two clients using one test identity, not sustained target-load or production-proxy acceptance. The earlier 43 browser passes precede this listener change and are not a fresh browser rerun. No hosted deployment, analytical/model change, client acceptance or operational pilot is established.

Backend/QA owns agreed-load and cold-latency verification, followed by deployment-environment/release checks. Source/catalog owner retains coverage, identity and unit/pack evidence gates; client/operations retains actual review and pilot inputs.

[Actual diagnosis, implementation and checks](../outputs/connection_recovery_20261105/README.md). Earlier failure receipts remain dated evidence.

## Fresh full browser/gateway QA — 5 November 2026

Fresh local verification: 43/43 browser cases passed, 0 failed; 148 gateway tests and 11,283 independent reconciliation checks passed. Frontend types, lint and CSV-binding checks passed. Four authenticated Gold source reads returned 200 and anonymous research returned 401. The checked isolated frontend/gateway builds were inherited with source hashes matched; all named test executions and source captures are fresh. Bounded two-client catalog check: FAILED_BOUNDED_LOAD; cold client durations (ms): [78130, 79510]; warm durations (ms): [2038, 3429]. This uses one authenticated test identity. The first attempt failed with a fetch transport error before round 3 completed; this remains an open load-test finding. Diagnostic retry: FAILED_BOUNDED_LOAD. The retry recorded ECONNRESET while the gateway remained running and a fresh health read returned 200. Root cause remains unproven.

The 43 cases include live integration and isolated fixture/pure tests; this is not every repository test or sustained multi-user load verification. No new runtime change, hosted deployment, actual client acceptance, model promotion or accuracy improvement is established. Cold-load latency and target-load acceptance remain open.

QA/Backend first diagnoses the bounded-load transport failure (retaining the diagnostic retry), then owns cold-catalog latency measurement and sustained-load testing against agreed targets. Source/catalog owner owns the remaining coverage, product identity and unit/pack evidence checks. Client review and verified pilot operating inputs remain separate gates.

[Actual execution and receipts](../outputs/fresh_full_qa_20261105/README.md). Earlier assessments retain their original dated scope.

## Item 2 browser-flow closeout — 5 November 2026

Item 2 is closed for the verified local scope: Product/area/forecast native exports, live model-readout scope/keyboard/responsive behavior, and model source-failure clearing/recovery all passed in the capacity-recovery run. A fresh hash check confirms 80 backend source files, 80 compiled files, 150 frontend runtime files and four test/helper/configuration files still match that evidence, with the six-slot local setting intact. No additional runtime change or test rerun was needed. Full release-suite, sustained-load and cold-latency work remain open.

[Scoped closeout receipt](../outputs/browser_flow_closeout_20261105/README.md).

## Verified local capacity recovery — 5 November 2026

The local capacity recovery passed: cold concurrent sectors/ABC/STL returned 200; the complete sectors catalog contained 40,171 rows and took about 128 seconds. Fresh gateway compilation, 148 gateway tests and all three previously failing focused live browser cases passed. Four bounded 2,000-record page readers, overlapping HTTP/background validation sharing and the explicit six-slot local admission profile were used. Queue/statement time budgets remain unchanged.

This is one cold concurrent trial and focused regression evidence, not sustained multi-user or full 43-case release verification. Cold catalog latency remains high. No warehouse resize, hosted deployment, model improvement, client acceptance or operational pilot is established.

Backend/QA next measures cold-load latency and sustained concurrent load using the documented six-slot profile, then runs the source-matched full release suite. Client review and verified pilot inputs remain separate client/operations gates.

[Recovery evidence](../outputs/capacity_fix_20261105/README.md). Earlier failure receipts below remain dated history.

## Operational readiness steps 1–6 — 5 November 2026

The [six-step execution packet](../outputs/operational_steps_20261105/README.md)
records fresh production verification, data profiling, historical target review,
explanation checks, a client-review record and a human-reviewed pilot protocol.
The isolated optimized frontend build and 146 gateway tests passed. The first
live browser suite passed five cases and failed one native Product export flow.
An isolated sectors request returned 503 with a Databricks capacity-wait timeout;
a later ABC request succeeded. Production readiness remains **needs fix**.
Final browser totals are 40 passed and 3 failed across 43 cases. Both live
model-understanding cases also failed (successful ABC response/visible readout
not obtained). Their exact cause is not separately proven by those assertions;
the isolated capacity probe is retained as source-reliability evidence. Exact
commands are in the packet. Prior passes do not override these failures, and
no queue timeout was relaxed.

Fresh independent reconciliation passed 11,283 checks, including 18 delivery-area
CSV downloads. The source covers 107 observed months through September 2026.
A descriptive screen of 90 complete historical development groups found zero
meeting illustrative WAPE <=10% and absolute normalized bias <=5% thresholds.
These are not accepted business limits or a new selection rule. No new model
fit, error improvement, promotion or 90–95% accuracy is established.

Client tasks and the narrow pilot protocol are prepared, with actual responses,
verified operating inputs and outcomes left unfilled. Business/source/model
acceptance and procurement authorization remain open. Backend/operations owns
resolving measured source capacity and repeating the failed live flow; the
model/business owner sets acceptable error and decision costs. Actual client
review and main manuscript revision remain deferred.

## Four-layer plan, progress check and Forecast closeout — 5 November 2026

The [current implementation plan](ANALYTICAL_COMPLETION_STEPS.md#current-four-layer-implementation-plan--5-november-2026)
checks all four layers against the proposed historical/scenario scope. Available
descriptive/diagnostic outputs, the historical benchmark and the entered-input
scenario methods have retained verification. Formal, source, model, operational
and client acceptance remain separate. No new layer-readiness percentage is
inferred from the old proposed checklist.

Company Forecast now opens on the 19-case development view, preserving the
7-case audit and 4-case inspected extension as explicit selections. On narrow
screens, dates/amounts remain on one line in focusable horizontal scroll regions.
Six focused browser/pure checks pass using saved gateway replay; 198 compiled
handler views and frontend types/focused lint also pass. The affected live test
expectation follows the new default, but its live execution was not rerun.
[Progress, actual checks and retained failures](../outputs/four_layer_completion_plan_20261105/README.md)

The earlier full production QA remains dated evidence for its own snapshot.
This targeted change does not improve model errors, publish the latest offline
study, verify human comprehension or establish real procurement outcomes.

## Historical-only benchmark and error review — 5 November 2026

The user chose historical comparisons for the current study because new
outcomes are unavailable. The [completed benchmark](../outputs/historical_model_benchmark_20261105/README.md)
recalculates the existing 551 score rows, retaining 375 complete nonempty rows
and 176 unavailable/empty rows. It separates the original frozen research
choices from the strongest transparent comparison references and preserves all
14 rejected new PHP/ABC development decisions. Rankings remain descriptive.

The report adds matched-case wins/losses, bias, A-label misses and error
concentration. Five months account for 42.19% of the one-month company mean6
absolute error across the 30 inspected cases. The partial-2026 prior-year ABC
comparator misses 21 of 25 actual A labels. These findings localize review;
they do not establish causes. No new model fit, future prediction, runtime
selection or publication change occurred. Prospective validation remains
separate future work; current historical reporting does not wait for it.

## Current integration and production CSV repair — 5 November 2026

Current local production QA reproduced `analyticalScopeCsv is not defined`
when downloading an overview CSV. Production optimization renamed the inserted
helper. The dashboard script now binds it explicitly under the name used by its
exporters. A renamed-function regression and all 40 current browser cases pass
on a new isolated production build, including 20 authenticated live cases and
20 isolated/pure cases. The same-session 146 gateway tests retain unchanged
source. Independent recalculation passes 11,283 source/model/export checks.
The [current QA packet](../outputs/current_integration_20261105/README.md) binds
426 stable application/test/configuration files and records scoped G3 closure.
No new model fit or model-accuracy improvement is claimed. Source, client,
operational and formal proposed-objective approvals retain their existing gates.

## SO3 sales-only calendar test — 5 November 2026

The team reports the new sales snapshot and order archive are unavailable.
A same-case one-month test with the retained sales series found higher WAPE
for calendar-day and weekday scaling in all three windows. Both candidates
failed the development guard. The six-month mean remains the research
reference. Prospective accuracy remains unmeasured.
[Calendar comparison and verification](../outputs/so3_calendar_exposure_20261105/README.md)

## SO3 one-month sales forecast priority — 5 November 2026

The next scheduled company PHP issue is December 1–3, Asia/Manila, using
verified history through November for the January 2027 one-month target.
The November window is closed and no November issue file was located in this
checkout. The [read-only preflight](PREDICTIVE_OPERATIONS.md#so3-one-month-sales-forecast-preflight--5-november-2026)
checks the frozen calendar, controlled sales snapshot and completeness of a
separate confirmed-order archive. Real input custody, new forecasts and
measured accuracy remain pending.

## Same-case model error comparison — 5 November 2026

Two origin-local seasonal forecast recipes and two prior-three-year ABC
recipes were evaluated on the retained company PHP, CALABARZON PHP, ABC and
ampoule cases. Several inspected windows show lower errors. All 14 PHP and
ABC development checks rejected the new candidates. Seasonal naive still has
the lowest ampoule MAE on the short pilot. Real external-signal cohorts and
prospective outcomes remain pending. [Results and full model table](../outputs/model_error_comparison_20261105/README.md)

## Prospective recorded-unit scoring — 5 November 2026

The [offline scoring workflow](PREDICTIVE_OPERATIONS.md#offline-prospective-unit-scoring--5-november-2026)
pins first eligible actuals, preserves revisions separately and reports paired
errors for all four methods by lead. A synthetic full-calendar check covers
12 cases per lead and shared target actuals. The retained source still ends in
September 2026. A November issue requires controlled October history, and the
first target actual is eligible after December closes. Prospective accuracy and
business acceptance remain pending. [Verification](../outputs/unit_prospective_score_20261105/verification.json)

## Concurrent research validation — 5 November 2026

Overlapping HTTP research readers share the pinned original Gold validation for
the duration of that check. The entry is released on success or failure. The
bounded-control comparison reduced research submissions from 22 to 12 in each
of three mixed bursts, with nine numerical pairs matching. The initial
concurrency check also recorded 42 successful reads and a peak of three
overlapping submission exchanges on the bounded gateway. Isolated compilation
and 55 focused gateway tests passed. Wall time varied across the live bursts.
See the [concurrency and coalescing evidence](../outputs/gateway_concurrency_20261105/README.md).

## Same-window gateway timing follow-up — 5 November 2026

The frozen baseline and current gateway passed all 42 authenticated reads.
Numerical fingerprints matched on all 21 pairs. The sampled ABC reads all
succeeded, with medians of 11.60 s and 11.97 s for baseline and current.
The earlier ABC failure is localized to the initial source-history checks.
Its underlying provider or validation cause remains undetermined. The current
medians were higher on the five sampled routes. These are small serial samples
with measured provider variation. See the [same-window evidence](../outputs/live_perf_followup_20261105/README.md).

## Gateway and evaluation optimization — 5 November 2026

The gateway now bounds statement execution, queued work and descriptive query
caches. JSON timing headers expose where request time is spent. The dashboard
updates affected summary panels. The offline unit evaluator reuses forecasts
within each origin and lead. Its repeated local benchmark and the frontend DOM
work benchmark show lower work with equivalent outputs. The live after profile
was slower across the five measured routes and had three unavailable responses.
Successful numerical fingerprints agree with the baseline. The profiles ran on
different dates with varying upstream conditions. Details and scoped verification
are in the [optimization evidence](../outputs/optimization_steps_20261102/README.md).
Client review, business error limits and prospective model evaluation remain pending.

## Client interpretation and bounded accuracy evidence — 2 November 2026

The [new evidence packet](../outputs/client_model_evidence_20261102/README.md)
adds plain-language PHP, ABC and confirmed-unit research readouts using the
existing gateway values, plus a client comprehension rubric with unrun response
fields. New offline studies retain all cases and preregistered comparisons:
company mean6 point accuracy is unchanged and the new interval candidate fails;
the ABC transition learner matches persistence; the unit median improves on
mean6 but remains worse than seasonal naive on six/four targets. None qualifies
as an overall accuracy solution or changes runtime source/model bindings.
Independent numerical receipts and actual test results belong to that packet.
Client understanding, business tolerances, successor-source/prospective evidence
and model/publication acceptance remain with their named owners. Paper is unchanged.

## Proposed SO5 local integrated acceptance complete — 2 November 2026

[Final integrated evidence](../outputs/so5_acceptance_20261102/README.md) binds one
stable application-source snapshot, current Gold/model reader identities and
18 distinct authenticated browser cases (17 initial passes plus the corrected
settled-accessibility rerun).97 gateway fixture/auth checks and 11,283 independent
source/model/native-CSV assertions pass; frontend/backend types and full lint pass.
The only source drift is a test-only finite-animation/font wait for reliable
contrast measurement; all runtime files remain unchanged. Proposed-scope SO5 now
has 5/5 checklist credits; all five proposed bounded delivery rows total 25/25=100%.
This does not accept original objectives, source completeness, model activation,
operational benefit, production deployment or actual adviser/client signoff.
Existing dashboard ABC remains its original frozen run; the separate SO2 extension
is offline evidence, not a new runtime publication.

## Proposed SO2 comparative evaluation closed — 2 November 2026

The [separately declared retrospective extension](../outputs/so2_closeout_20261102/README.md)
fits both original fixed XGBoost recipes on the original training-label partition
through 2024 and reports the same 2025/partial-2026 cohorts as both baselines.
Two saved fits, 1,400 predictions, 40 cohort summaries, 21 passing tests and 8,514
independent checks are recorded. Depth-2's small 2025 macro-F1 gain accompanies
lower A recall; partial-2026 class predictions equal persistence. Original
validation selection remains prior_abc; source/runtime/model approvals unchanged.
Proposed-scope SO2 checklist delivery is now 5/5; overall provisional proposed
checklist is 24.5/25 (98%). Original objectives/scores and human acceptance remain
separate. The existing dashboard binding represents the original run; the new
extension is offline/report evidence, not a runtime update.

## Delivery-area diagnostics and separate area STL — 2 November 2026

The [all-nine-area overview and acceptance packet](../outputs/all_area_acceptance_20261102/README.md)
adds visible coverage and keyboard history actions for every confirmed label,
coverage CSVs, source-owner gap/mapping review inventory and working Chapter4/5
integration. Its checks and release limitations are recorded separately from the
earlier implementation evidence below. Source facts, mappings and approvals remain
unchanged; unresolved coverage meaning remains with the source owner.

[Implementation and evidence](../outputs/delivery_area_20261102/README.md) connect
nine confirmed delivery labels to area-first Sales Diagnostic, common-period
historical/YoY comparisons, paired margin/coverage and native CSVs. Three executed
offline area/province STL windows have a separate immutable Gold candidate and
authenticated source-validating reader. Weak/zero seasonality findings are retained.
Fresh Gold conservation, focused tests, independent Decimal/STL/export checks and
authenticated desktop/mobile browser flows are distinguished in the packet.
Source/model pointers and false approval gates remain unchanged. No operational
benefit, forecast activation, original-objective amendment or actual client/adviser
acceptance is inferred.

[Fresh area/STL QA follow-up](../outputs/area_stl_verification_20261102/README.md)
waited for the concurrent implementation to finish, then checked its stable completed
source snapshot: 30 focused backend cases, six distinct live
desktop/mobile browser cases, 8,665 independent source/calendar/STL checks and
480 current pair/STL downloaded-CSV assertions pass. All-nine-area history/coverage
exports additionally pass 17,052 assertions and 1,200 checks over 90 comparison
cases; overlapping categories are not a combined unique count. Named keyboard-focusable scroll
regions repair the expanded area table accessibility defect. Backend/frontend
types and frontend lint pass; the latest affected-source checkpoint is stable.
This closes the prior named area/STL integration gap for that snapshot while
human/full-release acceptance and all source/model publication gates remain open.

## Current authenticated local dashboard verified — 2 November 2026

[Integrated live evidence](../outputs/live_dashboard_acceptance_20261102/README.md)
records 14 passing browser cases across current local sign-in/Gold checks:
nine tabs at three widths, settled screenshots, keyboard/accessibility,
browser-only source failure/recovery, API/chart/table/native CSV parity,
January–September matched comparisons, diagnostic/complete-ledger exports and
an explicit synthetic planning solve.
Two presentation defects were repaired: definition-list semantics and forecast
table-heading contrast. Types/lint and scoped evidence checks pass. Original
dataset/version0 and all analytical/model/publication boundaries remain intact.
This closes the named local source/browser/export verification gap, not production
deployment, all-role/full-release or actual client/adviser acceptance. The
[human review checklist](../outputs/live_dashboard_acceptance_20261102/REVIEW_CHECKLIST.md)
is prepared and pending actual decisions. One earlier ABC export wait timed out;
diagnostic/final runs pass, but its earlier transient cause was not established.
QA investigates if it recurs. Existing services were preserved; paper deferred.
The earlier source-hash check detected concurrent area/STL additions; they were
preserved as dated drift. The fresh scoped follow-up above verifies the newer
bound area/STL snapshot. Any subsequent edits retain their own affected checks.

## Pinned original Gold read restored — 2 November 2026

[Guarded retention recovery](../outputs/snapshot_retention_20261102/README.md)
extends both retention properties of the original itemized table to 365 days.
One metadata-only commit (version 3) preserves analytical version 0 and all
receipt/source-key/count/financial identities. All nine checked live gateway
readers pass; 28 focused tests and script/source types pass. An identical retry
performs no write. This supersedes the earlier live Gold retention blocker below.
Data operator reviews preservation by 26 September 2027. The current local
signed-in/browser/native-export check is now recorded above; broader full-release
and human acceptance remain separate gates;
no data/model/pin/publication or manuscript change occurred.

## System-first study alignment and verification — 2 November 2026

[Implementation/evidence packet](../outputs/system_first_20261102/README.md)
aligns the study preset and sector exports to January 2017–September 2026 while
retaining dynamic later-year analysis and frozen historical experiments. Forecast
tables now display actual saved unavailability reasons. Fresh retained-source,
model-metric and synthetic planning checks plus isolated browser, gateway,
type/lint and lifecycle checks pass within their named scopes. Exact results,
dirty-tree identity, initial environment failures and verification-artifact side
effects are recorded in the packet. The configured read-only live Gold status
probe failed; a [read-only follow-up](../outputs/system_first_20261102/gold-diagnosis.md)
identifies `DELTA_UNSUPPORTED_TIME_TRAVEL_BEYOND_DELETED_FILE_RETENTION_DURATION`
with a 168-hour window. HTTP requests reached Databricks; a pinned snapshot read
was rejected. Actual file deletion and current-table availability were not checked.
The current local authenticated source-to-browser/export check is now recorded
above; broader complete-release acceptance remains unverified. The retention
outage is resolved by the recovery above. No source/model/pin/publication,
original-objective score or manuscript change; paper remains deferred.

## Five-surge investigation and advance-signal readiness — 2 November 2026

[Executed investigation](../outputs/surge_signal_investigation_20261101/README.md)
reconciles81months/243 exact financial,count and eligibility controls plus20
signed dimension/day checks. Five requested months now have9,669 product,
buyer/channel and joint contributions,74 daily aggregates and a30-label review
queue;11 labels have prior brand-candidate evidence,none gains new identity/unit
approval. SPEEDA contributesPHP7.92m to April2026's miss;SHARJVAX1500IU/0.7ML
contributesPHP3.81975m to February2026. These localize recorded financial change,
not business causes,verified customers or unconstrained demand.

No verified advance-order/known-at/cancellation history was found in inspected
original inputs. A header-only template and tested as-of validator are prepared;
no timing-feature fit occurred. Fresh November2 readiness confirms the existing
November1–3 window requires October history;no verified successor snapshot/custody
is available in inspected evidence. No issue created. The occurrence candidate
is absent from the existing frozen protocol;separate reviewed pre-issue design
is required.23 focused tests and22,623 separate aggregate/hash checks pass.
Source/business owner supplies permitted dated evidence;data operator supplies
controlled snapshot/custody;model owner registers a distinct future comparison.
Source/model/runtime/publication/paper/original scores and unmet10%/5% remain.

## Completed-error occurrence calibration — 1 November 2026

[Registered calibration study](../outputs/occurrence_calibration_20261101/README.md)
tests mean/median residual and bounded-ratio correction of fixed alpha.3/beta.1
using only completed prior targets. All90 new forecasts/240 points/24 groups
complete without failure;69 monthly base forecasts are reconstructed from source.
Development WAPE71.54/61.98/70.66% fails the unchanged gain/bias guard: median
bias−35.84%, other gains insufficient. Inspected four-case extension mean/ratio
WAPE53.39/54.27% improves on baseline56.53%, but audit worsens and later results
cannot select a failed-development recipe. No new calibrator qualifies; earlier
uncalibrated research candidate and runtime mean6 remain unchanged,10%/5% unmet.
Ten tests and17,767 separate Decimal/source/cache/correction/metric checks pass,
rebuilding161,413 product states. No fresh source/custody/prospective issue,
runtime/source/model/publication/paper/score change. Analyst/model owner retains
full results and later limits; prospective and input/identity gates remain open.

## Occurrence initialization and rate follow-ups — 1 November 2026

[Sequential exploratory studies](../outputs/occurrence_rates_20261101/README.md)
test elapsed-financial-history initialization, then four separately registered
rates after a68.28% WAPE/4.72% improvement near miss. TSB alpha.3/beta.1 passes
the development guard: WAPE71.66→67.11%, MAE−6.3456%, normalized bias−2.84%.
It is only a frozen research candidate: later audit WAPE60.17% vs baseline58.23%
and extension70.02% vs56.53% regress, with large negative bias. Runtime mean6
stays unchanged;10%/5% targets remain unmet. All recipes are retained, including
lower-WAPE variants rejected for bias. These are repeated development/inspected
historical comparisons, not untouched or prospective evidence. Eighteen tests
pass; separate Decimal checks1,750,900/2,329,098 reconstruct both studies' states,
210/240 points and21/24 full groups with zero failures. Previous405 source
controls are inherited; current source/code hashes and sums verified, no new
warehouse/custody attestation. No source/model/default/runtime/publication/paper/
score change. Analyst/model owner retains exploratory candidate plus later
regressions; prospective issue, data identity and acceptance gates remain open.

## Product-occurrence forecast continuation — 1 November 2026

[Registered positive-PHP occurrence study](../outputs/product_occurrence_20261101/README.md)
executes three new TSB/SBA-style adapters at exact recorded product-label grain,
then adds signed company corrections. All90 new forecasts/210 total points/21
groups complete; development WAPE348.27/336.20/1293.21% is worse than mean6
71.66%, so no promotion or10%/5% attainment. Fixed first-positive initialization
and singleton-label forecast contributions remain explicit; this rejects these
adapters, not every intermittent method or initialization. Original-source
reconstruction passes405 exact controls across81 months. Eleven tests and
1,750,900 separate Decimal/source/state/metric checks pass, including247,686
saved product states. No fresh warehouse/prospective issue, source/model/runtime/
publication/paper/score change. Analyst/model owner retains mean6; legitimate
issue-time information and reviewed identity remain the next evidence needs.

## Category forecast alternatives and scenarios executed — 1 November 2026

[Source-bound offline study](../outputs/forecast_alternatives_20261101/README.md)
tests three category recipes on the unchanged19/7/4 one-month PHP cases:
240 points/24 groups, zero failures. Best development WAPE60.44% versus mean6
71.66%, but −21.85% normalized bias fails the guard and later audit WAPE66.83%
is worse than baseline58.23%. No challenger qualifies or reaches10%/5%; selection
stays mean6. Advance order/contract timing and historical availability are not
verified in inspected inputs; no timing-feature fit occurred. Live source read
failed HTTP400 BAD_REQUEST. Explicit offline original-layer reconstruction
reconciles all81 months/243 amount/count controls to retained Gold; category
mapping remains retrospective. Twelve tests, backend script types and29,199
separate numerical checks pass. Thirty-one exported ±25% PHP scenarios are
assumptions, not intervals or orders; latest-history October2026 illustration
is not a current/backdated issue. No runtime/source/model/publication/paper or
original-score change. Analyst/model owner retains the failed target and needs
legitimate issue-time inputs; data operator resolves source access and custody.

## Price-list review and error concentration — 1 November 2026

[Step 1 diagnostic](../outputs/forecast_error_concentration_20261101/README.md)
retains all30 frozen one-month mean6 cases: the five largest misses account for
42.19% of absolute error and are underforecasts. Raw GOVERNMENT/HOSPITAL labels
dominate gross component errors, with cancellation explicitly retained; this is
localization, not a business-cause or approved geographic claim. All81 monthly
group sums and30 signed case contributions reconcile;3 tests and94 independent
CSV checks pass. No cases removed or model/source/runtime pointer changed.

[2026 price-list review](../outputs/pricelist_model_readiness_20261101/README.md)
confirms the upload duplicates existing evidence:96 presentation rows,87 complete
price pairs and9 missing pairs. It helps reviewed product/pack matching;265 prior
candidate labels remain pending. Brand-only matching is unsafe, and2026 prices
cannot become known-at-origin historical features without dated evidence. No
accuracy gain or low-error target is established by this document.

[Step 2 grouped experiment](../outputs/grouped_sales_forecast_20261101/README.md)
registers three origin-local raw-label expert-selection recipes before fitting:
90 new forecasts plus120 baseline controls,210 points,21 complete report groups,
zero failures. Development WAPE85.26/91.97/75.79% versus mean6 71.66%;none passes
the frozen improvement/bias guard or10%/5% targets. Mean6 remains selected.
All81 source months reconcile exactly for net,retained and eligible counts.
Twelve fresh combined audit/group tests and8,385 independently rebuilt
group-choice/prediction/metric checks pass. Later windows remain inspected
retrospective evidence. Next:model/source owners need dated order/customer/tender
information and reviewed identity/units,then a distinct preregistered test and
genuine prospective evaluation;no accuracy improvement or original acceptance.

## Requested below10%/5% forecast target tested — 1 November 2026

[Bounded experiment and independent check](../outputs/forecast_target_feasibility_20261101/README.md)
execute90 new joint-affine fits,210 total points and21 full-cohort groups with
zero failures. Three development WAPEs86.92/78.12/79.22% are worse than retained
research mean6 at71.66%;no improvement guard or requested target passes. Mean6,
ABC/source/runtime/model pointers and original scores remain unchanged.19 focused
tests pass;14,303 independent source/trace/constraint/metric checks agree.
An explicitly hindsight,family-specific error floor is16.95% development and
27.78/31.62% in already-inspected later windows,so this bounded family cannot
reach10/5% on these cases. This is not a universal forecastability bound or
untouched/prospective evidence. Analyst/model owner needs a distinct preregistered
hypothesis and legitimate as-of information;source owner retains verified new
history/input/custody and applicable publication/operational gates.

## Correction candidate source revalidation — 1 November 2026

[Source-check implementation](../outputs/correction_source_recheck_20261101/README.md)
connects local review integrity to fresh owner-authorized provider reads and
recomputed correction controls,with a separate point-in-time receipt. A validly
rehashed invented handoff is rejected when it differs from current candidate
controls.558 full gateway and102 final focused tests,13 isolated browser cases,
backend source/script and frontend types/focused lint pass. Existing health200
and anonymous source-check401 pass. No source/pin/model/environment write or
objective amendment. Tests simulate provider evidence;real Databricks intake/
ACL/correction and serving-release acceptance remain unverified under inherited
403/configuration gates. Operator/QA owns those prerequisites and actual checks.

## Saved correction handoff integrity — 1 November 2026

[Local handoff verifier](../outputs/correction_handoff_integrity_20261101/README.md)
checks saved review schema,exact financial/monthly/full-period controls and canonical
SHA256 without changing the input or contacting a provider.94 focused tests pass,
including24 new verifier cases and an actual correction-service response;source
and script types pass. The synthetic CLI smoke passes with source/completeness/
release flags explicitly false. No runtime endpoint/UI,source/model/pin or approval
change. Prior cloud403/configuration gates remain inherited,not rechecked;operator/
QA still owns real-source and serving-release evidence. Original scores unchanged.

## Controlled correction review implemented locally — 1 November 2026

[Correction evidence](../outputs/intake_correction_20261101/README.md) adds a
read-only,source-bound complete-period preview and downloadable JSON handoff.
Same-owner verified candidates are reconciled as before−removed+added=after,
retaining signed money,missing gross-profit counts,duplicate multiplicity and
outside-period records. No raw rows or release authority are exported.525 full
gateway cases pass;70 final focused cases include one further bound test added
after that full run. Nine browser cases,backend/frontend types and focused lint
pass. Actual gateway health200 and anonymous correction401 pass. No live cloud
review,source/model switch or objective score increase. Previous403 volume/Jobs
and configuration gates remain inherited,not rechecked. Operator/QA owns approved
target/access and real source-bound correction/release evidence; completeness
assertion,actual publication and client acceptance remain separate.

## Controlled CSV candidate intake implemented locally — 1 November 2026

[Intake implementation/evidence](../outputs/controlled_intake_20261101/README.md)
adds Admin/Analyst Data source controls, immutable Databricks submission/retry,
candidate status and hash-verified issue/category downloads, plus strict notebook
validation and full candidate-envelope readback.496 gateway regressions,2 actual
Python-to-gateway report checks,15 offline pipeline cases and5 isolated browser
cases pass; backend/frontend types and frontend lint pass. No build alongside dev.
Local inspection finds intake disabled and volume/job ID absent. No real upload,
Job deployment/ACL check, period replacement, publication or client acceptance
occurred. Existing source/model pins and original scores remain unchanged.
Read-only Jobs and intended candidate-volume metadata checks return403 with the
current credential. Final task inspection found the original dev servers absent;
both were restarted with existing commands/environment. Gateway health/login
respond200 and anonymous intake401; original Gold validation is unavailable,
so live analytical readiness is not certified by that startup check.
Data/release operator next configures the approved private volume/Job under the
[runbook](CONTROLLED_SALES_INTAKE.md), then QA verifies real source-bound retries,
correction/reconciliation and separate release decisions. SO5 remains partial.

## Selected QA candidate published; hosted CI passes — 1 November 2026

[Candidate receipt](../outputs/release_candidate_20261101/README.md) records18 QA
source/test files on `codex/qa-closure-20261101` at2ff16698f7e78828d6dbbd60b2b0c778a1e6e2a6,
[draft PR3](https://github.com/IS-Capstone-Group9/medshield-dss-project/pull/3) into
`medshield/update_02`. Push41221043956 and PR41221091850 both pass backend,frontend,
Python,Docker and CI required. The isolated candidate also passes456 local gateway
tests,frontend types/lint and backend types. Unfinished controlled-ingestion code,
its gateway mount/assertions,and raw/local evidence are excluded;shared checkout,
index and existing services preserved. This supersedes the missing hosted-CI gate
for this selected candidate only. No merge/deployment or full QA/business approval.
Adrian/reviewer assesses PR3;missing real-role/session and operational restore gates
remain open under current silent-only accessibility scope.

## Final local revision checks pass — 1 November 2026

[Fresh verification](../outputs/final_revision_checks_20261101/README.md) records
passing frontend TypeScript/lint, backend source/script types and456 gateway tests
with zero failures/skips on the current dirty working tree. Logs and source hashes
are retained. No Next build ran alongside development; services and unrelated
work remain unchanged. These local results do not replace matching hosted CI,
real-role/session or operational restore checks, or reviewer acceptance.

## Engineering evidence consolidated; acceptance open — 1 November 2026

[Consolidated closure review](../outputs/step6_consolidation_20261101/README.md)
links all six steps, bounded results and remaining owners. Fresh identity checks
match291/291 Step4 and161/161 Step5 source hashes; earlier Step3 markup drift is
explicitly scoped against later silent verification. No new runtime test/CI pass
is inferred. Current dirty changes still need release-bound hosted CI; spoken
AT remains unverified under the current silent-only scope, real non-Admin/session
and operational rollback/restore gates remain open, and reviewer acceptance has
not been recorded. Consolidation is delivered; Step6 final closure is not granted.

## Step 5 local recovery checks — 1 November 2026

[Recovery evidence](../outputs/step5_recovery_20261101/README.md) records passing
isolated gateway rollback/reapply, two browser-only source failure/recovery cases,
11 loopback cancellation checks, 13 installer configurations, four Planning-scope
cases and a synthetic source-version pin test. Existing services and cloud data
remain unchanged. These do not certify hosted artifacts, identical live source
versions, controlled data correction/retry or managed backup/restore. The release/
data operator still supplies the approved isolated target, artifact/backup/source
identities and recovery procedure before full Step 5 acceptance. Step 6 closure
must retain these unverified gates and real-role/reviewer limitations.

## Step 4 permission verification — 1 November 2026

[Scoped role evidence](../outputs/step4_role_permissions_20261101/README.md)
records 28 passing live local HTTP observations: legitimate refreshable Admin
login and linked-role readback, permitted reads, disabled upload/incomplete
Planning rejection, anonymous/invalid-token denials, and anonymous frontend login
redirects. The existing Admin browser reaches nine pages and exposes the expected
scope/provider controls without running provider refresh. Thirty-eight isolated
tests cover role/session/identity recovery, explicit provider-expiry rejection and
exact development-session expiry boundaries. Live and synthetic receipts remain
separate. Only Admin exists per Adrian; real Manager/Viewer, actually expired or
unlinked Supabase sessions, direct RLS and full role UI/API acceptance remain
NOT VERIFIED. No role/account/source/model/publication changes or Step 4 closure.
Identity owner supplies legitimate test identities if required; reviewer may
explicitly defer unavailable role scope without converting it to a pass.

## Visual acceptance continuation — 31 October 2026

[Visual review and verified repairs](../outputs/step3_acceptance_review_20261031/README.md)
inspect66 native-pixel sheets from36 retained captures and add a fresh settled
27-page/viewport audit. Four repairs: compact phone Financial scope selector,
whole ledger summary amounts, warning contrast and Weather keyboard-scroll region.
Three fresh live tests, types/lint and whitespace checks pass; tested settled
states have zero automated WCAG violations. This is implementer self-review;
full human/physical-device acceptance is not inferred. Native tooling failed
initialization twice (including reset/retry), so actual AT01–AT10 spoken checks
remain NOT VERIFIED and full Step3 acceptance remains open. No analytical score,
source/model/publication or role change. QA/Adrian owns actual screen-reader
execution; engineering obtains matching hosted CI after publishing local patches.

## Step 3 scoped accessibility repairs verified — 31 October 2026

[QA receipt](../outputs/step3_ui_accessibility_20261031/README.md) records fresh
live Chromium responsive/expanded/blank-Planning and browser-only failure/recovery
checks after accessible-region/chart-name/focus repairs. 27 default, six research
and three Planning viewport cases have zero automated WCAG rule violations;
two failure/recovery cases and focused types/lint/contracts pass. This user-requested
scoped continuation does not close complete human visual/spoken-screen-reader,
real-role or hosted recovery acceptance. No analytical score/publication change.
QA/Adrian owns actual AT/visual review; engineering obtains hosted CI when the
local frontend patches are published. Earlier passing CI certifies HEAD7ee2fd6,
not these dirty changes. Existing source/model/operating-input gates remain.

## Forward-snapshot export adapter prepared — 31 October 2026

[Source-bound snapshot adapter](../outputs/company_php_snapshot_20261031/README.md) adds an offline pinned-Delta SQL planner and operator-receipt/export converter for the separate company-PHP comparison. It reconciles monthly/whole-window counts and signed financial components, retains source-quality labels, and rejects mixed identities, missing history and changed registered observations. Eight new tests/all19 forward tests pass;287 independent checks and the earlier229 checks pass. Registered forecast code/protocol and paper files are unchanged.

The SQL has not been executed against Databricks in this turn, and operator receipt truth/custody is not independently attested. Available preserved history ends September2026; a controlled October extraction is still needed for November1–3. No real issue, future score, accuracy gain or runtime/source/model/publication change is established. The controlled data/model operator owns that extraction and custody handoff. FINAL QA remains deferred.

## Company-PHP forward comparison registered — 31 October 2026

[Forward comparison tool and runbook](../outputs/company_php_forward_20261031/README.md) implement a separate offline protocol, exclusive grouped issue writer, consistency validator and mature-outcome scorer. Six fixed methods are compared across 12 monthly issues (November2026–October2027). Calendar leads1/3/6 correspond to source-relative leads2/4/7 with previous-month history; they are distinct from earlier historical1/3/6 experiments and the HOSPITAL unit protocol.

11 focused tests and229 independent checks pass;202 pre-existing tracked files are preserved. The actual October31 readiness check finds the issue window closed; no controlled snapshot was checked, real issue created or accuracy measured. November1–3 issuance requires a verified controlled October extraction, while the preserved source ends September. Source receipts/operator verification and local hashes do not independently attest warehouse truth or pre-target creation; independent custody remains an owner responsibility. No runtime/source/model/publication change or activation occurs. One-month/ABC improvement remains unresolved; FINAL QA and paper work remain deferred.

## Signed-component accuracy hypothesis evaluated — 31 October 2026

[Component study](../outputs/component_accuracy_20261031/README.md) executes12 fixed signed-sales recipes/480 points,including90 same-window mean controls. None meets the one-month improvement gate;mean6 remains selected. The best development WAPE58.82% trades against−22.30% bias and worse later errors. Changing only correction windows yields negligible gains. Corrections are0.2956% of positive recorded sales across81 months,but reach25.58% inOctober2020;source negatives remain intact.

8 tests/4697 independent source,prediction,metric/CSV and preservation checks pass. Existing3/6 research,ABC results,frozen/runtime/source/model/publication/score/paper remain unchanged. One-month/ABC accuracy is still unresolved. Analyst/model owner next freezes the tested registry and prepares a distinct company-PHP forward-evaluation contract before new controlled months are used;no future issue/actual created. FINAL QA stays deferred.

## Lagged activity / portfolio features evaluated — 31 October 2026

[Feature experiment](../outputs/accuracy_features_20261031/README.md) executes six one-month activity regressors and six prior-portfolio ABC candidates. None meets the predeclared overall selection guard. Development one-month WAPE68.08% improves on mean6 71.66%,but bias−10.24% fails≤5% and later errors worsen. ABC logistic macroF1 .5414 versus.5367 misses required+.02;higher XGBoost accuracy worsens A recall. Existing selections remain unchanged;prior lead3/6 research is retained separately.

18 tests/86579 independent source,as-of feature,metric/cohort/CSV checks pass over300 forecasts,1014 ABC cases and3175 feature receipts.41/83 validation cases have identical input features with mixed actual classes.81 existing positive-sales/negative-correction monthly components reconcile to the forecast source;component modeling is the next input-ready hypothesis,not an executed gain. No runtime/source/model/publication/score/paper change;FINAL QA deferred.

## Development-only accuracy improvement — 31 October 2026

[Accuracy experiment](../outputs/accuracy_improvement_20261031/README.md) implements ten origin-local error-adaptation recipes and four prior-state/class-balanced XGBoost challengers,registered before fitting. Development-selected bias corrections lower WAPE versus existing selected seasonal-naive references at leads3/6:audit63.97→59.72% and68.92→57.49%;inspected extension48.81→32.65% and53.22→40.27%.One-month/ABC selection is unchanged. Other simple baselines still outperform both new choices on audit;all alternatives/regressions are retained. No untouched-test or overall solved-accuracy claim.

1260 forecast points/126 score groups and848 ABC cases/40 groups reconcile through25121 independent checks;19 focused tests pass. New candidates do not establish the original absolute-bias≤5% promotion gate. Source/frozen selections/runtime/warehouse/model/approval/score/paper are unchanged. FINAL QA remains deferred;analyst/model owner retains one-month/ABC improvement and prospective/stronger-baseline evaluation.

## Model audit and versioned ETS correction — 31 October 2026

[Model repair evidence](../outputs/model_error_repairs_20261031/README.md) checks the user-supplied audit against retained runs and repairs a reproduced ETS numerical defect through new offline `scale_conditioned_ets_v1` recipes: origin-local reversible scaling and failed/missing-convergence rejection. Existing frozen adapters/artifacts/default model selections are unchanged.60 corrected fits converge;720 comparison points reconcile independently. Accuracy changes are mixed,including worse audit results;neither corrected ETS meets the development promotion guard.18 focused tests and4597 independent assertions pass. This is numerical reliability,not a solved forecast-error target.

The PDF mixes unsupported WAPE,small validation cohorts,synthetic external/AHP results and simulated operating outcomes. In particular,ABC100% established accuracy is2/2 validation cases,not held-out performance;forecast error is not stockout/expiry/solver/CR. Source-bound corrections and remaining model/data limitations are in the packet. No fresh warehouse read,source/model/publication switch,runtime change,original-score increase or paper edit. FINAL QA remains deferred.

## FINAL QA deferred by user — 31 October 2026

Adrian directs skipping the remaining FINAL QA and continuing system work. FINAL QA is **deferred**, with unfinished checks still **not verified**. Retain the [final sidebar evidence](../outputs/final_qa_sidebar_20261031/README.md) and earlier scoped results; do not repeat the final-QA loop or request its screen-reader, role or rollback prerequisites merely to continue implementation. Necessary focused verification of future implementation changes remains separate.

Active priority: continue source-supported system implementation under [the existing completion plan](SYSTEM_COMPLETION_PLAN.md) and [sales/external implementation status](SALES_EXTERNAL_IMPLEMENTATION_STATUS.md); paper remains deferred. This scheduling decision does not complete an original objective, raise scores, supply missing operating facts or grant release/business/model/publication approval. No application change or new test execution in this reprioritization turn.

## Final-source sidebar native acceptance — 31 October 2026

[Final sidebar evidence](../outputs/final_qa_sidebar_20261031/README.md) supersedes the prior disabled-browser limitation for this session. Existing Admin checks pass the repaired preview link at measured1706×960 expanded/collapsed,824×1024 tablet and392×844 phone: icon/one-line label or collapsed icon, name/focus, actual keyboard route and expanded pointer route. All9 normal SPA routes remain separate; departure/remount retains one owner and blank Planning assumptions/unchecked acknowledgment/disabled export. Actual screenshots and failed attempts retained; no new product repair or repeated unchanged numerical/type/build suite.

Adrian identifies himself as reviewer and asks QA to execute. Native/AX checks are self-review; no actual spoken screen-reader output or human signoff is supplied. Remaining full visual/expanded/filter/device, real non-Admin and final-source/hosted rollback acceptance stay open. Approved actual target/artifacts/operator/recovery remain unidentified; unchanged hosting discovery was not repeated. No account/CORS/source/model/approval/score/paper change, deployment or original-checkout write. FINAL QA remains open.

## Expanded branch/date QA and sidebar follow-up —31 October 2026

[Branch QA evidence](../outputs/final_qa_branches_20261031/README.md) records129 enabled keyboard-open/close cases, one deliberately disabled quantity picker,11 analytical-tab key transitions and six grouped native date/filter cases. An actual10-row daily CSV passes scope/prior-year/missing-value/false-approval metadata and rounded-total parity. Loaded Planning retains90 blank inputs; no operating facts invented. Those native checks precede the final narrow sidebar repair.

The plain Itemized sales preview link clipped in the collapsed rail; it now reuses standard nav-item/icon/nav-label markup with explicit name/title. Final types/lint, navigation and current hook checks pass; known prior-hook failure stays recorded. That packet’s final browser attempt refused local use with “Local browser use is disabled in Work settings”; the subsequent final-sidebar packet above supersedes this access limitation and closes its scoped native check. No bypass. Full visual/spoken screen-reader/real non-Admin/final-source/hosted rollback gates stay open. No source/model/role/CORS/approval/paper change, build alongside dev, commit/push or deployment.

## Default focus paths and read-only staging discovery —31 October 2026

[Remaining-focus QA](../outputs/final_qa_focus_paths_20261031/README.md) records all9 current/default desktop paths reaching the development-tool boundary:345 saved observations, including the complete120-button Overview calendar, with no inactive/inert/disabled focus and a computed outline on each sampled app control. Planning was in its current unavailable buyer-scope state; expanded/input/device paths remain separately scoped. No application code changed or unchanged numerical/type suites rerun.

Adrian confirms a reviewer can run actual screen-reader checks; the concrete checklist is ready but unexecuted. Asked to check staging directly, QA read both configured repositories' GitHub deployment/environment/release records (all200/empty), named hosting metadata in both checkouts (none), and accessible Vercel project names/Git links (no MedShield match). Docker daemon unavailable. No actual staging target/artifacts/operator/recovery binding was identified in these bounded sources; other accounts/providers remain unknown. Full visual/actual screen-reader/branch/device, real non-Admin and final-source/hosted rollback gates remain open. No source/model/role/CORS/publication/score/paper or original-checkout write.

## Named research table keyboard regions — 31 October 2026

[Accessibility continuation](../outputs/final_qa_accessibility_20261031/README.md) gives current/rolling and unit research tables7 distinct named scroll regions with explicit tabindex and focus styling. Chromium already auto-focused the prior unnamed wrapper; the repair improves explicit navigation semantics rather than proving a prior inability to scroll. Fresh final-source native Tab/Right Arrow checks pass all7 loaded tables at measured352×760. Types/lint and13 installer lifecycle configurations pass; actual before/final identities and failures are retained.

Additional Overview/Planning/expanded-field focus walks are bounded samples. Screenshot scaling/clipping, complete visual/focus-path/actual screen-reader review, real non-Admin and final-source/hosted rollback acceptance stay open. Only Admin exists; release operator still supplies approved origin/target/artifacts/access/recovery. No analytical formula/export/source/model/role/CORS/approval/score/paper or original-checkout change. FINAL QA remains open.

## Remaining panel transport and fresh Admin QA — 31 October 2026

[Panel QA evidence](../outputs/final_qa_panels_20261031/README.md) extends owned cancellation to independent research/diagnostic/region/SO1/STL panels, ledger/weather reads/exports and dated Planning review/select. Current/rolling stale errors cannot erase a newer load; reset/disposal and input invalidation retain generation guards. Thirteen installer configurations, nine grouped real HTTP ledger/weather checks, 59 dated cases, tournament/ABC/regional regressions, common/client/hook checks and final frontend types/lint pass. Known prior-hook failure remains retained.

Fresh browser access works. Admin scenario/download/departure/remount and measured three-viewport nine-page samples pass their bounded checks; actual Planning CSV reconciles 50 synthetic units/₱25 and regional CSV matches prior source-bound bytes. Source loading resolves to ready, one style owner/no duplicate IDs; no QA inputs/results remain. Screenshot clipping/scale artifacts, full visual/focus-order and actual assistive-technology review remain open. Missing historical current/rolling numerical fixtures are explicit unrun checks. Only Admin exists; real non-Admin and final-source/frontend/hosted rollback remain unverified pending identities and release operator's approved origin/target/artifacts/access/recovery. No role/CORS/source/model/publication/score/paper or original-workspace change. FINAL QA stays open.

## Common runtime cancellation extended — 31 October 2026

[Latest runtime QA](../outputs/final_qa_runtime_20261031/README.md) adds owned
transport cancellation for the main financial dashboard, heatmap, sector,
forecast-validation/publication check, stored research and external regression.
Replacement/reset preserves generation/handler guards, unrelated requests and
explicit source failures. A cancelled publication check cannot launch a benchmark;
a genuine publication outage still uses the separately labeled retrospective path.
Root-scoped completion/error events keep the loading shell attached to the current
source request when the initial load is replaced. Financial-scope continuation
stops on a superseded result.

Twenty-seven grouped loopback HTTP checks, eleven client/Planning checks, current
hook lifecycle cases, frontend types and lint pass. The retained prior hook still
fails its known chart-cleanup check; this is not a passed rollback. Admin reached
ready with one style owner before access changed. Browser tools subsequently report
local browser use disabled, including after the user reported enabling it and a
fresh tool session. Further native checks/screenshots/downloads were unavailable.
Other module/ledger/weather/dated-review request families, actual screen-reader
review, real non-Admin identities and final-source/hosted rollback stay unverified.
Earlier native downloads/screenshots remain inherited evidence. No production,
source/model/publication, account/CORS, score, paper or original-workspace change.

## Request cancellation and settled native QA — 31 October 2026

[Continued QA evidence](../outputs/final_qa_continuation_20261031/README.md)
repairs owned Planning/regional request lifetime: scope/input/reset/disposal abort
transport, while generation guards still reject late results. Real loopback HTTP
checks verify stream closure, pre-auth cancellation, error compatibility and an
unrelated panel request surviving Planning reset. Aborted POST body reads no
longer become an empty successful object. Regional compiled views, hook lifecycle,
frontend types/lint pass; actual Planning/regional CSVs remain byte-identical.

Nine desktop and18 tablet/phone view cases now retain controls/status/chart/table
inspection, with settled ledger replacements, named visible controls and no
measured document overflow. Phone keyboard scroll, selector invalidation and help
geometry/focus/Escape pass; native regional Loading → route-away → clean remount
is retained. DOM geometry, screenshot artifacts and actual screen-reader review
remain distinct. Only Admin exists; full final-source rollback/all request
families/real roles/hosted/assistive-technology acceptance remain open. Previous
isolated snapshots predate these changes. No account/CORS/source/model/publication,
score or paper change; no Next build, commit, push or deployment.

## FINAL QA continuation — 31 October 2026

[Scoped final-QA evidence](../outputs/final_qa_20261031/README.md) verifies the
repaired unavailable Planning scope and explicit All recovery in the existing
Admin browser. Actual incomplete/complete drafts, four atomic import rejections,
weighted/zero-capacity/legacy downloads and source/scope clearing pass. Five actual
CSVs/24 rows pass 460 independent checks. Repairs add owned-chart/global-handler
teardown, help dialog focus/Escape and named keyboard-scrollable Planning tables;
focused compiled/lifecycle checks, frontend types and lint pass.

Nine-page keyboard navigation at measured 1440×900, 770×1024 and 391×844 has no
document overflow; loading panels and screenshot paint/scale artifacts prevent
full visual/accessibility acceptance. User confirms only one Admin user/session.
Real other-role/RLS acceptance remains unverified. Actual isolated Next dev
current/prior/reapply starts but port3101 is rejected by the unchanged gateway
CORS policy; each fails visibly. Full source-backed frontend rollback/pending-
network cancellation and hosted rollback remain unverified; no approved target/
release/operator was supplied. Owned isolated services stopped; automatic review
blocked scratch cleanup. Original services/source/models/publication/roles/scores
and paper are unchanged. FINAL QA and WP13 account study are not complete.

Final pointer recheck exposed a761–1024px script/CSS drawer mismatch. The script
now matches CSS at1024px, hides closed-drawer focus targets and returns toggle
focus. Native pointer recovery at824px/770px, nine breakpoint regressions and
all27 expected keyboard routes pass after repair. Earlier isolated rollback
snapshots predate this final navigation patch; final-source rollback remains open.

## Retained test fixtures packaged — 31 October 2026

[Fixture packaging evidence](../outputs/ci_fixture_packaging_20261031/README.md)
provides a versioned 58-file retained regression package, exact hashes and safe
create-only restoration before backend/Python CI jobs. Clean-workspace verification
starts with no outputs directory; 453 backend, 458 Python service, 171 Databricks and 3 descriptive STL tests
pass with zero skips. Backend build/script types also pass.
Tests for restoration safety cover corruption, traversal, links, conflicts and
idempotence. The frozen rolling method test separates code-drift rejection from
mocked scheduling; production guards and retained study bytes are unchanged.
This closes the missing-fixture engineering task for the checked suites. Hosted
CI is not run or claimed; native/live-role/hosted-rollback, source/model/publication
and human acceptance gates remain separate. No dashboard analytical fallback,
warehouse/source/model pointer, approval or original-objective score change.

## Role/recovery and isolated rollback QA — 31 October 2026

[Scoped QA and Planning repair](../outputs/wp13_integrated_qa_20261031/README.md)
extends actual middleware coverage to the newer research/Decision Board/dated
routes: 287 synthetic-identity HTTP observations and a four-phase isolated
regional-route code rollback/reapply pass (21 combined tests). Compiled checks
cover four Planning scope cases, eight valid/87 rejected drafts, weighted/legacy
round-trip, 33 ordinary capacity and 58 dated capacity cases. Types/lint pass.
Native Admin inspection found a blank territory selector when the requested
scope vanished from refreshed choices; the renderer now preserves an explicit
unavailable option instead of silently selecting All. Final compiled regression
passes; native verification of the repaired state remains open. After an
interruption, fresh browser access reported disabled in Work settings. Broader
native/device/all-role/hosted rollback and human/publication gates remain open;
no original-objective score, real identity, warehouse or approval change.

## Gold-backed regional PHP review completed — 31 October 2026

[Regional PHP integration](../outputs/wp4_regional_php_ui_20261031/README.md)
completes the previously handed-off research consumer: immutable Gold candidate,
fresh-source gateway reconciliation, authenticated API, separate Forecast panel
and attributable review CSV. One candidate insertion, exact readback and a
zero-insert retry passed. CALABARZON retains 1,980 retrospective cases and 198
score groups; incomplete MIMAROPA/Bicol remain unavailable. The panel exposes
842 unreviewed source records in the registered CALABARZON window and preserves
missing recipes, development-only selection and unpublished status.

Fresh checks: 35 scoped backend/compiled frontend regressions, workspace/script
types, frontend lint, 198 actual-handler views, eight native Admin states and
seven actual CSV downloads (including narrow view). The independent receipt
records numerical/export reconciliation. Earlier 34 Python tests and 29,524
territorial-study assertions remain dated evidence, not newly executed here.
This closes the regional PHP review implementation, not territorial medicine-unit
forecasting, operational activation, broad all-role/rollback QA, publication,
client/SUS or adviser acceptance. No original-objective score is increased.

## Territorial financial research and prospective gate check — 31 October 2026

[Fresh territorial research](../outputs/wp4_territorial_research_20261031/README.md)
checks Gold source controls and executes a separately registered 22-recipe
lead-1/3/6 CALABARZON PHP tournament: 81 eligible contiguous months and 1,980
attempted predictions. Development references are mean_6 at leads 1/3 and
ridge_direct_a10 at lead 6; later inspected four-case WAPE is 26.14%, 58.56% and
63.37%. No operational model is promoted. MIMAROPA/Bicol have 56/38 eligible months
in the same 81-month window, with gaps, so remain unavailable for this protocol.
This is territorial financial evidence, not medicine-unit demand or a replacement
for the Decision Board's unavailable regional-unit forecast.

The current source has zero globally approved unit/forecast-eligible records;
existing BUPIRIGHT confirmation is HOSPITAL-only. At the actual 31 October clock,
the frozen prospective design's first November window is not open. The active
source still ends September; the first issue requires a new controlled candidate
through October. The actual adapter rejects the unregistered current issue month;
no issue/backdating/new source/model pointer is created. Three required missing
protocol fixtures were restored with exact preserved bytes, without re-registering.
Fresh 34 Python tests, script types and 29,524 independent checks pass; prior
backend/frontend/broad-study receipts retain their own dates. Charts/CSVs are
prepared offline, not runtime fallback or publication/human acceptance.

## ABC classifier research integration — 31 October 2026

[New ABC research integration](../outputs/wp6_abc_ui_20261031/README.md) adds immutable
Gold candidate readback, fresh product/year/month controls, authenticated gateway
and a separate Product review with metrics/cases CSVs. It reconciles 1,032 retained
cases and 40 cohort groups; the selected baseline stays prior_abc. Unassessed
held-out challengers, empty cohorts, calibration absence and unreviewed source
provenance remain explicit. The partial-2026 baseline has only 16% A recall and
all 210 label cases carry unreviewed-export target provenance; no model promotion,
SKU-family/clinical/unit approval, new fitting or objective-score change. The
Product renderer now preserves marked research tables. Existing dated capacity,
sales priorities and PHP research remain retained. Longer eligible territorial/
unit, prospective and real-domain evaluations, full native QA and human acceptance
remain open.

## Sales/external implementation execution — 30 October 2026

The [lead-1/3/6 PHP tournament continuation](../outputs/wp4_tournament_ui_20261030/README.md)
adds controlled immutable Gold candidate staging/readback, authenticated gateway
validation and a separate Forecast chart/table/CSV. Fresh monthly inputs match
the retained execution; 1,980 predictions and 198 score groups retain unavailable
recipes and development-only references. Lead 1 references `mean_6`; leads 3/6
retain `seasonal_naive`. The four-case inspected extension still has substantial
errors; this is not new fitting, untouched prospective assessment, regional/unit
forecasting or model acceptance. Existing model selections/pointers and objective
scores are unchanged. Eligible territorial/unit/
prospective/real-domain evaluations remain open.

The [regional product-priority continuation](../outputs/wp2_regional_product_priority_20261030/README.md)
connects a new bounded Gold-derived sales ranking to Decision Board v2 and CSV.
Fresh 1,329 area/month/product aggregate groups reconcile to regional controls;
CALABARZON has a nine-month 2025/2026 comparison. Distinct normalized source
labels remain distinct; missing prior product records and unsupported regional
comparisons remain unavailable. This is recorded-sales review, not verified
SKU quantity, clinical urgency, stock need or accepted forecast/classifier output.
V1 client compatibility remains checked. No warehouse/model/publication write
or objective-score change; remaining research adapters and real evaluations
remain engineering/model-owner work.

[Package status](SALES_EXTERNAL_IMPLEMENTATION_STATUS.md) and
[integration evidence](../outputs/sales_external_implementation_20261030/README.md)
record new offline methods, retained-source regional/financial/forecast/ABC
reports, Gold-derived STL strength API/table/CSV, and explicit official-bulletin
unavailability. Continuation adds a new 22-recipe lead-1/3/6 PHP tournament,
fixture-executed external surge/ablation workflow, exact five-case solver parity
and integrated authenticated 18-row Decision Board with missing-domain states.
The scoped BUPIRIGHT continuation adds 2,500 scenario sensitivity rows, unit
forecast error-scale translations and a bounded 27,000-policy-run simulation
(12 training months/six evaluated months). These use recorded sales with explicit
operating assumptions; higher simulated fill trades against lower turnover, and
zero short-window expiry is not measured company benefit or full WP11 acceptance.
The diagnostic continuation adds an actual matched-month BUPIRIGHT unit bridge
(₱2,450.00 signed net change) and five freshly read Gold anomaly ledgers, 863 rows,
exact monthly controls and top-five area/DR groups. October 2020 negative entries
remain signed; ledger localization is not causal or verified customer evidence.
Metadata-only stats/property maintenance is now accepted only through a complete
bounded history review; analytical Delta-0 pins and full source checks remain.
See [WP3 live receipt and limits](../outputs/wp3_regional_anomaly_ledgers_20261030/README.md).
WP10 now has a runnable normalization/AHP/sensitivity job, 31 executed synthetic
probes, independent arithmetic and a source-bound real-data unavailable report.
The retained company capture does not bind reviewed clinical/availability and
criterion/judgment contracts; synthetic stability is not company performance.
See [WP10 evidence](../outputs/wp10_ahp_mcda_sensitivity_20261030/README.md).
WP9 adds optional common-unit purchase capacity to both gateway allocators and
a42-case frontier with exact/three-model parity. Its source-bound BUPIRIGHT
scenario retains assumed operating inputs, nonbinding throughput proxies and no
weighted-versus-balanced improvement or measured benefit. [Versioned evidence](../outputs/wp9_capacity_budget_frontier_20261030/README.md)
includes a fresh five-proof rerun; historical captures remain unchanged.
The planning UI now carries optional capacity through request/draft/result/CSV,
preserving blanks/zero and rejecting mismatched returned constraints.33 compiled
cases and47 independent checks pass. [UI parity and limitations](../outputs/wp9_capacity_ui_20261030/README.md)
retained unverified native signed-in/layout/download review because browser
discovery was disabled during that earlier ordinary-interface execution.
Subsequent gateway implementation now enforces joint purchase capacity in dated
fixed review and quantity selection:144 synthetic cases/2,264 independent checks.
Existing five solver proofs were freshly rerun in that earlier execution.
[Versioned evidence](../outputs/wp9_dated_capacity_20261030/README.md).
The dated UI continuation now adds template/help/import validation, full-pack
capacity/selected-input readback and provenance-bearing JSON review records.
[New scoped evidence](../outputs/wp9_dated_capacity_ui_20261030/README.md) records
58 compiled dated cases,33 ordinary regression cases,45 focused backend tests,
frontend types/lint and72 independent enumeration checks. Fresh browser access
is available: signed-in dated zero/capped/uncapped, invalid-unit recovery,
input invalidation, ordinary capacity/draft/CSV and Decision Board downloads
were exercised;151 independent download/table checks pass. Earlier182 backend,
149 Python and17 packet receipts remain inherited, not fresh executions.
Exact device viewport/full responsive/accessibility, controlled cloud rollback
and client/SUS/adviser acceptance remain open. The walkthrough now includes
capacity tasks and blank SUS preparation; a bounded primary-source citation
check preserves A1–A9 as researcher assumptions without changing policy values.
Restored required migration fixtures retain exact original bytes.
Passing local tests and independent arithmetic are scoped evidence, not full
project completion. D1–D4 reviews, historical vintages, full source-bound
real-data domain evaluations, prospective outcomes, signed-in visual
QA and attributable client/adviser acceptance remain open; original scores and
operational/model/source approvals are unchanged. Next engineering/model owners
close the explicit implementation/evaluation exits; source/adviser/client owners
retain their respective factual and acceptance decisions.

## Source-page recheck delivered — 30 October 2026

[Implemented and verified source recheck](../outputs/source_recheck_20261030/README.md)
adds a read-only dashboard reload control with pending lock, blocked-reload retry
message and existing lifecycle cleanup. Native narrow-panel click/recovery and
source identity/candidate labels pass; compiled interaction checks,25 isolated
role/publication tests, frontend types/lint pass. No new ingestion/job retry,
warehouse/auth/model/approval or original-score change. Whole SO5 remains partial.
Next: consolidate system release readiness and original remaining gates, avoiding
unchanged repeated module/BSG checks. Paper deferred.

## Research/planning separation checked — 30 October 2026

[Boundary review](../outputs/planning_boundary_20261030/README.md) adds a compiled
regression: extra forecast/operating fields cannot fill85 blank assumptions over
five products; source replacement/failure clears state.19 backend tests, five
compiled baseline cases/four exports and8 valid/87 rejected draft cases pass.
Native Forecast-to-Planning navigation retains blank product inputs and explicit
scenario/no-calculated-result labels. No production repair, operational inputs,
new actual allocation/export, approval or score change. Next engineering: remaining
SO5 controlled-source validation/retry/provenance workflow; retain publication
gates and rejection of direct dashboard CSV ingestion. Paper deferred.

## Forecast research review verified — 30 October 2026

[Fresh source, error and UI checks](../outputs/forecast_review_20261030/README.md)
retain BUPIRIGHT4 mL/HOSPITAL/ampoules and false operational activation.18 backend
tests,40 compiled cases/eight chart views/two compiled exports/16 invalid contracts,
123 independent error/lead checks and backend script types pass. Native signed-in
lead1/3 labels, six/four targets and error readouts agree. No new actual CSV/mobile
review, model selection, operational approval or score change. Current comparison
is conditional retrospective research; prospective issuance still requires its
registered window and fresh controlled history. Next: integrated decision-support
review of explicit planning assumptions and research/operational separation.
Descriptive/diagnostic delivery retained; paper deferred.

## Selected diagnostic transaction evidence verified — 30 October 2026

[Transaction-level findings](../outputs/diagnostic_transactions_20261030/README.md)
reconcile eight fresh full ledgers/four selected product-period changes;59
independent checks match27 retained rows with source lineage and repeated rows
preserved. Backend script types pass. Opposite-period absence is under exact raw
labels; concentrated deliveries and no recorded rows do not prove sustained
growth, stockouts or lost demand. Suggested sales/source review actions retain
unverified causes. No runtime/source/model/approval/score change. Next engineering:
verify existing Forecast review target/channel/lead/error and research labels;
retain BUPIRIGHT HOSPITAL and operational/prospective gates. Descriptive delivery
remains intact; paper deferred and operating records remain unavailable.

## Diagnostic contribution follow-up verified — 30 October 2026

[Fresh source-bound findings and review actions](../outputs/diagnostic_follow_up_20261030/README.md)
reconcile four Gold-backed scopes (rolling year, July, April and August2026).
Independent product reconstruction passes9,694 checks;11 diagnostic tests and
backend script types pass after a stale ledger SQL fixture matcher is corrected.
Product labels remain needs_review and sectors proposed; increases and negative
offsets are retained. No runtime/source/model/approval/score change or business
cause confirmation. Next analyst/engineering: inspect transaction evidence for
the leading recorded changes and retain unresolved explanations. Descriptive
available-data delivery remains intact; no repeated BSG/operating-data intake.
Paper deferred.

## Available-data descriptive delivery checked — 30 October 2026

[Descriptive checklist and evidence](../outputs/descriptive_closeout_20261030/README.md)
records delivered financial/trend/coverage/product/area/filter/export behavior.
A real downloaded CSV exposed a fixed2017–2025 scope label despite2026 rows;
the export now follows the selected Data range. Corrected actual download passes71
independent checks;27 backend tests,55 regional views/165 CSVs, ten scope checks,
two new export-scope cases, frontend types and lint pass. Full Playwright/mobile
walkthrough was not rerun. Available-data engineering is delivered; **whole
original descriptive coverage remains50.0% and SO1 remains60.0%**, with no score
or approval change. Stable account/SKU/unit facts, complete territory history and
original acceptance exits remain open. Next: supported diagnostic investigation;
do not rebuild descriptive/BSG or repeat unavailable operating-data requests.
Paper remains deferred.

## Bounded financial/diagnostic walkthrough verified — 30 October 2026

[Signed-in desktop evidence](../outputs/descriptive_walkthrough_20261030/README.md)
verifies all three financial scopes, study-year exclusion and a rolling12-month
change investigation against independent dated-source sums. Ten compiled scope
checks and20 targeted backend tests pass. No application repair, new actual CSV
or mobile review, source/warehouse/model/approval change or score increase.
This is engineering self-review. Next: investigate the July/April/August recorded
contributions through supported product/buyer/transaction drilldowns; retain
unverified causes and missing identities. Operating records remain unavailable;
paper deferred.

## Recommendation clarity delivered — 30 October 2026

[Presentation and verification evidence](../outputs/recommendation_clarity_20261030/README.md):
Product and Area recommendations now show suggested owner and next check directly,
with longer rationale under collapsed Sales evidence. Signed-in native desktop
inspection confirms both pages and expanded Product rationale. Compiled contracts
pass80 product combinations/44 area views; all112 CSVs remain byte-identical to
prior packets. Frontend types and targeted lint pass. Implementer self-review,
not client acceptance; policies, source/model/approval gates and original objective
scores unchanged. Current operating records remain unavailable; paper deferred.
Next engineering: continue the supported descriptive/diagnostic walkthrough with
period/scope and evidence interpretation; no repeated operating-data request.

## Operating records unavailable — user clarification, 30 October 2026

Adrian confirms the project does not have the current inventory/batch-expiry,
supplier purchase-cost/lead-time and EOQ operating records discussed in the
[readiness audit](../outputs/operating_input_readiness_20261030/README.md).
Treat their unavailability as the current execution constraint. Do not keep
requesting the same records, repeat folder discovery/BSG or invent zero stock,
pack conversions, supplier terms, costs or measured benefits.

Continue the sales-backed descriptive/diagnostic outputs, transparent forecast
research and existing product/area follow-up recommendations. EOQ/ROP, weighted
allocation and FEFO remain explicitly entered-input scenario demonstrations.
No operational purchase quantities, stockout prevention, verified expiry-loss
reduction or turnover improvement can be established from the sales files alone.
The original SO4 outcome/operating-data requirements remain open; no scope
amendment, score increase or model/procurement approval is inferred. Any later
academic scope decision must be recorded separately. Paper remains deferred.

Next supported system focus: make the existing sales-backed recommendations
clear to a nontechnical reader, with selected period/scope, evidence, suggested
owner and follow-up. Preserve current model errors, missingness and source labels.
Do not present this follow-up policy as collaborative filtering or clinical urgency.

## Active Databricks sales folder validated — 30 October 2026

[databricks_updated_2 validation](../outputs/databricks_updated_2_validation_20261030/README.md)
passes the complete **200-test** local suite, **seven** generator checks, both
pinned release manifests and15 payload hashes. All ten CSVs preserve original
ordered values; eight are byte-exact, with2017/2021 differing only in BOM/newlines.
Captured Gold readback validates Delta0,40,171 itemized rows,39,286 technically
eligible rows and₱638,015,351.53 net. Local byte-manifest ID087bcd… differs from
Gold dataset e87cae…; keep those identities/source keys distinct.55 retained
capture checks and backend script types pass. No CSV/warehouse/runtime/model/
approval change, Spark rerun or score increase. This confirms historical-sales
workspace validity, not current stock/lot/supplier/lead/EOQ-cost evidence.
The user's nominated folder has been checked; those operating facts remain
unestablished in it. Paper deferred; continue supported engineering without
invented inventory or repeated BSG runs.

## Operating-input source discovery completed — 30 October 2026

[Fresh bounded readiness audit](../outputs/operating_input_readiness_20261030/README.md)
inspects146 visible MedShield tables/4,627 column names,208 named local source paths,
ten sales CSV headers, two sales workbooks and three hash-matching price-list copies.
No verified current-stock/lot/supplier/lead/EOQ-cost package is established. Exact
operating-field names were absent in the inspected warehouse scope; packaging
candidates and company selling prices do not supply those facts. Other catalogs,
restricted objects/payloads and unprovided records remain unknown.5,127 retained
evidence-integrity checks pass; backend scripts typecheck passes after explicit
shape guards in two verification scripts. No runtime/source/model/approval write
or original-score change. Next source/operations owner identifies one actual
product's dated stock/lots, billing/pack, supplier/lead/cost and demand-policy basis;
engineering validates source binding and reconciliation. Existing intake reused;
unknowns remain blank. Paper deferred.

## EOQ/ROP and weighted browser workflow verified — 30 October 2026

[Actual signed-in checks](../outputs/policy_weighted_browser_20261030/README.md)
now cover optional policy inputs/results, balanced and weighted allocation,
missing policy/active-score rejection, proof labels, three actual CSVs,
infeasible minimum, recovery and stale-table/export/acknowledgment clearing.
Independent arithmetic passes **533 checks** over15 exported rows/86 columns,
1,024 weighted combinations and1,000 EOQ pack-cost candidates. Current-source
shortlist; explicitly synthetic operating inputs. Local services started for QA;
no application/source/model/approval change, measured benefit or actual client
acceptance. Temporary inputs cleared. Original scores stay unchanged.
Next source/operations owners provide documented inventory/lots, units/packs,
supplier/lead/cost inputs; engineering validates existing intake and provenance
before a controlled operating pilot. Original identity/forecast/outcome and
acceptance gates remain; paper deferred.

## Original objective coverage reassessed — 30 October 2026

[Full 33-clause assessment](../outputs/objective_progress_20261030/README.md)
retains the original requirements and rubric: SO1 **60.0%**, SO2 **42.9%**,
SO3 **25.0%**, SO4 **37.5%**, SO5 **30.0%**; aggregate **12.5/33 = 37.9%**.
Only EOQ and ROP increase from0 to0.5 for tested entered-input methods. All five
objectives remain partial. These percentages measure provisional requirement
coverage; actual acceptance, verified inputs and measured benefits remain separate.
Descriptive/diagnostic/predictive/prescriptive coverage is50.0/50.0/27.8/37.5%;
these overlapping mappings must not be averaged. Fresh24 targeted backend tests
and491 assessment checks pass, including45 evidence/code hashes. No live source
read, browser action, model training, runtime/source/approval change or paper edit
this turn. Next ready engineering: actual EOQ/ROP and weighted-allocation UI/export
verification; preserve source-dependent identity/forecast/input/outcome gates.

## Authenticated dated planning browser review — 30 October 2026

[Actual signed-in browser evidence](../outputs/planning_browser_review_20261030/README.md)
now verifies template/import, gateway fixed-plan review and bounded selection,
actual JSON downloads, insufficient-budget rejection, recovery and stale clearing.
Independent enumeration of 1,024 combinations and 55 checks passes. Inputs are
explicitly synthetic; no actual client acceptance, verified operating inputs,
measured expiry/turnover outcome, source/model/approval write or application patch.
The subsequent 30 October assessment above supersedes the then-pending score
review. Browser results remain bounded engineering evidence.
Paper remains deferred. Prior dated packets retain their historical scope.

## Dated bounded purchase selection connected — 29 October 2026

[Quantity selection](../outputs/dated_purchase_selection_20261029/README.md) now
chooses whole packs within an explicit0–20-pack/one-date-slot product domain,
entered weight objectives and hard dated budget/supplier/fulfillment/expiry
constraints. It proves optimality within the domain or returns a feasible bounded
result with primary gap and unproved secondary spend. Full-plan readback, selected
snapshot/export and stale/failure clearing are connected. Fifty backend tests,
80 exhaustive synthetic cases/4,060 combinations/1,445 independent checks,
production25,000-node stress, compiled UI, both typechecks and targeted lint pass.
Fresh five-product Databricks/gateway-function QA is synthetic; unauthenticated
endpoint401. No authenticated browser/HTTP client acceptance, real input/model
verification, warehouse/approval/persistence write or measured expiry outcome.
Original scores not reassessed. Next: end-to-end planning and original-objective
gap review; paper remains deferred.

## Backend dated fixed-plan constraints connected — 29 October 2026

[Dated fixed-plan review](../outputs/backend_dated_plan_20261029/README.md) now
recomputes timelines at the authenticated gateway against fresh shortlist identity,
whole packs, shared exact-cent budget, supplier caps, aggregate fulfillment and
entered absolute projected-expiry limits. An explicit client action submits the
snapshot for calculation; results export separately from local comparison. It
reports feasible/infeasible with conflicts and does not select or optimize orders.
Forty-three backend tests,110 synthetic scenarios/2,194 independent checks,
compiled local/server-action UI failure/export cases, both typechecks and targeted
lint pass. Fresh five-product Databricks/gateway-function QA is synthetic; actual
unauthenticated endpoint401. Authenticated HTTP/browser/client review remains
unperformed. No warehouse/model/approval/persistence write, actual input verification,
measured expiry benefit or score reassessment. Next: dated purchase selection with
explicit objective/proof policy; paper deferred.

## Proposed purchase-lot timeline comparison connected — 29 October 2026

[Proposal comparisons](../outputs/purchase_lot_comparison_20261029/README.md) now
show each entered lot alone and all lots together versus an unchanged supply/
demand/reserve baseline. UI/export retain unmet and projected-expiry trade-offs,
per-lot conservation, outside-horizon supply and nonadditive individual effects.
Ten invalid proposal cases,24 prior structural rejections, compiled UI/clearing/
export cases,162 independent grid cases plus overlap/5,553 checks, frontend
typecheck and lint pass. Comparison is local entered-input evidence; it does not
check costs/budget/supplier caps or optimize/authorize purchases. No actual visual/
client acceptance, verified inputs, measured expiry outcome, warehouse/server
write or original-score reassessment. Next: backend time/expiry allocation contract;
paper remains deferred.

## Entered daily batch timeline connected — 29 October 2026

[Daily supply review](../outputs/supply_timeline_20261029/README.md) adds explicit
complete demand calendars and a 1–366-day FEFO/reserve scenario to local snapshots.
It exposes projected shortages/expiry, identified lots, per-day balances and dated
follow-ups, retaining source binding and false input/procurement/outcome flags.
Eleven timeline-invalid cases,24 legacy structural-invalid cases, compiled UI/
export/clearing checks,54 independent unit-token cases/2,430 checks, frontend
typecheck and targeted lint pass. No actual inventory, source-document, forecast
or outcome verification, actual visual/client acceptance, warehouse query/write
or server mutation. Existing purchase allocation remains separate. Next: proposed
purchase-lot timeline comparison and backend time/expiry constraint contract;
paper remains deferred.

## Dated operating snapshot review connected — 29 October 2026

[Planning input review](../outputs/operating_snapshot_review_20261029/README.md)
adds a source/scope-bound JSON template, batch/expected-receipt validation,
released/unexpired versus expired/held reconciliation, snapshot age and planning
stock/reserve mismatch findings. Import/export is local and audit-only; it neither
changes allocation inputs nor substitutes analytics. False document/unit/approval
flags remain explicit. Twenty-four invalid cases, isolated UI stale/failure/race
cases,36 synthetic cases/432 independent controls, frontend typecheck and targeted
lint pass. No actual visual/client acceptance, live warehouse read/write, verified
inventory, model approval or measured expiry benefit. Next: batch/receipt timeline
consumption and expiry-constrained scenario design; paper remains deferred.

## Lead-time and gross shelf-life screens connected — 29 October 2026

[Planning screens](../outputs/inventory_feasibility_20261029/README.md) add optional
post-receipt shelf-life days and a trace reference, prominent review counts,
lead/inbound gap details, EOQ/purchase-lot gross-capacity comparisons, drafts and
15 CSV fields. They preserve unknown versus zero and never label a within-ceiling
lot expiry-safe. Existing allocation methods and their proof scopes are unchanged;
expiry/delivery screens do not impose new constraints. Thirty-five backend tests,
120 synthetic grid cases/1,137 independent integer/export checks, compiled
policy/legacy/draft/round-trip cases, both typechecks and targeted lint pass.
Fresh five-product Databricks shortlist/gateway-function checks use synthetic
assumptions; actual unauthenticated solve is401. No visual/client acceptance,
warehouse/model/approval write, verified operating input or measured expiry benefit.
Next: dated operating-input and batch/receipt timeline validation; paper deferred.

## Weighted integer-pack allocation connected — 29 October 2026

[Weighted planning](../outputs/weighted_allocation_20261029/README.md) adds an
explicit method selector, entered revenue/growth/outbreak weights and normalized
scores, per-product priorities, objective/bound/gap display, draft compatibility
and 17 appended CSV fields. The gateway uses a bounded integer-pack search with
exact objective comparisons; optimality applies only to the entered weighted
fulfillment objective. Node-limited results retain feasible rows and visibly say
optimality is not proved. Balanced greedy remains the default.
Twenty-nine backend tests, 160 independent exhaustive cases (11,455 pack
combinations/1,527 checks), 259 CSV checks, compiled model/draft/round-trip and
legacy cases, backend/frontend type checks and targeted lint pass. A synthetic
stress case reaches 25,000 nodes with a positive certified gap. Fresh Databricks
shortlist/gateway-function execution uses synthetic inputs/scores; actual
unauthenticated solve HTTP is 401. No visual/client acceptance, verified operating
inputs, warehouse/model/approval writes or measured expiry benefit. Original
scores are not reassessed. Next: expiry/lead-time feasibility and input provenance;
paper remains deferred.

## Entered-input EOQ and reorder-point review — 29 October 2026

[Optional policy review](../outputs/inventory_policy_scenario_20261029/README.md)
is connected to the existing authenticated planning solve, per-product optional
fields, policy table, drafts and 19 appended CSV fields. Constant-demand EOQ,
whole-pack lot-cost comparison and exact-ceiling reorder point use entered inputs;
reserve is added once. Single-lot budget/supplier warnings do not imply shared
feasibility. Existing bounded greedy allocation is unchanged in method.
Twenty backend tests, backend/frontend type checks, targeted lint, compiled
policy/legacy/draft checks and 496 independent arithmetic/export checks pass.
A fresh Databricks five-product shortlist was used with synthetic QA assumptions;
actual unauthenticated solve HTTP is 401. Visual/client acceptance is unperformed.
No warehouse/model/approval writes, verified operating inputs or measured expiry
benefit. Original objective scores remain unchanged pending clause reassessment.
Next: weighted allocation-method and feasibility evidence; paper stays deferred.

## Product follow-up recommendations connected — 29 October 2026

[Product actions](../outputs/product_action_recommendations_20261029/README.md)
now show up to three leading labels for the selected Commercial review focus,
with expandable reason/owner/follow-up and seven appended export fields for every
queue row. Policy distinguishes unsupported sales, signed adjustments, negative
supported profit, comparable declines and margin gaps from service review.
Fresh Databricks verification matches 40,171 tested source records; 80 compiled
scope/focus combinations, 24,164 exported rows, independent Decimal policy checks,
frontend type checking and targeted lint pass. Actual visual/client review remains
unperformed. No source/model/warehouse/approval or original-score change. Next ready
engineering: explicit-input EOQ/ROP/allocation; source-dependent original gaps
remain open and paper work stays deferred.

## System priority and area recommendations — 29 October 2026

User directs system completion before further paper work. The
[system plan](SYSTEM_COMPLETION_PLAN.md) retains all original SO1–SO5 requirements.
[Area follow-up recommendations](../outputs/system_recommendations_20261029/README.md)
now appear in Area Prioritization and seven appended CSV fields. Actions use
observed contribution and each area's matched months, with suggested owners and
follow-up checks; no causal, stock-quantity or measured-benefit claim. Fresh
Databricks source controls match; 44 compiled views/198 rows and independent CSV
decisions pass, as do frontend type checking and targeted lint. Browser attempt
was denied by Work settings, so actual visual acceptance remains pending.
No warehouse/source/model/approval changes or original-score increase. Next
supported engineering: product actions and remaining objective requirements;
paper preparation/assembly is deferred.

## Figure and evaluation companion verified — 29 October 2026

[Replacement figures and Table 3.5 reconciliation](chapters/MedShield_Figure_Evaluation_Alignment_20261029.md)
provide three editable SVG diagrams and eleven evidence/remaining-criterion rows.
The original figures on PDF pages 14, 71 and 88 are mapped to prepared replacements;
original targets remain intact. All three PNG previews were visually inspected;
51 document/source checks and 26 local links pass. Original PDF and formatted
Chapters 4–5 hashes are unchanged. Complete thesis insertion, final pagination,
prototype-by-prototype captions and scholarly citation audit remain open. No
runtime, warehouse, model, approval or objective-score change.

## Chapters 1–3 working alignment passages verified — 29 October 2026

[Current alignment companion](chapters/MedShield_Chapters_1_3_Alignment_20261029.md)
contains ten substantive insertion/replacement passages tied to the original
149-page baseline and current results. Five original objectives are reproduced
with whitespace normalization only; no scope removal or accepted amendment.
Source hash/page count, passage anchors, current evidence links and 128 document
checks pass; ten original pages were visually inspected, including the DII/RSI
and evaluation tables. The original PDF and formatted Chapters 4–5 are unchanged.
This is a companion, not complete institutional Chapters 1–3 integration. Final
printed pages, incorporation of prepared diagrams/Table 3.5, prototype captions, scholarly citation
audit and adviser acceptance remain open. No live analytics/model/user test or
objective score change. Continue complete editable assembly and figure/citation
consistency without pausing for walkthrough responses.

## Formatted working Chapters 4 and 5 verified — 29 October 2026

[Editable working chapter packet](../outputs/formatted_chapters_20261029/README.md)
contains 27 rendered pages, eight native tables and 70 evidence links. Source
body text matches the current canonical Markdown in order; its hash is unchanged.
The packaged renderer failed because LibreOffice is absent. Installed Microsoft
Word rendered a read-only copy, then all final page images were inspected after
layout repairs. Title styling, short tables, year/list detection and a blank
chapter-break page were corrected. No client, model or new analytical test is
inferred from formatting. Source PDFs and older releases are preserved. Remaining
full-thesis Chapters 1–3 assembly, institutional citation/figure requirements and
adviser/client acceptance are separate; this is a working draft, not a final
academic submission. Continue supported work without requiring walkthrough answers.

## Current methods/results/conclusions aligned — 29 October 2026

[Working manuscript synthesis](../outputs/manuscript_current_synthesis_20261029/README.md)
now uses the current 40,171-row original-source population in Chapter 5 and
explicitly labels the earlier 40,160-row correction as historical. Current
supported findings, original SO1–SO5/four-analytics scores, unissued prospective
preparation and engineering-versus-client evidence are separated. Chapter 3's
guide now includes existing observed 2026 records, removes contract-product
allocation wording and preserves actual model/source windows. Document/arithmetic/
trace checks pass; no fresh model, warehouse, browser or client execution.
This is Markdown integration; formatted manuscript and academic acceptance remain
open. Adrian asks autonomous continuation rather than walkthrough questions;
developer/client interpretations remain unrecorded and do not block unrelated
engineering/writing. Next writer checks formatted assembly and cross-chapter
scope consistency, preserving original commitments and source documents.

## Client interpretation review refreshed — 29 October 2026

[Current readiness handoff](../outputs/client_review_readiness_20261029/README.md)
updates the canonical walkthrough for the delivered forecast consistency panel
and six short reviewer questions. Role attribution, unaided versus assisted
understanding and observed feedback are explicit. All six existing client
results remain byte-identical/not_run; prior operator PASS is retained evidence,
not a newly executed client session. No browser/warehouse/source/model run or
runtime change. Next reviewer identifies their role and starts A1; engineering
addresses reproducible feedback. October-dependent research and original-scope
gates remain separate; existing objective scores and release decisions unchanged.

## Gold-to-writer adapter prepared and locally verified — 29 October 2026

[SELECT-only adapter](../outputs/unit_gold_adapter_20261029/README.md) reads pinned
Gold receipt/row pairs through an injected query or live Spark entry point,
reconciles the 50 historical scoped rows, preserves signed quantities/quality
and produces writer-compatible inputs. Eight adapter plus twelve writer test
methods and 56 separate rational checks pass on synthetic query responses.
Actual stored receipt encoding/hash/schema is respected; initial fixture schema
assumptions were corrected. Prior registered and writer packets remain unchanged.
No live Spark/warehouse run, new business input, forecast issuance or serving
change. This validates local integration, not source completeness or cryptographic
proof of a live query. Supports immutable Delta0 successors with unchanged scoped
history/master; restatements require separate review. Next source-dependent step
is controlled eligible October intake/new Gold publication, then a within-November
adapter run and evidence review. Current October availability is unconfirmed;
client walkthrough and supported paper/system completion continue independently.

## Offline prospective issue writer verified — 29 October 2026

[Writer and input contract](../outputs/unit_issue_writer_20261029/README.md)
implement the registered baseline recipes, real-clock CLI, explicit issue/source
leads, source/receipt/history guards, complete-cohort validation and atomic
exclusive local persistence. Twelve synthetic test methods pass, including hand
arithmetic, source/timing failures, tampering, concurrent creation, overwrite
rejection and read-only validation. Prior registered artifacts remain byte
unchanged. No real forecast, new actual, warehouse/browser execution or serving
change. Local receipt consistency is not independent Gold verification; the
controlled extraction adapter/receipt is now locally tested as described above.
Retained source still ends September, so October input is not assumed ready.
Original SO3 and all release/operating gates remain unchanged.

## Prospective unit-research design registered — 29 October 2026

[Local registered design](../outputs/unit_prospective_protocol_20261029/README.md)
freezes four baseline recipes and 96 blank planned cases across 12 monthly issues,
November 2026–October 2027. Named issue-month leads 1/3 are source-relative leads
2/4 because history stops one month before issue; do not equate these with the
earlier retrospective design. Current retained observations still end September
2026; October input is not assumed available. Registration hashes and 502
calendar/scope/integrity checks pass. The subsequent writer delivery above
supersedes design-time implementation status; no business-data forecast execution,
future actual read, warehouse/browser run, serving change or accuracy result.
Business MAE/WAPE limits remain unset; no approval or original SO3 score increase.
Next engineering prepares the controlled extraction/verification adapter;
analyst/model owner issues only after fresh controlled inputs within the named
window. Missed cases stay unissued. System/client review and honest paper
completion need not wait for the annual future evaluation.

## SO3 error consistency connected and verified — 29 October 2026

[Paired-error and scored-month sensitivity review](../outputs/forecast_robustness_20261029/README.md)
adds an expandable Forecast research diagnostic and 14 appended CSV fields.
Seasonal naive has lowest full-cohort MAE but retains lowest MAE in only 5/6
fixed-prediction target-omission checks at lead 1 and 2/4 at lead 3. The small,
different within-lead cohorts do not establish operational superiority. Fresh
Gold-backed read, separate rational reconstruction, compiled failure/contract
checks and actual signed-in both-lead tables/downloads pass; bounded wide/narrow
layout verified. Confirmed BUPIRIGHT/HOSPITAL/ampoule scope, source identity and
false operational flags remain visible. No fit, source/table write, future unit
forecast or new approval. Original SO3 remains 2/8 (25%). Working Chapter 4
Section 4.0.16/E37 integrated; formatted manuscript not regenerated. Next analyst/
model owner registers prospective evaluation before later accepted actuals.

## Conservative cost-precision proposal prepared — 29 October 2026

[Offline finance review package](../outputs/cost_precision_review_20261029/README.md)
adds source-status, positive quantity/net, quantity-basis and profit-consistency
conditions to the earlier mathematical rounding hypothesis. Of 1,346 mismatches,
1,047 pass the conditional review rule; 299 are deferred. All actual margin flags
remain excluded. The conditional impact leaves net sales unchanged and is not
new earned profit or a revised financial result. Thirteen hand controls and a
separate full-cohort fixed-point reconstruction pass. Inputs are hash-verified
retained captures; no fresh warehouse read, runtime/table/source/model/approval
change or original score increase. Finance precision evidence/decision remains
unrecorded; the working form has no runtime consumer. Supported SO3 evaluation
can continue independently of this pending finance proposal.

## SO1–SO2 CSV content reconciliation and factual queues — 29 October 2026

[Fresh original-source review](../outputs/so1_so2_data_gaps_20261029/FINDINGS.md)
reconciles all ten local project CSVs with uploaded originals: seven source hashes
match; 2017/2021/2026 have identical ordered parsed fields after BOM/newline
normalization, preserving order/duplicates. No changed logical records or BSG
rerun. Gold controls and eight highest-value Silver cost cases are revalidated.

The 2,488 net-eligible unsupported-margin rows cover ₱71,060,429.61 recorded net,
not estimated missing profit. A hypothetical cent-rounding bound covers 1,095 of
1,346 cost mismatches; 251 exceed it. All remain excluded pending source precision
evidence/policy review. Exclusive causes and 114 source-linked cost groups,
63 unallocated label/year groups, and 885 net-value exclusions are ready for
owner review. Registered transaction headers contain no explicit stable client-ID,
SKU-ID or delivery-address column; source references cannot supply those meanings
by themselves. The quantity definition now reflects scoped recorded-count versus
physical/model use. Separate fixed-point checks and scoped TypeScript pass.
No source/table/runtime/model/approval change or original-objective score increase.
Working Chapter4 Section4.0.15/E36 is updated; formatted manuscript unchanged.

## Integrated operator walkthrough executed — 29 October 2026

[Actual A1–A6 engineering review](../outputs/client_acceptance_20261029/operator/README.md)
passes the named regional/Product/Area/unit-research/planning/draft/source flows.
Nine actual CSVs (863 rows) match all retained expected fields in 30,348 checks;
CLINTOP inspection preserves exact dates/category/source, and missing/infeasible/
draft-clearing states pass. This is signed-in Admin self-review, not client
acceptance or a full role/coverage/usability study. No application defect or
runtime fix, warehouse/model/approval change or BSG rerun. The prepared client
record, original scores and operational/academic gates remain unchanged.

## Integrated client walkthrough prepared — 29 October 2026

The [six-task SO1–SO5 review guide](CLIENT_ACCEPTANCE_WALKTHROUGH.md) and
[unexecuted client record](../outputs/client_acceptance_20261029/review-record.json)
consolidate existing technical evidence. Local links, record consistency and
selected sealed-packet hashes pass; no new client/browser/warehouse trial ran.
The system-testing specification now labels older v20 values/controls historical
and routes current execution to the original-source Delta0 guide. Original
scores, release gates and manuscript results are unchanged. Client performs
the review; engineering resolves reproducible defects; named factual and scope
requirements remain open. [Preparation evidence](../outputs/client_acceptance_20261029/README.md).

## SO5 signed-in draft and module workflow verified — 29 October 2026

[Actual workflow evidence and five-clause findings](../outputs/so5_workflow_review_20261029/README.md)
close the bounded draft demonstration gap: two real downloads preserve blanks/
zeros; restoration clears a completed allocation/baseline/export and acknowledgment;
the gateway rejects solving before review; stale/acknowledged/malformed/oversized
files leave entered values intact; valid-file recovery passes. All five named
modules open with keyboard Enter. Data Source displays governed Databricks
handling and original itemized candidate/Delta0 provenance.

Three valid/16 invalid compiled validator cases and 151 separate assertions over
actual files/DOM captures pass. No runtime defect or patch, new ingestion/
publication transaction, warehouse/model/approval write, purchase, credential or
settings change occurred. Actual scope is signed-in Admin and synthetic planning
assumptions; it is not full role coverage or measured client usability. SO5 remains
1.5/5 (30%), partial: live official Signal-2, evaluated collaborative filtering,
accepted future procurement inputs and ingestion retry/correction/publication
remain open. Working Chapter4 Section4.0.14/E35 is updated; formatted manuscript
and client/adviser acceptance are separate. No BSG rerun is needed.

## SO4 entered-stock baseline comparison — 29 October 2026

[SO4 comparison and eight-clause findings](../outputs/so4_baseline_review_20261029/README.md) add reserve-protected no-purchase coverage, additional covered units,
pack excess and remaining-gap reasons to Prescriptive Planning and its CSV.
Product units remain separate; mean percentages give each product equal weight.
The active bounded greedy allocation rules are unchanged, without a global
optimality claim. Details are expandable; input changes/infeasible results clear
stale comparison, export and chart state.

Fresh itemized Gold shortlist/actual401, 19 focused backend tests, compiled
scenario/export controls, actual signed-in table/CSV, 872 separate Fraction/Decimal
assertions, types/lint and bounded wide/narrow layout pass. Inputs are explicitly
synthetic QA assumptions, not verified demand, inventory or supplier values.
Viewport reset; no source/table/model/approval write or purchase execution.
Original SO4 remains **2/8 (25%)**, partial: EOQ/ROP/LP, verified operating inputs
and measured expiry/turnover outcomes are open. Working Chapter4 Section4.0.13/E34
records the result; formatted manuscript and business/academic acceptance remain
separate. No BSG rerun is needed. Operating-input owners retain those gaps while
engineering can continue supported SO5 workflow work.

## Browser restored; pending SO1/Area/Forecast UI checks completed — 29 October 2026

[Executed live consumer review](../outputs/live_browser_completion_20261029/README.md)
supersedes earlier disabled-browser statements for the named selections. Actual
signed-in checks cover eight confirmed-area scopes, the final SO1 six-column
comparison and both unit-research leads/all eight baseline chart controls.
Eleven actual downloaded CSVs (91 rows) reconcile in 3,893 checks. Wide/narrow
layouts retain contained table scrolling and no document overflow. One real
Forecast defect was fixed: the long legend clipped at narrow width; the concise
legend now fits while the full method/lead stays in the selector and canvas
accessible description. Final controls, representative plots and compiled
regression/types/lint pass. Viewport overrides were reset.

Stopped local services were restarted with existing commands; no permissions or
credentials changed. Working Chapter4 Section4.0.12/E33 records the bounded QA.
Earlier implementation packets retain their original capture status; this is
the superseding live evidence. No source/table/model/forecast/approval or original
objective-score change. This is technical consumer verification, not complete
source coverage, measured client usability or business/academic acceptance.

## SO3 unit research readout and historical chart — 29 October 2026

[Research review implementation and evidence](../outputs/so3_research_review_20261029/README.md)
adds lead-specific plain-language error readouts, exact origin/target/source
calendar bounds and an expandable recorded-versus-baseline chart to the existing
BUPIRIGHT HOSPITAL/ampoule panel. The selector changes only historical chart
comparison, not operational model selection. Both leads and all four baselines
retain the same within-lead scored cohort. Consumer guards recompute metrics and
reject unequal cohorts, source-window changes or score inconsistencies.

Fresh Gold/artifact readback and actual 401 pass; all 40 points, eight score
groups/chart views and two CSVs reconcile in compiled tests and 836 separate
Decimal assertions. Sixteen invalid-contract mutations, zero-denominator/tied
readout and failure/disposal cases, nine backend reader/route tests, types/lint
pass. New visual/responsive/actual-download checks remain unverified because
local browser use is disabled; no setting was changed. Seasonal naive has the
lowest observed MAE (13.17 ampoules, six lead-one targets; 9.75, four lead-three
targets), without champion selection or business error acceptance. Source ends
September; the artifact contains no December prediction. No fit, future output,
warehouse/approval change or score increase. SO3 remains 2/8 (25%) under the
original criteria. Working Chapter4 Section4.0.11/E32 records the bounded result.

## SO2 confirmed-area review implemented — 29 October 2026

[Confirmed delivery-area implementation and findings](../outputs/so2_area_completion_20261029/README.md)
replace the primary Area Prioritization presentation with a Gold-backed nine-label
review using the same immutable mapping as SO1. Independent year/region controls,
recorded contribution, observed ABC, matching-month growth, supported-cost counts,
unallocated labels and provenance-bound CSV are implemented. The older proposed
geography section is hidden while the new panel is mounted, never used as fallback.
A fixed-scope authenticated endpoint validates the complete area-month source hash.

Fresh Gold controls and actual unauthenticated 401 pass. Forty-four compiled
selections/exports (198 area rows), 10,203 separate Decimal assertions, backend
source/route denial and failure checks, product regression, types/lint pass.
New-panel signed-in visual/layout/actual-download checks are unverified because
local browser use is disabled in Work settings; no setting was changed. Full
history's five A labels account for 86.14% of positive confirmed-area net, not
80% of company sales. Product observed ABC and this area-net basis are distinct
from predictive XGBoost and from verified inventory slow movers. Working
Chapter4 Section4.0.10/E31 is updated. No source/table/model/approval write or
original-objective score change; SO2 remains 3/7 (42.9%). Stable accounts/SKU
families, complete geography and inventory/target acceptance remain open.

## SO1 regional findings and system delivery — 29 October 2026

[Available-data delivery and five-clause findings](../outputs/so1_regional_completion_20261029/README.md)
adds financial allocation beside record allocation, three-region matching-month
comparisons, a provenance-bound findings CSV, and explicit no-record explanations
with the last regional source month. Fresh Gold/mapping/STL readback agrees with
prior controls. Confirmed delivery regions represent 18.12% of full-history and
4.12% of 2026 recorded eligible itemized net; unknown/channel labels remain
unallocated. CALABARZON supports nine 2026 matched months; confirmed MIMAROPA/Bicol
records end in 2025-10/2023-09. Their missing values remain unavailable.

Compiled checks pass 55 selections, 165 exports and retained financial/STL
regressions; separate Decimal reconstruction and four actual browser findings
CSVs reconcile. Actual signed-in filters, missing-region explanations and
fitted/no-fit states pass. Wide/narrow layout was checked before the final
six-column label simplification; final compiled/types/lint pass, but that last
visual repeat is unverified because browser use was disabled in Work settings.
No settings were changed. Working Chapter4 Section4.0.9/E30 integrates the result.
Available-data implementation is delivered; whole original SO1 remains partial.
The 3/5 (60%) provisional original-clause score is unchanged. Older claims that
no regional mapping or visual evidence exists are historical; incomplete source
attribution/history, origin-safe forecasting linkage and full original academic
acceptance remain distinct. No source/table/model/approval write or BSG rerun.

## SO2 commercial client workflow verified — 29 October 2026

[Bounded source-to-dashboard review](../outputs/so2_client_review_20261029/README.md)
checks a fresh original Gold read, 20 period/category populations, all four
commercial queues, actual signed-in filters/inspection and nine downloaded CSVs.
Separate arithmetic passes 211,394 checks; actual export reconciliation passes
61,730 checks across 1,991 rows. Compiled UI covers 80 view/focus combinations,
24,164 export rows, 68 inspection cases and unavailable-state clearing/recovery.
Wide/narrow layout checks retain contained table scrolling and no document
overflow. No runtime defect was established; invalid intermediate date input
was correctly rejected. Working Chapter4 Section4.0.8 / E29 is updated. This
strengthens bounded SO2 workflow evidence, without changing objective scores,
source tables, approvals or models. Verified SKU/account identities, cost facts,
full-objective/client/academic acceptance and operational use remain separate.
Next analyst/finance owner reviews material unsupported-cost and negative-profit
cases using the linked source evidence. Exact counts, source identity and limits
are retained in the packet; formatted paper unchanged.

## SO1 client explanation, exports and Chapter 4 verified — 28 October 2026

[Three-part client-view delivery](../outputs/so1_client_review_20261028/README.md)
adds a collapsed CALABARZON June explanation using the live regional Gold response,
with correct selected-scope and source-identity guards. Fifty-five region/year
compiled views, 1,185 calendar slots, 110 exports and 33 STL selections pass;
both original/financial SO1 regressions remain intact. Fresh source parity,
200/401 checks, actual signed-in selected regional states and downloaded CSV
contents (249 separate checks) pass. A narrow viewport checks card stacking and
June text wrapping without document overflow; the override was reset. These are
bounded technical/layout checks, not measured client usability or whole-SO1
acceptance. Working Chapter4 Section4.0.7 / E27–E28 integrates source/date/cost
findings and consumer validation; formatted manuscript unchanged. Source tables,
approvals, models and objective scores are unchanged. Existing completeness,
full-region attribution, daily assumptions and origin-safe linkage gaps remain.

## June delivery-date interpretation retained; cost flags verified — 28 October 2026

[Fresh Silver/Gold and local CSV source validation](../outputs/june_source_validation_20261028/README.md)
follows Adrian's direction to use the recorded source of truth. The 167 Quezon
rows explicitly retain DATE DELIVERED = 9 June 2026, with separate DATE = 18 August;
the purpose of the latter is not established. Do not move sales or repeat the
source-interpretation confirmation request. All 240 June 2026 records match the
local CSV on the selected 12 fields, preserving duplicates; uploaded/local byte
hashes differ, so physical row numbers are not interchangeable. Fresh stored
Silver payload hashes and all 344 June 2025/2026 Gold references/amounts agree.
Separate fixed-point checks reproduce 26 cost-formula mismatches, one profit
mismatch and two missing costs. These 29 rows remain in eligible net sales but
outside supported gross profit. No correction, source/table/runtime/model/
approval or objective-score change. Actual delivery facts/completeness and new
cost evidence remain distinct from technical source agreement. Next source/
finance owner may resolve cost facts; engineering/QA continues bounded SO1 review.

## Territory baseline simplified and June exception traced — 28 October 2026

[Executed source review and UI evidence](../outputs/regional_june_review_20261028/README.md)
puts confirmed regional cards, matched-month finding and monthly chart first;
company/raw-label tables and retrospective methods use collapsed details. Coverage,
cost support and unreviewed-source status remain visible. Existing financial/STL
contracts and exports are preserved. Fresh 344-record June extraction reconciles
PHP1,405,737.01 recorded net increase to Quezon growth offset by Batangas decline.
All June 2026 records remain unreviewed; 170 retain source/delivery-month flags.
This is localization, not a verified business cause or demand/forecast approval.
Separate reconstruction and focused compiled UI/types/lint pass; the packet records
actual browser scope and limitations. No source/table/model/approval or objective
score change. Next source owner/analyst reviews date/formula/coverage evidence.

## Confirmed regional seasonality connected to SO1 - 28 October 2026

[Executed regional STL and connection](../outputs/so1_regional_stl_20261028/README.md)
add source-bound trend/seasonal/residual chart, table and CSV inside the existing
regional view. CALABARZON has one qualifying 81-month run (2020-01–2026-09).
MIMAROPA and Bicol max at 19 and 31 contiguous months, so retain observations and
no fit under the inherited 36-month/no-imputation method. The 2025/2026 matching
January–September CALABARZON net increase is PHP124,708.29; the retrospective
component bridge reconstructs it without causal or forecast claims.

Fresh source/candidate/Delta readback and zero-create verify, six analytical and
21 backend tests, 55 retained financial plus 33 STL compiled views, separate
calendar/source/bridge reconstruction and type/lint checks pass. One diagnostic
fit, no forecasting model training or future output. Original source/mapping/
master/model pointers unchanged; financial/external/model approvals remain false.
Local dev services were stopped and restarted with existing commands; reader,
health/frontend 200 and unauthenticated new endpoint 401 pass. A later signed-in desktop walkthrough checks CALABARZON 2026/full history and the Bicol/MIMAROPA no-fit states, with screenshots and export-button exercise. Mobile/responsive review and independent downloaded-browser-file inspection remain unverified. Do not infer whole-SO1 acceptance or
change objective scores from this technical pass. Existing nine-label and unit
confirmations are reused. Working Chapter4 Section4.0.6/E26 carries the scoped
finding; formatted manuscript unchanged.

## User-confirmed delivery regions connected to SO1 - 27 October 2026

[Executed regional mapping/consumer and evidence](../outputs/so1_regional_connection_20261027/README.md)
record Adrian's direct confirmation that nine exact source labels identify actual
delivery areas in the named provinces. Current PSA province-region membership
supports the grouping. A new immutable Delta-0 mapping candidate and authenticated
Gold reader feed Regional sales inside Territory baseline, with region/year,
paired financial totals, matched-month YoY, regular-calendar chart and two CSVs.
Confirmed labels allocate 19,455 records and PHP115,614,895.77 net; 20,716 records /
PHP522,400,455.76 stay unallocated. The four buckets conserve all 40,171 records,
PHP638,015,351.53 net and PHP334,666,271.55 supported gross profit. Unreviewed-source
status and unknown completeness remain explicit. HOSPITAL/GOVERNMENT and raw
BICOL/MINDORO remain unallocated; the three regional groups are not complete markets.

Fresh Gold/candidate/Delta readback and zero-create verification, 13 backend tests,
55 compiled views/1,185 month slots/110 CSVs, separate Decimal/date reconstruction,
prior SO1 financial UI regressions, types/lint and local 200/401 checks pass.
Source/master/saved decomposition/model pointers are unchanged; only this separate
financial consumer uses the nine-label mapping. No external join, unit forecast,
financial/model release, whole-objective acceptance or score increase follows.
Signed-in visual/responsive review remains unverified. Do not request the nine-label
delivery confirmation again. Earlier geography audits retain their capture status;
this mapping supersedes their unresolved meaning for these nine labels only.

## Current objective-progress audit and provisional research acceptance - 27 October 2026

[Full 33-clause reassessment and evidence](../outputs/objective_progress_20261027/README.md)
updates provisional original-requirement coverage from **10/33 = 30.3%** to
**11.5/33 = 34.8%**. Same original clauses, weights and 1/0.5/0 rubric; no target
or acceptance requirement was removed. SO1 is 60.0%, SO2 42.9%, SO3 25.0%, SO4
25.0% and SO5 30.0%. None of the five original objectives is fully demonstrated.
Descriptive/diagnostic/predictive/prescriptive coverage is 50.0% / 50.0% / 27.8% /
25.0%, using the existing overlapping mappings; do not average these rates.

Only O1.01 (current-source financial baseline), O2.06 (executed but narrower
XGBoost ABC evaluation) and O3.01 (confirmed-unit channel research) gain points.
Original SKU/account Pareto, full original diagnostics/model integration and
operating outcomes remain partial or unfulfilled. Adrian's approval for now is
recorded as provisional acceptance of the current BUPIRIGHT research delivery,
not an invented CEO/academic decision, missing error limits or runtime activation.
No source/master/model/warehouse or application change was made for this audit.

Separate arithmetic verifies all 33 IDs, exact denominators, the three changes,
26 inherited evidence hashes and 28 report links. This is a documentary/evidence
reassessment; prior runtime/model tests keep their original dates and source
scope. Real signed-in visual review, original territory/identity/account facts,
operational release and measured expiry/turnover benefit remain open. The current
score is requirement coverage, not engineering effort or an academic grade.

## BUPIRIGHT research comparison connected; approval boundary — 27 October 2026

[Executed connection and approval steps](../outputs/bupiright_research_connection_20261027/README.md)
add Forecast's BUPIRIGHT unit research panel with fixed HOSPITAL channel/ampoule
scope, actual lead-one/three errors, small evaluation, source quality and CSV.
One immutable Gold candidate row was inserted/read back; source/master/model
pointers are unchanged. The authenticated no-filter API validates current Gold,
50 source rows and all 40 predictions/eight error groups; failures show unavailability.
Research display is authorized by the user's request. Operational forecasting is
not approved: the client CEO needs an attributable intended-use/error-limit and
release decision supported by accepted source scope and stronger origin-safe
validation. Unit confirmation is already recorded and must not be requested again.
Academic evidence acceptance, original territorial SO3 and procurement inputs remain
separate. Signed-in visual/responsive review remains unverified; actual technical
checks and the limited retrospective comparison do not grant business release.

## Confirmed BUPIRIGHT unit pilot and baseline review — 27 October 2026

[Source-bound investigation and executed baselines](../outputs/bupiright_lineage_20261027/README.md)
reconcile 405 discovery records and 53 controls. Adrian explicitly confirmed that
BUPIRIGHT and BUPIRIGHT 5MG/ML 0.5% IN 8% 4ML are the same 4 mL product, billed as
one ampoule / box of one. The scoped HOSPITAL research candidate conserves 50
records, 35 observed months and 1,526 signed recorded ampoules; the recent window
has 18 contiguous months. Other labels/packs and delivery geography are excluded
from this confirmation. Thirteen records retain unreviewed-export status.
Four predeclared baselines yield 40 retrospective predictions, six lead-one and
four lead-three targets per method. Seasonal naive has the lowest observed WAPE
(31.6% / 30.0%), without method selection or seasonal/operational accuracy claims.
Fourteen tests, separate source/count/money/unit/price/baseline reconstruction and
backend script types pass. No source/warehouse/master/runtime change, learned fit
or operational release; historical issue-time revisions were not reconstructed.
Next engineering connects this bounded candidate comparison through the controlled
Gold research contract; retain short-history/channel/source-quality limits and
reuse the user's unit confirmation. Original territorial SO3 remains open.

## Original-source medicine pilot screen executed — 27 October 2026

[Fresh source/history and unit-evidence screen](../outputs/original_medicine_screen_20261027/README.md)
reconciles 29,700 medicine records, 2,349 exact labels and 5,252 raw-area series
through September 2026 against original Gold Delta 0. None meets the conservative
24-month recent positive-observation screen; none reaches 12 months either.
Maximum positive tail is six months by raw area and seven pooled by exact label.
This does not prove all intermittent/research designs impossible, and absence is
not labelled zero or proven missing sales. Current unit/physical-quantity/forecast
approval counts are zero; raw channels are not validated delivery territories.

The earlier TRIVASC/Quezon inferred-box evidence reconciles to all 165 current
original records and source file hashes, preserving the existing confirmation.
Its exact-label history ends June 2023. The unmerged short-label variant ends
April 2024; even a hypothetical identity link leaves 29 later months unknown.
Existing 20-label unit reviews and the full extracted company presentation table
provide source-linked leads, not transaction multipliers or approval transfers.

Eight tests, separate date-set/BigInt reconstruction of all 19,965 monthly groups,
historical price checks and backend script types pass. [No-fit decision](../outputs/original_medicine_screen_20261027/pilot-decision.json)
selects no current verified medicine-unit/territory model. No source/warehouse,
runtime, approval, model write or fit; prior research remains under its own identity.
Next analyst/source owner establishes one current medicine's billed unit, exact
historical identity links and delivery geography, then revisits target/design.
Do not repeat the known TRIVASC unit confirmation or broad blank-date question.
Working Chapters 4–5 add the bounded readiness finding; no objective closure.

## Commercial source-case audit and monetary margin gaps — 27 October 2026

[Source-linked case review](../outputs/commercial_case_review_20261027/README.md)
checks eight initial flagged labels against 121 fresh Gold records and 11
independent control groups. Both negative-profit labels reconcile to recorded
net minus acquisition cost; business cost/discount/pack facts remain unconfirmed.
Three decline bridges conserve change across eligible source-line count and mean
recorded line value, without claiming quantity, order counts or causation.

The audit exposed monetary gaps hidden by high record-count coverage: CLINTOP
has 8/9 supported records, but PHP829,080 of PHP876,330 recorded net lacks paired
margin support. Commercial review now displays signed eligible net without margin
support, includes it in CSV under a v2 metric policy and sorts the margin-gap queue
by that amount. January–September 2026 Medical has PHP3,968,863.78 unsupported net;
this is missing evidence, not estimated loss. Current leading gap labels are
CLINTOP, GENVAC-PEPIA and VAXPRO. Prior case selection/evidence remains separately pinned.

Six case tests, 14 product regressions, 154 separate Fraction checks, 20 full-source
views/211,394 Decimal assertions and 80 compiled UI focuses/24,164 CSV rows pass,
with frontend types/lint and backend script types. Full views reuse the explicitly
hash-pinned prior Gold capture; targeted cases are a fresh read. No warehouse,
source, approval or model write/fit. Initially stopped dev services were started;
frontend/backend return 200 and unauthenticated analytics 401. Signed-in visual
review remains unverified. Working Chapters 4–5 record the bounded follow-up;
formatted paper unchanged. Next source owner verifies queued references and cost/
identity/coverage facts; no source correction, purchasing rule or objective closure.

## Product commercial review connected — 27 October 2026

[Delivered review and actual findings](../outputs/product_commercial_review_20261027/README.md)
add a live Gold-backed section inside Product Prioritization, using existing
authenticated detail. Selected net, supported profit/paired margin, record support
and four focused queues lead to source inspection and full-queue CSV. Comparison
uses exact shifted date bounds and matching observed company months; missing
product observations stay unavailable. All-history/invalid comparisons cannot
claim zero declines. Micro-PHP accumulation avoids spurious floating-point dips.
The original-source note now explicitly excludes contracts. Source statuses,
dataset/table/version/policy/receipt identity and false approval flags persist.

January–September 2026 Medical has 72 comparable label declines, 2 negative-profit
labels and 64 margin-support gaps; these overlap and imply review, not procurement.
Fresh 40,171-record Gold controls, 20 period/category views, 13 product tests,
192,172 separate Decimal assertions, 80 compiled UI/focus combinations and 24,164
CSV rows pass, with types/lint and full-script syntax. Signed-in visual review
remains unverified with browser use disabled. Working Chapters 4–5 integrate
bounded findings; formatted manuscript not regenerated. No warehouse/source,
approval, model activation or training change. Next source owner reviews the
records; frontend QA finishes supported visual checks. No objective score/closure.

## SO2 frozen baseline/XGBoost evaluation executed — 27 October 2026

[Registered evaluation](../outputs/original_abc_evaluation_20261027/README.md)
fits the two frozen XGBoost challengers on original-source prior-year inputs.
Neither meets the validation gain/A-recall rule; prior-year ABC persistence is
retained for research. Validation macro-F1 is 0.5367 for persistence versus
0.4321/0.4347 for depths 2/3. No unselected challenger is refitted or audit-scored.
On 140 held-out 2025 labels, persistence macro-F1 is 0.4379 and A recall 42.11%;
on the separate 210-label January–September 2026 extension, 0.3664 and 16.00%.
Missing-history cohorts have zero A/B recall. These errors do not support
automatic inventory decisions or accepted cold-start medicine prediction.

Seventeen tests, saved-model reload, separate Fraction recomputation of 1,032
prediction cases/40 score groups and 498 probability values pass. Code/packages/
preprocessing were registered before fitting; test scores do not reselect.
Prior outcome inspection, exact labels rather than verified families, historical
catalog/publication uncertainty and unreviewed-source provenance remain explicit.
No warehouse execution, source/runtime/model-pointer or approval change occurred.
Working Chapters 4–5 integrate the result; formatted manuscript is unchanged.
Next engineering owner can expose a source-checked SO2 research comparison while
keeping observed ABC primary; source owners resolve identity/history evidence
before stronger cold-start experiments. No objective score/closure is inferred.

## SO2 ABC research contract frozen — 27 October 2026

[Executable contract and checks](../outputs/original_abc_protocol_20261027/README.md)
bind the refreshed original source and reconcile temporal 2021–2024/2025 intent
with exact-label held-out groups and low-history cohorts. Six prior-year inputs,
fixed group partitions, descriptive target rules, majority/persistence baselines,
two XGBoost configurations and validation-only selection are frozen before fitting.
Nine tests and 56,097 separate reconstruction assertions pass; immutable retries
preserve bytes. This turn reads saved pinned research aggregates only, with no
warehouse/runtime/source change or model fit. Dependencies are already installed.

The 2025 test cohort has 140 labels, including 97 without prior-year observations;
2026 extension has 210, including 190 without prior-year observations. Such inputs
cannot support label-specific cold-start discrimination. Exact labels are not
verified SKU families; membership/outcomes were inspected and historical catalog/
publication availability is uncertified. No untouched-test, original SO2 closure,
academic amendment, financial/model approval or operational claim follows.
Next model owner implements/pins the runner, compares frozen baselines/challengers
and reports separate cohorts, 2025 evaluation and partial-2026 extension.

## SO1 user acceptance and original-source SO2 refresh — 27 October 2026

Adrian [accepted the delivered SO1 implementation with its documented limitations](../outputs/so1_financial_scope_20261027/user-acceptance_20261027.json)
and authorized proceeding. This closes that scoped user implementation decision;
it does not certify regional attribution/completeness, signed-in visual review,
formatted paper, academic objective acceptance or financial/model publication.
The receipt binds the reviewed SO1 README, source manifest and verification hashes.

[Fresh SO2 priorities](../outputs/original_so2_20261027/README.md) now use checked
original itemized Gold Delta 0, preserving the older different-source packets.
All 40,171 retained / 39,286 net-eligible records and PHP638,015,351.53 reconcile.
There are 5,693 full-history recorded product labels and 1,314 observed in 2026.
Matched January–September recorded net is PHP64,499,873.14 in 2025 and
PHP140,199,402.67 in 2026, a 117.36% increase under this technical population;
the older SO2 comparison is historical. This is not certified demand growth.
Deterministic ABC, exact-label Area rankings and missing-aware product growth
pass Python reconciliation, 150,953 separate BigInt assertions and script types.
Approved quantity stays unavailable; raw labels are not verified SKU/account/
geography or slow-mover evidence. No runtime, warehouse, source, model or publication
flag changed. Next analyst/model owner freezes the held-out-product classifier
target, split, feature availability and baseline contract against this source;
descriptive ABC does not close the original SO2 classifier clause.

## SO1 supported financial scope, regional audit and paper — 27 October 2026

[Verified extension](../outputs/so1_financial_scope_20261027/README.md) adds live
Gold supported gross profit, same-population margin, support counts/coverage and
matching-margin-month comparisons to the dedicated original SO1 view/CSV. Controls
are PHP334,666,271.55 profit, PHP566,954,921.92 matching revenue, 59.0287% weighted
margin and 36,798/40,171 supported records. These are supported transactions, not
company net profit/completeness or financial approval. Unsupported/nonpositive
basis percentages remain null while signed amounts are retained.

Five actual Gold/module scopes, independent 1,540 Decimal assertions, backend and
compiled UI regressions, types/lint and exports pass. The 22-label reference audit
finds 12 channel/nonterritorial, 5 proposed territorial and 5 unrevalidated inherited
matches; no original-source geography/external approval added. Working Chapters 4–5
integrate current methods/amounts/limits, distinct from earlier subset findings.
Formatted DOCX/PDF was not regenerated. Supported browser discovery reports local
browser use disabled in Work settings; real signed-in visual review remains
unverified without bypass. No warehouse/source/candidate/model/approval write or
fit occurred. Remaining gates are accepted region/completeness, origin-safe SO3
linkage, visual/formatting review and actual acceptance; ready SO2 work can proceed.

## SO1 dedicated original-source diagnostics connected — 27 October 2026

[Actual SO1 rebuild/integration](../outputs/original_so1_20261027/README.md) now
connects the dedicated baseline panel to original Gold Delta 0. Fresh daily/monthly/
annual controls yield 23 company/recorded-label series, monthly qualifying components
and six conditional daily windows. A 24-row immutable diagnostic candidate was created,
read back exactly and verified on an identical zero-write retry. The reader checks
current source/receipt/keys, package/row hashes, protocol/calendar/components and
1,032 live label-month controls; no older source is rebound or used as fallback.

The panel supports company plus 22 exact recorded labels, matched-month YoY and a
new signed-company-change contribution table/export. Missing label observations
are explicit; no contribution is not a verified zero-sales claim. All labels retain
unapproved geography, including channels. Conditional daily zeros and missed-sales
stress stay hypothetical; all-history STL is not a forecast-time feature.

Six actual Gold/module scopes, 411,497 independent numerical assertions across 41
groups, 23 backend tests, 20 Python cases and compiled UI checks across 46 label/year
selections pass. Types/lint, auth/service probes and exact CSV/chart/table checks
pass; real signed-in visual review remains unverified. No original source or
operational model/approval was changed. SO1 technical integration advances;
regional attribution/completeness, origin-safe SO3 linkage, paper integration and
actual acceptance remain explicit gates. Next source/analyst/QA owners finish those
clause-specific checks; ready SO2 work need not wait for fabricated missing evidence.

## Rolling research integrated; SO1 is next closure priority — 27 October 2026

[Actual rolling candidate/consumer packet](../outputs/rolling_research_connection_20261027/README.md)
records one insert-only Databricks research row, exact readback and zero-write
identical retry. Forecast now adds a separate monthly-refresh panel with 21 models,
lead 1/3 and two audit windows. The fixed-origin reader/run/selection remain unchanged.
Source/receipt/monthly history and all 126 score groups are checked; chart/table/CSV
retain true origins/leads, contracts exclusion, fixed all-buyers scope and false
publication/activation flags. Errors remain substantial; no future forecasts.

Actual Gold reader/fixed preservation, 31 backend checks, 882-case/84-selection
compiled rolling UI plus 441-case fixed UI regressions, types/lint and running-service
checks pass. Real signed-in visual/responsive review remains unverified. No original
source/schema/operational pointer or approval changes occurred. This connection
is research reporting, not medicine-demand objective completion.

The user asks to begin completing each specific objective. After this scoped
connection, prioritize SO1 dedicated original-source baseline/territory/matched-YoY/
contribution/conditional-daily consumer integration, then remaining SO2/SO3 contracts;
SO5 and missing operational/source evidence proceed alongside. SO4 requires verified
inventory/supplier/expiry inputs and later outcome observation. Current financial
research cannot substitute for quantity/territory/external/urgency requirements.
No blanket completion scores or dates changed; full closure/acceptance remains
owned by the retained objective gates. See the packet's objective action table.

## Monthly-refresh original-itemized experiment executed — 27 October 2026

[Executed rolling research](../outputs/original_rolling_evaluation_20261027/README.md)
matches a fresh read-only Gold confirmation to frozen inputs and completes 21
configurations, 945 unique fits and 1,722 cases at leads 1/3. Development-only
selection retains mean_6; no challenger qualifies. Selected one-month audit WAPE
is 45.31% in 2025 and 39.49% in January–September 2026; three-month WAPE is 41.95% and
47.12%. Rolling last-value on the same one-month cases is 68.25% and 60.67%.
Bias and errors remain substantial; benchmark retention is not absolute business
accuracy acceptance. Fixed-December policy comparisons use different origins/leads.

All 126 metric groups, targets, source/run/code hashes, 945 origin-local training
digests and frozen development selection reconcile independently. Twelve focused
tests and source/export checks pass; the static plot was inspected. Thirty-two
starting-parameter warnings are retained, with zero missing forecast cases.
No warehouse/runtime/dashboard/model-pointer or approval changed. No future-dated
cases emitted. Next analyst/engineering can add a separate source-bound rolling
research comparison; source/error acceptance and later validation remain required
for activation. Existing SO1 and signed-in visual QA remain separate. The prior
prepared-only status below is superseded for this executed experiment.

## Original-itemized forecast error diagnosis completed — 27 October 2026

[Fresh Gold diagnostic packet](../outputs/original_forecast_diagnosis_20261027/README.md)
reconciles 107 monthly sign/count/date/concentration aggregates to frozen research
inputs and independently decomposes 81 selected benchmark errors. Fixed-origin
last-value levels differ substantially from recorded audit levels. The top three
cases contribute 55.69% of 2025 absolute error and 57.80% of 2026 error. Both audit
windows have zero eligible negative monetary adjustments; the fitting segment has
no missing calendar months, while complete reporting remains unverified. Monthly
presence and concentration do not establish causality or physical-return facts.

Nine focused Python tests, independent saved-packet score/change reconciliation,
protocol temporal-cutoff checks and backend script types pass; the static audit
figure was inspected. A separately frozen monthly-refresh experiment at leads 1/3
is prepared, not executed, with the same 21 configurations and retrospective labels.
Development actuals stop October 2024 to precede every 2025 audit origin, including
the earliest lead 3 origin. Next analyst/engineering implements and executes that
protocol, retaining identical-case controls and error gates. No runtime/dashboard,
source, warehouse, model refit or approval changed during diagnosis. Prior
signed-in visual review remains open.

## Original-itemized research candidate connected — 27 October 2026

The [research connection packet](../outputs/original_research_connection_20261027/README.md)
records one actual insert-only candidate row in the existing Databricks run table,
exact payload readback and a zero-write identical retry. The authenticated current-source
research route now selects the original reader under original_itemized_v1, checks
current source/receipt/monthly history, verifies targets and recomputes metrics.
Forecast shows all 21 frozen configurations across 2025 and January–September 2026,
with matching plot/table/CSV and explicit contracts-excluded, independent-filter
scope. Last-value remains development-selected; large errors do not imply accepted
operational accuracy. No future window is offered for this evaluated-only run.

Independent actual Databricks reader/selector parity, 22 focused backend cases and
compiled UI checks covering all 441 audit cases/42 model-window exports pass.
Backend source/scripts and frontend types, scoped lint and running-service checks
pass; signed-in visual/responsive review remains unverified. No source/schema,
financial/model approval or operational pointer changed. No retraining occurred.
Next Adrian refreshes Forecast and inspects research/CSV; Frontend QA confirms
visual behavior when available. Further model investigation requires a separately
frozen protocol and source/error acceptance. Earlier preparation-only statuses
below are superseded within this scope.

## Original-itemized forecast evaluation executed — 27 October 2026

The [source-matched research packet](../outputs/original_forecast_evaluation_20261027/README.md)
records fresh read-only pinned Gold extraction, exact monthly/annual reconciliation,
and actual evaluation of the frozen 21-configuration grid. All 147 fits/1,701 cases
completed. Five development origins select last_value before either retrospective
audit is fitted; no challenger qualifies. Selected benchmark WAPE is 88.66% on
development, 57.47% on 2025 and 47.85% on January–September2026. Errors and bias remain
substantial; benchmark retention does not establish operational accuracy.

The target is original itemized recorded monthly PHP, contracts excluded. Inputs
are origin-local; no full-history STL features or zero-filled missing months.
Previously inspected audit dates and unavailable historical source vintages prevent
an untouched-holdout claim. Uncertainty remains unsupported. All aggregate/per-lead
metrics, targets and training hashes reconcile independently; 30 focused Python
tests and backend script types pass. No warehouse/source/runtime/model-pointer
or approval change. No future forecasts generated. Next engineering prepares an
immutable research-only candidate and matching reader/UI/export; it must retain
source identity and error labels without implying model activation.

## Original-itemized STL candidate connected and read back — 27 October 2026

Adrian supplied the passing candidate receipt. The [gateway/UI connection](../outputs/original_stl_connection_20261027/README.md)
independently reads the actual candidate Delta0 table, verifies its202-record and
payload checksums, current original source/receipt and all107 monthly inputs, then
returns81 components spanning2020-01 through2026-09. The authenticated STL route,
Seasonality panel and CSV now consume the original source-matched diagnostic
candidate; old-source STL remains withheld. No environment selector, warehouse,
source CSV, model pointer or financial/model approval changed in this connection.

Independent live reader/main-gateway parity,39 backend cases,8 compiled-panel/
DOM/Chart/export checks, backend source/scripts and frontend types, scoped lint
and running-service checks pass. Signed-in visual/responsive review remains
unverified; no user session was accessed through another mechanism. Candidate
metadata and false approval flags remain explicit. STL stays itemized-only and
uses full qualifying history independently of date/Financial scope filters.
Missing months and short pre-2020 segments remain unfitted; full-segment STL is
retrospective evidence and cannot be reused as an origin-safe forecast feature.
Next Adrian refreshes Sales Diagnostics → Seasonality; no further notebook run
is needed. The later original-itemized forecast evaluation above records that subsequent
engineering work; research publication remains separate. The preparation statuses below are historical where superseded.

## Isolated original-itemized STL staging notebook prepared — 27 October 2026

The [candidate staging packet](../outputs/original_stl_candidate_20261027/README.md)
prepares one self-contained six-cell notebook for Adrian's next run. It revalidates
current pinned Gold/receipt/monthly inputs and persists the exact verified remote
STL exports in a new release-specific Delta candidate:120 calendar rows,81
components and one receipt. No statsmodels refit or helper/CSV upload is needed.
Expected table is workspace.medshield_original_stl_20261027.
stl_05e9c3c65268387a93bb136b_candidate. Full package/record hashes and notebook
identity are in the packet's verification.json. Exact Delta0 row/payload readback,
identical zero-write retry and differing-source/table failures are required.

Fifteen focused local checks pass (eight generated-notebook staging cases and
seven original source/STL cases); renderer parity and code compilation pass.
Actual Databricks create/readback permissions and execution remain unverified.
This preparation made no warehouse, source, gateway/model-pointer or approval
changes. Next Adrian imports/runs only the new staging ipynb and supplies its JSON
receipt/PASS. Engineering then verifies persistence before compatible dashboard
STL serving; the existing gateway guard remains active until that later work.

## Original itemized STL remote review passed; exports verified — 27 October 2026

Adrian supplied the passing Databricks summary and both exported result tables
after resolving statsmodels. [Remote export verification](../outputs/original_monthly_stl_20261027/README.md)
confirms120 ordered calendar slots (107 observed,10 internal gaps,3 outside-source
months), unchanged PHP638,015,351.53 eligible net and81 fitted periods2020-01 to
2026-09. Observed values match local exactly; all fitted components match within
PHP0.000001, with maximum absolute difference PHP0.000000105 across reported
NumPy2.3.4 remote versus2.3.5 local. Exported reconstruction error is at most
PHP0.000000002. Missing months stay unavailable; short earlier stretches stay
unfitted source evidence. This verifies user-supplied outputs, not a new independent
warehouse query. No candidate table was persisted or serving/model/approval changed.
Next engineering prepares isolated STL persistence and exact readback, followed
by compatible gateway serving; no further operator review or original-layer rerun
is needed now. Existing dashboard STL remains withheld until that separate work.
Full-segment retrospective STL is diagnostic, not an origin-safe forecast feature.

## Financial scope grouped in Analysis filters — 27 October 2026

The [placement follow-up](../outputs/financial_scope_placement_20261027/README.md)
moves Financial scope first inside Analysis filters, keeps a compact synchronized
ledger selector and displays selected scope above financial KPIs. Combined mode
retains a warning outside the filter panel and on the ledger, including while
loading or unavailable. Frontend types/lint and10 compiled-function/DOM-model
checks pass. Initial live page structure was observed during loading; subsequent
browser access was disabled, so completed visual/responsive interaction remains
unverified. Existing financial calculations, source/approval boundaries and
unrelated KPI styling are preserved. No Databricks rerun is needed.

## Unified financial scope implemented; additivity still unknown — 27 October 2026

Adrian authorized implementation. The [implemented scope and actual verification](../outputs/unified_sales_scope_20261027/README.md)
replace page navigation with Exclude Contracts (default), Contracts Only and
Include Contracts — unreconciled on the main dashboard. Financial KPIs/trends,
ledger/summary and exports use a source-validated, per-request Gold relation;
scope-specific caches and client generations prevent cross-scope reuse. Combined
recorded amounts are explicitly unreconciled. Product, area, diagnostic contribution,
quantity and model analyses stay itemized-only. Unsupported contract dimension
filters fail explicitly; no contract allocation is invented.

Fresh Gold controls, filtered ledger/CSV conservation,49 backend tests,10 actual
frontend-function/DOM-model checks,13 pure null-contract frontend cases, types/lint
and running-service/protected HTTP checks pass. Actual signed-in visual/responsive
review remains unverified because browser control is disabled. No warehouse/CSV,
source pin, model pointer or approval changes; no repeat Databricks run is needed.
Adrian's absence-of-basis reasoning is not confirmation that contracts are
additional. Additivity/overlap and financial release remain unresolved independently
of the explicitly unreconciled review capability.

## Main original Gold itemized connection active — 27 October 2026

Adrian explicitly requested connection. The [main gateway connection](../outputs/original_dashboard_20261026/README.md)
is active locally via `DATABRICKS_DESCRIPTIVE_ADAPTER=original_itemized_v1`; the
restarted gateway validated the original source/receipt at Delta0 and its running
health reports the selected adapter. Main snapshots, ledger/summary, catalog,
financial diagnostics/exports, fresh net benchmarks and scenario shortlists now
use original_fd95b9e3abab028c8e41:40,171 itemized candidates,39,286 net-eligible,
PHP638,015,351.53. This includes the 11 original-only rows/PHP92,952 omitted by the
preceding conservative correction. Contracts remain excluded by default; the
unified financial modes above extend review without merging source grains. No
complete-company total or new financial/unit/SKU/geographic/model approval.

A source-checked read-only compatibility projection preserves supported values,
accepted categories and eligibility while absent unit prices, physical quantities,
SKU and approved-geographic facts stay unavailable. It does not overwrite Gold.
Original metadata flows through main provenance and CSVs. Prior-source STL/SO1
and trained results are withheld; fresh financial benchmarks retain unpublished
status. Quantity heatmap is unavailable without units; scenario quantities remain
null and presets leave unsupported demand/stock assumptions blank.

Live main/preview all-scope and filtered ledger/catalog controls reconcile exactly;
43 core and47 dependent backend cases, eight frontend function/DOM-model checks,
types and scoped lint pass. Running health/startup source validation and protected
HTTP denials are verified. Signed-in main-source visual review remains unverified
because local browser control is disabled; no alternate session access attempted.
No CSV/warehouse/approval/model-pointer changes. The nonsecret local profile
selector and owned gateway restart are the activation changes. Next engineering
rebuilds matching diagnostics/STL, then evaluates/publishes matching models under
their existing gates; no repeat Bronze/Silver/Gold execution is needed.

## Sales scope control and separate contract review — 26 October 2026

At Adrian's request, [Sales scope](../outputs/sales_scope_20261026/README.md) now
defaults to **Itemized sales — contracts excluded** in the main Analysis filters
and itemized preview. Analyst/admin users can open **Contract summaries — separate
review**. This navigates to a protected contract-only view, clearing incompatible
filters/results. It does not switch the main itemized source or provide a combined
total. Contract review supports delivery year, observed months and monthly CSV;
product/category/area and physical-quantity outputs remain unavailable.

Fresh real SQL validates 352 contracts/PHP118,330,249.95 technical net at pinned
original Gold Delta0, with independent original-derived source-key checksum;
monthly/CSV controls and a 2024 selection reconcile. Thirteen focused backend
tests, eleven new scope browser checks, eleven existing itemized browser checks,
types and scoped lint pass. Real unauthenticated APIs deny access and the page
redirects to Login. Desktop/mobile fixture captures were reviewed. Actual signed-in
tab inspection was unavailable because browser use is disabled in Work settings;
no user-session bypass was attempted. Contract additivity, financial publication,
units, models and original-objective acceptance remain unresolved/separate.

## Itemized integration preview verified — 26 October 2026

Adrian authorized the [itemized-first path](../outputs/original_layers_20261026/ITEMIZED_FIRST_RECOMMENDATION.md)
and continued implementation. The [dedicated review preview](../outputs/itemized_integration_20261026/README.md)
now reads the typed original Gold itemized contract through authenticated
analyst/admin gateway endpoints, with a `/itemized-preview` page and matching
monthly/product/record CSVs. It preserves missingness, signed returns and paired
margin populations; every request validates pinned Delta0 source/receipt/key/
count/net and approval boundaries. Failure yields unavailable, never local or
pinned analytical fallback. The main dashboard source/STL/models/planning are
unchanged; the different Gold schemas are not interchangeable.

Fresh real SQL validates original_fd95b9e3abab028c8e41: 40,171 itemized records,
39,286 net-eligible, PHP638,015,351.53; monthly/product sums conserve exact net.
Live scoped CSVs reconcile, and the full record export contains all unique keys
and matching eligible net. Eight backend tests, eleven bounded browser checks,
types and scoped lint pass. The real local app redirects signed-out visitors to
Login and rejects both unauthenticated APIs; a real signed-in walkthrough remains
with Adrian. Fixture browser captures are not live business-data evidence.

Contracts remain separate and excluded; itemized figures are **not complete
company sales** and financial publication is pending. Category acceptance does
not approve units/forecasts. Next Adrian reviews the preview normally; engineering
prepares a coherent main-consumer release under applicable acceptance. Source
owner resolves contract financial additivity in parallel. No repeat ingestion,
classification, audit or historical04–08 run is required for unchanged inputs.

## Financial scope review passed; contract disposition remains — 26 October 2026

Adrian supplies [financial audit output](../outputs/original_layers_20261026/financial-scope-user-output.json)
for original_fd95b9e3abab028c8e41. Every pure preflight field, review-code identity
and row/year/positive-negative/signed arithmetic control matches locally.40,523
candidates are preserved;39,638 net-eligible,885 ineligible (884 missing net).
Technical eligible net remains PHP638,015,351.53 itemized plus PHP118,330,249.95
contracts = PHP756,345,601.48 combined; not a new approved company total. Signed
returns remain present. No exact repeated itemized groups under this screen.

351 contract records have no same-source-file/date/area/DR itemized match; one
shares a candidate key with differing amounts. Neither result clears overlap or
proves a duplicate. Independent local source inspection locates the shared-key
case at medshield_data_2024.csv physical CSV lines2751(contract) and2752(itemized),
without publishing counterparties/document/product strings. The [concrete review
packet](../outputs/original_layers_20261026/FINANCIAL_RELEASE_REVIEW.md) asks the
existing authorized COO/source owner whether contract amounts are additional or
summarize itemized entries, specifically that case. No restricted itemization
requested, repeated old approval or signature inferred. Keep contracts separate
and live source unchanged until supported disposition and changed-release scope.

This technical audit step is complete via user-supplied execution evidence, not
an independent new warehouse query. No further repeat audit/run is needed. Next
Adrian/source owner provides the narrow financial relationship; engineering then
prepares coherent gateway/dashboard/export and affected STL/model publication.
publication_ready and business financial approval remain false in the supplied
receipt; this is an unresolved source fact, not a failed code check.

## Original financial scope review prepared — 26 October 2026

After supplied original Gold success, prepared the ten-cell read-only maintenance/
20261026_review_original_financial_scope notebook and [operator guide](../databricks_updated_2/FINANCIAL_SCOPE_REVIEW_NEXT.md).
It pins original_fd95b9e3abab028c8e41, checks the exact Gold receipt/Delta0, Silver
identity and candidate partitions/values, per-row financial flags, paired margin
scope, signed returns versus positive-value shares and delivery-year controls.
Same-file/date/recorded-area/DR groups only screen possible contract links; they
cannot prove parent/child identity, no-overlap or duplicate error. Anonymous source
row references are emitted only for shared-key cases. No new data/table writes,
permission changes, approval, live switch or requests for restricted itemization.

[Nine passing local tests and preparation identity](../outputs/original_layers_20261026/financial-scope-review-preparation.json)
include a full-current-source offline preflight:40,523 candidates/39,638 net-eligible,
885 ineligible records preserved and PHP756,345,601.48 technical signed net. Offline
screen finds351 contracts without a matching candidate itemized document group and
one shared-key case with differing amounts; no exact repeated itemized groups under
the screened fields. These are local results, not live audit execution or financial
clearance. Original three layer notebook hashes remain unchanged. Next Adrian runs
the one new read-only notebook and supplies output; engineering then prepares the
financial-scope/overlap disposition with existing COO authority and coherent
consumer publication. Existing scoped approval/financial meanings are retained;
new financial scope is not automatically approved by a technical PASS.

## Original-source Bronze/Silver/Gold executed — user-supplied Gold receipt, 26 October 2026

Adrian reports running the refreshed notebooks Bronze → Silver → Gold and supplies
[Gold creation/readback output](../outputs/original_layers_20261026/gold-user-output.json).
It matches current code SHA17c7c0c4… and accepted master470afb59…; actual uploaded
dataset e87cae21… resolves to batch original_fd95b9e3abab028c8e41. Ten source files/
62,065 physical lines are preserved. Gold creates/readbacks four tables, including
40,171 itemized and 352 separate contract candidates; financial candidates40,523,
net-eligible39,638. Technical signed net reconciles exactly: PHP638,015,351.53
itemized + PHP118,330,249.95 contracts = PHP756,345,601.48. The885 non-net-eligible
candidates remain preserved with their eligibility flags. Contract breakdown and
physical quantity remain unavailable; live serving, source files and independent
SKU/unit/forecast approvals are unchanged. Financial-release approval stays false.

Local checks confirm code/acceptance/master hashes, actual-byte batch/table
identity, partitions and all preflight row/financial controls. This is supplied
Databricks execution/readback evidence, not a new independent warehouse query;
separate Bronze/Silver console logs were not supplied. Gold code verified stored
Silver prerequisites. The implementation/run step is complete for this reported
batch; no repeat import/run is needed. Next engineering prepares financial scope/
parent-child overlap disposition and a coherent source-bound gateway/dashboard/
export release, including eligibility/coverage labels and affected model/STL
compatibility, before any serving activation. Do not replay historical04–08.

## Original-source notebooks split into cells — 26 October 2026

Adrian's screenshot shows an imported notebook with a single large cell and Silver
waiting for compute. The prior notebook header was present, but the generator
omitted COMMAND boundaries. Corrected the generator and all three source exports:
each now has 24 cells (12 markdown/12 code), ending with a distinct layer-run cell.
[Layout verification](../outputs/original_layers_20261026/cell-layout-verification.json)
records three passing tests: notebook sections, individual-cell compilation and
ordered definition execution without Spark, plus AST equivalence to retained
prior files except regenerated code provenance. Data-processing functions and
source/category guards are unchanged; earlier eleven full-data tests are inherited
at that unchanged logic scope, not freshly rerun. Prior one-cell bytes retained.

Next Adrian interrupts the waiting run, re-imports all three refreshed notebook
files into the chosen Workspace folder and starts with Bronze, then Silver/Gold
after success. Do not paste the entire source into an existing cell. Provenance
identity regenerates, so the refreshed files are one set and receive isolated new
batch names; existing tables remain untouched. No new remote import/layout/Spark
or live serving success is claimed from this local formatting repair.

## Updated original-source Bronze/Silver/Gold chain prepared — 26 October 2026

Implemented three new self-contained notebooks under
[medshield_project/original_source_20261026](../databricks_updated_2/medshield_project/original_source_20261026/)
with an [ordered runbook](../databricks_updated_2/ORIGINAL_LAYERS_RUNBOOK.md).
[Implementation and verification](../outputs/original_layers_20261026/README.md)
record eleven focused passing local tests, generated-source/syntax checks and
verification of the existing accepted-category package. Full real-input controls:
10 source files/62,065 physical lines; all lines assessed/disposed; 40,171 itemized
and 352 contract candidates; 39,638 technically net-eligible financial candidates
out of 40,523. Technical signed net: itemized PHP638,015,351.53; contracts
PHP118,330,249.95; combined PHP756,345,601.48. These are not approved company totals.

Bronze retains exact bytes plus physical-line evidence; Silver preserves all
keep/review/exclude dispositions; Gold provides typed itemized, anonymous-contract
and per-metric financial candidates. Accepted categories remain independent of
SKU/unit/forecast and financial approval. All quantities stay in their supported
recorded/unknown scopes. Compression preserves checksummed evidence, not encryption.
New schema names are workspace.medshield_original_bronze_20261026, corresponding
silver and gold. Actual-source hashes, code and acceptance determine isolated batch
tables. V2 create plus exact Delta0 readback supports identical zero-write retries
and refuses differing/changed objects. No overwrite/drop/append or live-pointer
operation exists. BOM/newline variants of local/reported 2017/2021/2026 bytes were
reproduced and bound explicitly; arbitrary content changes still fail.

Local code is updated and reconciles the project CSV controls; the new three-layer
Spark run and permissions are not yet verified. Next Adrian imports the three new
notebooks and runs Bronze, then Silver, then Gold after each preceding success.
Do not run the historical adjusted 01_sales_bronze/02_sales_silver/03_sales_gold.
No current serving, shared master, STL/model or gateway/dashboard/export change.
Financial overlap/release acceptance and coherent downstream publication remain
separate before any activation. Prior classification/reconciliation successes stand.

## Completion plan and updated provisional index — 26 October 2026

[Objective and four-analytics finish plan](../outputs/objective_finish_plan_20261026/README.md)
updates the 33-clause composite to **10/33 = 30.3%**, incorporating the later
SO1 2.5/5 review. O2–O5 scores are retained provisionally after documentary
review, not a fresh complete runtime audit. The report defines overlapping
clause mappings for descriptive/diagnostic/predictive/prescriptive coverage,
client decision outputs, ordered owners and observable exits. No entire original
objective or measured expiry benefit is demonstrated complete. Category staging,
bounded signed-in correction QA and working Chapters 4–5 integration retain their
completed scope. The newly supplied original/serving comparison passes; controlled
publication, retained model/inventory methods and operational/business/academic
gates remain open. Next engineering implements original-source Bronze/Silver/Gold
candidates, resolving the 11 original-only records and contract financial overlap
before full-original publication; no repeat reconciliation run is needed.
Fresh work is assessment/arithmetic/link verification only; no runtime change.

## Original-versus-serving reconciliation passed — 26 October 2026

[Supplied Spark report and findings](../outputs/databricks_assessment_20261026/ORIGINAL_RECONCILIATION_FINDINGS.md)
show all 40,160 serving records exactly match original itemized candidates, with
zero unmatched serving, noncandidate matches or eligibility differences. All
physical-line, per-year and financial bridge controls reconcile locally. Originals
contain 40,171 itemized candidates plus 352 separate contract candidates. The
11 original-only itemized candidates are all 2025, totaling PHP92,952.00 technical
eligible net. Independent local current-original versus retained adjusted-archive
matching reproduces those 11 omitted occurrences and amount; their 11 labels all
have accepted categories (10 medicine/1 supply). Archive absence explains omission
from the previous population; it is not financial overlap/publication approval.

Original technical itemized net is PHP638,015,351.53 versus existing eligible
serving PHP637,922,399.53. Separate contract technical net remains
PHP118,330,249.95; combined PHP756,345,601.48 is not an approved company total.
The reconciliation step is complete for supplied inputs; no repeated operator run
needed. Next engineering implements controlled original-source Bronze/Silver/Gold
candidates in current databricks_updated_2, retaining every disposition, separating
contracts and binding accepted categories. Resolve financial/parent-child overlap
and candidate/consumer parity before serving activation. No new cloud writes,
source changes, financial approvals or model activation occurred in this review.

## Current workspace focused cleanup — 26 October 2026

At Adrian's request, removed 33 historical/out-of-scope files and 36 caches from
`databricks_updated_2/`, retaining exact removed bytes in the dated
[cleanup archive](../outputs/workspace_cleanup_20261026/README.md). Inputs and both
immutable releases are unchanged. Kept active maintenance/reconciliation notebooks,
parser/STL sources and all helpers/tests needed by current checks. Removed old
query/dashboard exports, duplicates, external notebooks, historical bridges/model
setup/margin patches, copied audits and unused preparation tools. Updated guides
and affected links. All 162 retained tests pass without skips; generators, syntax,
input/release hashes and guidance links pass. Concurrent reconciliation preparation
below is preserved; the supplied reconciliation now passes as recorded above. No cloud
change or new full-original financial publication. Earlier migration inventory is
historical; cleanup verification owns current file inventory.

## Original-versus-serving reconciliation notebook prepared — 26 October 2026

After successful category staging, prepared one self-contained read-only notebook:
maintenance/20261026_reconcile_original_vs_serving.py in maintained and delivery
folders. [Operator steps](../databricks_updated/ORIGINAL_RECONCILIATION_NEXT.md)
and [local verification](../outputs/databricks_assessment_20261026/original-serving-reconciliation-preparation.json)
distinguish preparation from unrun Spark comparison. It reads original CSVs and
corrected fact/category candidate at Delta0; checks 40,160 unique source keys,
source dataset and eligible signed PHP637,922,399.53; and compares typed same-file
business observations as a multiset. It separates original-candidate matches,
serving matches among original noncandidates, original-only/serving-only evidence,
financial-eligibility differences and anonymous contract totals. No contract
quantity/product inference, source/table writes, approval or serving change.

Nine local tests and generator/read-only/copy checks pass. Full ten-source parsing
reconciles 62,065 lines, 40,171 itemized and 352 contract candidates. That fixture
uses an explicitly empty serving list and does not establish warehouse match
counts. Next Adrian imports/runs the single new notebook and supplies output;
engineering resolves actual dispositions and financial scope before designing/
executing the controlled original-source Bronze/Silver/Gold flow. This is not
the declined standalone source verifier or a replay of historical adjusted 01–03.

## Current local Databricks workspace consolidated — 26 October 2026

Adrian selected [databricks_updated_2](../databricks_updated_2/README.md) as the
current local workspace. Necessary sales/reference inputs, pipeline sources,
helpers and tests are now colocated; prior databricks_updated and databricks
folders retain historical evidence. Remote paths are unchanged. The older helper-
dependent assessment in the destination was backed up and replaced with the
reviewed self-contained version. Local tools and canonical folder pointers updated.
[Migration evidence](../outputs/workspace_migration_20261026/README.md): 91 missing
files copied, five identical overlaps preserved, one reviewed assessment repair;
all ten sales/four reference CSVs and both release packages retain their bytes.
162 migrated tests pass without skips, plus six numerical STL checks; generators,
syntax, links and skill routing pass. No cloud upload, pipeline run or serving
switch. Accepted-category staging is already reported complete below; do not
repeat it for this consolidation. Engineering next owns original/serving and
contract-financial reconciliation and the reviewed full-original publication flow.

## Accepted-category candidate staged — user-supplied output, 26 October 2026

Adrian supplied package PASS and successful accepted-category candidate creation/
readback. [Retained output](../outputs/databricks_assessment_20261026/category_acceptance_accepted/staging-user-output.json)
identifies workspace.medshield_gold_source_20261022.category_b160d6aad4376d64_candidate
at Delta0, 40,160 records and 5,694 accepted aliases. Local output-to-contract
checks pass; execution/readback evidence is user-supplied, not independently
queried. Category decisions are recorded; live serving is unchanged and no SKU,
unit or forecast approval is added. This closes the operator candidate-staging
step; earlier local-preparation statements retain their historical scope.
Next engineering prepares the corrected-original source/serving disposition and
contract-financial reconciliation, then the updated controlled Bronze/Silver/Gold
flow and source-bound consumer publication. Do not rerun historical adjusted
01–03/04–08 or assume this candidate has refreshed original-source ingestion,
contract-inclusive finance, gateway/dashboard/exports or models. Classification
acceptance does not resolve missing product/unit or company-completeness evidence.

## Category-only acceptance recorded and candidate staging prepared — 26 October 2026

Adrian delegated the best decision after the concrete category-only scope was
presented. [Accepted package and operator steps](../databricks_updated/CATEGORY_ACCEPTANCE_NEXT.md)
record 5,694 reporting dispositions: 4,819 known categories (1,584 preserved and
3,235 newly accepted) and 875 explicitly Unclassified. Two newly accepted labels
have no current activity; current active labels remain 5,692. Unclassified remains
unresolved identity/category, while its reporting bucket is explicitly accepted.
The [dated receipt and verification](../outputs/databricks_assessment_20261026/category_acceptance_accepted/README.md)
bind actual delegated instruction, recorder, source and exact master bytes without
CEO release, SKU/unit/item-kind or forecast approval. Existing approval contracts
validate all rows; every independent field is preserved. The shared 4,561-row
master and immutable 13-file proposal package remain unchanged.

Prepared new four-file release category_b160d6aad4376d64, mirrored under databricks_updated_2,
and 20261026_stage_accepted_categories.py. The notebook pins all files, corrected
source Delta0/40,160 records and keys, exclusions and PHP637,922,399.53 eligible
signed net. It changes only seven category/publication metadata fields and checks
all other fields bidirectionally, then creates one isolated immutable candidate
with V2 create and exact readback, or verifies an identical version0 retry. Eighteen
local acceptance/launcher tests pass and syntax/copy checks pass. This is local
acceptance/preparation, not a Spark run, warehouse write or serving activation.
Next Adrian uploads the four new package files and imports/runs the staging
notebook; engineering reviews output and prepares coherent gateway/dashboard/
export compatibility before a serving switch. Full-original/contract financial
reconciliation and other approval gates remain separate. No repeated category
confirmation is needed for this same scope.

## Category-only decision package prepared — 26 October 2026

[Review package](../outputs/databricks_assessment_20261026/category_acceptance_review/README.md)
contains all 5,694 exact-label proposals, immutable source/submission identity,
acceptance_recorded=false and publication_performed=false. Proposed actions:
preserve 1,584 existing accepted categories; accept 3,235 known category proposals
(3,233 with current activity); retain 875 Unclassified. The two inactive known
proposals explain the all-label versus 5,692 active-label population. Package
integrity, exact CSV readback, key uniqueness, 40,160 record and eligible signed
PHP637,922,399.53 conservation, screenshot action counts and unknown nonpromotion
checks pass locally. No new acceptance or cloud write. Next Adrian confirms the
converted category-only scope; engineering then prepares the actual acceptance
receipt and corrected-source publication contract, preserving independent approval
fields. Historical publication code assumes unchanged predecessor aliases and
must not be reused unchanged for this expanded corrected-source catalog. Full
serving release and contract financial reconciliation remain separate.

## Preview category summary reconciled — 26 October 2026

Adrian supplied the grouped preview screenshot. Exact category/status counts
match an independent local aggregation of the pinned classification sidecar:
5,692 active source labels and 40,160 itemized records. The two other sidecar
labels have zero current activity (5,694 total proposals). Preserved approved
statuses cover 1,584 labels/12,410 records; needs_review covers 4,108 labels/
27,750 records, including 875 Unclassified labels/4,073 records. These statuses
are inherited/proposed category decisions, not a new approval from notebook
execution. [Group-by-group reconciliation](../outputs/databricks_assessment_20261026/category-summary-screenshot-reconciliation.json)
retains the checks. Next engineering/catalog owner prepares controlled category
acceptance/publication from the finalized workbook and retained evidence, keeping
unsupported categories/identities explicit. No blanket approval, unit/model
approval, contract finance activation or serving publication occurred.

## Classification review preview created — user-supplied output, 26 October 2026

Adrian's updated run reports pinned-package PASS and isolated preview creation
with successful readback. [Retained output](../outputs/databricks_assessment_20261026/preview-creation-user-output.json)
identifies classification_52342363a7ef3211, corrected source Delta0/40,160 rows,
mode=create_preview, unchanged serving and zero category/forecast approvals.
This supersedes the failed creation attempt for current status, preserving that
failure and repair below. Evidence is user-supplied execution output, not an
independent remote query. Next Adrian runs the prepared read-only category/status
summary (review-category-summary.sql in the same evidence folder); engineering/
catalog owner reviews proposals and coverage before accepted-category publication.
Summary execution, category acceptance, full-original/contract financial
reconciliation and serving publication remain unperformed/open.

## Review preview write compatibility repaired — 26 October 2026

Adrian's preview attempt passed pinned package verification but failed with
UNSUPPORTED_OPERATION: errorifexists is not supported. Table creation/readback
was not established. Updated only the preview launcher in maintained source and
databricks_updated_2: after manifest/file verification it adapts exactly the
single staged write statement to preview.writeTo(target).using('delta').create().
The immutable 13-file package is unchanged; all source, existing-preview and
readback checks remain. V2 create does not replace an existing table. Ten local
launcher tests pass, including exact adaptation, unexpected-source rejection
and propagated concurrent-existence failure. No live Spark repair/rerun occurred.
Next Adrian replaces the existing preview maintenance notebook with the updated
local copy and runs all; retain full output. Runtime/approval/financial publication
remain unchanged. Official API: https://docs.databricks.com/aws/en/pyspark/reference/classes/dataframewriterv2/create

## Classification review-preview launcher prepared — 26 October 2026

After Adrian supplied passing package validation and asked for the next action,
prepared maintenance/20261026_create_classification_review_preview.py in the
maintained databricks_updated source and the databricks_updated_2 upload view.
This is one additional notebook after the original 17-file upload set; the
immutable 13-file package and its manifest remain unchanged. The launcher pins
the same manifest, verifies all bytes before loading code, and fixes mode to
create_preview. Existing package logic creates only the named isolated review
Delta table with error-if-exists, checks all source columns and review values on
readback, or verifies an identical existing preview with zero writes. Serving,
accepted master and approvals remain unchanged. Seven local validation/preview
launcher tests pass; this does not execute Spark or prove live table creation.
Next Adrian imports the new notebook into existing medshield_project/maintenance,
runs on Python Serverless and provides the output. Category publication and
full-original/contract finance reconciliation remain separate.

## Classification validation passed — user-supplied output, 26 October 2026

Adrian supplied PASS_PACKAGE_FILES and completed validate-only output for
classification_52342363a7ef3211 against 40,160 corrected source records at Delta0.
[Retained result](../outputs/databricks_assessment_20261026/classification-validation-user-output.json)
records package verification, zero writes, unchanged live serving and zero category/
forecast approvals. This is user-supplied notebook-run evidence, not an independent
remote execution. The reported preview_table is a configured target, not proof
that a preview was created. Both the original-CSV assessment and classification
validation steps now have supplied passing output. Next engineering/source owners
prepare isolated classification review and full-original/contract financial
reconciliation before any accepted-category or serving publication. Historical
01–08 remain outside this update's run chain; validation is not activation.

## Original CSV assessment passed — user-supplied output, 26 October 2026

Adrian supplied the completed assessment output with PASS_ORIGINAL_CSV_ASSESSMENT.
[Retained output and verification](../outputs/databricks_assessment_20261026/user-supplied-output.json)
bind dataset e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10.
All six reported checks pass; local recomputation reconciles all ten per-file
physical-line/disposition, candidate, contract and financial controls. This is
user-supplied remote-run evidence, not an independent cloud execution or a
verification of which notebook/helper version was loaded. The earlier assessment
errors no longer block this reported run. No files/tables modified, approvals
created or models trained according to the output. Technical financial eligibility
is not overlap/revenue/publication approval. Next Adrian uploads the matched
13-file classification release and runs the existing validate-only maintenance
notebook; full-original/contract serving reconciliation remains separate.

## Self-contained assessment replaces helper-pair dependency — 26 October 2026

Adrian's next actual assessment attempt reported source_provenance rejecting the
payload keyword, showing an older parser helper was loaded beside the updated
audit helper. Both local delivery helpers have the current signature; cloud/cache
identity was not read. To remove that failure class, the existing runnable
maintenance/20261026_assess_original_sales notebook is now generated self-contained
from the reviewed pure parser and assessment functions. It does not import external
helper files or require notebook __file__. It retains actual source identities,
reviewed 2026 CSV representation checks, financial/contract boundaries and no-write
semantics. The build prints `Assessment version: 20261026-self-contained-v1`.

Seven focused module tests plus an embedded-transport check pass, including a full
real ten-CSV assessment with deliberately broken external helpers and zero approvals.
The generated notebook matches its reviewed sources. Only that notebook changed
in the 17-file upload/delivery sets; all copy hashes match. No source CSV, immutable
classification data, ZIP, remote table/model/serving change or approval occurred.
Next Adrian replaces this one maintenance notebook and Run all, checks the version
line and provides actual output/error. Cloud success remains unconfirmed.

## Assessment helper executed as notebook — 26 October 2026

Adrian's pasted code exactly matches verify_local_sources.py and its reported
NameError was reproduced by executing that helper without a file context. Normal
file import supplies __file__; the existing maintenance assessment entrypoint
loads/compiles without a notebook __file__ variable. No helper/parser change is
needed. The delivery README and upload guide now emphasize ordinary helper files
versus the runnable maintenance notebook. Next use
medshield_project/maintenance/20261026_assess_original_sales, with both .py helpers
saved as ordinary files under medshield_project. Actual cloud success and the
earlier multiline-fix retry remain unconfirmed. No CSV/warehouse/runtime/model
change, remote action or new ZIP. [Local context diagnosis](../outputs/notebook_entrypoint_fix_20261026/verification.json).

## Reported multiline CSV assessment failure fixed locally — 26 October 2026

Adrian's first assessment run failed at a quoted 2026 multiline record ending at
line184. [The exact failure was reproduced](../outputs/multiline_csv_fix_20261026/README.md)
using only BOM/newline representation changes. The decoder and provenance check
now accept the reviewed ordered CSV values across equivalent representations,
while preserving actual raw hashes/physical keys and rejecting changed content.
Seven focused regressions pass, including full ten-file amount/count preservation.
The broad run exposed an unrelated exact-byte fixture assumption for formatting-
equivalent working 2017/2021 copies; archived/actual identity tests were separated,
with four focused checks passing and the strict verifier unchanged. No working
CSV was overwritten; the declined verifier remains outside the manual workflow.
Prior all-folder receipts are historical to their checked code/input snapshots.

Both updated ordinary helpers are synchronized in upload_ready and databricks_updated_2.
Next Adrian replaces only sales_csv_assessment.py and verify_local_sources.py in
/Workspace/medshield/medshield_project/, then reruns the existing maintenance
assessment notebook. Cloud success is not yet confirmed; do not advance based on
local tests alone. No ZIP, remote upload, table/source-data/model change or activation.

## Requested upload folder databricks_updated_2 — 26 October 2026

Adrian requested a newly named local copy/upload folder. [databricks_updated_2](../databricks_updated_2/)
now contains the 17 reviewed individual update files plus a local README, mirroring
the existing /Workspace/medshield/ destinations. All upload copies match their
reviewed source hashes; there is no ZIP or bytecode cache in the new folder.
The maintained source and previous audit remain under databricks_updated/. This
is an additional delivery view, not a full remote Workspace snapshot or a remote
upload/run. Copy the folder's contents into existing medshield subfolders; do not
add an enclosing databricks_updated_2 folder remotely.

## Full Databricks folder audit and individual uploads — 26 October 2026

[The full audit](../databricks_updated/FULL_FOLDER_AUDIT.md) checks all 165 current
files (140 initially), with a per-file role/structure/hash inventory. Fixed the
original 2025 provenance rejection, excluded contract summaries from product
profiles, introduced a generated ordinary Workspace parser module, removed
notebook-.py runtime dependencies, repaired one malformed historical SQL comment,
and refreshed stale/generated guidance. Historical adjusted 01–03 and downstream
runtime/publication guards remain in place; they are not the original-source run chain.

All ten original CSVs assess together with 62,065 preserved/disposed physical
lines, 40,171 itemized candidates and 352 contract candidates. Contract candidate
recorded net remains PHP118,330,249.95, with physical quantity unavailable. The
5,693 distinct original itemized labels all exactly match aliases in the existing
5,694-row classification candidate; no new identity/unit/category approval occurs.
This assessment differs from both prior per-file intake context and the current
40,160-row corrected Gold subset; financial/row dispositions must be reconciled
before full-original or contract-inclusive publication.

The bundled runtime has 131 passing tests and six numerical STL skips; all six
then pass in the documented predictive environment, covering 137 distinct checks.
Both code generators are consistent. Forty-two protected source/reference/submission/
release/archive files remain byte-identical, including both immutable classification
sets and the existing ZIP. No ZIP was created/modified. The clean
[upload_ready folder](../databricks_updated/upload_ready/) contains 17 individual
files, matched to source hashes in the [upload manifest](../databricks_updated/UPLOAD_MANIFEST.json).
Use [the current individual-file instructions](../databricks_updated/UPLOAD_FILES.md),
not a whole-folder upload. No remote upload, Spark/SQL execution, table/runtime/model
change, financial/category acceptance or serving activation was performed.

## Original CSV upload reported complete — 26 October 2026

Adrian confirms the original contract-bearing CSVs are uploaded. Treat the source
file replacement step as user-reported complete; no independent remote hash check
or pipeline/table refresh is implied. Next in the [operator guide](../databricks_updated/UPLOAD_CLASSIFICATION_STEPS.md)
is importing the new classification validation notebook into the existing
medshield_project/maintenance folder, then uploading its package before running.
Classification activation and contract-inclusive financial implementation,
reconciliation and publication remain separate and pending.

## Contract retention analysis — 26 October 2026

[The detailed recommendation](../databricks_updated/CONTRACT_RETENTION_ANALYSIS.md)
retains original contracts and eligible reconciled sales value once, with unavailable
product detail kept explicit. Genuine permitted itemization may support product
analysis after parent/child reconciliation; guessed product replacements must not
become observed quantities, product rankings or medicine-demand training data.
[Fresh local aggregate evidence](../outputs/contract_analytics_review_20261025/retention_analysis_20261026.json)
matches the previously SQL-verified contract-evidence hash control: 352 candidate
rows by recorded year (2020: 3; 2024: 124; 2025: 223; 2026: 2). This is not a count
of distinct business contracts or proof that every amount is eligible revenue.
All staged contract rows retain unavailable physical units/product breakdown.
The [recorded contract net-sales calculation](../outputs/contract_analytics_review_20261025/contract_net_sales_20261026.json)
totals ₱118,330,249.95 across those 352 candidate rows. Payload/record hashes and
Decimal versus integer-microunit totals pass; all amounts are positive and present.
This is not an approved increment to current serving or a complete-company share.
No approved incremental sales amount is established. Full-original versus serving
dispositions, overlap, date/amount meaning and permitted financial scope still need
reconciliation before contract-inclusive publication. No source-verification
notebook, fresh warehouse query, table/runtime/model change or approval occurred.
Next engineering prepares the source-bound contract financial reconciliation and
versioned consumer/publication specification; analysis is not an activation receipt.

## Original CSV replacement scope clarified — 26 October 2026

Adrian has the original CSVs and explicitly does not need the original-CSV
verification notebook. Only medshield_data_2020.csv, medshield_data_2024.csv and
medshield_data_2025.csv were restored from adjusted copies. Replace those remote
files only if still adjusted; if originals are already present, no sales CSV
replacement is needed. Other years, including 2026, are unchanged. The
[operator guide](../databricks_updated/UPLOAD_CLASSIFICATION_STEPS.md) now skips the
source checker and retains the separate classification package/validate-only run.
This clarification performs no upload, remote identity check or warehouse change.

## Screenshot-matched original CSV and classification checks — 26 October 2026

Adrian confirms use of the original CSVs containing contracts. The screenshots show
the old adjusted-source 01–03 notebooks, not proof of current remote CSV bytes.
[The updated upload/run guide](../databricks_updated/UPLOAD_CLASSIFICATION_STEPS.md)
maps two new maintenance notebooks and the unchanged classification ZIP to the
existing Workspace tree. The first checks exact original CSV hashes for all ten
years; the second checks the pinned package before loading its code and forces
validate-only parameters against current corrected itemized Gold. Neither writes
source files, tables, category approvals or serving pointers.

Seven focused local tests pass for real originals/package, missing/changed bytes,
manifest/script tampering and fixed read-only mode; separate launcher review passes.
Remote upload, notebook/Spark execution, permissions and remote file identity remain
unverified. Existing original-evidence SQL intake is completed and readback-verified,
as recorded in the correction continuation below; the Spark intake notebook is not
a prerequisite to repeat that evidence. Full-original/contract-inclusive financial
serving still requires disposition reconciliation and publication. Contract labels
must not be assigned invented products, quantities or automatic non-medical status.
Next Adrian runs the two new read-only checks; engineering reviews any errors and
the remaining versioned publication work. Do not rerun old adjusted 01–03 or 04–08.

## Manual classification upload instructions — 26 October 2026

[The manual upload guide](../databricks_updated/UPLOAD_CLASSIFICATION_STEPS.md)
now points to classification_52342363a7ef3211. Official Databricks documentation shows
the predecessor validator's first-line notebook marker would trigger notebook conversion
during UI import. The revision changes only that comment plus operator/manifest metadata.
Executable Python AST, all data files, original workbook, canonical master and prior
package are unchanged. Local full-package validation and all 13 ZIP-entry readbacks pass.
Source capture is inherited unchanged; no fresh cloud query or remote upload/readback,
notebook run, table write or activation occurred. The source/acceptance boundaries below
remain in force. Next operator uploads this revised ZIP into classification_releases
and verifies readback before any separate validation/execution step.
The upload ZIP and guide are now directly under databricks_updated/ per Adrian's
file-location request; the 13 individual package files remain in its classification_releases/ folder.

## Classification CSV/package prepared; upload blocked — 26 October 2026

The [executed preparation handoff](../outputs/product_classification_release_20261026/README.md)
completes the user's local save and steps1–3. The finalized Excel is copied byte-for-byte
under databricks_updated/classification_submissions/2026-10-26/. A separate candidate
and reporting/evidence sidecar cover all 5,694 exact aliases; existing noncategory
master values and independent statuses are preserved. New uncertain/proposed categories
are not manufactured as approved; the canonical master remains unchanged.

Fresh read-only Databricks capture checks corrected truth_48a447f8fe9556d3 Delta0,
144 fields, all 40,160 source keys, zero overlap with 911 exclusions, and eligible
signed net PHP637,922,399.53. Every one of 5,692 active product groups reconciles
exact labels, counts and signed eligible finance; two inactive research aliases remain.
Sixteen boundary tests, Python syntax, the 13-file manifest/ZIP and local Databricks-folder
mirror checks pass. The current-source package is classification_e4e495787e4a23b5.
Its staged notebook source defaults to validate-only and was not executed.

Step4 was attempted: Workspace directory creation returned HTTP403, missing Workspace
scope. Zero files were uploaded or read back. Browser Use is disabled; the Windows
Computer Use fallback stopped because it could not safely determine the current URL.
No permission changes, alternative-credential attempt, warehouse write, notebook/job
run, active shared-reference overwrite or serving activation occurred. The packet
owns exact paths, hashes, operator instructions and preserved failure receipts.
Next authorized operator uploads the matched set to the package-specific Workspace
directory and verifies readback; no notebook execution/activation is included in
the present steps1–4 request. Supporting design workers stopped on usage limits;
root completed and self-reviewed the work, without claiming independent package audit.

## Classification submission status — 26 October 2026

Adrian considers the supplied classification workbook finalized. The [submission
record and earlier review](../outputs/product_classification_user_review_20261025/README.md)
retain that author status alongside the file's confidence/uncertainty labels.
A fresh file-hash check matches the reviewed input; no new classification research,
workbook/master edit, factual verification or warehouse publication occurred.
Engineering can prepare a schema-compatible current-source candidate with explicit
Unclassified entries; remaining uncertainty does not require refilling the whole
submission before preparation. Product identity/unit/model and actual publication
decisions remain separate.

## User-supplied classification additions reviewed — 25 October 2026

[Read-only workbook intake review](../outputs/product_classification_user_review_20261025/README.md)
checks Adrian's `MedShield_product_classification_filled_final.xlsx`. It preserves
all 4,110 exact labels/keys and existing category/status/count/finance fields,
adding 434 working suggestions covering 818 current records in X–AC. Of 225
medicine suggestions, 164 are explicitly unverified guesses; 62 labels have no
suggestion. The separate 222 possible-medicine labels are outside this added fill.
SCILLIN spelling, GIGIL saw-wire intended use, CA-GLUCO and drug/food variants
still need exact evidence. The Erceflora medicinal references provide useful
presentation-specific evidence without resolving every historical variant.

Exact-key/per-field conservation, 1,670 equivalent date conversions, independent
summary recomputation and an independent analyst review pass. Formula references
are valid; no malformed-formula finding. Original user workbook and canonical
master hashes are unchanged. This is review input, not accepted master/category
publication, SKU/unit/model approval or a new medicine-only count. Catalog reviewer
accepts supported dispositions and retains uncertainty before engineering prepares
a schema-compatible current-source release; 49 administrative-unit/four service
suggestions remain separate from physical product categories. No warehouse/runtime
change was made. The packet owns detailed counts, evidence and limitations.

## Exhaustive unresolved-product search completed — 25 October 2026

The [completed reporting-group research packet](../outputs/product_classification_20261025/README.md)
now records real individual full-label web queries and assessments for all 1,670
remaining unresolved/possible-medicine/uncertain-health labels, covering 3,379
current original-matched itemized records. It adds 1,022 reporting decisions:
343 medicine-family, 350 non-medical, 220 clinical-supply, 36 equipment, 40 broad
nutrition, five food-supplement, 22 personal-care, five healthcare-hygiene and one
medical-equipment service disposition. 648 labels/1,544 current records still lack
an accepted exact category; missing/unrelated results do not establish non-medical
use. Search completion is distinct from successful product identification.

Across the affected 4,110-label review, medicine proposals cover 1,719 retained
labels/20,954 current records; current possible-medicine records are 736 and exact
unidentified/health-type records 808. These are affected-review counts, not complete
company medicine totals, current FDA confirmations or physical SKU/unit approvals.
CA-GLUCO/Glucobay, Liver Gold/Liver Gold-F, Erceflora drug/food variants, GIGIL/Gigli
and administrative department names retain explicit unresolved boundaries.

The workbook preserves prior/current records and signed finance, evidence strength
and identification scope, and adds filterable search outcome/query/date/receipt
columns. Exact 1,670-target coverage, retained receipt hashes, 23 boundary tests,
all affected keys/per-key finance, current/prior correction controls and exported
workbook filter/pane/formula/error checks pass; summary/detail/evidence/search
renders were visually reviewed. The underlying extract/master hashes are unchanged.
Supporting researchers stopped before full assessment; the accountable analyst
completed their retained work. No completed independent quality audit is claimed.
Current counts remain bound to `truth_48a447f8fe9556d3`, version 0, reconciled offline.
No fresh warehouse query, master/runtime/publication change, category/unit/model
approval or procurement authority follows. A running warehouse was unnecessary for
research; reviewed dashboard publication still uses Databricks. Next source/catalog
owner supplies permitted exact references for unresolved identities and service/mixed
scopes; catalog reviewer accepts supported categories before versioned publication.

## Correction continuation — 25 October 2026

[Executed correction continuation](../outputs/truth_correction_20261025/continuation/README.md) records verified SQL original-evidence intake (Spark notebook not run), fresh corrected Gold,21-configuration retrospective itemized-sales evaluation and corrected SO1 diagnostics. The resumed signed-in session verified corrected source labels, totals, product/area ranks, date/table filters, actual product/area/STL/forecast downloads, trained-research unavailability and planning draft invalidation. Concrete label/export defects were repaired and rechecked. Working Chapters4–5 now integrate corrected evidence; prior text/releases remain preserved. These totals are itemized-product sales, not complete company sales. Full-original disposition reconciliation, runtime model/SO1 publication, formatted whole-paper review and business/model/academic acceptance remain open. Earlier affected findings are historical; no operational approval or capstone completion is inferred.

## Original-source analytical correction — 25 October 2026

[Executed correction and remaining work](../outputs/truth_correction_20261025/README.md)
restores original local 2020/2024/2025 CSVs and archives altered bytes. The new
immutable Databricks `truth_48a447f8fe9556d3` subset excludes 911 unmatched adjusted
rows; 40,160 retained rows reconcile exactly. 350 original contract candidates
are separate anonymous evidence with no invented medicine quantities. Gateway
readers/labels bind the correction: itemized sales, not complete company totals.
Rebuilt STL has 81 checked months; exploratory benchmark views use corrected
Gold. Old stored trained research/SO1 is withheld pending corrected evaluation.

33 focused backend tests, seven Python tests, frontend/backend types, scoped
lint and one Chromium provenance case pass; live SQL/gateway-function checks
pass. Manual signed-in UI QA remains deferred. Original-evidence notebook/package
is prepared but unexecuted (Workspace/Jobs 403). Do not rerun old adjusted-batch
01–03 on originals. Next authorized operator runs isolated intake; model owner
reevaluates trained tasks and writer integrates correction. Original objectives,
physical units and business/model/academic acceptance remain separately open.

## SO1 connected to Sales Diagnostics — 25 October 2026

[Dashboard integration](../outputs/so1_dashboard_20261025/README.md) adds the
Territory baseline tab: monthly recorded sales and source coverage, geographic
label/year controls, matching-month territorial YoY and explicitly conditional
daily/stress comparisons. Year controls filter existing full-window fits and
show fitting-context sensitivity. The All-buyers scope is independent of topbar
filters; channel sales are not assigned to guessed territories. CSV uses the
same displayed rows and source/assumption identity. Unknown periods remain blank.

The verified aggregate package is staged in
`workspace.medshield_gold_source_20261022.so1_1d8d4083a6426dab_candidate`, Delta 0,
24 rows, package SHA-256
`1d8d4083a6426dab11a9153c6a7478106fe26a4e3bc9efd57dabc6c49b7f6896`.
All 1,033 recorded area-month controls reconcile before staging/runtime reads;
actual content readback and an identical zero-write retry pass. The configured
server pin is nonsecret; required candidate/source failure shows unavailable.
There is no local analytical fallback or source/master/model overwrite.

Twenty backend cases, frontend/backend types, scoped lint and ten browser
integration/regression cases pass; five final new-panel cases use refreshed
Gold/gateway capture replay and plain source-status wording. Live module reads
for company/Quezon/Albay match the persisted source, while unauthenticated new
HTTP access returns 401. Actual signed-in browser walkthrough remains Adrian's
deferred manual QA; it is not inferred from replay. Original SO1 regional,
origin-safe forecast-linkage and full acceptance remain open. No manuscript
integration or operational model publication is performed by this step.

## SO1 monthly primary and conditional daily execution — 25 October 2026

At Adrian's instruction, [actions 1–4 are executed](../outputs/so1_policy_execution_20261025/README.md)
against a fresh pinned-Gold full-history extraction through 30 September 2026.
The baseline preserves partial years, same-month YoY, signed/adjusted evidence
and unknown whole months. Actual monthly STL covers company/Batangas January
2020–September 2026 and Quezon June 2020–September 2026. Other geographic-label
series lack the unchanged 36 contiguous recorded months.

Daily source blanks and assumed zeros are separate fields. Whole missing months
and ineligible-only dates split fitting. Eight conditional annual STL fits
over four full-month continuous segments compare recorded-zero assumptions
with a frozen hypothetical missed-sales stress. Quezon's two window-specific
upward trends/peak months persist under that stress, but hypothetical revenue
levels rise 10.49%–28.50%. Company/Batangas peak timing differs between monthly
and daily representations. Full-history versus shorter fitting-window context
is also checked separately; fixed-window stability is not universal robustness.
In the recent Quezon window, full-history monthly context points downward while
the shorter-window refit points upward (October versus June peak). This observed
context sensitivity prevents a single stable trend/seasonal interpretation.

Twenty-three focused tests, all-script TypeScript compilation and independent
source/CSV/component verification pass in scope. The packet owns exact hashes,
results, fitting windows and actual checks. Main monthly evidence stays primary;
daily values/stress remain conditional, not verified actual zero sales or
forecast-accuracy evidence. No source/reference/warehouse/runtime publication
change or authenticated UI test. All four analysis actions are completed;
original SO1 geographic/forecast-linkage/integrated acceptance remains open.

## SO1 blank-day uncertainty managed without client context — 25 October 2026

The client cannot explain whether blank transaction dates represent zero sales
or omissions. The [pattern assessment and conditional calendar](../outputs/so1_missing_day_policy_20261025/README.md)
provide a documented research route rather than repeating that question. The
2021–2025 Quezon slice has all 60 recorded months, 418 eligible-revenue dates,
1,407 no-entry dates and one ineligible-only date. Missing dates include both
weekdays and weekends; the longest eligible-observation gap is 16 days. These
patterns cannot prove which dates have omitted transactions.

Recommended handling: main observed-month recorded-sales baseline; separate
daily assumed-zero sensitivity with original blank values/assumption flags
retained. Never fill whole missing months or ineligible-only dates under this
rule. Four guard cases and 60 monthly SQL-control comparisons pass. Zero addition
preserves sums arithmetically and does not establish completeness. No daily
STL/forecast fit, source/master/runtime change or original-objective acceptance.
Next analyst continues explicit-assumption research against available 2017–2026
history through September; the original daily method remains separately open.

## TRIVASC inferred-box historical evaluation — 25 October 2026

[Reconciliation and benchmark evidence](../outputs/trivasc_box_forecast_20261025/README.md)
uses the exact TRIVASC 35MG MR × raw QUEZON original series, with the user's
confirmed box example and historical price-supported inference. All 165 rows
reconcile: 1,841 positive boxes, −60 separate adjustment and 1,781 net; 30
consecutive recorded months end June 2023. July 2023–September 2026 has 39
unknown months, not zeros. The retained current 2026-inclusive Gold capture
confirms that exact-series endpoint; no fresh cloud query was run.

Five fixed benchmarks produce 170 predictions over 34 shared historical cases.
Development-selected three-month mean has January–June 2023 retrospective WAPE
34.18% at one month and 42.07% at three months. Seasonal naive scores 30.03%
on both leads but does not replace the development selection. Independent
Decimal reconstruction, origin/lead/calendar controls and seven verification
groups pass. No aliases merged, master/Gold eligibility changed, operational
model published, dashboard or manuscript edited. Original O3 methods/urgency,
recent supported history and operational acceptance remain open; this short-lead
retrospective does not validate December 2026 medicine demand.

## Current working scope and SO2 progress — 25 October 2026

Available processed sales cover **2017–2026, with 2026 observations through September**. Adrian directs current logic/goals to include this data and retains all five original objectives. The [current workflow](CAPSTONE_COMPLETION_WORKFLOW.md) and North Star execution/playbook state this prominently; older dated 2026-pending descriptions are historical. SO2 extraction includes 2026 by default; `--through-2025` selects the historical slice. [SO2 progress](../outputs/so2_2026_update_20261025/PROGRESS.md) remains **2.5/7 = 35.7%** under the existing original-clause rubric. Current descriptive evidence improved; accounts, slow-mover meaning, held-out XGBoost and full integration remain incomplete. No original objective/outcome is newly accepted.

## SO1 source-bound baseline and COO handoff — 25 October 2026

Later [source-response clarification](../outputs/so1_clarification_20261025/README.md)
confirms available working history is 2017–2026, with 2026 observed through
September; the SO1 packet below remains an explicit 2021–2025 slice. User
affirmatives are interpreted as Quezon delivery-area meaning and actual
`Date Delivered`, without promoting all mappings or assuming correction
exceptions absent. COO attribution and daily zero/missing policy remain open.
Recommended existing reporting rule: retain channel sales in company totals,
analyze attributable territories separately and leave unsupported delivery
geography unallocated. The earlier 88.26% is specific to 2021–2025. Recomputed
year-specific daily coverage and saved-source identity checks are in the addendum;
no live query, new model or objective acceptance was performed for clarification.

Adrian explicitly retains all five original objectives and prioritizes SO1;
the COO is the identified owner for area meaning and daily observation facts.
The [fresh SO1 evidence](../outputs/so1_completion_20261025/README.md) reconciles
the original 2021–2025 window against the pinned current Gold source and approved
financial manifest. Company eligible sales are ₱439,200,540.07; 88.26% is
geographically unallocated under current channel/business-line mapping. This
does not establish that those sales occurred outside the target regions.

Exact QUEZON and BATANGAS labels each support 60 contiguous recorded monthly
financial observations and actual offline STL; no aliases or missing days were
invented. Quezon has 419 dates with records, 418 with eligible revenue, leaving
1,408 calendar dates without eligible observations. Daily zeros/reporting dates,
adjusted daily detail and delivery attribution require the COO's source facts.
The [review sheet](../outputs/so1_completion_20261025/COO_REVIEW.md) has pending
answers, not approval. Existing financial approval/completeness attestation is
retained. Medicine units are not needed for this financial SO1 baseline, but
remain required for the original medicine-demand objectives.

Thirteen focused Python tests and backend all-script TypeScript compilation
pass. Independent SQL-control/CSV/source/component verification passes; the
packet owns exact checks and hashes. No warehouse writes, service restart,
dashboard changes, model fit, authenticated UI check or objective acceptance.
Daily territorial STL, origin-safe forecast linkage and final API/chart/export
parity remain open. Next: Adrian obtains COO answers; analyst versions supported
mapping/calendar decisions before daily/territorial implementation.

## Planning release integrity verified — 25 October 2026

[Follow-up integrity delivery](../outputs/planning_release_integrity_20261025/README.md)
binds planning drafts/solve checks to the exact source release, mappings,
financial-serving manifest, buyer/territory scope, evidence window and full
ranking population. Previously identical rows from a different release/window
could retain a valid row-only checksum. The new version rejects that case
without changing the shortlist ranks or allocation arithmetic. Existing drafts
with the earlier checksum require a fresh shortlist and new review. Portable
drafts now accept browser-valid decimal/exponent text without normalizing it.

Fresh approved-source Quezon shortlist and gateway scenario controls pass
40 checks using five real source labels and explicitly synthetic quantities/
costs; the hand-solvable expected spend is ₱55. Thirteen backend tests and six
browser cases pass, including current-source Forecast regressions, exact scenario
CSV/draft identity, stale release rejection and responsive replay. Backend
scripts/frontend types and scoped lint pass; previews inspected. No warehouse
write, model fit/activation, operational approval, supplier input verification,
procurement or manuscript change. Manual signed-in QA remains with Adrian as
previously requested. Missing real operational inputs remain the same dependency.

## Forecast candidate and planning workflow delivered — 25 October 2026

The user requested continued implementation and will perform manual QA later.
The [delivery, checks and QA route](../outputs/workflow_completion_20261025/README.md)
stages the already evaluated current-source extension as a separately namespaced
Gold candidate and adds an authenticated Forecast panel: 15 frozen models,
2025 audit, nine-month 2026 extension, future candidate, exact table/chart and
lineage CSV. Original research still reads successfully. The development-selected
last-value benchmark remains selected; its 2026 WAPE is 56.96%, not a future
accuracy guarantee. Future actuals/errors remain unavailable. No model pointer
or operational publication approval changes.

Planning now opens with blank product assumptions, requires explicit example
selection, and saves/loads incomplete source-bound drafts. Imports reject stale
source/scope/product keys and clear calculated results/review acknowledgment;
editing assumptions also clears acknowledgment. Historical-context status copy
no longer implies a live-alert approval is needed for descriptive DOH/PAGASA
observations and NASA POWER monthly proxies. Actual operational input review
and accepted quantity/model contracts remain outstanding.

Candidate prepare/apply/verify and exact warehouse payload readback pass. Fresh
gateway numerical reconciliation passes 1,352 checks and the original research
reader remains usable. Twenty-nine scoped backend tests and the surrounding
30-case browser suite pass; final feature checks, types/lint and precise evidence
identities are retained in the delivery. The stale last-N test oracle reported
in the previous historical handoff now matches the existing recorded-month
anchor and passes without changing filter behavior. Live gateway health is 200;
unauthenticated new-endpoint access is 401. Signed-in manual UI QA remains with
the user, as requested; warehouse-replay previews are not authenticated UI proof.
No original medicine-objective, external model-join, manuscript or procurement
approval is inferred.

## Historical comparison dashboard delivered — 25 October 2026

[Implementation, live numerical evidence and previews](../outputs/historical_comparison_ui_20261025/README.md)
add Sales Diagnostics → Disease & weather for the verified Quezon/All-buyers
2017–2025 pilot. Five separate unit charts, year selection, source coverage,
exact monthly values and lineage-bearing CSV compare same-month financial,
DOH Dengue, distinct PAGASA stations and NASA proxy observations. Missing values
remain unavailable; the fixed pilot explicitly does not inherit unrelated
topbar filters. The authenticated gateway endpoint reads actual Databricks Gold
inputs, with pinned/version-checked PAGASA and approved financial identity;
required-source failure clears the UI without local/sample fallback.

Fresh gateway comparison passes 657 checks against independent source controls.
Thirteen backend tests, five final browser/replay cases, backend/frontend types
and scoped lint pass. All captured chart/table/CSV values agree within their
documented precision. Responsive warehouse-data previews were inspected.
The live gateway is healthy and unauthenticated new-endpoint access returns 401.
Direct signed-in Codex browser verification was unavailable because local browser
use is disabled in Work settings; no bypass or authenticated live-UI claim.
A broader existing date-filter assertion fails against its recorded-data fixture
and is retained separately. This is a bounded historical UI delivery, not model,
external-join, medicine-unit, live-alert, procurement or original-objective approval.
Next user refreshes/opens the new tab; QA completes direct live UI verification
when browser access is available and the filter-test owner handles its old oracle.

## Historical disease/weather verified; NASA reader repaired — 25 October 2026

The [live warehouse review and current-source context](../outputs/external_readiness_20261025/README.md)
confirm actual PAGASA/DOH data in Bronze/Silver/Gold: 161,742 PAGASA daily rows,
5,314 station-month rows across 57 stored station-name series (2017–2024), and
138,673 DOH monthly classification/geography rows across 19 disease names through
partial September 2026. Some retained 2017 DOH onsets lie outside the declared
2018–2026 package and stay excluded from the pilot. These row counts are not
case totals. The Gold-facing context exposes a narrower four-disease 2018–2025
contract; all external model-join flags remain unapproved. Population/DII values
are absent. Source counts/versions and saved publication audits reconcile.

The user clarified historical PAGASA/DOH use, no live-alert request and no external
reviewer. Historical context is usable with explicit source/mapping limits and
does not require a live-alert approval. A new 108-month study-context table is
bound to the approved financial source; same-month sales/disease/primary-weather
co-observation is 78 months. A separately prepared lagged 2018–2024 regression
input has 63 initial training and 12 retrospective comparison cases; 1,235
preparation and 695 readiness checks pass without accepting inputs or fitting.
That model branch remains unsigned, separate from completed historical context.

NASA POWER currently stores 540 monthly rows across nine territory-point series,
January 2021–December 2025. Refreshes publish closed-month aggregates, not current
conditions. The actual NASA reader initially failed by sending the internal fact
placeholder directly to SQL. It now uses the existing descriptive query resolver;
fresh Quezon readback returns 60 months bound to the approved financial release.
Nineteen focused tests and backend script TypeScript pass. The existing external
context checksum is unchanged after the repair. No provider refresh, warehouse
mutation, model activation or approval change occurred. Next continue historical
interpretation under the stated scope; any later augmented-model or operational
use retains its distinct supported-input and acceptance requirements.

## Live annual sales CSV reconciled — 25 October 2026

[Fresh browser-to-approved-source reconciliation](../outputs/sales_csv_reconciliation_20261025/README.md)
passes 122 checks across the actual authenticated All-sectors annual chart CSV,
its visible exact-value table and new read-only approved-table SQL controls.
All ten years' sales/profit/margin bases agree to exact cents; reconstructed
margins, observed months, dataset/source pin, policy, scope and retained review
disclosures match. Version 0 remains stable and 41,071 source keys are unique.
The requested live CSV comparison is closed for this export, superseding its
unverified status below. Other exports/filter combinations remain outside the
checked scope. No application code or warehouse change. Next external/source
owners resolve the separate mapping, classification and issue-time decisions
before a current-source historical disease/weather pilot.

## Authenticated Overview verified in Codex side panel — 25 October 2026

The user resumed the UI check in the actual right-hand in-app browser. After
refresh, the authenticated dashboard reached ready and showed the expected scoped
financial approval, publication identity and preserved forecast/external/planning
limits. All-sector displayed sales and profit match previously verified totals
at displayed precision; the original Government filter was restored. The
[live screenshot and bounded evidence](../outputs/sales_publication_20261025/README.md#later-authenticated-side-panel-ui-check--25-october-2026)
supersede the interrupted Overview UI status below. CSV export comparison and
other workflows remain unverified by this turn. No application/warehouse change.

## Scoped financial serving release published — 25 October 2026

[Publication implementation and evidence](../outputs/sales_publication_20261025/README.md)
bind Janice Palima's accepted financial scope to approved serving fact/manifest
`financial_0b178092136f93e0`, both Delta 0, beside the preserved original source.
The 41,071-record approved population matches every accepted source column in
both directions. The gateway validates manifest checksum/source/population/counts
and selects the approved financial table. Its configured read-only validator
passes unchanged sales/profit/margin and all 81 STL components. Warehouse approval
metadata is scoped; original provenance and mixed-evidence candidate flags remain.

The UI now derives financial-approval wording from the gateway instead of fixed
pending text, while keeping forecast/alert/external/planning limits. Twelve backend
cases and three final browser cases pass; backend/frontend types and scoped lint
pass. An old year-suffix assertion failed in the first browser run and was corrected
to the existing plain-year contract. The user stopped Computer Use during the
authenticated UI check; live authenticated UI/export verification remains open.
No further computer interaction followed. Next complete that check when resumed;
external source/mapping owners retain the separate join decisions before cohort
rebinding. No trained forecast, live alert or purchase execution was approved.

## Scoped sales business approval recorded — 25 October 2026

Adrian explicitly relayed approval of the reviewed descriptive financial scope
and listed limitations by **Janice Palima, COO**, dated 25 October 2026,
Asia/Manila, with no additional conditions. He confirmed she is the authorized
final approver, superseding the earlier CEO-only route for this decision.
Exact decision time is unknown; this is attributable user-relayed approval,
not an independently witnessed signature. The [canonical decision](DESCRIPTIVE_PUBLICATION_ACCEPTANCE.md#current-release-decision-record)
and [audit artifact](../outputs/process_completion_20261025/sales-decision.json)
bind the accepted receipt hash, unchanged reviewed packet, dataset, Delta pin,
population and scope. Existing estimated/unreviewed provenance and derived
mapping labels remain disclosed, not recertified as observed facts.

A new read-only required-STL validation passes against the same identity,
population and financial totals at stable Delta 0. Its [receipt](../outputs/descriptive_validation/2026-10-24T18-21-27-088Z/evidence.json)
retains 41,071 dashboard records and 81 STL months. **Scoped business acceptance
is closed; approved serving deployment remains open.** No candidate table,
model pointer, gateway flag or dashboard publication label was changed.
Existing descriptive source helpers support candidate-named tables and their
audit guards; repository inspection found no implemented descriptive promotion
command. Next root/engineering prepares the versioned approved manifest/serving
contract and coordinated consumer validation under the accepted scope. No repeat
CEO approval is required. Disease/weather joins, trained forecasts, live alerts,
medicine units and operational purchasing retain their separate unresolved gates.

## Four-process completion review started — 25 October 2026

The user requests completion of sales acceptance, external joins, forecast
publication and reviewed planning; Adrian will relay the CEO's sales decision.
The [current review packet](../outputs/process_completion_20261025/README.md)
binds the active isolated source to a fresh required-STL descriptive validation,
existing research results, exact decision owners and missing operational inputs.
[Packet verification](../outputs/process_completion_20261025/verification.json)
passes receipt/hash/source checks and 39 local document links. The new read-only
calculation receipt passes with 41,071 dashboard records, stable Delta 0 and
81 matching STL months. This is fresh technical evidence, not sales approval.

The current unsigned sales decision now has a dedicated active-source section in
[descriptive acceptance](DESCRIPTIVE_PUBLICATION_ACCEPTANCE.md#current-release-decision-record);
September evidence remains historical. Existing completeness/training decisions
are retained. Disease/weather review packets remain bound to their older source
and require accepted mappings plus a new source-bound cohort before use with the
active source. Unknown disease reporting times do not support a live-alert claim.
Existing model errors, original medicine-demand requirements and operational
inputs remain unresolved. No warehouse write, fit, pointer/approval change,
service restart or dashboard-label change occurred. Next Adrian relays the scoped
CEO decision; the named source/model/operations owners resolve their separate
dependencies before the corresponding engineering activation and verification.

## Full Databricks extraction reconciled — 25 October 2026

[Fresh extraction and source/financial verification](../outputs/databricks_reconciliation_20261025/README.md)
confirm all retained source keys and values match the active pinned Gold candidate;
bounded extraction has no lost or duplicated records. The report owns exact
counts, independent Decimal checks, gateway/sector/chart parity, file hashes and
the fresh required-STL validator receipt. Reporting uses delivery dates: the 2018
CSV alone covers March–November, while the calendar-2018 population also includes
December deliveries from the 2019 file. Government's one observed 2018 month is
consistent with its selected buyer scope. Current all-recorded coverage ends at
September 2026; the prior calendar-elapsed October denominator is retained and
explicitly distinguished in the extraction packet.

No application or warehouse change, ingestion replay, new source/mapping approval
or model publication was performed. Complete extraction of supplied retained
records does not independently establish all real-world sales/returns were
exported. Existing source-owner decisions remain unchanged. Next user refreshes
Overview and selects All sectors; data/finance owners retain acceptance gates.

## Historical filters repaired — 25 October 2026

[Filter implementation and checks](../outputs/filter_repair_20261025/README.md)
repair persistent all-data/study boundaries, source-anchored rolling windows,
independent grouping/comparison and visible exact dates. Last six months now ends
at September 2026 for the active source; choosing study years keeps the preset
inside 2017–2025. Invalid custom dates report an error. Coverage follows the same
recorded endpoint. Bounded sector comparisons retain cross-year months instead
of dropping the preceding year. Bounded-year scope remains clear while compact
chart ticks retain the concurrent readability work. No source/model/warehouse,
approval or original-paper acceptance changed.

The numerical fixture checks 36 scope/preset/grouping/comparison combinations
against known totals and dates. The broad browser run passes 48 active cases with
four explicit legacy skips; final filter/label, type/lint and live evidence are
retained in the linked packet with actual scope and limitations. Next user reviews
the repaired filters; existing analytical/publication gates remain separate.

## Q4 2026 revenue baseline estimates replace obsolete annual projection — 25 October 2026

[Delivered behavior and verification](../outputs/q4_estimates_20261024/README.md)
follow Adrian's request for October–December 2026 estimates because actuals now
extend through September. Forecast Modeling defaults to three months after the latest sales month (decision 039; formerly current-month-onward)
months and last observed value, with selectable seasonal and three/six-month means.
The gateway calculates separate **unpublished baseline scenarios** from the active
pinned Gold source. A visible table, chart and CSV retain method, origin/leads,
missing-value distinctions, source identity and false publication/activation flags.
The read-only live check independently reconciles twelve estimates across all four
methods. Archived stored-run projections are hidden and unexportable when their
cutoff predates current observations or current coverage is unavailable; original
research/audit records remain intact.

Fourteen backend and seventeen browser component cases pass, as do backend/frontend
TypeScript and frontend lint. The existing authenticated browser shows the live Q4
table with a September origin. The separate credential-based live test was updated
but not executed. No new model fit, warehouse write, approved forecast release,
pointer change, medical-demand claim or procurement authorization occurs. Existing
`forecast` arrays remain null; the new `candidate_estimates` field is a review-only
gateway calculation, separate from the offline trained candidate below. Next:
user reviews methods; model/data owners retain the separate publication and
original-objective acceptance work.

## Original-paper closure checked; current-source STL completed — 24 October 2026

[Paper-to-system review and actual repair](../outputs/paper_analytics_closure_20261024/README.md)
checks the confirmed post-defense source directly, including original objectives
and model/evaluation pages. Original descriptive/predictive scope is **not yet
fulfilled**. Monthly company-PHP reporting/research does not close daily territorial
STL, reviewed medicine-unit Prophet/DII/RSI demand, held-out-product XGBoost ABC or urgency.
The current reference master still has zero assigned canonical SKUs/forecast-
eligible aliases and no approved unit mappings; independent transaction evidence
is empty. Territory/external/station mappings and urgency truth remain unresolved.
No original objective or proposed amendment was approved by this review.

The actionable monthly diagnostic gap is now repaired. New
`06_sales_stl_2026.py` preserves exported 06, pins isolated fact 0 and the exact
dashboard population, and writes only its isolated sibling candidate. The gateway
selects that same source schema and verifies source/pin/reference/population/
parameter identity. A controlled reviewed publisher freshly reconciled source
months/audits, created the new Delta table and inserted 81 components for January
2020–September 2026. Every persisted value and source identity was rechecked.
The actual gateway reader returns the same 81 rows. Reconstruction error is below
₱0.000001; no gaps are imputed. Legacy outputs, Gold fact and forecast-model pointer
were not overwritten. This supersedes the earlier unavailable-STL status for the
active financial source, while the original daily territorial requirement remains
partial. The result is a diagnostic candidate, not a forecast or business approval.

Sixteen focused backend tests, six new notebook pure-function tests and all-script
TypeScript compilation pass. Independent source/reconstruction checks and separate
static reviews support the repair; the figure and paper evaluation page were
visually inspected. The new financial run's standard 2025 MAPE was independently
recalculated: selected last value 84.82%; Prophet configurations 63.72%–64.47%.
This does not demonstrate the paper's planned below-15% MAPE criterion, and WAPE
cannot substitute. Target/window differences remain explicit.
The full main-folder notebook suite also passes 116 tests, including the six new
cases, and generated README consistency passes.

Local frontend/backend were not listening during this check and were left under
user control. The real gateway module was verified against live Databricks; no
fresh authenticated HTTP/browser walkthrough or service restart is claimed.
Next: supported SKU/unit/territory target and external/urgency contracts, followed
by original-model evaluation, or an actual reviewed scope amendment. Entered-input
prescriptive scenarios remain possible separately; operational quantity-based
procurement is not established by the financial projections.

## Descriptive receipt and new-source financial research evaluated — 24 October 2026

[Actual analytics delivery](../outputs/analytics_completion_20261024/README.md)
supersedes the earlier blocked training preparation in this scope. Adrian
explicitly attested the updated report complete, including returns, corrections
and backdated entries for the changed December 2025 and new January–September
2026 records, and allowed research training only. Earlier 2020–2025 acceptance
is retained. The source-bound decision accepts 81 training months; publication
remains false and completeness is user-attested, not independently verified.

The formal read-only descriptive validator/extractor now selects the configured
immutable release, revalidates the isolated audit and binds the exact dashboard
predicate/version/hash. Retained Gold count and filtered reporting count remain
distinct; original/adjusted/unreviewed/unknown provenance partitions reconcile.
The new receipt/input reconcile money and counts monthly/yearly/overall.
Optional STL is recorded unavailable for this source, without blocking core
reporting. Historical full-fact receipts require an explicit compatibility flag.

Fifteen configurations (four benchmarks, two ETS and nine Prophet) were actually
evaluated in the existing predictive environment. Frozen development selection
retains last value; no challenger qualifies. The twelve-month 2025 retrospective
audit is preserved and a separate nine-case 2026 extension cannot reselect the
model. Selected WAPE is 37.84% for 2025 and 56.96% for January–September 2026;
these errors are substantial. A twelve-month future candidate from the September
2026 origin is retained with null actuals, not published as a system forecast.
No untouched-test, medicine-unit demand or new procurement claim is made.

Thirteen focused backend tests, ten Python extension/coverage tests and script
TypeScript compilation pass. Independent Decimal checks reconcile descriptive
results and forecast metrics; artifact/source/plan hashes, benchmark predictions,
calendar leads, fold histories and unchanged selection are checked. Separate
static reviews informed two covered repairs; the report retains failed attempts
and actual receipts. The figure was visually inspected. No warehouse, service,
model pointer or original research object changed. Next: model/data review of
error, permitted use and compatible staging before any new release. The current
app's descriptive features remain active and original study scope remains 2017–2025.

## Main local Databricks folder — 24 October 2026

Adrian selected `databricks_updated/` as the main folder because it contains the
latest supplied workspace export. [The folder audit](../databricks_updated/WORKSPACE_AUDIT.md)
records matching source/reference hashes, preserved original export files and
restored local-only tests/tools. Current guides, CI and active local-file readers
use this folder; `databricks/` remains historical. Remote workspace paths and
hash-bound receipt identities remain unchanged. This folder migration performs
no cloud operation and does not change the application/model statuses below.

The [fresh CSV-to-Gold check](../outputs/app_2026_activation_20261024/README.md#updated-folder-csv-check)
passes 117 comparisons against active fact 0, including all ten CSV hashes,
source counts and eligible net-sales totals. The files reproduce the active
dataset, so the folder selection requires no new ingestion. January 2020 through
September 2026 has 81 observed months. Source 2026 retains 16 December 2025
backfills and January–September 2026 records, with no negative quantities or
negative net-sales amounts. The files do not establish completeness of returns
or late entries and contain no new coverage/training decision. The model gate
below therefore remained open after that CSV inspection; the later explicit
research-training decision and actual evaluation above supersede that blocker.

## Local 2026 descriptive app active; forecast evaluation extended — 24 October 2026

[Implementation, activation and verification](../outputs/app_2026_activation_20261024/README.md)
supersede the pending application handoff. The local gateway now selects isolated
Gold Delta 0 explicitly, validates its complete publication audit and retains v8
catalog/unreviewed provenance. Dashboard All Time covers recorded 2017–2026 data;
original study metadata stays 2017–2025. Date/year filters, chart values, summary
and CSV include 2026. Real Supabase sign-in, selected 2026 money/count agreement with
Gold, nine-month export, mobile fit and original 21-model research were verified.
Ignored local configuration was saved, the owned gateway restarted, and rollback/
reapply checked without changing credentials or warehouse objects.

Full Gold retains 41,073 records; the existing dashboard evidence filter includes
41,071. Source 2026 has 3,345 records, 16 dated December 2025; 3,343 enter the dashboard,
with 3,327 in calendar 2026. Both excluded records remain Gold evidence. The new
file adds 1,135 raw labels, not verified SKUs. New-source quantity and review status
remain separate from original/adjusted/verified evidence.

197 backend regressions, 24 final source checks, 25 browser component cases, a real
authenticated workflow, nine gateway/Gold checks and 60 independent numerical
forecast-metric checks pass in their stated scopes. Both TypeScript checks pass.
Four retrospective financial benchmarks now include closed observations through
September 2026. The 21 stored research configurations remain bound to original
fact 20; no new trained forecast or future-value publication is claimed.

The source-bound 81-month candidate training packet is prepared. The actual engine
returned blocked before fitting because 2026 source review, reporting completeness
and training acceptance are absent. The worksheet is a template, not approval.
New trained forecasting follows a real coverage decision. Optional STL for the
new fact remains unpublished/unavailable. Local Node services are active; Docker
source-key forwarding is prepared, with no container or public deployment. The
report owns source hashes, actual recovery history, receipts and remaining gates.

## Isolated 2026 Gold completed and verified — 24 October 2026

[Operator completion and fresh persisted readback](../outputs/gold_completion_20261024/README.md)
supersede the earlier pending-Gold status. The operator's output reports
`PASS_CANDIDATE`; twelve read-only SQL statements and twelve passing checks
confirm all 22 expected publication-audit entries are PASS, their saved counts
agree and declared keys are unique. Isolated Gold fact Delta 0 contains 41,073
unique records, including 3,345 from source 2026. Both multiset comparisons across
all 140 protected fields match the 37,728 historical records, including original
archive pointers. Gold/Silver survivor keys match exactly; four core marts
reconcile all ten metric values and observation counts to Gold. Batch fact0 and
existing serving fact 20 remained stable across this check.

This closes isolated Bronze → Silver → Gold candidate intake, not serving or forecast
activation. Source 2026 remains explicitly unreviewed and cannot activate medicine
demand or external joins. The serving source remains 37,728 records through 2025
on the original dataset/v7 policy. Agent actions were read-only; the operator
performed the cloud writes. No application/pipeline implementation or model was
changed by this verification. The current gateway contains v7-only catalog and
provenance branches, so next engineering prepares v8/unreviewed-provenance support,
coherent release bindings, 2026 display checks and a controlled activation/rollback
before exposing the new candidate through the dashboard. Forecast work remains
separate; no new study-scope or business/model approval is inferred.

## Gold Cell 3 archive-path defect corrected locally — 24 October 2026

[Diagnosis, corrected Gold and verification](../outputs/gold_immutable_recovery_20261024/README.md)
identify archive relocation as the reported immutable-field failure. Nine fresh
read-only statements at 19:14 Manila matched all 37,728 historical keys against
isolated Silver: only `source_path` differs among 53 shared fields; the other 52,
including financial values, quantities and physical source identity, match.
All 41,073 Silver records bind to the intended batch archives; ten manifest paths
match the isolated layout. Historical Gold stayed at Delta20 throughout diagnosis.

The canonical Gold and a separately named `03_sales_gold_2026_archive_fix.py` now
validate incoming archive bindings and historical workbook/hash/row identity,
then retain historical Gold archive pointers. New records keep the new batch
paths. Both complete immutable comparisons, the allowed-change fields and all
publication cells remain unchanged. The generated README is synchronized;
110 pipeline tests, eight operator configuration tests and 21 package/evidence
checks pass locally. The prior operator notebook's Cell3 archive handling is
superseded by this correction; its explicit 2026 configuration is retained.

Agent cloud execution, full derived Gold comparisons and persisted readback are
still unverified. No warehouse writes, serving activation or model training were
performed. The operator next imports only the corrected Gold and runs it from
Cell1 using the already uploaded descriptor/helper and existing Bronze/Silver.
Retain the actual final audit/status before downstream work; no CSV re-upload is
needed. This does not change the study scope, source review or approval gates.

## Isolated Silver now visible; preconfigured Gold recovery prepared — 24 October 2026

[Fresh stage check and operator notebooks](../outputs/databricks_2026_ready_run_20261024/README.md)
at 18:59 Manila show the intended ten-file Bronze manifest and 41,073 isolated
Silver clean candidates, including 3,345 source-2026 records. Assessed/clean and
required batch audit tables are visible. Isolated Gold remains empty under the
current connection; historical Gold remains stable at fact20 through2025. This
supersedes the earlier same-day empty-Silver observation without claiming full
persisted row/value or downstream publication verification.

Repeated user Gold errors still enter the historical branch with source_rebuild
None. Separately named 2026 operator notebooks now load the fixed contract in
Cell1, reject missing/mismatched configuration and upstream inputs, and preserve
all subsequent processing/publication cells byte-for-byte. Seven local entrypoint
tests and separate written-package checks pass; eleven fresh read-only statements
support the stage assessment. The general pipeline files, descriptor/helper
bytes, source/master/model/serving/approval and cloud notebooks were not changed
by the agent. Next operator imports the new 03_sales_gold_2026_run notebook and
runs it from the top, retaining its actual audit/status before separate serving
or model work.

## 2026 Bronze visible; Silver/Gold mode recovery required — 24 October 2026

[Fresh Gold-error recovery assessment](../outputs/gold_contract_recovery_20261024/README.md)
at 18:09 Manila confirms all four isolated source schemas now exist and the batch
Bronze manifest lists ten sources, 2017–2026, with the intended dataset identity
and 62,470 declared physical lines. Manifest/raw tables are visible; no isolated
Silver/Gold/Audit tables appear under the current connection. This supersedes the
earlier absent-schema observation for intake progress, not full persisted-value
or downstream-stage verification.

The user-supplied Gold Cell7 failure occurs in the historical category branch
because source_rebuild is None. Its area-coverage audit expects version 8 but is
now version 9. Historical Gold remains stable at fact 20, 37,728 records through
2025 and zero source-2026 records. Next operator explicitly selects the same
source-rebuild contract in Silver and Gold, completes isolated Silver, then
reruns all Gold cells from Cell1; do not bypass guards or merely rerun Cell7.
Ten fresh read-only statements and separate receipt/static checks support the
diagnosis. No agent cloud write, source/master/model/serving/approval change or
successful downstream execution was performed or inferred.

## Latest Databricks exports compared; five-file update isolated — 24 October 2026

[Fresh export and live-table review](../outputs/databricks_export_review_20261024/README.md)
checks the user's latest project/reference ZIPs. All four reference CSVs, two
catalog helpers and two existing publication receipts match the prepared package
exactly. The exported 01/02/03 notebooks are older, lack the source-rebuild widget,
and retain the multiline/grouped-header blockers. The rebuild helper and source
descriptor are absent from the export. A verified local five-file update contains
only those replacements/additions; no deployed file was changed.

The user reports all 2017–2026 CSVs uploaded. Fresh Workspace inventory remains
HTTP403, so source-folder paths/bytes are unverified rather than asserted missing.
Eight fresh read-only warehouse statements still show nine historical sources,
59,039 raw/assessed records and 37,728 clean/Gold records, stable fact 20 through 2025,
zero 2026 Gold rows, and absent isolated batch schemas. All 23 export/hash/live/
package checks pass after a retained failed local-checker attempt was corrected.
No notebook execution, ingestion, source/master/model/serving/approval or study
scope change occurred. Next operator uploads the five changed files, verifies
actual sources using the bound runtime guards and runs isolated 01→02→03 with the
source-rebuild widget; dashboard activation and model work remain separate.

## 2026 product labels and candidate financial meaning assessed — 24 October 2026

[Executed local product/financial review](../outputs/products_2026_analytical_review_20261024/README.md)
finds 1,337 source product labels, including 1,156 absent from any earlier assessed
source record. Of 1,135 first-seen labels retained for January–September 2026,
396 have unapproved historical text-match review leads and 928 occur in one
observed month. These are new descriptions, not verified new SKUs. First-seen
labels contribute ₱92,026,506.16 (65.33%) of eligible 2026 net sales; 69.82% of
all eligible 2026 revenue remains unclassified under the unchanged catalog.

Delivery-dated January–September candidate net sales are ₱140,868,419.42 versus
₱124,314,250.94 in 2025 (+13.32%). A disjoint exact-label bridge reconciles the
change; missing observations remain distinct from zero demand. The2025 baseline
is an adjusted estimated allocation, 2026 is unreviewed, and completeness is not
certified. Margin-eligible revenue coverage differs materially across periods,
so no clean company-wide margin comparison or medicine-demand inference follows.

All 39 fresh local SQL/CSV numerical/source-preservation checks pass; parser policy
is shared with the already-tested intake implementation. No new live query,
ingestion, source/master/pipeline/model/serving/approval or study-scope change occurred.
Next catalog/source owner reviews the largest first-seen labels, presentations
and historical Qty meaning; authorized Databricks operator still completes the
prepared isolated intake and persisted verification before downstream activation.

## 2026 intake rechecked; preparation refreshed — 24 October 2026

[Fresh read-only recheck and package](../outputs/databricks_2026_recheck_20261024/README.md)
confirm the 2026 local source and prepared pipeline code are unchanged. Current
Bronze manifest/raw rows and Silver assessed/clean tables still contain only the
nine historical sources: 59,039 physical-line records and 37,728 accepted records.
Gold remains fact 20 through 2025 with zero 2026 source/calendar rows; the four
prepared source-batch schemas remain absent. Workspace/Jobs access again returns
HTTP403 for missing scopes. Workspace uploads/notebook bytes remain unverified.

The more-than-24-hour-old preparation was refreshed locally against the unchanged
current predecessor/reference identities. Eight aggregate/metadata SQL reads and
43 fresh source/code/access/package checks pass; the generated README matches.
The earlier full local parser/test results are inherited, not rerun or live Spark
evidence. No cloud write, ingestion, source/master/model/serving/approval change
occurred. Next authorized operator uses the refreshed package for the guarded
01→02→03 candidate run and retains persisted readback. Forecast scoring and
serving activation remain separate.

## 2026 addition has not changed model error — 22 October 2026

[Fresh read-only accuracy assessment](../outputs/accuracy_2026_assessment_20261022/README.md)
confirms current serving Gold still has37,728 records at fact20 through2025,
nine historical source-manifest entries and no prepared isolated2026 batch schemas.
The new CSV hash matches the reviewed January–September2026 source. Retained
company input ends December2025 and twelve selected2026 forecast actuals remain
null; the earlier company2025 and Quezon2024 error scores are unchanged. Eighteen
source/identity/status checks pass. This is no new fit,2026 accuracy result,
ingestion or scope/approval change. Next complete controlled candidate ingestion
and accepted target reconciliation, score preserved2026 forecasts first, then
evaluate an updated method with time-ordered same-case comparisons. Source intake
and model acceptance remain separate; adding a local file proves no error gain.

## 2026 pipeline intake implemented; cloud execution blocked — 22 October 2026

[Prepared package and verification](../outputs/source_ingestion_20261022/README.md)
update the existing Bronze/Silver/Gold notebooks for the grouped 17-column source,
English dates and preserved multiline source records. An explicit source-change
contract binds current fact 20, all ten CSVs and unchanged review references, and
restricts writes to four isolated `medshield_*_source_20261022` batch schemas.
The category-only path retains its original guards; serving targets, bridges,
model inputs, stored forecasts, source bytes and approvals remain unchanged.

The full local suite passes 103 tests. Seventeen separate source/package checks
preserve all 59,039 historical assessed records and all 37,728 historical accepted
keys against the checked-in parser. Local intake accounts for 62,470 physical
lines and 41,073 candidates, including 3,345 additions with explicit review and
financial eligibility. These are local parser results, not persisted Gold counts.
The earlier format blockers below are now addressed in local code. Fresh SQL
preflight confirms the serving predecessor/source identities and absent target
schemas, but Workspace and Jobs requests return HTTP 403 for missing scopes.
No cloud ingestion or Spark/Gold persisted verification occurred. Next authorized
Databricks operator runs the prepared 01→02→03 sequence and retains readback;
serving activation and source/mapping/model reviews remain separate.

## New 2026 sales source inspected locally — 22 October 2026

The newly supplied `medshield_data_2026.csv` is present under the Databricks CSV
source folder. [Local review and verification](../outputs/dataset_2026_review_20261022/README.md)
find 3,422 detail rows, source MO January–September, and four available-value
financial totals matching the source summary. Delivery dates include 16 December
2025 rows and 28 undated rows. The existing Bronze parser rejects a quoted
multiline product cell; Silver rejects the new grouped 17-column header and also
needs full English delivery-date support. The nine-year local auditor rejects
the extra filename. Source financial/product/date exceptions remain explicit.
All ten local CSV hashes stayed unchanged; separate raw-cell verification passed
23 checks. No ingestion, cloud/runtime/model/source/mapping write or study-scope
amendment occurred. The confirmed study remains 2017–2025; 2026 is now supplied
locally and awaits controlled ingestion/review, superseding earlier source-pending
wording for availability only. Next data-engineering owner prepares parser/auditor
support; source owner reviews exceptions before a new source-bound candidate rebuild.

## Step 3 benchmarks executed; external fits remain blocked — 20 October 2026

[Execution and verification](../outputs/external_revenue_experiment_20261020/README.md)
deliver a separate registered offline four-recipe runner, with actual sales-only
Quezon PHP benchmarks on twelve matched2024 one-month-ahead candidate cases.
Last-value WAPE is37.843838% and MAE₱100,583.46; sales/calendar WAPE33.429611%
and MAE₱88,851.08. The calendar model's normalized overprediction bias is16.581873%
versus3.375136%, so lower absolute error does not establish dependable performance.
These are inspected regional monthly-origin results, not the company-wide2025
annual comparison, future accuracy, medicine units or a new champion.

Both augmented recipes remain blocked with no predictions/metrics. User requested
execution and then clarification of the source-review question; no source-owner
decision or accepted external join was supplied. The numerical cohort remains
unaccepted for external modeling. Final32 focused/regression tests pass, plus708
independent Decimal/readback assertions; original candidate-source745 checks were
freshly rerun. Prior first-run evidence is retained; final registration/run bind
the hardened inherited-hash guard. No source/mapping/cloud/UI/publication change
or formal progress-rubric increment. Next source/methodology owner resolves the
prepared interpretation; accepted versioned sources and fresh registration still
precede augmented fits. The original preparation-only checkpoint below remains
historical; the new limited execution does not alter its source decisions.

## External research policy prepared for owner review — 20 October 2026

The [concrete proposal and preflight](../outputs/external_research_policy_20261020/README.md)
bind a geographic Quezon revenue target, primary Tayabas point proxy, separate
Alabat sensitivity, retained disease classifications and inspected2024 scope.
The84 target-month records yield63 initial training and12 evaluation candidates
with identical cases and origin-local label cutoffs. Accepted model inputs
remain0; owner decisions are null and no model has been fitted. This preparation
does not amend the earlier Private protocol or accept external joins. An actual
owner decision, compatible versioned mapping/source eligibility and fresh
registration still precede fitting. Prior source values, mapping masters,
warehouse/API/UI/reference models and publication remain unchanged.

## Quezon source-specific seasonality described — 20 October 2026

The [executed2018–2024 description](../outputs/external_seasonality_20261020/README.md)
summarizes84 observed months each for Quezon Dengue, Tayabas rainfall and Alabat
rainfall. Dengue's mean peaks in August, but that is the annual maximum in only
two of seven years; its median profile differs. Both stations' mean rainfall
peaks in December, with annual maxima in other months as well. Equal-year
normalized shares and all annual profiles preserve variation rather than
turning pooled averages into a fixed seasonal rule. The packet owns exact
figures, statistics, source identities and Fraction-based verification.

This is a new local historical description using unchanged hash-bound sources;
prior live/raw reconciliation is inherited. No new cloud read/write, source,
mapping, forecast fit/selection, dashboard publication or medicine-demand claim.
Standalone PNG/SVG figures and machine-readable summaries are delivered, with
source units separate and observed ranges explicitly distinguished from forecast
intervals. The unapproved external joins, station/site policy and missing disease
report/revision dates remain unresolved. Calendar patterns do not prove
incremental forecast skill or causation; the registered external pilot remains
unfitted. Full study stays2017–2025.

## Quezon external-source alignment reviewed — 20 October 2026

The [completed source review](../outputs/external_mapping_review_20261020/README.md)
freshly reads fact20 and both All/Private Quezon contexts, then reconstructs raw
station rainfall and Quezon Dengue aggregates. Existing source values and
one-month calendar alignment reconcile. Both stations supply96 complete rainfall
months through2024; disease candidates supply96 onset months in2018–2025.
All/Private financial observations agree, but buyer ownership remains proposed.
Station series differ and official reference coordinates are not identical to
supplied metadata; station/site representativeness remains unresolved.

There are76 feature-complete candidate cases:63 before2024,12 in2024 and1 in2025;
approved complete joins remain0.56,411 source-reconstruction assertions pass;
the packet owns saved-evidence verification and precise scope. No mapping,
source, warehouse, reference model, UI or publication changed. Historical
source-specific descriptions can proceed; fitting still needs defensible
external eligibility. Disease report/revision dates remain absent, so neither
this review nor a later historical fit proves issue-time availability or future
accuracy. Full study remains2017–2025; no missing2025 PAGASA values were filled.

## Adaptive calendar/longer-history research completed — 20 October 2026

The [registered adaptive experiment](../outputs/adaptive_revenue_experiment_20261020/README.md)
finds limited retrospective improvements, not an accepted replacement. The
2017-start monthly blend selected before 2025 scoring reduces same-schedule
WAPE 48.661168%→43.997518% and MAE ₱7,518,021.54→₱6,797,500.05, but mean signed
error is −₱3,360,531.61 (normalized bias −21.751387%). The frozen annual damped
calendar choice worsens 37.763644%→47.089356%. A fixed-grid **unselected** 2020-start
persistent-calendar candidate scores 36.386621% / ₱5,621,636.47 MAE versus retained
annual 37.763644% / ₱5,834,383.00; this small gain is exploratory audit discovery.

Both 2017/2020 training windows now genuinely affect fits; missing calendar
observations remain unavailable. Meta weights use 2023, validate 2024, refit on
known 2023–2024 outcomes and freeze before 2025. 47 tests and 17,336 separate
reconstruction/LP/Decimal assertions pass. One nonconverged real local-trend fit
is retained as unavailable and excluded under the preregistered cohort rule.
No source/cloud/runtime/production-model change or 2026 actual/projection is
claimed. Current annual reference and all original/Step 4 hashes remain intact;
monthly gains must not be represented as beating its 37.76% annual score.

## Registered sector-policy experiment completed — 20 October 2026

[Step 5 execution and comparison](../outputs/sector_policy_experiment_20261020/README.md)
are complete as retrospective research. The frozen annual policy selects
Government six-month mean, Private last value and Internal last value (preset
fallback: 7 common development cases, below 12). On the same 12 January–December 2025
targets from December 2024 it has 68.005276% WAPE / ₱10,506,634.92 MAE versus retained
last value 37.763644% / ₱5,834,383.00. The separately development-selected direct
company mean6 control has 68.136824% WAPE. Recommendation: no promotion; the original
selection and saved forecasts remain unchanged. All three registered prefixes
worsen against retained last value.

The new 432-row 2017–2025 sector input reconciles to retained Gold/company evidence
and the preserved 288-row 2020–2025 input. Both start windows produce identical
choices and predictions over 576 matched benchmark keys because every registered
dependency is in 2022 or later; this does not assess longer-history fitted models.
Registration precedes selection freeze and 2025 scores. 35 focused/regression
tests and 22,026 separate Decimal assertions pass. No fresh cloud query/write,
runtime change, future forecast, training-adapter change or model activation.
Already-inspected 2025 and all source/mapping/publication/operational limits remain.

## Sector-policy input preservation — 20 October 2026

[Step 4 input preservation](../outputs/sector_policy_input_freeze_20261020/README.md)
is complete locally: the existing fact-20 sector input, original company input
and saved comparison/model results, and three reference-code files are copied
with content hashes. Six copies match byte for byte; the five original protected
hashes and three retained source-evidence hashes match. The 288-row existing
2020–2025 model window and six unavailable sector observations are unchanged;
the wider reporting study remains 2017–2025. Verification passes and an overwrite
attempt is rejected without changing the snapshot. No fresh query, warehouse
write, training or new selection occurred. The next sector-specific policy is
**not registered or executed**; analyst must specify/register it separately
before running. Already inspected 2025 remains exploratory.

## Margin correction observed applied; historical readback blocked — 20 October 2026

The user's reported migration run committed four margin-only UPDATEs at
11:08 Asia/Manila, advancing the target marts from 11/10/11/10 to 12/11/12/11
with exact update counts 7/71/2/1. [Fresh read-only verification](../outputs/margin_preflight_retention_20261020/README.md)
finds zero remaining nonpositive-basis rates, unchanged prior row/financial
controls and fact20, plus exact two-way reconciliation of keys, all 27 defined
aggregate metric/count columns and the corrected rate against the unchanged
source. The live gateway validator and 75 local evidence assertions pass.

The original 9 October historical snapshots exceed the enforced 168-hour window;
the reported error was reproduced. Exact historical all-column pre/post equality
and recovery remain unverified. Do not rerun the applied updates; use the
standalone current-source verification in the maintenance runbook. No cloud
write or retention change was performed by this diagnostic turn. This supersedes
earlier same-day statements that the patch is unapplied, without changing source,
model, external-join or publication gates. The percentage fix does not improve
forecast error.

## Fresh warehouse/accuracy readiness recheck — 20 October 2026

The [fresh read-only recheck](../outputs/warehouse_accuracy_recheck_20261020/README.md)
confirms the same fact-20 source, 37,728 unique accepted rows, 108 calendar/98
observed revenue months and current 72-month model/STL population. Source,
monthly/annual/bridge, frozen-input, STL and forecast-metric reconciliation passes
1,524 scoped assertions; the live gateway dashboard validator passes. Five live
serving view bodies match the local package. No warehouse or model changes.

The previously prepared margin repair remains unapplied: 7/71/2/1 nonpositive-
basis rate cells at unchanged mart versions 11/10/11/10. This affects 81
overlapping percentage cells, not forecast input amounts. Approved medicine-
demand rows, external joins and model publication objects remain zero. No
inventory/supplier/lead-time/expiry named serving relations were found in the
84-object inventory of the four MedShield schemas; this is not an audit of every
workspace file. Workspace/Jobs reads still return 403, so notebook source and
job-run parity are unverified. The packet separates warehouse correctness,
unavailable operational inputs, and possible further exploratory model research.
Next warehouse operator uses the existing bounded repair/readback; no blind
Bronze/Silver/Gold rebuild, new training or acceptance is implied.

## Forecast-use brief, system and paper consolidated — 20 October 2026

The [checked consolidation](../outputs/forecast_use_review_20261020/README.md)
updates the existing predictive client decision brief and working Chapters 4–5
with sector localization, matched-target schedule errors, actual lead/window
meaning and current supported use. The original last-value company reference
remains unchanged; recommendations support exploratory sales-outlook and
revenue-budget discussion, while dependable operational forecasting remains
unestablished. The 10% research goal is unachieved and business error limits
remain unset. No additional business inputs are assumed available.

Forecast evidence now shows its use, historical period, backtest origins and
actual lead range beside existing source-derived errors. Stored research adds a
selected-model MAE/WAPE/bias summary; projections show no measured actual errors.
Both CSVs retain use/error context. Empty/failure states clear it and the
approved-publication path retains its own wording. Offline study figures are
kept in the dated brief/paper rather than supplying dashboard values.

Fourteen focused browser cases and one configured live API/UI/CSV/desktop/mobile/
failure-recovery workflow pass; frontend typecheck and focused lint pass. Five
live captures were visually reviewed. Section captures can intersect the fixed
header; they are not a full-page accessibility audit. Source-number/link/hash
checks and exact receipts are retained in the packet. Review mode is self-review.
No model fitting/selection, source/mapping change, cloud publication or broader
business/academic acceptance occurred. Working Markdown is updated; earlier
formatted PDFs and screenshots retain their dates. Next project lead reviews
the concrete brief/use recommendation and writing owner integrates the working
chapters into the institution-formatted manuscript.

## Existing-data sector and forecast-schedule assessment — 20 October 2026

The [executed assessment](../outputs/sector_refresh_evaluation_20261020/README.md)
investigates Government/Private changes and evaluates four fixed existing
benchmarks under annual forecasts, monthly updates and actual calendar leads
1–12. It uses retained fact-20 aggregate evidence only; 2026 actuals remain
uncertain and no additional business inputs are assumed. The input has 288
month/scope rows for 2020–2025, with six unavailable revenues preserved as null.
Private's generic HOSPITAL label accounts for 96.16% of its recorded increase;
Government supplies 70.15% of the company increase. These locate financial
changes without establishing their business causes or verified account identity.

On the same twelve 2025 company targets, monthly six-month mean reduces its
annual-fixed WAPE from 68.14% to 42.70%; monthly last value worsens from 37.76%
to 48.66%. Private six-month mean improves from 70.97% to 46.72%. No tested
company monthly lead-1 method beats the retained annual last-value result on
these targets. Same-model sector sums reproduce direct company predictions
where all required history exists; splitting alone provides no improvement.
Comparisons retain exact keys/native support and distinguish errors of monthly
values from cancellation in totals. All 2025 results remain inspected
retrospective evidence, not an untouched test or achieved future accuracy.

The packet retains registration, all 9,360 planned points, 1,440 planned
origin-horizon windows, source reconciliation, 24 passing scoped tests and
separate Decimal QA. Unavailable entries and overlapping windows are not
independent successful observations. No original model, selection, source,
mapping, cloud publication or dashboard behavior changed. Analyst/project lead
owns interpretation and decision-specific error tolerance; the existing model,
operational and academic gates remain separate.

## Warehouse currency verified; bounded margin repair prepared — 20 October 2026

The [fresh warehouse review](../outputs/warehouse_review_20261020/README.md) confirms serving fact 20/current policy and mapping identities, 59,039 assessed source lines, 37,728 unique accepted records, 108 calendar/98 sales months, 72 matching STL months, current frozen input and the 21-model fact 20 research candidate. Five deployed SQL SELECT bodies match the local package. Independent readback checks pass 1,556 assertions. The 72.8909484% seasonal-naive WAPE is reproduced; it is large underprediction, not a calculation or warehouse-execution error. Approved forecast release objects remain empty and external joins remain unapproved as intended.

One actual warehouse mismatch remains: 81 percentage cells across four overlapping marts have negative matching revenue bases (product-year 7, business-product-year 71, area-year 2, territory-year 1). The API already returns unavailable rates for these bases. Local Gold now requires a positive basis; a [version-bound maintenance patch](../databricks/medshield_project/maintenance/MARGIN_RATE_PATCH.md) is prepared with exact versions/counts, drift guards, read-only previews, planner checks and immutable-field readback. Cloud UPDATE/post-write validation is **not performed**. Signed amounts, company totals, fact 20, frozen inputs and model pointers remain unchanged. A full 01→03 rebuild is unnecessary for this correction.

The live dashboard validator initially failed on its stale expectation of positive Unknown-buyer external coverage. It now checks Private/Quezon coverage separately from empty Unknown; live validation and 20 focused tests pass. The final broad backend suite passes 192 tests; the notebook package passes 90, including the actual Gold margin expression. Generated README/type/link/content-hash receipts are in the packet. 46 captured SQL failures are historical, latest 9 October; Workspace/Jobs APIs return 403 and browser automation is disabled, so notebook source-byte/cell-log parity is unverified. User reports no active notebook error. Warehouse operator owns applying and checking the bounded repair; all other source/model/business/academic gates remain separate.

## Five-page UI density cleanup — 20 October 2026

The [follow-up delivery and checks](../outputs/ui_density_followup_20261020/README.md)
implements the remaining Forecast, Weather, Product, Area and Planning findings.
Explanations use optional notes, critical status/coverage stays visible, and the
Weather Compact/Full evidence selector retains original values with no extra
request. The sampled PAGASA view has four compact columns and NASA POWER eight,
with all twelve available in Full evidence. 23 focused browser cases and one
configured live five-page desktop/mobile/export/failure workflow pass; frontend
types and focused lint pass. Ten captures were visually inspected. No API,
formula, source/model/publication or acceptance change; existing services reused.

## External-context implementation and formula audit — 20 October 2026

The [source-bound audit](../outputs/analytics_external_audit_20261020/README.md) fixes external-analysis coverage/product queries ignoring buyer scope and adds Gold-backed, lag-aligned sales/disease/rainfall context charts, values and CSV. Current study remains 2017–2025; 2026 sales pending. Private/Quezon has 94 observed sales months and 79 co-observed one-month-lag Dengue/PAGASA months out of 108; 0 approved joins. Original/adjusted counts, missing values and mapping states remain explicit. No external model is fitted or published. The supplied PAGASA package lacks 2025 and DOH lacks reporting/revision timestamps. Requiring previous-month sales leaves 76 candidate feature-complete rows, only one in 2025; its holdout fails the six-case minimum. The [source-owner checklist and unfitted protocol](../outputs/analytics_external_audit_20261020/CLIENT_REVIEW.md) records a possible 12-case retrospective 2024 subset, still blocked by mapping/data review and explicitly not an untouched test set.

Independent Decimal recomputation reconciles financial sector partitions, matching margin bases, current benchmark views and retained 21-model development/common/audit scores plus the robust-recipe report. The observed seasonal-naive 72.8909484% WAPE is reproduced, not repaired by changing its formula. Retained 2020–2025 STL components reconstruct and match fresh Gold. Existing saved model outputs/windows are preserved. Offline commercial ABC now follows 80%/95% crossing-inclusive positive-contribution classes (version 2.0.1); model comparison/calibration rejects contradictory evidence. A dated packet owns exact verification receipts and scope. All mappings, source/business/model publication and original objective acceptance gates remain separate.

## Dashboard text simplified — 20 October 2026

The [UI cleanup and density review](../outputs/ui_text_simplification_20261020/README.md)
moves repeated Overview/Sales narratives and methods into closed disclosures,
retaining short coverage and evidence labels. Initial 30 browser cases pass with
four existing legacy skips; 18 affected cases pass after final refinements. One
configured live API/chart/CSV/mobile/failure-recovery workflow, final frontend
types and focused lint pass. Screenshots were visually inspected. Forecast prose
and Weather table density are the leading remaining review findings. No analytical
source, formula, API, model, publication or acceptance decision changed.

## Client-provided annual record labels — 20 October 2026

Historical years now show plain year labels rather than `Partial`, following the
user's clarification that the provided records are the client dataset. Recorded
sales/profit month counts remain available, and absent observations are not
converted into zeros. Totals and matched-month comparisons are unchanged;
custom boundary years use `selected dates`, and the current year retains YTD.
Coverage-aware summaries use a separate calculation guard rather than parsing a
display suffix. [Delivery and evidence](../outputs/recorded_year_labels_20261020/README.md)
record 18 passing isolated browser cases (four existing legacy skips), one passing
configured live workflow with source-total/month-count parity, frontend types,
focused lint and scoped whitespace checks. Source/model/publication unchanged;
these UI checks do not establish why an absent month has no records.

## Current study corrected to 2017–2025 — 20 October 2026

Adrian explicitly confirms 2017–2025 as the study; 2026 actuals are pending client
confirmation. The [scope correction and checks](../outputs/study_scope_2017_2025_20261020/README.md)
remove the obsolete 2021–2025/original-versus-context selector, include all nine
years in both overview panels and align gateway study metadata and trend CSVs.
Recorded-month counts and months without observations remain explicit. Expanded
reconciliation also repairs sector profit-only months being dropped when net
sales were unavailable: eligible profit is retained without inventing zero sales,
and separate sales/profit coverage is shown. Same-population margin remains intact.

56 browser regressions pass, followed by six affected cases after the final
coverage-caption change; one configured live nine-year workflow and 144 separate
saved-CSV checks pass. Backend aggregation test, backend/frontend types, focused
lint, scoped whitespace and delivery targets pass. Desktop/mobile captures were
visually reviewed. The retained first live failure exposed the profit mismatch;
the corrected run passes without changing source amounts or tolerances.

The methodology guide, working Chapters 4–5, scope register and completion
workflow now follow the owner's temporal direction. Archived source PDFs and
original quotations remain preserved; working Chapters 1–3/whole-paper assembly
still need date consistency and formatted review. Existing descriptive/diagnostic
delivery is retained. The current workflow identifies the remaining output-packet
and actual-use decisions rather than reopening implemented chart design.

Saved predictive models, the 2020–2025 model/STL window, measured errors and
candidate publication remain unchanged. Wider study dates do not prove a lower
error or medicine-demand forecast. No Databricks source/schema/notebook change or
rerun is required for this scope correction. New 2026 data, if supplied, requires
normal controlled ingestion and independent evaluation of frozen predictions.

## Overall and selected-sector graphs delivered — 19 October 2026

The [two-panel implementation and verification](../outputs/overall_sector_graphs_20261019/README.md)
keeps All fixed on the left and Government/Private/Internal/Unknown detail on the
right (Government initially). Both share dates, grain, measure and signed peso
bounds; each has its own summary, coverage, value table and CSV. Supporting KPIs,
calendar and margin remain explicitly sector-scoped. The contribution table below
both graphs now retains every sector, selected-row highlighting and an All total.
Chart-point investigation preserves the clicked scope. Unknown stays unavailable
when empty; mobile stacks Overall first. Original 2021–2025 study remains default.

48 isolated browser regressions pass before the final palette-only adjustment;
all six sector cases and one configured live workflow pass on the final layout.
Types and focused lint pass; desktop/mobile captures were visually reviewed.
Live chart/CSV/source agreement, shared scales, investigation scope, settled
mobile fit and browser-only503/recovery are checked. Source remains fact20 with
the existing candidate/proposed/adjusted-source limitations. No backend or
Databricks change/rerun, build, manual service restart, causal claim or new
business/academic approval is implied. Refresh Overview to inspect the layout.

## Sector-filtered diagnosis and paper findings delivered — 19 October 2026

[Implementation and verification](../outputs/sector_diagnostic_20261019/README.md)
deliver All/Government/Private/Internal/Unknown overview scoping across the
sales/profit trend, KPIs, findings, coverage, calendar and CSV. The overview's
unlabelled scatter is replaced by a chronological same-record gross-margin
chart and accessible value/basis/coverage table. Default history remains the
original 2021–2025 study; earlier years are explicitly additional context.

The [source-bound findings](../outputs/sector_diagnostic_20261019/FINDINGS.md)
verify a 2024–2025 company change of ₱135,137,501.16. Government contributes
₱94,794,181.38 (70.15%), Private ₱40,618,244.49 (30.06%), and Internal
−₱274,924.71 (−0.20%). Unknown has no records and is an explicitly labelled
accounting absence, not observed zero demand. Both company years have twelve
observed months; Government lacks a February2024 group record. Common company
months are paired before sector partitions so all signed changes reconcile.

November, January and July supply 52.20% of the Government increase. The leading
allocated product labels are PROHAB 10MG/ML20ML, BUPIRIGHT5MG/ML0.5% IN8%4ML and
F6 FETAL MONITOR SINGLE. All Government area change belongs to the generic
GOVERNMENT source label; no verified provincial/individual-account breakdown
can be made. Quezon/Batangas buyer mappings were checked and remain proposed
Private; approved geography does not approve ownership. No mapping was changed.

Both compared years carry adjusted/estimated allocation provenance, with
different documented policies. The diagnostic API now includes a reconciled
original/adjusted financial partition, visible in nested investigations. The
Government margin basis changes from99.17% to39.97% of its independently eligible
net sales; the reported20.54%→57.15% rates use different eligible subsets and
do not prove whole-sector profitability. Business causes remain unverified.

The methodology guide and working Chapters4–5 now integrate the method, actual
tables/figure, drill-down, source/mapping/eligibility limits and bounded
conclusion. Original Chapters1–3 PDF and institutional Word assembly remain
separate. Verification:34 backend tests,46 isolated browser cases, one final
configured live workflow,346 independent Decimal/CSV checks, runtime/script/
frontend types, focused lint, visual checks and scoped whitespace/link checks
pass. Initial implementation/test failures are retained. Fact20 remains
candidate; no warehouse/master/source/model/mapping publication change or build.
Existing services remain running with ordinary watch reloads. Orchestrator
accountable with sequential implementation/analytics/QA/writer self-review.
Next user refreshes the overview; project team reviews the bounded findings and
continues whole-paper assembly and existing actual acceptance/input gates.

## Dashboard 503: identity connection recovery and clear unavailable state — 19 October 2026

The reported generic `getJson` 503 was traced to gateway identity-validation logs:
the linked Supabase account read failed with `fetch failed` / `ECONNRESET` before
analytics could be served. The immediate failure boundary is observed; the
underlying network/provider cause is not established.

The [focused repair and evidence](../outputs/auth_503_recovery_20261019/README.md)
add five-second identity GET attempt timeouts, at most three attempts for
transient failures, and distinct `AUTHENTICATION_UNAVAILABLE` 503 responses.
Current token/active account/linked role checks still fail closed; no writes
are automatically replayed. Frontend API errors retain endpoint/status/code,
and the dashboard distinguishes authentication from analytical unavailability,
removes charts/exports, and offers a reload retry. Expected API failures remain
visible as warnings without a redundant JavaScript console-error overlay.

Verification: 37 backend tests, seven browser cases, backend runtime/script and
frontend types, focused ESLint and scoped whitespace checks pass. Browser checks
use live configured login/core data with isolated browser-only outage injection;
identity reset/outage cases use synthetic unit/middleware dependencies. Actual
provider availability cannot be guaranteed. No warehouse/source/model/mapping
or publication change; no build or manual restart of existing dev services.
Backend Engineer accountable, sequential security/frontend/QA self-review;
next user refreshes the app. Persistent external failures require service/network
investigation by the backend/operator, while prior graph/paper gates stay open.

## Predictive buyer scopes enabled; large benchmark error verified — 19 October 2026

[Implementation and evidence](../outputs/predictive_buyer_scope_20261019/README.md)
correct the company-only retrospective benchmark restriction. Government,
Private and Internal now receive their own all-product revenue histories,
fixed-origin benchmark views/errors and CSVs using the existing proposed buyer
mapping; each series has a distinct scope key. Unknown is truthfully empty in
the checked release. Product/quantity/external/trained-model gates are unchanged.

The screenshot's72.89% seasonal-naive company WAPE is independently reproduced:
origin-known2024 levels underpredict the higher recorded2025 revenue in every
scored month. That is poor benchmark performance, not a demonstrated metric bug
or a causal explanation. The UI now states the evaluated period/origin, matching
totals and error direction. All original company benchmark views, stored research
and model selections remain unchanged; no accuracy improvement is claimed.

Verification:37 backend regressions,14 isolated browser cases, one after-repair
live workflow covering all buyers/three horizons/CSV/empty/source503 recovery,
1,681 separate numerical checks, five saved live scope/calendar validations,
runtime/all-script/frontend types and focused lint pass. Before reproduction and
initial test-expectation failures are retained separately. Fact20/source identity
remains candidate; no source/master/schema/model/publication change or build.
Existing dev services remain running; backend watch reload handles the repair.
Root sequential Orchestrator/Backend/Frontend/Analyst/QA/Writer self-review.

Next analyst uses the working scope controls for supported contributions and
later actual evaluation. Future forecasts remain unavailable without their
published contracts; mappings/coverage remain disclosed and original quantity,
operational, model/business/academic and paper-integration gates stay separate.

## Sales/profit scatter QA: values reconcile; presentation gaps remain — 19 October 2026

[Focused QA](../outputs/scatter_chart_qa_20261019/QA_REPORT.md) checks the user-reported overview scatter against the live served monthly contract. Nine yearly points, coverage counts, actual hover, desktop/mobile geometry and zero/negative/null fixture behavior pass in two browser tests. The source-bound receipt retains fact20 candidate identity; no fresh independent warehouse SQL/source audit is claimed.

The chart still hides year identities until hover, renders partial years like complete years and lacks a keyboard-accessible value table. The newly requested buyer-sector comparison is a proposed unmet design requirement. Recommended repair is a sector-scoped totals trend plus a chronological same-population margin view/table. [Retained diagnostic logic](CAPSTONE_COMPLETION_WORKFLOW.md#retained-sector-diagnosis-and-chart-qa--19-october-2026) specifies period, mapping, reconciliation and paper handoffs.

No application/source/mapping/model/schema changes, build, server restart or publication occurred. Root QA/BI self-review; test passes do not resolve the recorded presentation findings or grant acceptance. Next Frontend/Backend/Analyst owner implements and verifies the bounded presentation/filter contract; writer then integrates checked findings. Original objective, data/model and business/academic gates remain separate.

## Graph meaning and misleading output corrections verified — 17 October 2026

[Evidence and scoped changes](../outputs/graph_clarity_20261017/README.md)
correct incomplete-year growth wording, empty future forecast legends/tails,
no-mapped-record regions displayed as zero, unverified historical Qty called
units, and repetitive product value lists. Regional/buyer chart scope labels now
distinguish mapped areas from all selected sales. Numerical values, missing/zero/
negative distinctions, full requested forecast evidence/CSV and candidate/scenario
boundaries are preserved.

Final 29 browser scenarios pass: 27 isolated contracts/area interactions plus
one six-page loaded desktop/mobile workflow and one live Product filter/CSV/source
reconciliation. Types/lint pass. Eighteen captured chart series retain their
values; 186 source/config/test hashes remain unchanged through the final run.
Fact20 dataset/policy identity is retained in the live receipt. Initial loading-
state captures and the inactive-chart harness failure remain labeled separately.

The selected seasonal-naive benchmark still has 72.89% historical WAPE; future
values in the requested window remain unavailable. Coverage, historical identity/
unit and geographic mapping limitations are not resolved by presentation repairs.
No model/source/master/schema/publication/dependency or service changes; no build.
Root BI/Frontend/QA/Writer self-review. Next project lead reviews usability;
data/model owners retain evidence/evaluation gates and writer retains manuscript
integration with actual scope decisions.

## QA interface and wording repairs verified — 17 October 2026

[Repair/evidence](../outputs/qa_remediation_20261017/README.md) closes the
reproduced navigation names/drawer-state, misleading direct-upload controls and
stray-quote defects. Source identity remains expandable; Forecast evidence and
research use summary-first disclosure, with shorter Product/Planning/Overview
copy and compact mobile controls. Candidate/scenario/coverage and historical
error limits remain visible. Security ingestion/stack wording and competing ABC
target summaries are corrected; the paper guide supplies implementation-aligned
chapter corrections without replacing original objectives/source PDFs.

Fresh final checks:171 backend tests,24 browser scenarios in one final run,
one separate actual Product category/cohort/filter/CSV reconciliation, frontend
types/lint. Loaded1440/390/320 layouts, exact mobile number fit, research CSV and
simulated source503/network clearing/recovery pass. Retained first failures and
focused repairs are separate from the final run. Final source216-file identity,
task diff and screenshots are linked in the packet. Root Frontend/QA/BI/Writer
self-review; no independent final review claimed.

No analytical source/model/schema/auth/dependency or remote publication change;
existing services preserved and no build alongside Next dev. Original medicine,
territory/external/classifier, operational inventory/outcome and actual scope/
business/model/academic gates remain open. Next project lead reviews the repaired
workflow; writing owner integrates consistent Chapters1–5 while separate data/
model work retains its current owners and dependencies.

## Step3 pilot revalidated; historical evidence still required —17 October 2026

[Fresh pilot packet](../outputs/pilot_evidence_step3_20261017/README.md) revalidates
TRIVASC35MG MR ×QUEZON in pinned fact20:165 original2021–2023 rows,164 positive
and1 signed observation,30 consecutive recorded months throughJune2023. Eighteen
aggregate/source/gate/link checks pass. Unknown historical unit, identity pending,
legacy geography not revalidated and unknown later-month completeness remain.
Step2 source identity/decision state agrees. Source-owner review sheet prepared
with unfilled answers and acceptable evidence paths, no nonexistent receipts
required. First necessary answer is historical Qty meaning/evidence for this
presentation/date range. Step3 is NOT complete until actual evidence decisions
exist; no quantity fit/input publication follows from assessment completion.
No master/source/schema/model/server or remote writes. Root Analyst self-review.

## Step2 independent approval software bridge complete —17 October 2026

[Bridge/evidence](../outputs/product_approval_bridge_20261017/README.md) carries
5 separate controlled-master states and scoped evidence into4561 offline current-
Gold product records.43 contract/regression tests and20 independent population/
financial/evidence/hash/link checks pass.4491 financial/70 review-only partition
and exact amounts preserved. Shared category-review metadata does not approve
identity/unit/item-kind/forecast; missing historical scope stays null.

First real bridge failed closed on proposed item-kind vs effective Gold unknown.
Existing product_catalog.py confirms3331 unapproved proposals intentionally project
to unknown. Bridge now preserves source-effective/master-proposed values and
checks that exact publication projection; new tests reject incorrect exposure.
Failure retained; no master/source/default approvals changed. Current item-kind
3331 proposed/1230 needs_review; identity/unit/forecast all4561 needs_review.
Step2 software contract done; actual Step3 owner evidence and governed deployment
remain open. Input is exact prior Step1 fact20 capture, not a fresh warehouse
query. No data/model/app/server/remote mutation. Root Analyst self-review.

## Step1 current-Gold product-policy adapter complete —17 October 2026

[Implementation/evidence](../outputs/current_gold_product_adapter_20261017/README.md)
provides a reusable offline adapter/job and fresh pinned fact20 capture.
Twenty-nine contract/regression tests and13 independent source/output checks
pass. Review4561 / financial4491 / excluded70 populations,37728 source rows and
exact net-sales total reconcile. Missing independent review states stay blocked;
review-only financial amounts remain null, negative eligible values preserved,
ambiguous metadata/duplicate keys/release mismatch rejected. No archive values
supply current routes, no conversions or model approvals invented.

Step1's offline adapter/reconciliation deliverable is complete; Step2's approval
bridge, actual source decisions and governed runtime integration remain open.
No serving/model/master/database/server changes or forecast improvement. Root
Analyst self-review; no new independent business/academic acceptance.

## Paper alignment and dashboard text QA — 17 October 2026

[The scoped QA report](../outputs/qa_paper_alignment_20261017/QA_REPORT.md)
compares the confirmed post-defense Chapters 1–3 with the revised working
Chapters 4–5 and current system. Recorded-sales, company-PHP research and entered
scenario behavior broadly fit the revised results; original medicine-demand,
territorial/external/classifier, operational inventory and complete workflow
commitments remain unfulfilled or unaccepted. The original-scope decision stays
with the existing objective/evidence register, study lead/adviser and data/model
owners.

Live local browser review reproduces misleading CSV/JSON upload controls despite
the disabled API, seven unnamed collapsed navigation buttons, stale mobile
drawer expanded state and a stray markup quote. Forecast/Product/Planning contain
repeated copy; measured desktop/mobile screenshots and a summary-first wording
plan are retained. Types/lint pass. The backend full-suite first attempt retains
one fixture startup failure; the unchanged focused retry passes. Logs distinguish
isolated contracts from live browser observation and unverified cloud/accuracy
claims. No application, manuscript, schema, source/model, dependency or service
change; no production build with the running dev server.

Next Frontend/Technical Writer owner corrects the source-page/navigation/markup
and stale security wording, then implements bounded text/layout simplification
with responsive, accessibility and unchanged evidence/export checks. Writing
owner reconciles the full manuscript; actual scope/release approval remains open.

## Current Gold product/model readiness assessed — 17 October 2026

[Live read-only assessment](../outputs/analytical_readiness_20261017/README.md)
checks pinned fact20: all4561 product keys and per-key source counts match the
archive17 review;4491 keys have eligible financial rows and70 have none. Exact
product-group financial totals reconcile;11 independent checks pass. Matching
keys/counts does not certify all cells or physical units. Current fact has no
independent unit_status/item_kind_status/forecast_status fields; approved medicine
and external modeling input tables exist but each has0 rows, matching0 eligible
medical-demand/external-ready source rows. No source/unit approvals invented.

Next ready engineering task is a current-Gold product-policy adapter and explicit
independent approval-field bridge contract/tests. Data owners still supply actual
identity/unit/quantity/coverage decisions; mapped territory alone is insufficient.
Existing company-PHP research remains available with unchanged errors. No remote
mutation, pipeline/job rerun, new model, app or server change. Batch ingestion/job
turnover/external feature acceptance not newly certified. Root Analyst self-review.

## Chart repair follow-up — 17 October 2026

[Follow-up verification](../outputs/chart_initialization_fix_20261017/FOLLOWUP.md)
passes12 distinct scenarios across the initial run and focused recovery rerun:
12 live page/width geometry cases in one workflow,9 synthetic chart-integrity
scenarios and2 browser-only503/network recovery scenarios. Initial11/12 pass;
network response-body capture failed across navigation. Immediate listener
capture reproduced the harness issue in focused503 case; final route.fetch
capture delivers the upstream response unchanged and both recovery cases pass.
All identity/unavailable/cleared-chart assertions retained; failures preserved.
No product/chart code, data/models, providers or server changes in this follow-up.
Root Frontend self-review; fixture/proxy failures do not establish real outages.

## Chart initialization and local editor errors repaired — 17 October 2026

The [repair packet](../outputs/chart_initialization_fix_20261017/README.md)
reproduces twelve obsolete-canvas warnings before repair. Executable script
assembly now guards only six replaced reference-chart call sites before their
configuration work; current-chart diagnostics and source-backed renderers remain.
Three isolated contracts and a live populated-chart/navigation/reload regression
pass, including a final pass after frontend restart. The installed Next editor
module passes three stubbed-process checks with machine-local explicit VS Code
configuration, bypassing WMIC auto-detection without node_modules/OS changes.

User explicitly authorized server management for this repair; backend5000 and
frontend3000 are left running. This supersedes the earlier no-start restriction
within the repair scope. No production build ran with nextdev, and no desktop
editor window launch is claimed. Data, Auth helper, models, financial definitions
and publication gates unchanged. Root Frontend Engineer self-review.

## Per-product offline analysis routing implemented — 17 October 2026

The [product analytical policy](PRODUCT_ANALYTICS_POLICY.md) and
[all-product routes](../outputs/product_analytics_policy_20261017/README.md)
assign explicit financial/conditional-quantity logic and review actions to every
sealed archive17 label. The input population is4,561 labels/37,728 records,
distinct from the currently served fact20 financial scope. Source review hashes,
one-to-one keys and exact financial totals are checked; no identities merge,
units convert, missing months become zero or model/clinical approvals appear.
All physical-quantity routes remain blocked by their actual evidence gaps.
Nineteen focused synthetic contract tests cover approval boundaries, calendar
coverage/leakage, signed quantities, services and future pattern-screening paths.

Proposed24/36-month and50% observed-zero thresholds route future comparison
candidates; they are not empirically optimized or business-approved criteria.
No current product series is newly fitted/classified, no model error improves,
and gateway/frontend/Databricks/Supabase/master/publication remain unchanged.
Next data-owner action is per-product authoritative evidence review; current
Gold reconciliation and governed integration precede any runtime use. Root
Data Analyst implementation/self-review; original study/acceptance gates remain.

## Analytics completion verified; Supabase checked — 17 October 2026

User explicitly returns priority to descriptive/predictive delivery. The
[completion card](../outputs/analytics_finish_20261017/README.md) records fresh
3/3 Sales/Product/Forecast browser workflows, 538/538 predictive API checks,
151/151 forecast CSV checks and 6/6 Supabase gateway support checks. Live
connector metadata verifies the healthy project, linked profiles, bounded RLS/
privileges and audit hash consistency. Supabase owns Auth/roles/audit; Databricks
fact20 remains the analytical source. All14 bound paths and prior build match.
First connection-refused failures are retained; stopped local builds were
restarted without changing product code, database, source, models or approvals.

Implemented recorded-sales descriptive and company-PHP predictive research
workflows are verified, with visible historical peso/percentage errors and null
future errors. This does not close original medicine/unit/territory/external/
classifier objectives. Retained full2025 audit WAPE37.763644% and MAE₱5,834,383.00
remain above the proposed10% research goal; no operational publication or client
tolerance approval is inferred. Current next analytics action is study-lead
review of original-versus-implemented scope and named source/acceptance inputs.
Backup/tooling/deployment gates remain separate release work, not the default
next analytics prerequisite. Root sequential Analyst/QA self-review.

## Local backup/restore rehearsal passes; managed recovery gate open —17 October 2026

The [rehearsal](../outputs/backup_restore_20261017/README.md) passes23 native
PostgreSQL16.15 synthetic checks: actual migration chain, full custom archive,
fixture source loss, transactional new-target restore,38 user tables/31 rows,
normalized schema/effective ACLs/RLS, audit checkpoint/hash integrity, access
denials and post-restore identity/append/replay continuity. All fixture servers
are stopped and app/source/build unchanged. First startup-pipe failure and ACL
encoding comparison failure are retained; harness fixes preserve privilege tests.
Automatic approval review denied deletion of stopped cluster directories; they
remain stopped with artifacts. No live database/account/model/source changes.

The [canonical runbook](BACKUP_RESTORE.md) documents the complete inventory and
required next release/database inputs. This completes local rehearsal/readiness
documentation, not a full PostgreSQL17.6 Supabase/Auth/PostgREST/global-role/file/
platform/Databricks recovery. Separate approved destination, version-compatible
protected full backup/storage/access and RPO/RTO decisions remain needed before
managed recovery acceptance. Broader release, T05 and original study/model gates
are unchanged. Root sequential DevOps/Database/QA self-review.

## Isolated gateway role matrix verified —17 October 2026

The [role matrix packet](../outputs/role_matrix_20261017/README.md) verifies
135 new HTTP requests across admin/manager/analyst/viewer, absent/invalid/unlinked/
inactive/reset and metadata-spoofed sessions under the actual Supabase-mode Express
middleware with synthetic external dependencies. Existing HTTP regressions plus
new nested matrix tests report20 passes sequentially, zero final failures.
Admin/manager audit access, admin integration restrictions, admin/analyst refresh
validation, general authenticated read/scenario boundaries, disabled uploads and
reset exceptions match current policy. No real account/source/model/app changes.

An initial concurrent run timed out starting an older fixture; its failure is
preserved. Sequential execution passes without altering product/old expectations;
contention is a hypothesis. Production source/build hashes match; no rebuild.
This closes isolated access-control checks only, not all live-role RLS/browser/
revocation/load/restore acceptance. Next QA/release/database outcome is isolated
backup/restore readiness. T05 upstream and original medicine/model/business/
academic gates remain open; measured predictive performance is unchanged.

## Post-walkthrough tooling reassessed; role matrix next —17 October 2026

The [remaining-release review](../outputs/release_next_20261017/README.md)
freshly verifies frontend/backend production audits at zero known vulnerabilities.
Frontend full audit still reports five high-severity package entries from the
single development lint-chain advisory, with no braces patch published. Latest
ESLint10.13.0 remains incompatible with the declared peers of three required
plugins. No forced upgrade/downgrade or dependency/application change; manifest,
lockfile and production-build hashes match. T05 remains needs-fix for upstream
constraints; existing scoped exposure assessment is inherited, not newly tested.

The ordered ready engineering outcome is an isolated role-based gateway access
matrix, owned by QA/Backend/Security; no client input required. Wider live roles,
backup/hosted recovery, medicine-unit/territory targets, later model validation
and business/academic acceptance retain separate owners/gates. Five guided local
steps remain done; full T09/project release remains open. No new application tests
or builds were necessary for this read-only registry/evidence review.

## Five guided walkthrough steps complete; release gates remain —17 October 2026

The [Step5 consolidated handoff](../outputs/t09_modules_20261017/step5-WALKTHROUGH_HANDOFF.md)
closes the five-step local walkthrough within its implemented scope. Fresh14
read-only audit checks verify all10 remote-chain records, independent UTF8 hashes/
links/fields, retained four rollout events and nondegraded gateway readback.
All102 sealed Step2 artifact hashes and current source/build bindings match.
Current checkpoint table read is403 and its value remains unverified; no
privilege change. Prior checkpoint/append/concurrency evidence is inherited.
No new audit append or application/model/source/account change occurred.

Steps1–4 are dated inherited tests, with login repeated on the final Step2 build;
Step5 does not rerun them or certify automatic logging of every UI action.
All five guided steps are done, but full T09 release, retained T05 tooling,
broader role/session/load/hosted recovery/backup, source-unit/territory inputs,
model/future validation and business/academic acceptance stay open. Next owners:
project/release lead disposition remaining gates; source owner/analyst resolve
medicine inputs; study lead/adviser/writer review scope/manuscript. Local services
remain running. Root self-review; no independent final-release approval claimed.

## T09 step 4 unavailable-source recovery verified — 17 October 2026

The [Step4 recovery packet](../outputs/t09_modules_20261017/step4-RECOVERY_REVIEW.md)
records seven passing tests: five isolated retry/cache/header/stale-response/
provenance contracts and two built-app browser-only monthly503/network-abort
simulations. Both failures remove charts/exports and show explicit unavailability;
removing the override and reloading restores the identical fact20 candidate source.
The real cloud services were not interrupted; this is not disaster/backup testing.
Current source/build hashes match Step2; no application repair or rebuild needed.
Alert crops visually reviewed; no saved tokens/credentials. Root self-review.

GuidedStep4 only is complete. NextStep5 audits persistence and consolidates the
walkthrough evidence. Full T09 release, wider role/session/load/restore, T05 tooling
and original medicine/model/business/academic acceptance remain open. No source,
model, account/password, migration, provider or publication changes occurred.

## T09 step 3 forecast error review complete — 17 October 2026

The [Step3 review](../outputs/t09_modules_20261017/step3-ERROR_REVIEW.md)
recomputes the selected last-value full2025 retrospective audit: monthly MAE
₱5,834,383.00, WAPE37.763644%, signed bias+₱1,295,235.42 across12 cases.
Fresh151 API/export checks pass with unchanged Step2 source/build identity.
Inherited same-build browser evidence establishes visible PHP/percentage fields;
no new browser execution is claimed. Future actual/error fields stay blank and
YoY remains distinct. Calculation reliability does not establish acceptable
forecast performance: the proposed10% research goal is unmet, business limits
remain unapproved, and this already-inspected audit is not future confirmation.
No code/model/source/threshold/publication change. GuidedStep3 only is done;
next engineering/QA outcome is Step4 unavailable-source and recovery checks.
Full T09, operational and original-objective/business/academic gates remain open.

## T09 step 2 modules, filters and exports verified — 17 October 2026

The [step-2 packet](../outputs/t09_modules_20261017/README.md) records six passing
actual browser scenarios on the fresh production build: login and all five
implemented modules. Selected Sales exact-date investigation JSON/STL CSV,
Product categories/cohort exports, Area filters/ranking CSV, stored Forecast
research and synthetic Planning scenario/CSV reconcile with current fact20.
The final forecast export comparison passes151/151; initial matching21-grid
API538 and source-mismatch6 checks remain separately identified. No27-model
runtime claim is made; six later recipes remain offline.

This step fixes the zero-match client-reference export that previously returned
all782 entries, removes unsupported verified/model-anchor wording, and adds a
raw computed Area ranking export with weights, exact dates, axis bounds and
candidate source identity. Empty/error clears ranking export. Two focused Area
fixtures, frontend lint/types and production build pass. The bounded initial
Area source change received separate review; root completed the identified date
metadata correction and final integration self-review. Initial failures remain.

Local app/gateway remain running. This closes guided step2 only; next is step3
visible PHP/percentage error interpretation. No source/model publication, account
edit or procurement occurred. Original medicine/unit/territory objectives,
future accuracy, business/academic approval, remaining T09 audit/recovery and
wider release/backup/role scope retain their gates. Source residual−₱0.06 and
unverified causes are unchanged.

## T09 step 1 login and dashboard loading verified — 17 October 2026

The [step-1 packet](../outputs/t09_login_20261017/README.md) records one passing
actual built-app browser scenario and51 independent current API checks. Login,
Databricks readiness, all12 core200 responses, reload, logout UI isolation,
malformed actual Supabase-cookie rejection and gateway invalid-Bearer401 pass.
The UI and API agree on candidate fact20, dataset and policy identity. Existing
frontend build is reused with current-source evidence; build-time environment
reproducibility is not newly established. Frontend types pass; masked screenshots
were reviewed. Local frontend3000/gateway5000 remain running for review.

Source monthly/yearly/ledger populations and eligible margin denominator agree.
The aggregate financial residual is retained at−₱0.06 across34,105 checked rows
with zero differences above the existing₱0.01 per-row threshold; its cause is
unverified. An initially incorrect aggregate tolerance test was corrected to the
documented row contract; first evidence is preserved. No formula/source change.

This closes guided step1 only. Next: step2 verifies all five modules, selected
filters and exports. Remaining T09 failure/recovery/audit evidence, T05 tooling,
broader release/backup/role/session scope and original medicine/model/business/
academic gates remain open. No warehouse/model writes or publication occurred.

## T08 account recovery and HTTP contracts verified — 17 October 2026

The [T08 delivery](../outputs/auth_http_remediation_20261017/README.md) repairs
QA-11 with explicit administrator recovery, fresh stdin-only temporary credentials,
ownership attestation/reference, paginated conflict checks, mandatory remote audit,
conditional linking, both forced-reset guards and explicit operation-bound resume.
Ordinary migration now rejects deleted-Auth/hash-cleared accounts before writes,
including unrelated same-email matches. The stale rerun runbook is corrected.

QA-12 now validates protected scalar filters after auth/reset restrictions, reports
missing Databricks configuration 503 before cached/release reads, and returns
generic CORS 403 JSON. The checked configured release failure remains502 and no
analytical fallback was introduced. Final 158 backend tests, runtime build and
strict scripts pass. Separate QA passes 44 recovery cases,99 HTTP expectations,
ten extra protocol checks and two migration no-write denials.

The 17-check actual Supabase/gateway recovery flow passes on a newly created
disposable viewer, including UTF-8 stdin, password change, remote audit and source
continuity. A first live harness assertion used the wrong profile envelope; its
receipt is retained and product code was unchanged for that correction. Both
synthetic identities were removed; six recovery/reset audit events remain and
the checkpoint agrees. All 35 original table/stable-Auth fingerprints match after
testing. Fixture and configured evidence are distinct; no existing client account
was recovered or password changed, and no warehouse/model write occurred.

T08 is complete within this engineering scope. Ownership remains an administrator's
out-of-band assertion, and all-token revocation/full role/load/backup restoration
are not established. T05 upstream tooling and T09 final release acceptance remain
open, as do medicine/model/business/academic gates. Next engineering owner assembles
a same-release integrated T09 walkthrough without treating it as final acceptance.

## Live Supabase migration and application checks verified — 17 October 2026

The [live rollout](../outputs/supabase_live_migration_20261017/README.md) supersedes
the earlier access limitation below. The matched MedShield PostgreSQL17.6 target
now records three scoped migrations: missing durable audit bootstrap, analytical
browser-permission retirement, and explicit service-only USAGE/SELECT repair.
The original001–017 chain was not replayed. All35 existing table/stable-Auth
counts and content hashes match after the changes and actual API checks.

The raw effective-access inventory has2,699 PASS and zero FAIL; exactly43
absent-public expectations are individually dispositioned against the observed
pre-existing view/wrapper retirement. All21 private views and actual service
reads of57 analytical relations pass. The configured Supabase/Auth/gateway
passes39 checks, including login/profile, denials, committed remote audit,
idempotence, concurrency and independent UTF-8 chain verification. Four
identified synthetic audit events remain, with the final checkpoint reconciled.
Native234-check and separate118-check fixtures are distinct from this live17.6
evidence. The [verification receipt](../outputs/supabase_live_migration_20261017/verification.json)
retains exact SQL hashes, ledger names and limits.

T06's scoped live deployment/readback gate is closed. Supabase remains the
application identity/audit store and Databricks remains the analytics source;
only a read-only benchmark smoke was performed. No model fit, source/warehouse
write, activation or objective/business/academic acceptance occurred. A private
schema/ACL recovery snapshot is retained, but a full independent backup/restore
rehearsal is not verified. Pre-existing leaked-password-protection and duplicate
weather-index advisor warnings remain; no policies or unrelated indexes were
changed to suppress them. Current public defaults cover future objects only
after separate review. Next engineering task: T08 account recovery/HTTP
contracts; T05 upstream tooling, T09 release and medicine/model gates remain.

## Live Supabase migration requested; SQL access unavailable — 17 October 2026

The user requests applying and verifying the pending changes on the existing
Supabase operational identity/audit database. The [live preparation record](../outputs/supabase_live_migration_20261017/README.md)
clarifies its boundary with Databricks and preserves existing records. Access
discovery found application API configuration, but no usable SQL migration
connection/connector or linked CLI; browser inventory reports access disabled
in Work settings. No live SQL or migration was executed. Pending-only rollout
requires the target preflight, backup/recovery review and actual privilege/audit
readback once SQL access is available. The prior native checks remain inherited
16 October local evidence; the deployment gate is open.

## Database bootstrap/access repairs verified locally; deployment gate open — 16 October 2026

The [T06 repair](../outputs/database_remediation_20261016/README.md) guards
optional function revocations in011 and adds017 to retire browser/PUBLIC
schema, relation, column, sequence and routine grants for obsolete Supabase
analytics. Twenty-one retained public views use invoker semantics and explicit
service SELECT. Linked profiles, account resolution, protected cache and audit
permissions remain intact. No analytical/model/UI behavior or stored source
data was changed.

Native PostgreSQL 16.15 reproduces the original 42883 bootstrap error and older
view exposure. The repaired restrictive-default and old/custom-grant chains
pass all 237 assertions, including repeated017, browser denials, service
operations, UTF-8 audit integrity/idempotence and native multi-connection
append serialization. Supabase auth helpers, roles and grants are synthetic
fixtures; actual platform/Auth/PostgREST behavior is a separate scope.

No remote migration was executed. Read-only connected samples deny or do not
find browser analytical targets; service audit endpoints still report PGRST205.
This is not deployed SQL/grant certification. The read-only effective-access
script distinguishes failed, missing and custom-scope gates. T06's local repair
is verified; target migration, effective privileges/custom defaults/aliases and
actual audit readback remain open. Next unblocked engineering task is T08
auth recovery/HTTP contracts; T05 upstream tooling and T09 release acceptance
retain their separate gates. Original medicine inputs and business/academic
acceptance remain unchanged.

## Production dependency repairs verified; development tooling gate open — 16 October 2026

The [T05 remediation](../outputs/dependency_remediation_20261016/README.md)
updates compatible backend transitive packages and migrates the frontend from
Next14/React18 to maintained Next16.4.2/React19.3.1, aligned types and flat
ESLint configuration. The production audits for both packages now report zero
vulnerabilities; backend full audit is also zero. Frontend full audit retains
five high-severity package entries for one unpatched braces advisory in its
development lint chain. ESLint9's EOL and upstream peer constraints preventing
a clean ESLint10 migration are separately recorded. No audit finding or lint
rule was suppressed; the full T05 tooling gate remains needs-fix.

Fresh backend regression/build/strict script checks, frontend lint/types/build,
33 existing browser fixtures, 12 isolated React lifecycle tests and five unique
built-app cases pass after one selector-only test repair. Authenticated
descriptive/research exports, 120 source/projection preservation checks and nine
actual HTTP boundaries pass. [Exact receipts and review mode](../outputs/dependency_remediation_20261016/verification.json)
retain initial attempts and fixture/live distinctions. The two auth/dashboard
hook compatibility changes preserve mode selection, cancellation and latest
callbacks; analytical formulas, models, forecasts/errors and source status are
unchanged. No warehouse write, fit, source correction or model publication.

The final frontend clean install uses pinned npm11.21.1 to repair an npm10
optional-package tree defect; the lockfile is unchanged. Complete recursive
tree and native-image checks pass. Frontend setup/CI/Docker use the same pinned
installer; cloud CI and Docker execution were not verified here.

Local services are restored. Recorded middleware/Edge/workspace/standalone
warnings and Docker execution limits remain explicit. Next unblocked engineering
task is T06 database bootstrap/grants; T05 upstream tooling follow-ups, T08 auth,
original medicine inputs and actual business/academic acceptance remain open.

## Operational validator gap closed within tested scope — 16 October 2026

The [T07 delivery](../outputs/validator_completion_20261016/README.md) completes
the dated QA-09 compiler/validator repair. An explicit strict no-emit script
configuration covers all backend runtime and operational-script TypeScript
files. Narrow extractor-column and publication-readiness null guards repair
three additional strict diagnostics without running either operational script.

The dashboard validator now checks real 3/6/12 retrospective windows, fixed
origins, complete point keys, same-case populations, source observations and
release identity, current Manila as-of/display dates and blocked Unknown scope.
Future display length cannot reset a stale origin or manufacture unavailable
actuals/predictions. Fresh fact-20 Databricks validation passed; all 146 backend
tests, 18 included focused tests, 59 additional QA-authored probes and strict
runtime/script/test compilation passed. [Evidence and final review mode](../outputs/validator_completion_20261016/verification.json)
distinguish root executions/self-review from supporting workers' interrupted
handoffs. No completed separate final review is claimed.

Existing models, predictions, errors, warehouse/source identity and frontend
remain unchanged. No write, fit, ingestion, source correction or publication.
This closes T07's tested scope, not the wider release, operational forecast or
original medicine-demand requirements. Next engineering owner assesses the
current dependency findings (T05); source/catalog and writing owners keep their
separate input and manuscript tasks.

## Source-bound forecast YoY implemented — 16 October 2026

The [T13 delivery](../outputs/predictive_yoy_20261016/README.md) adds prior-year
recorded company-PHP baselines and derived forecast YoY to stored candidate
projections in the authenticated API, Forecast panel and CSV. The gateway
resolves the selected run's exact immutable Gold input, verifies its canonical
content digest separately from its storage hash, and preserves eligibility,
calendar and explicit unavailable semantics. Required source failure clears
the panel/export; no current-snapshot or local-file fallback is used.

Fresh verification: 139 backend tests, 17 isolated browser cases, one authenticated
live browser flow, backend/frontend type checks and production build passed.
The final live API passed 120 preservation/source checks; independent Decimal
reconciliation covers all twelve projections and 126 historical metric groups.
Separate code review found no actionable issue. [Receipts and code identities](../outputs/predictive_yoy_20261016/verification.json)
retain actual commands, source hashes, recovery attempts and limits.

This closes T13's bounded feature. All 21 configurations, original selection,
historical errors, twelve PHP predictions, issue/cutoff/leads and unpublished
flags remain unchanged. YoY is forecast change, not actual 2026 growth or model
accuracy. No new fit, warehouse write, publication or operational approval.
Original medicine-demand O3, source-unit/coverage evidence, wider release QA
and full-paper/business/academic acceptance remain open. Next: project lead
reviews the local feature; source/catalog owner resolves separate quantity
inputs and writing owner integrates the checked evidence where appropriate.

## T01 scope-reconciliation packet prepared — 16 October 2026

The [complete scope packet](../outputs/scope_reconciliation_20261016/README.md)
binds the latest user-confirmed source PDF, all five original objective texts,
33 constituent clauses, all17 analytical tasks, actual scoped evidence, exact
gaps, owners and chapter impacts. It supplies retain/implement paths and
clearly unaccepted alternative objective wording. This completes T01 packet
preparation after its document/source checks; original objective fulfillment
and actual client/adviser/panel decisions remain open.

The [next predictive implementation handoff](../outputs/scope_reconciliation_20261016/predictive-handoff.md)
specifies source-bound forecast YoY change beside existing company-PHP candidate
projections. It uses the exact frozen input, preserves issue/cutoff/lead/error
labels and requires null/reasons for invalid prior-year baselines. This is a
concrete task that can proceed independently of unknown medicine units; it is
not implemented by this documentation step. Existing model selection, inspected
audit, quantities and publication status are unchanged.

The source's new/low-history ABC versus training-year/held-out-product design
ambiguity and proposed MAPE thresholds are explicit; neither is silently replaced
by a different target or the current WAPE results. Next: backend/frontend/analyst
owners implement and verify the scoped YoY feature; source/catalog owners resolve
the separate medicine-unit inputs. No new training or warehouse/runtime check.

## Every-product quantity wording reviewed — 16 October 2026

The [all-product assessment](../outputs/product_quantity_units_20261016/README.md)
checks the user's hypothesis that Qty follows each product's box/strip
presentation across all 4,561 normalized labels, 4,985 exact variants and 37,728
archived fact-17 records. Sixteen labels have explicit presentation wording;
other labels have container/form/count clues, ambiguous wording or no useful
package/unit wording under the recorded policy. These are text findings,
not verified historical quantity units or model eligibility.

The source audit finds no separate physical Qty-unit column in the nine CSVs
and no alphabetic/package wording in the accepted Qty cells. Among the current
598 medicine labels, none has explicit Box/Strip presentation wording; count,
ampoule/vial and dosage-form clues remain distinct. Current master, source
records and deployed parser are unchanged. The new filterable product/title
workbook and structured assessments retain Unknown actual units, independent
review and source/output checks. This is local archived-source inspection,
not a fresh warehouse/fact-20 certification.

Next: review the named presentation candidates with supported historical
identity/unit evidence; preserve separate presentations and do not invent
conversions. A model may use a supported product's consistent sales unit when
its other inputs and evaluation gates are met. No model fitting/publication,
operational approval or original-O3 closure occurred. The new quantity-review
findings require any subsequent paper integration to retain these limits.

## Complete Chapters 4–5 working revision — 16 October 2026

The user confirmed the latest post-defense Chapters 1–3 source, whose 149-page bytes match the existing `references/CapstonePaper_1.pdf`. The separately supplied 42-page Chapters 4–5 draft is preserved unchanged. The [revised working chapters](chapters/MedShield_Chapter_4_5_Revised_20261016.md) now contain substantive preparation/analysis/system findings, a completed summary, five-objective conclusions and strategic/competitive/tactical recommendations. The [revision record](../outputs/paper_revision_20261016/REVISION_RECORD.md) binds source identities, section changes, retained evidence and actual document checks.

The revised 28-page PDF contains twelve consecutive tables and seven figures. Separate source/scope, complete-draft and numerical reviews informed corrections; every rendered page received full-size visual inspection. Retained descriptive/model/planning/system checks remain inherited evidence, with fresh document/arithmetic/figure verification. No new application test, warehouse query, model fit, ingestion, activation or business/academic approval occurred.

The text distinguishes the proposal's held-out new/low-history XGBoost ABC task from the North Star's next-period target; active bounded planning does not compute EOQ/ROP or expiry reduction. Original O3/operational commitments remain open. Full Chapters 1–5 assembly, institutional bibliography/formatting reconciliation and actual client/adviser/panel review remain separate work. The scoped medicine-pilot readiness assessment below remains unchanged.

## Medicine forecasting pilot readiness assessed — 16 October 2026

The [Step 1 readiness assessment](../outputs/predictive_pilot_readiness_20261016/README.md)
checks the existing files against M05/O3 rather than fitting more company-PHP
recipes. Fresh local inspection joins all 37,728 archived fact-17 records to
their nine checksum-identical CSV inputs. It is not a fresh fact-20/warehouse
certification. Current preparation has 598 accepted medicine categories but
zero approved identity, item-kind, unit or forecast decisions and zero eligible
medicine aliases; category/master deployment copies match.

TRIVASC 35MG MR × QUEZON is a review candidate with 164 positive original-source
records across 30 consecutive months, January 2021–June 2023. The whole original
2021–2023 label/area population has 165 records, including one negative quantity
requiring interpretation. July–December 2023 have no records for that exact
label/area; they remain unknown. The historical sales unit/presentation and SKU
are unapproved; Quezon's mapping remains a legacy approval without revalidation.
Other original, adjusted and backfill strata are retained separately.

The assessment is complete within its inspection scope; the pilot is **not ready
for training**. Source/master hashes, independent recomputation and actual checks
are in its [verification packet](../outputs/predictive_pilot_readiness_20261016/verification.json).
Next: catalog/source owners substantiate identity, Qty meaning, geography,
observation coverage and signed-quantity treatment. The analyst then freezes a
supported target and retrospective benchmark plan. December 2026 is lead 42 from
this candidate's June 2023 last observation, outside a 1–12 lead claim.
No source change, model fit, warehouse operation, scope amendment, publication
or application/manuscript replacement occurred. Original O3 and the rest of T01
remain open; unavailable receipts are not requested again.

## Project progress tracking prepared — 15 October 2026

The [project-memory workflow](PROJECT_MEMORY.md) now covers graphs/dashboard,
pipeline/data/models, documentation, and paper through linked Obsidian notes.
`AGENTS.md` requires a concise record for each project user turn, including
questions and no-change outcomes, with evidence and next-action references.
The initial workstream summaries are navigation over dated repository evidence;
they are not fresh application, warehouse, model, or manuscript validation.

Project-local lifecycle hooks are prepared to capture prompt/stop/interrupt
metadata without copying prompt text, assistant messages, or transcripts.
The helper passes 18 isolated fixture tests for access boundaries, privacy,
retry/concurrent events, lifecycle receipts and command discovery. These checks
establish helper behavior, not execution in a trusted live project session.
Prompt submission capture was observed on the resumed 15 October desktop turn;
live stop/interrupt receipts remain unverified. The source-history import now
retains 94 curated summaries from 99 project-related chat snapshots and four
native Obsidian Canvas maps; its coverage/link checks are separate from runtime
or model validation. This tracking setup grants no release, business,
model-publication, or academic approval. See the workflow for verification and
recovery; substantive readiness remains in the scoped records below and the
[objective/evidence register](OBJECTIVE_EVIDENCE_REGISTER.md).

## Descriptive and predictive system integration verified — 15 October 2026

The Forecast page now includes a separate **Stored predictive research** panel
backed by authenticated, read-only Databricks candidate access. The live default
experiment exposes all **21 stored configurations**, five-origin development and
the already inspected 2025 audit, cumulative 1–3/1–6/1–12 groups, model metrics,
origin-keyed point errors and source-bound CSV. Its separate projection view shows
the stored selected-model candidate with the actual 9 October generation time,
December 2025 cutoff, elapsed/current/future labels at generation and null actual
errors. Selecting a detail model does not alter the frozen selection or publish it.
The existing approved-release adapter and four dynamic benchmarks are preserved.

Live research and descriptive summary responses agree on fact **20** and its
dataset/policy/mappings. Independent Decimal reconciliation passes **883 checks
over 126 model/stage/lead groups** against the hash-identical retained 21-model
artifact. The original reference's full-audit MAE remains **₱5,834,383.00** and
WAPE **37.763644%**. The six later offline trial recipes are not automatically
ingested by this read path; no local evidence files supply runtime values.

The repaired dashboard validator passes against the live pinned Gold population,
including source counts/eligible finance, changing-year coverage, supported
company forecasts and truthful empty buyer-scope planning results. The full
backend suite passes **130 tests**; runtime and strict validator TypeScript pass.
Frontend production build passes. **52 broader isolated browser fixtures** pass,
followed by **six final research fixtures** after review fixes. **Four authenticated
live browser cases** pass across descriptive/API/category CSV, existing predictive
boundaries and the new research controls/origin-keyed CSV/projection view.
Desktop and 390px research screenshots were inspected. These are distinct check
populations, not an overall coverage percentage.

Initial warehouse queries failed while the warehouse was stopped, and its start
request returned 400. Subsequent authenticated requests recovered; both failure
and recovery records are retained. An initial new browser test used the legacy
programmatic page switch, which bypasses the actual navigation loader; the
corrected test clicks the real sidebar and passes. Earlier failed verification
attempts remain evidence, not current product failures. See the
[integration record](../outputs/analytics_system_completion_20261015/README.md).

The recorded-sales descriptive workflow and stored-model research workflow are
implemented and checked locally. This does not close original medicine-unit/
territory objectives, prove independent source completeness, meet the proposed
10% research goal, approve operational forecasts or complete production release
and academic acceptance. No new model fit, source ingestion, analytical data write
or release-pointer change occurred. Wider system QA/deployment issues retain
their separate status; full-manuscript integration remains open.

## Predictive findings supplement prepared — 15 October 2026

The [findings and limitations update](chapters/MedShield_Predictive_Findings_Update_20261015.md)
adds the six-recipe experiment and later guided research decisions to the dated
predictive writing packet. It reports the original 21-model and later trial
results separately, preserves the original reference, shows cumulative lead-group
errors and states the sales-only evidence limitation. The proposed research goal
remains unachieved, business numerical limits remain unset and no measured 2026
error is claimed. Its [verification record](../outputs/predictive_findings_20261015/verification.json)
identifies the actual document/numerical checks and separate review.

This deliverable is a Markdown supplement for client discussion and Chapters
4–5, with the earlier Word/Markdown draft preserved. No new fit, source change,
model publication, operational acceptance or completed whole manuscript is
implied. Full integration, institutional formatting and formal review remain
with the writing owner and adviser.

## Predictive source availability clarified — 15 October 2026

The requesting user reports that MedShield sales files are the only available
source evidence and original delivery receipts are unavailable. This supersedes
the earlier receipt-collection task; it is not independent authentication of
the supplied records. `Date Delivered` remains the source date basis for monthly
eligible recorded Net CP/PHP. The retained CSV reconciliations remain checks
within the supplied source lineage, with their existing scope and exclusions.
Physical deliveries, independent completeness and unusual-month causes remain
unverified; the inherited training-only completeness attestation is preserved.

Guided Step 5's date-basis and available-evidence documentation is complete.
Continue research reporting with these limitations, without waiting for receipts
already reported unavailable. No data/model artifact, measured error or release
status changes, and operational/academic acceptance requirements remain open.
See the [current client brief](PREDICTIVE_CLIENT_DECISION_BRIEF.md) and latest
[objective/evidence entry](OBJECTIVE_EVIDENCE_REGISTER.md#guided-step-5-clarification-sales-only-evidence--15-october-2026).

## Bounded predictive error reduction evaluated — 10 October 2026

The [error-reduction packet](../outputs/predictive_error_optimization_20261010/README.md)
registers six fixed recipes before evaluation against the same retained Gold
**20** company net-sales/PHP input and last-value forecast keys. It preserves
the original 21-model selection, annual projections and previous evidence.
The new run has **432 new evaluated points**: 360 development points across
five origins and 72 retrospective-audit points across six recipes. The retained
baseline supplies 72 separate comparison points. No target, signed observation,
date, error weight or existing gate was changed to lower the reported error.

Development-only selection chooses **12-month median**: monthly MAE falls from
**₱3,090,470.93 to ₱2,320,959.94**, a **24.899473%** reduction; WAPE falls from
**83.199360% to 62.483157%** on the same 60 overlapping cases. It passes the
unchanged experimental challenger gates. However, on the already inspected
2025 retrospective audit, its MAE rises from **₱5,834,383.00 to ₱12,657,516.49**
and WAPE from **37.763644% to 81.927078%**, with **−81.694163%** normalized bias.
This evidence does not support activating the development winner.

The **unselected bounded last-value calibration** also passes the development
gates and reduces development MAE by **5.935767%**. Its audit MAE is
**₱5,772,569.95 / 37.363553% WAPE**, a modest **1.059462%** MAE improvement
(**₱61,813.06** per scored month; **0.400091** WAPE percentage points).
These are exploratory retrospective findings, not a substitute audit-selected
champion. All six recipes and unsuccessful results remain in the
[full report](../outputs/predictive_error_optimization_20261010/RESULTS.md).

Original selection remains `last_value`; new status is
`robust_error_exploratory_evaluated_unpublished`, with publication approval false.
Both client error limits remain null. No measured 2026 error, uncertainty bands,
new annual projection, cloud persistence or runtime activation is supplied.
Confirmation needs later untouched accepted actuals and reviewed source
availability. Original medicine-quantity/territory O3 and operational inventory
acceptance remain open. Verification evidence is recorded in the packet.

The independent post-run review passes **7,691 checks with zero failures**,
reconstructing all 432 new points from the frozen source with a separate Decimal
oracle and checking the 72 retained baseline points, source identities, temporal
traces, gates, report values and final chart. Root's focused fixture run has
**25 passing tests**; the earlier independent pre-fit review has **758 passing
checks**, plus **eight independent oracle fixtures**. These establish numerical
integrity of this exploratory comparison, not future accuracy or client acceptance.

## Predictive errors visible in dashboard outputs — 10 October 2026

The monthly evidence table now opens by default and shows absolute and signed
historical errors in the selected target's units. CSV exports retain those errors,
unavailable reasons and explicitly historical MAE/RMSE/WAPE/mean signed error with
evaluation dates and scored count. PHP cards show ₱; other targets retain their
own units. Only finite backtest pairs whose actual matches the displayed actual
receive point errors. Zero remains valid; future, missing, mismatched and
nonfinite errors remain unavailable. The lead table and CSV use the same pairs.

The [presentation packet](../outputs/predictive_error_visibility_20261010/README.md)
records **six passing isolated browser tests**, **369 independent checks with zero
final failures**, passing frontend TypeScript and whitespace checks, and root
visual review of desktop/390px fixture screenshots. The first independent verifier
attempt's ten expectation/parsing failures are retained and corrected; no product
defect was found. These are presentation checks, not live integration or new model
performance evidence. No live service, warehouse write or model activation was
performed. The current gateway cohort supplies displayed historical metrics;
the offline 21-model study is not used as a runtime fallback. Both client error
limits remain unset, and measured 2026 error remains unavailable without accepted
actuals. See [the interpretation rules](PREDICTIVE_OPERATIONS.md#read-errors-in-dashboard-outputs).

## Predictive chapter writing prepared — 10 October 2026

The [predictive Chapter 4 and 5 research draft](chapters/MedShield_Predictive_Chapter_4_5_Research_Draft_20261010.docx)
and [matching text](chapters/MedShield_Predictive_Chapter_4_5_Research_Draft_20261010.md)
provide a bounded insert for the wider manuscript. They retain the complete
21-configuration comparison, common development/audit populations, joint
MAE/WAPE and separate directional errors, 2026 projection timing, limitations,
conclusions and recommendations. Existing Word drafts are untouched. Original
O3 remains open; no business tolerance, model activation or measured 2026
performance is inferred.

The [writing packet](../outputs/predictive_chapters_20261010/README.md) retains
source/authoring identities and **457 independent checks with zero failures**.
Root and the separate QA reviewer each inspected all eight pages. Native Word
successfully rendered eight pages after the packaged
LibreOffice renderer was unavailable; the fallback introduced no registry change.
This completes the predictive writing deliverable when its final checks pass,
not the full Chapters 4/5, institutional approval or operational forecasting.
Broader descriptive/system/scenario integration and formal review remain next.

## Predictive error reporting and provisional policy completed — 10 October 2026

The [error-policy packet](../outputs/predictive_error_policy_20261010/README.md)
reports **MAE in PHP and WAPE in percent** for all **21 saved model recipes**,
with development and the 2025 retrospective audit kept separate. It derives
**42 model/cohort summaries** from existing predictions and reconciles **210
previously reported metric values**. Overforecast/underforecast counts and
magnitude totals, signed bias, RMSE and largest misses remain diagnostics.
On the same eligible pairs, MAE and WAPE share an absolute-error numerator;
they express the same misses in different units rather than independent votes.

The user's request adopts **1:1 provisional per-peso absolute-error weights**
for overforecasting and underforecasting. These are a research convention, not
measured business costs. No forecast adjustment, model fitting, reselection or
new 2026 accuracy evaluation occurred. The selected last-value benchmark retains
its 2025 audit **₱5,834,383.00 monthly MAE / 37.763644% WAPE**.

[Independent QA](../outputs/predictive_error_policy_20261010/qa/REPORT.md) passes
**1,331 checks with zero failures**, including separate numerical reconstruction,
displayed tables, source identities and cancellation/null-input probes.
Guided item 2's reporting and provisional policy setup is complete. **Full
business error acceptance remains pending**: maximum acceptable MAE and WAPE
are both `null`, with status `not_assessed_thresholds_missing`. Both valid limits
and their target, cohort, leads and intended decision must be recorded before
joint acceptance can be assessed. No 2026 actuals or scores, publication approval,
warehouse persistence, application change or operational procurement decision
are supplied by this packet. Original O3 remains open.

## Annual-release predictive projections completed — 10 October 2026

The [annual projection packet](../outputs/predictive_annual_release_20261010/README.md)
executes all **21 inherited configurations once** with the same **72 eligible
January 2020–December 2025 months**, producing **252 January–December 2026
research candidate points**, at calendar leads 1–12. The pre-fit protocol binds
the frozen Gold **20** input, earlier experiment, adapter code, packages,
configurations and inherited development selection. Generation occurred at
**13:42 Manila on 10 October 2026**; the December 2025 cutoff is not an issue date.
Annual release availability is the user's adopted planning constraint, with no
confirmed source-owner release date. No new actuals, tuning, selection or
accuracy evaluation were introduced.

All recipes produce twelve finite points. The inherited last-value candidate
repeats December 2025's **₱23,493,882.59** in each month, totaling
**₱281,926,591.08** across the twelve projected months. Its existing 2025
retrospective-audit **37.763644% WAPE / ₱5,834,383.00 monthly MAE** remain material
historical errors; these are not measured 2026 performance. One SARIMA starting
seasonal-parameter warning is retained; no convergence failure occurred.

[Independent QA](../outputs/predictive_annual_release_20261010/qa/REPORT.md) passes
**1,156 artifact/numerical checks, 11 fixture tests and 3 independent math tests**.
Separate Decimal benchmark and NumPy ridge reconstructions meet the predeclared
₱0.01 tolerance. ETS/Prophet/SARIMA were checked for retained identity, finite
coherent output and warnings, not independently refitted. The plotted family
representatives use the earlier development WAPE solely for display.

Actuals and uncertainty bounds remain null. Each recipe has nine elapsed,
one current and two future 2026 months without accepted actuals. Status is
`annual_projection_research_unpublished`, with publication approval false and
no release draft, warehouse persistence or pointer change. Completeness remains
the inherited training-only user attestation. Operational accuracy, supported
current 6/12-month horizons, medicine quantities, territories and inventory
acceptance remain open. Earlier dated records below retain their own scope.

## System QA rerun completed — 10 October 2026

The [fresh system QA report](../outputs/system_qa_20261010/QA_REPORT.md) reassesses
backend, frontend, database and analytics against the current dirty working tree.
**306 unit tests pass**; the original browser fixtures have **115 passes, four
explicit skips and zero failures**. Six authenticated live read/export tests,
the nine-page sweep at three widths, and four whole-app outage/null-contract
checks pass. Earlier null-to-zero, nullable-core, SQL-text and mandatory Compose
fact-pin findings are repaired in the checked scope; frontend harness failures
are resolved.

Fresh fact **20** reconciliation passes **114 SQL/gateway comparisons** and
**251 independent monthly/annual/category bridge checks**. The descriptive/STL
validator passes and publication dependencies have **76 PASS, zero FAIL and zero
UNVERIFIED**. Accepted reporting categories and the serving master/STL identities
now agree. The expanded retained model run passes **538 checks / 441 independent
metric groups** plus **30 temporal adapter probes**; the original comparison and
selected source-review cases also reconcile. These are technical evidence,
without new analytical publication, business approval or model activation.

Release acceptance remains **needs-fix**: production dependency advisories,
migration 011 clean-bootstrap failure, conditional legacy analytical-view grants,
one operational script type error/stale horizon assertion, deleted-Auth recovery
and HTTP status/order drift remain. The old descriptive job is retired from
current publication but still has arithmetic defects; the old model report
retains unsupported claims. Remote audit deployment, native recovery and Docker
runtime checks remain unverified. Operational forecasts still require later
accepted actuals, supported calendar leads/uncertainty, appropriate targets and
named acceptance. QA preserved concurrent predictive documentation updates and
verified recorded application component hashes; only QA evidence and this dated
entry were written. QA-owned local services were stopped.

## Predictive interpretation and paper packet verified — 10 October 2026

The user's predictive continuation completes the [method/results explanation](logic/PREDICTIVE_ANALYTICS_EXPLAINER.md)
and [presentation scorecard](../outputs/predictive_explanation_20261010/SCORECARD.md)
from the existing frozen 21-configuration experiment. It performs no model fit,
source replacement, warehouse write or publication. The current project reporting
scope remains 2017–2025; modeling retains its 2020–2025 window and original
training-only completeness attestation. Chapter 3 and the predictive Chapter 4/5
evidence pointers now distinguish evaluated offline models from approved serving.

The builder verifies ten declared artifact hashes plus the raw input checksum and
reconciles 441 original metric groups. Root completes a separately authored Decimal
verification: **1,126 checks pass, 0 fail, 399 metric groups recomputed**. This is
root self-review using a separate numerical method; the supporting QA agent did
not complete its own verification turn. Its initial documentary assessment and
the writer's reader/figure review were completed separately. The first verifier
execution's serialization mismatches and corrected passing execution are retained
in [the delivery record](../outputs/predictive_explanation_20261010/README.md).

Development contains 60 overlapping origin/target pairs over 24 distinct months,
not 60 independent months. Last value's twelve-month 2025 retrospective audit has
seven overforecasts totaling **₱42,777,710.55** and five underforecasts totaling
**₱27,234,885.47**. Their sum is **₱70,012,596.02** absolute error and their
difference is **+₱15,542,825.08** signed error. These are revenue forecast misses,
not excess purchases or lost sales. The prior selection and measured aggregate
errors remain unchanged. The explanation explicitly rejects WAPE-as-accuracy and
retains the inspected-audit, source-vintage, interval, actual-lead and target limits.
Operational forecast and original medicine-demand acceptance remain open.

## Predictive source continuation verified — 10 October 2026

The user's continuation request executes the next source/readiness step, without
another model fit or publication change. A fresh read-only Gold check confirms
fact **20**, the same dataset/policy, **37,728 records / 98 observed months**,
latest recorded date **31 December 2025**, zero 2026-or-later records and an empty
model release pointer. Four selected monthly revenue/count/provenance cases
match the frozen input exactly. See [the continuation packet](../outputs/predictive_readiness_20261010/README.md).

The local audit passes **30 checks**; independent standalone Decimal/CSV QA
passes **302 checks**, reconstructs the source identity and all nine annual
totals, and reproduces the four selected case populations. March, April and
November 2025 original Net CP and delivery-date × area × DR Net CP groups match
the final eligible revenue. December 2024's **₱3,628,365.50** raw-versus-eligible
difference reconciles to preserved invalid-identity and possible-duplicate review
rows outside Gold. November records **92.77%** of eligible revenue on the supplied
date 29 November. These observations do not establish business timing or causality.

The user reports no confirmed explanation. Original order/invoice/booking and
correction dates, historical availability vintages and exact final allocated-line
lineage remain unresolved; source completeness retains the earlier training-only
attestation. No accepted newer actuals or verified origin-available feature was
identified. The existing 21-model comparison and its measured errors remain the
evaluated candidate evidence. The [source-owner review](../outputs/predictive_readiness_20261010/SOURCE_OWNER_REVIEW.md)
specifies the next evidence request. Operational forecast, SKU/unit/territory
and business/academic acceptance gates remain open.

## Predictive models extended and candidate evidence retained — 9 October 2026

The requested modeling continuation completes a bounded **company monthly net-sales
research comparison**, not operational medicine-demand forecasting. An explicitly
registered exploratory extension adds two SARIMA and four direct/recursive ridge
recipes while preserving the original 15-configuration protocol. All **21
configurations** complete the same 60 development and 12 retrospective-audit keys.
Every fit receives only origin-known history; signed observations and surges remain
intact. The extension was designed after the 2025 audit had been inspected, so that
year cannot be presented as a new untouched test.

No challenger meets the unchanged development criteria. Last value remains the
unpublished candidate at **83.199360% development WAPE**, **37.763644% 2025 audit
WAPE** and **₱5,834,383.00 audit monthly MAE**. The best new SARIMA is still worse
at 87.879445% development WAPE. Adding model families does not improve the measured
outcome. See [the complete delivery](../outputs/predictive_completion_20261009/README.md)
and [model results](../outputs/predictive_completion_20261009/models/fixed-origin-extended/eac9b508c8f1a28e7a3e3b967cf2189cc20ed0f16d3b70ca21eea0c243282f5a/RESULTS.md).

Independent QA passes **538 checks / 441 Decimal metric groups**, preserves all
1,092 original prediction records, and passes **30 future-value leakage probes**.
Fresh checks pass **35 Python regressions**, **16 gateway/candidate tests** and
**six browser checks** (four isolated fixtures, two authenticated live checks).
Candidate-script and frontend TypeScript checks pass. Live evidence binds fact 20
and the current dataset; the dashboard correctly retains unpublished model status.
The persistence validator checks every declared artifact before warehouse access
and keeps data approval separate from model approval.

The governed deployment path reconciles **108 frozen fact-20 input rows**; model
candidate persistence reads back all **1,524 prediction records and 21 evaluations**
under the artifact-hash experiment namespace. These are candidate records, not a
reviewed release. The [before/after storage check](../outputs/predictive_completion_20261009/warehouse-after.json)
confirms the publication pointer stayed empty and unchanged; model reviews and
release manifests stayed at zero. The fresh fact-20 source-composition extract reconciles counts
and revenue for all four dimensions; its largest GOVERNMENT-labelled movements
remain accounting contributions rather than established business causes.

The [study overview](STUDY_OVERVIEW.md) explains all five original objectives,
2017–2025 findings, architecture, methods and manuscript limits. Accepted later
actuals or separately evaluated longer leads, a business error policy, supported
uncertainty and artifact-bound data/model acceptance remain open. SKU/unit and
territory demand, external regressors and operational replenishment require their
own inputs and gates. No trained forecast has been activated by this continuation.

## Predictive candidate refreshed to Gold 20 — 9 October 2026

The user's request to proceed to predictive work produced a fresh, read-only
fact-20 company-month extract: **108 calendar months, 98 observed months, ten null
gaps and 37,728 records**. Exact comparisons to the prior fact-16 frozen input pass
for all monthly targets, source/eligible/excluded counts, positive/negative amounts,
original/adjusted counts and observed dates. The existing 2020–2025 training-only
user attestation is mechanically rebound with its original reviewer/date and an
explicit inheritance record. Earlier periods remain unknown for training;
publication approval remains false. See
[the comparison](../outputs/predictive_validation/2026-10-09T13-26-49-490Z/training-inheritance-comparison.json).

The [fresh predictive evaluation](../outputs/predictive_validation/2026-10-09T13-28-48-501Z/REVIEW.md)
executes all **15 existing configurations** against the same frozen schedule and
criteria. Last value remains the development-selected unpublished candidate:
**83.199360% development WAPE**, **37.763644% 2025 retrospective-audit WAPE** and
**₱5,834,383.00 audit MAE**. No challenger qualifies. The numerically unchanged
targets reproduce the earlier results; a newer fact binding does not improve
accuracy. **21 predictive/coverage/validation contract tests pass** in
[the fresh log](../outputs/predictive_validation/2026-10-09T13-28-48-501Z/contract-tests.log).

The project scope remains **2017–2025**, while this experiment uses the accepted
contiguous **2020–2025** window. The target is recorded company net sales in PHP,
not verified medicine-unit demand. Models use only history through each origin;
2025 remains an already-inspected retrospective audit. Five development errors
per lead are insufficient for the existing 20/40-error interval rules, so bands
remain unavailable. A December 2025 origin makes October 2026 lead 10; a current
12-month display needs leads 10–21, while the existing experiment supports 1–12.
Newly accepted 2026 actuals or separately evaluated longer leads are needed before
claiming a complete current forecast.

No warehouse DDL/candidate persistence, release-pointer change or dashboard
activation occurred. The next work is source/order/price composition diagnosis,
a documented acceptable peso/error policy and later untouched actuals for any
revised recipe. Verified SKU/unit and external-join prerequisites remain separate.
[Predictive operations](PREDICTIVE_OPERATIONS.md) records the candidate workflow.

## Current project reporting scope corrected to 2017–2025 — 9 October 2026

The user confirmed that the current project covers **January 2017–December 2025**.
The Capstone preset now selects that exact interval; Extended continues to support
later loaded history. Its default automatic custom-range chart is monthly, with
yearly granularity selectable. The earlier 2021–2025 activation packet below is
retained as a historical subset rather than the full-project report.

The fresh [authenticated full-history check](../outputs/descriptive_activation_20261009/full-history.json)
passes **1 test**, reconciling the actual preset, API finance, four category exports,
release identities and apostrophe search against the retained fact-20 receipt.
Frontend TypeScript passes in
[the final log](../outputs/descriptive_activation_20261009/full-history-typecheck-final.log).
An initial typecheck overlapped dev-server initialization and encountered missing
generated `.next` types; its log is retained separately. The rerun after route
compilation passes. Earlier broader regression counts are inherited, not rerun for
this two-file preset correction.

Full-period eligible signed net sales are **₱626,946,741.81**, supported gross margin
amount **₱288,487,498.72**, and matching margin-eligible revenue basis
**₱478,720,670.03**, giving **60.262177%** weighted gross margin over 37,728 source
records. There are **98 observed months / 108 calendar months**. Missing observations
are May–August and October 2017, January–February 2018, and October–December 2019.
Their source amounts remain null; explicitly marked chart gap estimates are derived
evidence and excluded from these observed totals. Source completeness remains
unverified, and 2025 retains adjusted allocation/estimated provenance.

Use the [full-period findings](../outputs/descriptive_activation_20261009/full_history_2017_2025/STUDY_FINDINGS.md)
and [financial summary](../outputs/descriptive_activation_20261009/full_history_2017_2025/study_financial_summary.csv)
for the current report. Company STL remains separately validated for **January
2020–December 2025 / 72 months**. Fact 20, category dispositions and candidate
publication status are unchanged by this correction. SKU/unit, forecast, external
join, business release and academic acceptance remain separate recorded gates.

## Latest local descriptive candidate activated — 9 October 2026

The user's requested latest update changes the saved local gateway pin from 19
to **20** and restarts local gateway/frontend services. No cloud hosting change
or additional Databricks publication was performed. The authenticated dashboard,
six identity endpoints, financial/product/STL exports and exact apostrophe search
serve fact 20. The corrected **Capstone** preset selects **2021–2025**; Extended
continues to expose the larger history. Missing ledger/summary/year/area/product
measurements remain null and render unavailable, while observed zero remains zero.
Product exports wait for a ready observed cohort. Compose now requires an explicit
validated version pin; its configuration passes, but container runtime was not tested.

Fresh checks pass: **98 backend tests**, **45 browser fixtures**, **3 authenticated
descriptive checks**, **1 authenticated study/category/ledger check** and **1 live
chart/layout check** at 1440/926/375px. Backend/frontend and consequential validator
TypeScript checks pass. The new calculation receipt retains 72 STL months and the
same All Time financial totals. See the [activation report](../outputs/descriptive_activation_20261009/README.md)
for exact evidence, first-attempt failures/recovery and checked source identities.
Mobile remains exploratory; these are bounded local candidate checks.

The [study findings](../outputs/descriptive_activation_20261009/STUDY_FINDINGS.md)
and [financial CSV](../outputs/descriptive_activation_20261009/study_financial_summary.csv)
reconcile 2021–2025 net sales **₱438,980,304.07**, supported gross margin
**₱196,703,155.65**, same-population margin **57.322072%**, 20,143 records and 60
months with activity. Category exports contain 3,307 reporting groups: Medical 1,099,
Non-Medical 183 and Unclassified 2,025. Underlying SKU/unit identities remain unresolved;
2025 adjusted allocations and source-completeness limitations remain disclosed.
The [Chapter 4 checklist](../outputs/descriptive_activation_20261009/CHAPTER4_CHECKLIST.md)
collects figures/interpretation and the version-bound client/academic closeout.

This completes the tested local descriptive **candidate** scope. Final business
release acceptance, applicable hosting/security checks and recovery rehearsal remain
open. Broader database/auth/offline-model issues from the dated whole-system QA were
not repaired here. The legacy offline descriptive report is retired from Chapter 4
instructions; current warehouse/gateway results supply the packet. Forecasts,
external joins and operational procurement are separate acceptance milestones.

## Descriptive pipeline and STL verification — 9 October 2026

After the operator completed06, the fresh [read-only readiness receipt](../outputs/publication_readiness/2026-10-09T07-20-05-882Z/README.md)
passes **76 checks, 0 FAIL, 0 UNVERIFIED** for fact20 and its published outputs.
The [calculation/STL receipt](../outputs/descriptive_validation/2026-10-09T07-16-46-191Z/evidence.json)
verifies 72 observed months from January2020 through December2025, matching
fact20 identities, monthly inputs and component reconstruction. Net sales are
₱626,946,741.81 and same-population gross margin is60.262177%. Earlier missing
months remain missing. The [completion receipt](../outputs/gold_assertion_fix_20261009/stl-completion-verification.json)
binds these results to the previously passing exact category/137-field fact20
comparison. An initial readiness run hit fetch failures and is retained; a
connectivity preflight and sequential rerun with IPv4 DNS priority passed.
No warehouse or serving-configuration changes were made by validation. The
backend's saved serving pin is still19; authenticated dashboard acceptance and
version-bound business release acceptance remain separate from these passing
candidate calculations. No forecast or external-join approval is recorded here.

## Gold category publication observed — 9 October 2026

The operator ran the corrected Gold notebook and reported `PASS_CANDIDATE`.
The fresh [read-only publication check](../outputs/gold_assertion_fix_20261009/published-gold-check.json)
confirms fact **20**, 37,728 records and all 22 declared output row counts/statuses.
All fact reporting categories have approved dispositions: medicine598 labels,
medical supply646, medical equipment131, non-medical209 and Unclassified2,977.
Unclassified is an accepted reporting disposition; SKU/unit/demand and external
join approvals remain separate. The check found STL still bound to fact19 with
72 rows. The fresh [catalog/API validation](../outputs/catalog_validation/2026-10-09T07-10-50-843Z/evidence.json)
passes all 4,561 exact label decisions, all 137 immutable fields against fact19,
98 monthly periods and gateway calculation reconciliation at a temporary validation
pin20 (net sales ₱626,946,741.81). An initial false missing-label result came from
the local validator's apostrophe literal handling; one JSON parameter now preserves
the exact decision strings and ten focused tests pass. No Gold data/code change
was needed for that validation correction. Next operator sequence is 04 monthly bridge → 05 SQL system bridge →
06 STL, followed by the new-version validations. The serving pin remains19;
this notebook result does not activate the application or record business release
acceptance. The predecessor19 preparation descriptor is retained as publication
evidence and must not be reused for another Gold write after this successful run.

## Gold provisional-demand guard correction — 9 October 2026

The user-reported Cell 3 line133 assertion exposed a category-only guard defect:
predecessor provisional-demand flags were correctly preserved, but the last check
still required the newly accepted reporting scope to be PRODUCT_MASTER_PENDING.
Gold now validates that original scope on the bound predecessor in category mode,
and continues to validate the current scope in ordinary/draft mode. Exact category
receipt checks and all 137 immutable comparisons remain in force. No quantity or
eligibility flags are cleared. Reference CSV/category-receipt/helper bytes are
unchanged. The publication descriptor was refreshed after the current Silver
and validation tables advanced to versions10/8/4; all 55 current Silver source
fields still exactly equal fact19. The new read-only receipt binds all 29 stable
dependencies at [9 October capture](../outputs/catalog_preparation/2026-10-09T03-03-37-411Z/predecessor-receipt.json).
The [fix receipt and checks](../outputs/gold_assertion_fix_20261009/README.md) distinguish
actual notebook-guard fixture execution from cloud notebook execution. Previous
dated package/test receipts retain their original bytes and checked source hashes.

## Full-system QA — 9 October 2026

The [source-bound QA report](../outputs/system_qa_20261009/QA_REPORT.md) covers
backend, frontend, database and analytics. The existing 278 unit checks and
frontend type/lint/build checks pass. Fresh read-only reconciliation verifies
fact 19, net sales ₱626,946,741.81, same-population margin 60.262177% and matching
72-month STL; authenticated exports and all nine tabs at three widths pass.
The original browser suite retains 21 harness failures; evidence-only recovery
passes those checks without repairing the repository suite.

Release acceptance still needs fixes: gateway missing values become zero,
valid nullable product values disable the dashboard, SQL text is not preserved,
clean migration 011 fails, and older offline analytical jobs violate current
definitions. Installed Next.js matches a critical Windows-hosted advisory.
Publication readiness records 75 PASS / 1 FAIL because the accepted local master
is not the served master. Model activation, cloud audit deployment, catalog
recovery rehearsal and business release approval remain open. QA changed evidence
and this dated record only; no product repair, cloud publication or approval occurred.

## Weather provider screening and integration — 8 October 2026

The [source-bound benchmark](../outputs/weather_reliability_20261008/REPORT.md)
compares NASA POWER with Open-Meteo ERA5, ERA5-Seamless and ECMWF IFS on 12
station points across CALABARZON/MIMAROPA/Bicol, using 2023–2024. All 48 requests
succeeded and requested temperature/RH/rainfall values were complete. Agreement
uses predeclared analyst tolerances, not an overall reliability/accuracy rating:
ERA5 leads temperature/RH; rainfall agreement is weak across all tested models.
Wind accuracy and future forecasts were not evaluated. Source hashes, complete
month exclusions, counts, errors and regional results are retained; independent
raw-cache recomputation passed. These station/elevation-matched scores cannot be
assigned to every candidate gateway point or province.

Local gateway/UI implementation adds explicit Open-Meteo historical model
choices and all 16 target province points, retaining Metro Manila compatibility.
NASA's fixed 2025 refresh cap is replaced with closed Manila month validation;
partial rainfall overwrites are rejected and incomplete optional means remain
null. Provider reads preserve missing values. New Open-Meteo publication remains
pending a requested controlled refresh; no warehouse writes, join approvals,
forecast activation or procurement occurred in this work. The read-only live
adapter probe passed all three new choices with complete January 2024 metrics.
See [API](API.md#external-observations), [provider research](../outputs/weather_reliability_20261008/provider_research.md)
and [verification](../outputs/weather_reliability_20261008/VALIDATION.md).

## Current accepted reporting categories — 8 October 2026

Following Adrian's instruction, all 4,561 local product labels now have accepted
reporting dispositions: 598 medicine, 646 medical supply, 131 medical equipment,
209 nonmedical and 2,977 Unclassified. The last group retains unresolved underlying
classification. Categories are accepted independently of sellable identity and
quantity forecasting; no SKU/unit/item-kind/forecast approvals were added.
Recorder/date identify Codex acting on Adrian instruction, not CEO release signoff.

Both CSV copies have 29 columns, 4,755,483 bytes and SHA-256 `2e2e937215da5b7f7726fe1db89025df0f8eb8856815a850e53ede69ad4e5e29`.
The [full-file verification](../outputs/category_acceptance_20261008/verification.json)
checks every noncategory CSV cell/resolved value unchanged and independently
reconciles all 37,728 records and net sales ₱626,946,741.81 by category.
The [acceptance receipt](../databricks/medshield_project/references/category_acceptance.json)
binds every exact source alias; [assessment and handoff](../outputs/category_acceptance_20261008/README.md)
state primary evidence, corrections and remaining limitations.

The new `category_acceptance_only` descriptor binds predecessor19, all 144 fact
columns, seven category/publication metadata fields mutable, and 137 immutable
source/financial/quality/identity/quantity/demand fields. The [fresh capture](../outputs/catalog_preparation/2026-10-08T09-42-03-926Z/predecessor-receipt.json)
confirms 55 Silver source fields equal, 29 stable dependencies and two bridge views.
The serving pin stays19. No cloud upload/run/activation was performed; Workspace/Jobs
HTTP403 and unverified isolated recovery rehearsal remain operator dependencies.
Earlier sections and packages below are dated prior states and retain their hashes.

## Latest medicine evidence update — 8 October 2026

The four pending medicine labels now have evidence-backed `medicine` and
`physical_product` proposals: Locaine 50ML, Locaine 2% 50ML, Eurocaine and
Sanoxin-1000. The Quezon City purchase order lists the lidocaine brands as
alternatives; AMB Pharma identifies Sanoxin 1000 as cefoxitin sodium 1000 mg
powder for injection. Missing historical presentation values are not inferred
from the purchase order. Sanoxin strength/form are catalog proposals, not
verified historical transaction facts. Both CSV copies have 4,561 rows,
29 columns, 4,751,328 bytes and SHA-256
`ad6d74d4fc24cda3217f3612fb92cb417278fdbde20dc45c15725b99897df12c`.
The [review receipt](../outputs/medicine_review_20261008/receipt.json),
[primary evidence](../outputs/medicine_review_20261008/evidence.json) and
[full-cell validation](../outputs/medicine_review_20261008/verification.json)
record the change. All other CSV cells and all immutable resolved metadata
remain equal. Reviewer/date, SKU, unit and forecast fields remain unchanged;
there are zero approvals. The 7 October sections below are dated earlier states.

Workspace and Jobs read requests both returned HTTP 403 with the configured
credential. No Databricks upload, cloud write, notebook run or serving pin
activation was performed. Recovery rehearsal remains unverified.
The [fresh predecessor capture](../outputs/catalog_preparation/2026-10-08T08-57-47-197Z/predecessor-receipt.json)
confirmed fact 19, 37,728 unique records, all 55 Silver fields equal, 140 immutable
fields, 29 stable dependency versions and two bridge definitions. A separate
[readability/retention check](../outputs/medicine_review_20261008/cloud-check.json)
read all captured versions; 28 tables have no explicit retention override and
the fact has explicit 30-day file/log retention. This is preparation evidence,
not recovery rehearsal or validation of a newly published candidate.

## Latest local product proposal revision — 7 October 2026

Following the user's direction, the 14 nebulizer-kit labels identified by the
category audit now propose `medical_supply` with respiratory-accessory notes.
Only category and review-note cells changed. Both 4,561-row CSV copies are
4,748,992 bytes, SHA-256
`52da8dad06920c2f11bf39ee026a796dce98aafe9eab686cf879375e09175b99`.
Reviewer/date, SKU, sales-unit and forecast fields remain unchanged. Exact local
resolution checks across all labels found no approved runtime metadata changes.
The [change receipt](../outputs/nebulizer_accessory_update_20261007/receipt.json)
and [verification](../outputs/nebulizer_accessory_update_20261007/verification.json)
preserve the evidence. Earlier dated receipts below retain their original hashes.
No Databricks reference upload, warehouse write or serving pin change was made.
Previously uploaded copies therefore do not include this revision.

The four medicine-label gaps remain: Locaine 50ML lacks strength/concentration;
Locaine 2% 50ML lacks verified historical SKU/package/sales unit; Eurocaine lacks
presentation details; Sanoxin-1000 has an implicit numeric suffix and an unverified
catalog presentation match. Those rows are unchanged. The catalog-only contract
must be refreshed for the changed CSV bytes; future source ingestion requires a
separate contract that admits reviewed source changes and new product labels.

## Current analytical assessment — 7 October 2026

Read-only live validation identifies fact Delta **19**, unchanged dataset ID and
policy `sales_restart_gold_v7_independent_catalog`, with matching **72-month STL**.
The configured backend pin is already 19. The [fresh calculation receipt](../outputs/descriptive_validation/2026-10-07T06-58-17-441Z/evidence.json)
verifies 37,728 records, net sales ₱626,946,741.81 and gross margin ₱288,487,498.72.
The margin rate is 60.262177% on the shared margin-eligible revenue denominator
₱478,720,670.03. This direct gateway/warehouse check does not renew browser,
business acceptance or complete rollback evidence.

The [business analytics review](../outputs/business_analytics_review_20261007/REVIEW.md)
covers all 4,561 master labels, source coverage, predictive readiness, external
signals and planning inputs. The local master contains unapproved proposals,
including ten corrected literal/context clues; approved categories, identities,
sales units and forecast products remain **zero**. Both copies have SHA-256
`21ba704cb2fb3b39dab214f5e6ac7d3689b17967946889b3f838eb353f1f183c`.
Published fact 19 still binds the earlier header-only master. Local preparation
must not be presented as deployed category/SKU coverage.

Local fixes reject missing scenario numbers, duplicate shortlist items and
fractional cents, disclose computation-limit failures, and select closed Manila
months. Planning defaults to All; explicit Unknown and other buyer sectors use
one exclusive classification. Publication-readiness now checks gateway and STL
source identity in addition to financial equality. Notebook tests (62), backend
tests (75), both TypeScript checks and independent CSV checks pass. No warehouse
writes, package migration, new model activation or purchase execution occurred.

Current finance supports historical descriptive review. Adjusted files contribute
47.73% of eligible net sales; archived original-source quantity candidates end in
December 2023. Current SKU forecasting and operational replenishment remain
dependent on verified identity/units, suitable recent observation evidence and
inventory/supplier inputs. External joins remain unapproved. The existing
version-16 catalog packaging baseline must be consistently re-prepared against
captured 19 with complete source-preservation and recovery evidence before a new
publication; no baseline was blindly changed during this review.

## Previous local descriptive candidate — 3 October 2026

The frontend now adds calendar-month sales averages, yearly observed-month coverage,
adjacent full-month sales change, ABC sales versus source-label shares, and buyer
ownership sales. Charts use responsive heights, compact axes, full-name tooltips
and expandable calculation notes. These are descriptive candidate views; their
addition does not approve the dataset, ABC policy, forecast or procurement actions.
See [descriptive view definitions](DESCRIPTIVE_ANALYTICS_LOGIC.md) and
[chart verification commands](TESTING.md).

Read-only warehouse checks identify fact Delta **17**, Gold policy
`sales_restart_gold_v7_independent_catalog`, and matching 72-month STL. The local
backend now explicitly pins version 17; authenticated preview endpoints, charts
and downloads have been checked against that identity. Publication checks pass
72/72 and catalog financial/eligibility reconciliation passes. Dataset ID remains
`b1d48fb58a6d8bdfcfc8db303cfa87141e36ddb7af8b489049adb95fb75943c4`.

The [candidate evidence and recovery package](../outputs/candidate_release_20261003/README.md)
binds table versions, bridge definitions, local bytes and validation receipts.
No warehouse writes or notebook reruns were needed. Workspace notebook bytes and
operator run IDs remain unverified by this SQL-based check. The package prepares
recovery of the current candidate; a complete historical version-16 rollback is
not verified, and restoring only the old application pin would mismatch STL.

This is **ready for candidate review**, not approved publication. CEO release
acceptance, reviewed product/geographic coverage and production rollback remain
separate gates. Estimated allocations remain estimates, and unresolved product
labels do not become verified medical SKUs. Earlier dated records below describe
the preceding candidate and are retained as history.

## Previous descriptive candidate — 27 September 2026

The operator has deployed and run notebooks 01–06. Read-only post-deployment
validation confirms Gold policy `sales_restart_gold_v6_reviewed_source_provenance`
and fact Delta version **16**, dataset
`b1d48fb58a6d8bdfcfc8db303cfa87141e36ddb7af8b489049adb95fb75943c4`.
The earlier 2020/2024 provenance deployment blocker is resolved for this version.
Estimated product attribution remains explicit; equal annual finances do not prove
actual SKU identity or quantities.

- Latest publication audit: [70 PASS, 0 FAIL, 0 UNVERIFIED](../outputs/publication_readiness/2026-09-27T06-49-46-520Z/README.md).
  Receipt SHA-256: `181516182e62f9081c2acfa4ef01e6b7209dc1f0b320be6ee010936e5a929ad2`.
- [Calculation and STL receipt](../outputs/descriptive_validation/2026-09-27T06-41-37-034Z/evidence.json)
  verifies eligible net sales **₱626,946,741.81**, gross margin **60.262177%** on
  **₱478,720,670.03** margin-eligible revenue, and 72 STL months (2020–2025).
  Ten missing historical months stay unknown, not zero. STL excludes short/gapped
  history and is independent of the dashboard date filter.
- Databricks remains the sole analytical runtime source. Local audit receipts are
  not dashboard fallbacks. `DATABRICKS_DESCRIPTIVE_FACT_VERSION=16` pins this local
  candidate gateway; restart after changing it. No CEO release approval is inferred.
- Descriptive screens cover observed revenue/profit, matched-coverage YoY,
  source-label positive-sales ABC with separate returns, geographic/buyer summaries,
  source-unit quantity trends, and warehouse STL trend/seasonal/residual components.
- Remediation corrects repeated/structured API filters, four-digit future-year
  validation, yearly quantity and margin grouping, exact-date exclusions, captions,
  provenance display, and exports. Unapproved buyer grouping and estimated source
  allocation limitations remain visible.

### Remaining release boundaries

The candidate is available for business review, not an approved production release.
The CEO remains the sole business approver. Financial definitions and conditional
annual reconciliation decisions already recorded are preserved. Final release of
this exact dataset, positive-sales ABC policy, buyer/geographic scope and permitted
source-label outputs still require the applicable scoped acceptance.
There are no verified medical master entries; do not claim standardized medicine
demand, clinical recommendations, or automated inventory decisions. Future client
upload/replacement workflow remains unfinished (DR number only; no stable line ID).
External DOH/PAGASA inputs are not required for these descriptive sales measures.
See [the acceptance record](DESCRIPTIVE_PUBLICATION_ACCEPTANCE.md).

This is the canonical snapshot of the implemented MedShield system. When a planning document, dated report, generated output, or old walkthrough conflicts with this file, use this file together with [REQUIREMENTS.md](REQUIREMENTS.md), [ARCHITECTURE.md](ARCHITECTURE.md), and the current code.

## Product position

MedShield is a historical pharmaceutical sales and decision-support capstone. It supports descriptive analysis, forecast evaluation, product and territory prioritization, and reviewed planning scenarios. It is not a live disease-surveillance service, an official weather-alert service, or an automated procurement system.

## Runtime source of truth

The dashboard runtime has one analytical system of record: **Databricks Unity Catalog**.

```text
Source files and provider observations
  -> Databricks Bronze (immutable source evidence)
  -> Databricks Silver (typed, assessed, accepted/rejected rows)
  -> Databricks Gold (candidate analytical facts and aggregates)
  -> Databricks SQL bridge views
  -> TypeScript API gateway
  -> authenticated Next.js dashboard
```

Supabase provides authentication, application-account linkage, and audit persistence. It does not provide dashboard measures. Files under `data/`, `outputs/`, and `datasources/` are preparation, review, or evidence artifacts; the browser does not use them as fallback analytics.

If Databricks or a required view is unavailable, the API returns an explicit error and the dashboard shows an unavailable state. The runtime does not substitute local, mock, seeded, or Supabase analytical values.

## Implemented stack

| Layer | Current implementation |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Chart.js; installed versions are defined by `frontend/package-lock.json` |
| Gateway | Express and TypeScript in `backend/` |
| Analytics store | Databricks Unity Catalog, primarily `workspace.medshield_gold` |
| Identity | Supabase Auth with server-side account resolution |
| Audit | Supabase when configured, with local audit-file fallback for audit events only |
| Offline analytics | Python jobs and tests under `services/`; not a dashboard runtime dependency |
| Weather refresh | Server-side NASA POWER retrieval, Databricks Silver upsert, then Gold view publication |

## Current data coverage

| Source | Coverage | Current use | Limitation |
|---|---|---|---|
| MedShield sales | 2017-2025 | Descriptive analytics, sales-only forecast baselines, ranking, and scenario evidence | Gold objects remain candidate publications pending owner approval |
| PAGASA | 2017-2024 | Official historical station observations and comparison evidence | 2025 is absent; station-to-territory mappings remain review candidates |
| NASA POWER | Provider-supported historical range requested by the user | Separately labeled weather proxy stored in Databricks | It is not official PAGASA data |
| DOH | 2018-2026 declared | Historical disease context | 2026 is partial; external joins are not forecast-approved |

The current sales restart bridge expects nine yearly rows for 2017-2025 and **37,728 accepted Gold fact transactions** for the checksum-bound 2025 replacement snapshot. That number identifies the current candidate dataset; it is not a permanent business invariant.

## Databricks publication state

The sales and external pipelines currently publish objects whose names end in `_candidate`. API metadata reports `candidate_only: true`.

The latest sales pipeline sequence is:

1. `databricks/medshield_project/01_sales_bronze.py`
2. `databricks/medshield_project/02_sales_silver.py`
3. `databricks/medshield_project/03_sales_gold.py`
4. `databricks/sql/05_sales_restart_system_bridge.sql`

The latest external-source sequence is:

1. `databricks/external_restart/00_external_setup.py`
2. `databricks/external_restart/00_copy_workspace_sources.py`
3. `databricks/external_restart/01_external_bronze.py`
4. `databricks/external_restart/02_external_silver.py`
5. `databricks/external_restart/03_external_gold.py`
6. `databricks/sql/06_external_restart_system_bridge.sql`

`PASS_CANDIDATE` or `PASS_CANDIDATE_ONLY` means the technical checks passed. It does not mean that finance, product-master, geography, weather, disease, or model governance approval has been granted.

## Current dashboard capabilities

Implemented and Databricks-backed:

- annual and monthly sales summaries;
- area and product performance;
- filtered, paginated transaction evidence;
- quantity heatmaps and sales diagnostics;
- buyer-sector and geographic views derived from the controlled client reference and current mapping rules;
- deterministic Pareto/ABC and commercial prioritization views;
- sales-only seasonal-naive and last-observation forecast validation;
- scenario planning that requires user-entered operational assumptions;
- PAGASA historical evidence and NASA POWER proxy observations.

The buyer-sector and geographic classifications are derived mappings. They must remain traceable to [MAPPED_CLIENT_REFERENCE.md](MAPPED_CLIENT_REFERENCE.md) and must not be described as source-recorded ownership where the source did not contain ownership.

## Gates that remain open

- Formal business/finance approval of the Gold financial definitions and candidate publication.
- Canonical SKU/product-master approval, including medical versus non-medical scope.
- Final review of estimated 2025 contract-to-product allocation provenance.
- Final owner approval of buyer-sector and geographic mappings.
- Approval of DOH/PAGASA territory joins for predictive use.
- Publication of trained predictive model outputs with reproducible validation evidence.
- Real inventory, lead-time, ordering-cost, holding-cost, supplier, expiry, and stock-position inputs.

Until those gates close:

- external regression remains blocked;
- forecasts remain baseline evaluation evidence, not approved operational forecasts;
- EOQ, ROP, safety stock, and allocation remain user-reviewed scenarios;
- candidate Gold values must retain candidate/provenance labels.

The executive overview shows publication and review status for unavailable predictive and operational evidence. It does not display a synthetic disease/weather threat score, fixed Prophet forecast or confidence interval, or fabricated disease/stock-out alerts. Its main revenue KPI totals observed sales only; gap estimates and combined totals are listed separately. Overview chart estimates use dashed lines and explicit legend labels, with observed source coverage disclosed in the subtitle. Historical sales continue to load from the gateway; the help text describes baseline validation and reviewed planning scenarios.

The analytical output design now leads Overview with observed sales, complete observed gross profit, bounded-period matched growth and observed-month coverage. Publication status is a compact strip. Sales Diagnostics has keyboard-accessible Sales Trend, Growth, Quantities and Seasonality panels sharing the existing filters; STL retains its independent history scope. Products shows the ranking beside ABC counts and shares, with commercial columns before expandable catalog evidence. Areas leads with mapped/unmapped revenue and distinguishes revenue coverage from actual source-row coverage. Forecast and Planning expose derived takeaways, evidence status and assumptions before results. Unsolved planning KPIs remain “Not solved,” expiry remains unavailable, and allocations are explicitly scenarios for review. No dataset, mapping approval, model publication or purchase action is implied by this presentation pass. See [design verification](../outputs/analytical-output-design-20261003/README.md).

## Immediate next data step

After Bronze, Silver, Gold, and the bridge complete, produce a data-acceptance record that proves:

1. source rows reconcile to accepted, rejected, duplicate, and explicitly excluded rows;
2. 2025 allocated child rows preserve the source contract totals;
3. contract labels are not presented as canonical SKUs;
4. yearly and monthly totals reconcile from Silver through Gold and the API;
5. unresolved product, area, buyer, weather, and disease mappings are enumerated;
6. dataset hash, pipeline versions, row counts, and reviewer decisions are recorded.

Only after that review should candidate objects be promoted to a stable approved publication contract and used as the frozen input for final descriptive, predictive, and prescriptive evaluation.

## Documentation precedence

Use documents in this order:

1. [CURRENT_STATE.md](CURRENT_STATE.md)
2. [REQUIREMENTS.md](REQUIREMENTS.md), [ARCHITECTURE.md](ARCHITECTURE.md), [API.md](API.md), and [BUSINESS_DEFINITIONS.md](BUSINESS_DEFINITIONS.md)
3. Current Databricks runbooks under `databricks/medshield_project/` and `databricks/external_restart/`
4. Implementation plans and model explainers
5. Dated reports and generated files under `outputs/`

See [DOCUMENTATION_INDEX.md](DOCUMENTATION_INDEX.md) for the complete status policy.

## Catalog implementation prepared — 27 September 2026

[Product catalog contract](PRODUCT_CATALOG.md) defines independent category,
sellable identity, item kind and transaction evidence. Local deterministic rules,
Gold enrichment, stable-ID API/UI grouping, category filters and provenance-aware
quantity/export handling are implemented. The complete version-16 review includes
37,728 records and 4,561 labels; all remain unresolved because no approved master
entries were supplied. Category approval cannot approve SKU, quantity conversion,
forecasting or observed medical demand. Adjusted provenance remains file-level.

The [operator runbook](CATALOG_DEPLOYMENT.md) specifies catalog-only 03 → 04 → 05 →
06 → publication-readiness → descriptive/catalog validation, version-bound activation
and rollback. This is local preparation: no Databricks writes, release activation
or additional CEO decisions occurred. Databricks remains the sole analytical source.
# Predictive delivery checkpoint — 27 September 2026

Latest: training proceeded on explicit user-attested 2020–2025 completeness.
All 15 configurations evaluated; last value remains the development-selected
candidate, with 83.20% development and 37.76% retrospective-audit WAPE. Recommendation
is to remain unpublished; uncertainty support is insufficient. See
`outputs/predictive_validation/2026-09-27T14-30-12-921Z/REVIEW.md`.
The original blocked checkpoint below is retained for chronology.

P0 evidence repairs and local P1–P4 implementation are present. A fresh read-only
version-16 extraction reconciled 37,728 records and 108 calendar months to the
descriptive receipt; missing months remain explicit. Evidence is under
`outputs/predictive_validation/2026-09-27T08-56-19-553Z/`. The real offline run is
blocked because training acceptance/reporting completeness is absent, so no actual
ETS/Prophet scores or selected production method are claimed. Warehouse contracts
and 108 candidate input rows are deployed and reconciled. Model publication
tooling is prepared; no model release is activated. See
[operations and gates](PREDICTIVE_OPERATIONS.md) and the blueprint milestone record.

## Drill-down and QA remediation checkpoint — 5 October 2026

Local source implementation adds **Sales Diagnostics → Change investigation**,
observed chart/table selection, reconciled signed month/product/raw-area/buyer
contributions, exact filtered transaction lineage, and an exported unverified
root-cause evidence review. Authentication/audit, deferred retry, future-year
provenance, cookie sessions and legacy historical-date safeguards are repaired;
the three stale isolated browser expectations are updated with their financial
and missing-data invariants retained. See [behavior and operational limits](DRILLDOWN_DIAGNOSTICS.md)
and [executed checks](../outputs/remediation-drilldown-20261005/README.md).

This is local implementation and verification, not cloud publication. The audit
migration file is prepared but not applied; live diagnostic SQL
remains unverified while the configured warehouse is not RUNNING. Sales
contributions do not establish disease, stockout, contract or pricing causes.

## Read-only schema snapshot — 17 October 2026, 09:09 Asia/Manila

The [schema documentation receipt](../outputs/schema_documentation_20261017/README.md)
retains fresh catalog metadata from both configured stores and complete scoped
Obsidian field dictionaries/relationship maps. This supersedes the prior lack of
SQL access only for read-only discovery. At this snapshot, the linked accounts
contract was present, durable audit tables/append RPC were absent, and the
completeness relation differed from the repository's intended namespace.
Databricks catalog discovery succeeded; the prepared Open-Meteo objects were
absent. No data values, Delta history/current versions or active release-pointer
values were checked. These are dated structural observations, not deployment,
source-quality or release acceptance. A separate live-rollout chat was preparing
migrations concurrently; use its subsequent execution/readback receipt when
available. This documentation task applied no migrations or data changes.

## Product candidate screen — 17 October 2026

[Fresh product screen](../outputs/pilot_evidence_step3_20261017/PRODUCT_SCREEN.md)
reconciles 3,780 product-label/recorded-area series and 12,768 original non-backfill
2021–2025 records across 2,494 product keys to fact20 and the independent approval
bridge; eleven checks pass. Original observations stop in December 2023. The
2024–2025 rows exist as adjusted-source and were kept separate from original SKU
history. No screened series has all 24 observed months in 2022–2023 or current
quantity-model eligibility. These are screening findings, not proof that months
without rows had no sales, or that observed months are complete.

TRIVASC 35MG × QUEZON has June–December 2023 records, while TRIVASC 35MG MR × QUEZON
ends in June 2023. Their overlap and differing release qualifier require
identity/presentation evidence before merging or transferring a unit decision.
No source/master/model/runtime/approval changes. Next analyst/source-owner action:
review that label transition and permissible use of adjusted recent sources;
retain existing company-PHP research within its documented acceptance limits.

### User reporting-group decision — 17 October 2026

Adrian explicitly approved grouping the two TRIVASC labels for the QUEZON
original 2021–2023 reporting review. [Decision and impact boundaries](../outputs/pilot_evidence_step3_20261017/LABEL_GROUP_DECISION.md)
retain the original keys/rows and separate user reporting approval from verified
physical identity, unit and model suitability. This supersedes the lack of user
reporting-group approval in the earlier screen, not its unresolved historical
evidence findings. No live mapping deployed. Next analyst action: combined
monthly reporting view with preserved label contributions and conservation checks.

17 October 2026 grouped-table follow-up: the [combined monthly review](../outputs/pilot_evidence_step3_20261017/GROUPED_MONTHLY_REVIEW.md) now covers 36 observed months, January 2021–December 2023, with 193 rows retained. Seventeen checks reconcile source-label contributions and original quantities. Positive recorded Qty 2,163, adjustment −60, net 2,103. Every grouped month has records; completeness and physical equivalence remain unverified. This is offline reporting preparation, with no model fit or live mapping deployed. Next analyst action: pattern assessment and supported retrospective evaluation design.

17 October 2026 pattern/design follow-up: [TRIVASC observed pattern and retrospective design](../outputs/pilot_evidence_step3_20261017/GROUP_PATTERN_AND_MODEL_PLAN.md) reconciles annual positive recorded quantities and enumerates 44 historical one/three-month cases; six checks pass. No model fitted, seasonality not established, 2023 audit explicitly previously inspected. Physical quantity gates remain open. Next practical independent route: prepare signed, financially eligible grouped-product monthly PHP sales research, retaining coverage limitations and avoiding any claim of verified medicine demand.

## Full 2017–2025 deployment-source verification — 17 October 2026

[Full verification and repair receipt](../outputs/source_verification_20261017/README.md)
reads all nine CSVs in `databricks/medshield_project_csv/medshield_project_csv`
with the existing pure Bronze/Silver functions. The resulting dataset ID matches
current live fact20: 59,039 physical lines accounted for, 37,728 retained rows,
36,848 financially eligible net-sales rows and ₱626,946,741.81. All nine source
hashes, retained-ID digests, per-file quantity/net sums, financial eligibility
and 98 observed monthly aggregates reconcile in 273 checks. Raw bytes unchanged.

A real verification defect was repaired: full-corpus tests used the historical
`data/medshield/dataset_csv` copy instead of deployment inputs. Five yearly hashes
differ. Tests now use the Databricks-folder exports; all 89 tests pass, including
new source-inventory, unknown-month, changed-byte and no-unit-inference guards.
The [shared product queue](../outputs/source_verification_20261017/product-resolution-queue.json)
covers 4,561 labels with conserved source/financial populations and six checks.

None of the nine source layouts provides a separate billed-unit/UOM field. The
reviewed 2020/2024/2025 hashes correctly identify adjusted product allocations;
their presence and financial uses are distinct from verified original physical
demand. Ten months without retained observations remain unknown in 2017–2019.
These are source/evidence limits, not defects repaired by relabelling, zero fill,
automatic alias merging, excluding all signed entries or inventing quantities.
No CSV, controlled master, live mapping, model, schema or server was changed.
Next analyst work uses the shared queue and bounded financial research;
source owners retain historical unit/identity/completeness and adjusted-detail
verification. This full audit does not grant business/model/operational approval.

## Descriptive D9/D10 review preparation and fresh technical checks — 17 October 2026

[Review and executed recheck](../outputs/descriptive_closure_20261017/RESULTS.md) records a prefilled yearly/monthly/product review packet, 22 retained-input/source checks and 13 first-attempt passing browser scenarios. Review form preservation and local evidence links checked. Live graph meaning/geometry, nine chart-integrity cases, Area CSV and live Product filter/export reconciliation pass. This checks implemented scope; historical completeness/physical units and original intended-scope stakeholder decisions remain unresolved. D9/D10 remain open; descriptive stays 8/10. No application/source/master/model or live publication changes. Next source owner reviews D9 evidence; project lead obtains the actual intended-scope walkthrough and decisions for D10.

### Recorded-sales completeness confirmation and unit method — 17 October 2026
Adrian confirms the COO-provided 2017–2025 files are the company's complete recorded-sales dataset and sole sales source of truth. [Attributed source/method record](../outputs/descriptive_closure_20261017/review-decisions.json) now records this confirmation; do not repeat the submission-completeness question. This is user-confirmed submission scope, not an independent audit, a zero-sales interpretation for no-record months, or removal of adjusted-allocation provenance. User authorizes research-supported unit interpretation using presentation references and quantity/price consistency, without claiming historical validation; [method](../outputs/descriptive_closure_20261017/PRODUCT_RESEARCH_METHOD.md). Source Qty unchanged, ambiguous units remain unknown, no automatic tablet conversion. D9's original independent physical-evidence exit and D10's actual intended-scope acceptance remain open; no live mapping/master/model change.

### Prioritized product-unit research batch completed — 17 October 2026

[Per-product research and sources](../outputs/descriptive_closure_20261017/PRIORITY_BATCH_RESEARCH.md)
cover the first 20 exact contribution-priority labels: 11 supported reference-unit
interpretations, four tentative pack interpretations, three adjusted-only
presentation references and two unresolved labels (SPEEDA and MERAZOL 40MG).
Twenty-five external references are recorded with access and historical-linkage
limits; original and adjusted selling-price/Qty profiles remain separate.
All 1,347 retained records reconcile; 20 profile count checks and 100 binding
checks pass, plus separate report-structure/no-conversion review. Nine source
hashes and the controlled master hash are unchanged. No live analytical mapping,
physical-unit conversion, model activation or acceptance decision was made.
D9 research evidence advances; its original historical-unit exit and D10 actual
stakeholder acceptance stay open, with no delivery-score increment. Next analyst
and source owner review candidate subsets, atypical rows and unresolved pack
alternatives before any separately scoped Gold/gateway integration.

### Original-record unit review and Databricks handoff — 17 October 2026

[Reviewed batch decisions](../outputs/descriptive_closure_20261017/UNIT_REVIEW_DECISIONS.md)
combine current exact-label source profiles with the hash-matched company 2026
injectable list; pages 1–2 visually checked and four key brands rechecked against
the original PDF text. Eleven labels gain company presentation leads. MERAZOL
now has a local vial/box-of-one reference, superseding the earlier absence of a
local reference without closing historical-unit ambiguity. Existing tentative,
adjusted-only and unverified historical statuses stay separate.

The reparse accounts for 1,077 original and 270 adjusted records. Of the original
records, 196 have one or more stated review flags: 73 historical backfills, 79
Qty-times-price/gross differences over PHP0.02, 17 missing/nonpositive Qty and
28 positive-Qty records without selling price. Counts overlap; flags are not
confirmed errors or row-exclusion instructions. No prices or quantities were
repaired, no records removed, and nine CSV/master hashes remain unchanged.
Seventy-six review checks pass; prior research checks were not counted as fresh
warehouse validation. D9 and D10 acceptance remain open; no score increment.

[Warehouse update handoff](../outputs/descriptive_closure_20261017/DATABRICKS_UPDATE_HANDOFF.md)
defines affected pipeline branches, reference/annotation versus historical-unit
approval, recovery, version-bound validation and activation. No remote write or
fresh live Databricks check occurred. Last audited fact20 is inherited evidence;
actual current versions must be rediscovered before publication. The old
predecessor-19 category-only descriptor permits neither unit nor new research
annotations. Next warehouse/API implementation is a separate provenance-carrying
descriptive research annotation contract if these interpretations should appear
in the system, with immutable sales/Qty and unverified physical-unit status.

### Automatic current-year sales estimates removed — 17 October 2026

[Implementation and checked scope](../outputs/current_year_estimate_removal_20261017/README.md):
the frontend monthly source series no longer manufactures current-year months;
its current-year annual total exists only with observed months and uses YTD
wording. Unknown gross profit remains null. Custom-range gap annotations cannot
fill current-year periods or extend beyond the last observed period, including
on 2027 rollover. Historical interior gap annotations and separately labelled
stored predictive research remain. No source, master, warehouse or API change.

Six new browser cases pass after correcting lazy-chart timing in two fixtures;
15 existing chart/research regression cases pass against the final runtime.
TypeScript and targeted lint pass. These are isolated-browser checks, not a fresh
live Databricks execution. Existing dev servers remain running; no build/restart
was needed. No score or approval change.

2027 planning must use a separately labelled budget/forecast/scenario. If the
latest recorded cutoff is December 2025, 2027 is leads 13–24 and the retained
1–12-month evaluation does not establish performance there. Do not turn estimated
2026 values into actual sales or relabel 2026 projections as 2027. A longer-lead
forecast needs its own declared target/origin/horizon and comparable temporal
evaluation; physical allocation also requires verified operational inputs.

### 2027 horizon feasibility checked — 17 October 2026

[Executed readiness assessment](../outputs/forecast_2027_readiness_20261017/README.md)
verifies the existing frozen input checksum and validator, and finds 72
contiguous eligible company-PHP months in 2020–2025. For proposed 36-month minimum
training and quarterly origins December 2022 through December 2023, leads 13–24
have 60 cases per complete model across 24 distinct 2024–2025 target months.
Five origins overlap; only two December origins align with calendar-year target
blocks. These are feasibility counts, not forecast errors, fresh live coverage
validation, independent tests or model/publication acceptance.

Next analyst action is registering a separate longer-horizon experiment and
implementing its runner/adapters before any new scoring; existing 12-month
limits and original selections stay intact. Previously available historical
targets make this exploratory. No models fitted, 2027 predictions created,
synthetic 2026 actuals inserted, warehouse outputs changed or score advanced.

### 2027 longer-horizon comparison executed — 17 October 2026

[Registered experiment and decision](../outputs/forecast_2027_experiment_20261017/REVIEW.md)
extend research to calendar leads13–24 on the unchanged frozen company-PHP input.
Eight fixed baseline/ETS/SARIMA recipes completed 40 model-origin fits. Seasonal
naive won the registered first-four-origin MAE comparison and was frozen before
the later-origin fits; no reselection from the diagnostic. Selection MAE
PHP4,487,867.95 / WAPE56.61%; December2023-origin diagnostic targeting2025 MAE
PHP10,328,173.08 / WAPE66.8501629%, mean bias −PHP10,263,987.85. Origin/target overlap
and prior historical inspection prevent independent/untouched-test claims.

The separate unpublished2027 seasonal-baseline projection totals PHP185,396,821.04
and repeats the corresponding observed2025 monthly pattern; it is not a growth
estimate or verified future actuals. No synthetic2026 observations inserted.
Large historical errors/underforecasting support retaining research/scenario
status, not dependable budget/procurement activation. Client tolerance remains
unapproved; no arbitrary numeric acceptance limit introduced.

Twenty-six targeted tests pass; separate Decimal/key/hash recomputation passes
836 checks. Five SARIMA-airline short-history starting-parameter warnings remain
visible; all fits returned complete target predictions. No calibrated intervals
claimed from sparse per-lead support. Original1–12-month guards/selection and
existing research remain unchanged; new adapter/runner is offline and separate.
No live source/master/warehouse/API/UI change, business publication, score or
objective-acceptance increment. Next: review error suitability and intended
decision; assess later released actuals when available rather than repeatedly
tuning these inspected targets. Physical allocation still needs its own inputs.

### D9/D10 closure review refreshed — 17 October 2026

Focus returned to descriptive acceptance, not further forecast tuning. The
[updated existing review packet](../outputs/descriptive_closure_20261017/START_HERE.md)
now presents the exact gap between original D9 independent historical evidence
and the authorized research-supported interpretation, plus a concrete bounded
reporting proposal for real stakeholder review. No proposal or amended scope is
recorded as accepted. The already-confirmed complete COO-provided recorded-sales
submission is retained without another completeness question.

One authenticated live end-to-end scenario passed in47.4 seconds on fact20:
Overview2017–2025 financials, API summary/margin,98 observed/10 unknown months,
product category partitions and full category CSVs, and transaction search.
[Bound receipt](../outputs/descriptive_closure_20261017/closure-recheck.json)
adds17 CSV/source/status checks and artifact/test/runtime hashes. This is gateway/
UI/export validation, not a separate uncached warehouse SQL capture or the entire
original geography/frequency/failure-state scope. Earlier Area evidence is
inherited. No application/source/master/warehouse/server change.

The existing decision record now links actual technical demonstration and
product research evidence; reviewer/date and business/academic approval fields
are preserved and remain unset. D9/D10 status remains pending and descriptive
stays8/10. Next project lead conducts the concrete walkthrough with source,
designated business/publication and adviser owners. Obtain evidence meeting the
original requirement or an actual reviewed scope amendment; never redefine a
checkpoint silently or substitute technical tests for their decisions.

## SO2 recorded-sales start — 25 October 2026

Adrian retains all original objectives and clarifies Qty as recorded counts of sales, with the processed CSVs as source of truth. The [SO2 packet](../outputs/so2_start_20261025/README.md) and [fresh findings](../outputs/so2_start_20261025/FINDINGS.md) provide read-only, pinned current-Gold 2017–2025 product/Area priorities, deterministic ABC, recorded Qty provenance, eligible annual revenue growth and pilot monthly aggregates. Exact source identity/counts/results remain in that packet, not a changed completion score. Local master approval readiness is not a prerequisite for useful recorded-sales reporting; physical-unit compatibility and account identities remain distinct claims.

TypeScript compilation, Decimal control reconciliation, ABC boundary cases, a second PowerShell recomputation of all product classes/net revenues, and local links passed. No source/master/warehouse write, classifier fit, module change or objective acceptance. The same agent performed the checks; no independent reviewer is claimed. Analyst next freezes the held-out-product XGBoost design and inventories supported features; source owners resolve genuine alias/account links and stocked-period evidence for slow movers. Full SO2/AC-O2 remains open; all original objectives remain retained.

## SO2 2026 scope correction — 25 October 2026

Adrian confirms the already-available 2026 data must be included in current SO2 work. The [2026-inclusive SO2 update](../outputs/so2_2026_update_20261025/README.md) supersedes the earlier packet's 2025 cutoff for the working analysis: pinned Gold readback includes observed Jan–Sep 2026, separately ranked from full-history priorities, with matched-month 2025 comparisons. The prior evidence remains preserved at its actual scope; manuscript study-period text was not amended. Exact identities, results and limitations are in the new packet. Read-only release stability, Decimal aggregate controls, a second-language revenue recomputation, links and script compilation passed. No model fit, source/warehouse write, physical-unit/account approval or objective acceptance. Next analyst uses this 2026-inclusive scope in the retained classifier protocol and preserves temporal/product holdout integrity. Prior role/analytics/database/coding/testing/stack guidance was reused unchanged for this scoped correction.

## Unclassified-product research review — 25 October 2026

The [offline review](../outputs/product_classification_20261025/README.md) covers all 4,110 previously unclassified/unmatched source labels (28,143 records) in the retained 2017–September 2026 extract. It proposes 132 medicine labels/5,936 records using product evidence, separates five food-supplement labels/500 records, and explicitly marks 1,373 labels/14,560 records as description-only possible medicines. Remaining supply/equipment/general-merchandise suggestions and unresolved products/services/mixed lines are itemized with evidence strength. These proposals are not canonical category approvals; not all labels have individually verified web matches. New food-supplement reporting retains an explicit subtype without changing the category schema.

Eight boundary tests, exact affected-key and per-key signed-financial reconciliation, full-source 41,071-record control, unchanged input/master hashes, workbook formula/filter checks and visual review passed. No fresh Databricks query, runtime/master/warehouse write, SKU/unit approval, disease mapping or model activation. Direct FDA access and pharmacy bulk-feed access were limited; indexed regulator records, firsthand product listings and explicitly dated retained evidence support only the stated categories. Research can run offline; dashboard publication still requires the documented reviewed Databricks release. Next analyst/source owner resolves the specific evidence gaps before the catalog reviewer accepts changes and a publication is prepared.

## Pharmaceutical-context classification research continued — 25 October 2026

Adrian clarifies pharmaceutical-supplier context and requests continued research. The [updated review](../outputs/product_classification_20261025/README.md) now has 240 medicine-category proposals covering 10,051 previously unresolved records, up by 108 labels/4,115 records from the retained first pass. Supplements are health-related and have a separate offline food_supplement category rather than a general nonmedical parent; deployed schema is unchanged. Supply proposals use explicitly labelled product-type/context evidence for appropriate masks, gloves and clinical consumables. The remaining exact-type/brand uncertainties are preserved rather than treated as unrelated to healthcare. Original first-pass workbook/source summary is retained in round1/.

Twelve boundary tests and independent exact-key, original/adjusted counts, signed financial/control, input immutability and XLSX formula/filter/pane checks passed; both worksheets/evidence columns were visually reviewed. All 28,143 affected and 41,071 overall source records reconcile. No fresh Databricks query, canonical master, runtime, warehouse, model or physical-unit change. Source register distinguishes regulator, pharmacy, supplier, secondary reference, inherited evidence and description-only support. Next analyst/source owner continues unresolved brand research using the packet; catalog acceptance/publication remains separate. Prior Data Analyst analytics/database/coding/testing/stack and spreadsheet guidance reused within the same scope.

## Proposed reporting-group research screen delivered — 25 October 2026

The [reporting-group review](../outputs/product_classification_20261025/README.md) now systematically screens all 4,110 affected labels/28,143 records against retained source rules, exact leading-brand directory matches and explicit contextual product types. Medicine proposals cover 1,093 labels/17,019 records; 646 labels/4,520 records remain description-only possible medicines. Vitamins/nutrition, separately identified food supplements, supplies/instruments/laboratory consumables, equipment, hygiene, personal care and general merchandise remain distinct. Exact unidentified/health-type cases cover 1,430 labels/2,830 records; service/mixed lines remain separately pending. Evidence varies from primary records to secondary directories and archival mirrors; these are reporting proposals, not universal FDA confirmation or approved SKU identities. Round2 remains preserved alongside round1. The packet owns detailed counts, sources, pending-evidence register and hashes.

Fourteen boundary tests, exact affected-key coverage, independent per-key signed finance and original/adjusted counts, full-source controls and exported workbook totals/filter/panes/error checks passed. Both sheets/evidence columns were visually reviewed. No fresh warehouse query, canonical master/runtime/warehouse write, disease/unit mapping, model or category approval. This screen does not authenticate adjusted or restricted contract-derived records. Offline research needs no running warehouse; reviewed dashboard publication still uses Databricks. Next catalog/source owner provides permitted exact product references for remaining cases, catalog reviewer accepts supported categories, and engineering prepares a separately versioned publication. Data Analyst analytics/database/coding/testing/stack, product-review and spreadsheet guidance informed the work. Unrelated running services and working-tree changes were preserved.

## Exact-product research and corrected-source alignment — 25 October 2026

The [continued classification review](../outputs/product_classification_20261025/README.md) integrates 175 additional retained category rules from three completed supporting batches and parent research, with conflicts resolved and a weak marketplace-index proposal rejected. 438 labels have an improved/changed group or selected evidence. Afforvit/Anifer/Zincavit have medicinal evidence; food-supplement, broad nutrition, oral-care/hygiene, device/supply and personal-care families remain distinct. Same-name Phytocare and unit/form discrepancies stay explicit. Workbook evidence level and identification scope distinguish primary, foreign official, secondary, archival, trademark, trade-data and literal-type support. Category proposals remain separate from SKU/unit/FDA-current-status/business acceptance. Supplemental delegated research/audit attempts did not complete and are not claimed as checks.

The current original-itemized correction supersedes earlier record counts. Applying its existing exact-key exclusion ledger offline removes 393 rows from this affected review, leaving 27,750 current records while preserving all 4,110 research labels and prior counts/finance. Current medicine proposals cover 20,074 records; 1,331 remain description-only possible medicines and 2,048 exact-type/unidentified records remain open. Prior same-population medicine proposals increased from 17,019 to 20,310 before correction. Full offline correction reconciliation accounts for all 911 exclusions, 40,160 retained itemized records and the existing financial controls; available earlier live top-20 product readbacks match before/after. Exact identities/hashes, limitations and detailed totals remain in the packet.

Nineteen boundary tests, independent exact-key/prior provenance/signed-finance controls, correction conservation, source/method hashes and exported XLSX group/evidence/prior/current totals/filter/panes/error checks passed. Both worksheets, source/limitation and evidence/current-count columns were visually reviewed. No fresh warehouse query or master/runtime/warehouse/model/unit/category-approval change by this classification work. The separate published source correction remains authoritative; no excluded row or restricted contract is authenticated by a category match. Next source/catalog owner supplies permitted exact references for residual cases; catalog reviewer considers supported category proposals before engineering prepares versioned publication. Data Analyst analytics/database/coding/testing/stack, product-review, project-memory and spreadsheet guidance informed this continuation. Earlier round3 snapshot and other project handoffs remain preserved.
