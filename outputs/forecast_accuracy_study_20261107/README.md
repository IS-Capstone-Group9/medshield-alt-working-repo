# Forecast accuracy study: company PHP, one month ahead (7 November 2026)

**Accountable role:** Data Analyst. **Skills applied:** analytics-frameworks, database-standards, business-analysis-frameworks, security-standards.
**Evidence class:** offline retrospective development research. This is not a business approval, does not support a procurement decision, and grants no model activation or publication.

## Verdict

**15% WAPE-reduction goal: not yet verifiable.** Reasons:

- **No untouched cases.** All 57 retrospective cases were inspected earlier, in PD0–PD3 and the October studies, so none are untouched.
- **Both challengers failed in development.** The two registered sales-only challengers also failed on these development cases: neither reduces WAPE against `mean_6`.
- **No new information is available.** No input that would add information at issue time (orders, tenders, approved external mappings) passes readiness.

## Target and lead semantics

| Item | Value |
|---|---|
| Target | Company monthly recorded eligible itemized net sales in PHP, contracts excluded. Scope `original_itemized_sales_contracts_excluded`. |
| Cases | 57 targets, 2022-01 to 2026-09. Expanding origin with at least 24 months of history. Source months 2020-01 to 2026-09 are contiguous. |
| Lead | Source-relative lead 1. The last observable month is the origin, and the target is origin + 1. |
| Issue month | The month after the origin. At issue, the calendar lead from the issue month to the target is 0 months: the forecast is made during the target month, once the prior month has closed. |
| Prospective protocol | Under `company_php_forward_20261031/protocol.json`, calendar leads 1/3/6 equal source leads 2/4/7, so the prospective target differs from this retrospective case set. See `case_ledger.json`. |

## Source inventory (live, read-only, 7 November 2026)

| Source | Object (catalog `workspace`) | Version / identity | Range | Grain / units | Readiness |
|---|---|---|---|---|---|
| Sales (pinned) | `medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates` | Delta v0 (CTAS 2026-10-26). v1–v3 are metadata only. `dataset_id e87cae21…ff10`, policy `original_source_layers_v1_candidate_only` | 2017-01 to 2026-09. 107 source months; 10 calendar months absent and kept unknown | Line × delivery date, PHP | Reconciled: 39,286 eligible rows, ₱638,015,351.53 |
| PAGASA | `medshield_gold.external_restart_pagasa_monthly_candidate` | `PAGASA_2017_2024`, dataset `7f0e35b6…1df2`, `PASS_CANDIDATE_ONLY` | 2017-01 to 2024-12 | Station × month, mm / °C | **Blocked.** All mappings `needs_review`, `join_ready=false`. No same-province station for Camarines Sur, Laguna or Marinduque. No data after 2024, so 2025–26 targets aren't covered. |
| DOH | `medshield_silver.external_restart_doh_monthly_candidate` | `DOH_2018_2026_EXTRACTED_20260914` | 2017-01 to 2026-09, 7 territories | Territory × disease × month, cases | **Blocked.** `EXTERNAL_MAPPING_PENDING`. Single extraction on 14 Sep 2026, with no publication-date vintage, so what was known at issue time can't be shown. |
| NASA POWER | `medshield_silver.weather_nasa_power_monthly_candidate` | provider `nasa_power`, fetched 2026-09-17 | 2021-01 to 2025-12, 9 territories | Territory × month (reanalysis **proxy**) | **Blocked.** No 2026 coverage, no vintage, territory mapping unapproved. |
| Orders / tenders | none | — | — | — | **Absent.** No order, tender or PO object in `information_schema`. |
| External input join | `medshield_gold.sales_restart_external_input_candidate` | — | — | — | 0 rows |

Raw aggregate query results are in `live_monthly.json`, `live_docs.json`, `live_mapping.json`, `live_external.json` and `live_publication.json`. They hold aggregates only, with no records, SQL text or credentials.

## Baseline reconciliation (`baseline_and_diagnosis.json`)

- **Live check:** a live monthly query on v0 gives 107 months, 39,286 eligible rows and ₱638,015,351.53. This matches the 7 November audit and the seed reconciliation.
- **Series check:** the frozen company series in `improvement_step4_20261106/inputs.json` and the live monthly net differ by at most ₱0.00 across all 81 months.
- **mean_6 reproduction:** recomputed on the original 57 cases, it gives WAPE **49.6729%**, MAE ₱3,335,079.76 and normalized bias −10.76%. This exactly matches PD0 (assertion at 1e-8).

Simple benchmarks on the identical 57 cases:

| Model | WAPE | Normalized bias |
|---|---|---|
| **mean_6 (frozen reference)** | **49.67%** | −10.76% |
| mean_3 | 49.73% | −8.29% |
| last_value | 66.02% | −5.78% |
| seasonal_naive_12 | 68.55% | −22.58% |

## Why the forecasts miss (diagnosis)

- **Misses are diffuse.** The top 5 cases carry 27.9% of absolute error and the top 10 carry 48.1%.
- **Recent underforecasting.** 2025–26 targets (21 cases) carry 50.2% of error, with bias −26.6% (2025) and −27.7% (2026). The level rose, but 2025–26 holds about half of stated sales because of coverage changes. The audit says this is not comparable growth, so it should not be read as a forecastable trend.
- **June–September.** These months carry 41.0% of error, all underforecast. But a history-only seasonal index adds nothing (C1 below).
- **Ruled out:**
  - Large documents: correlation between absolute error and top-3 document share is −0.19.
  - Returns: 8 months, 13.8% of error, small amounts.
  - Persistent level lag: lag-1 error autocorrelation is −0.07.
- **Channel mix:** GOVERNMENT and HOSPITAL dominate the missed months. Area is a sales channel, not delivery geography.
- **Interpretation:** the remaining error behaves like lumpy institutional purchase timing, which sales history can't predict. This points to dated order or tender information.

## Experiment ledger

| ID | Hypothesis | Status | Result (57 development cases) |
|---|---|---|---|
| E0 | Reproduce mean_6 | done | Exact match |
| E1 | Choose reference among simple benchmarks | done | mean_6 frozen |
| G1 | Orders / tenders as a lead signal | **gated** | No order archive exists |
| G2 | PAGASA rainfall feature | **gated** | Mappings unapproved; no 2025–26 data |
| G3 | DOH disease feature | **gated** | Mapping pending; no issue-time vintage |
| G4 | NASA POWER proxy | **gated** | No 2026 data; proxy; no vintage |
| C1 | mean_6 × shrunk history-only month-of-year index (Jun–Sep cluster) | registered, run once | WAPE 49.75% vs 49.67%. Reduction −0.16%. Bias −9.98%. Paired 95% interval for the WAPE difference [−2.27, +4.84] pp. **Fail** |
| C2 | mean_6 × damped mean_3/mean_12 level adjustment (2025 shift) | registered, run once | WAPE 49.89%. Reduction −0.43%. Bias −12.27%. Interval [−1.60, +1.12] pp. **Fail** |

- **Registration:** `registration.json` (SHA-256 `fae8699e…6afa`) was frozen before fitting.
- **Tuning:** a grid of w ∈ {0, .25, .5, .75, 1}, selected per origin by inner rolling MAE over prior origins only.
- **Bootstrap:** `block_bootstrap_diff`, 4000 draws, block 3, seed 20261106.
- **Subgroups:**
  - June–September (n=20): C1 45.36% vs reference 45.07%.
  - Top-quartile value (n=14): C1 42.02% vs 42.60%.
  - 2025–26 (n=21): C1 40.50% vs 41.74%.
  
  These are small and not significant, so they don't justify a prospective registration.

## Checks

- Independent stdlib recheck (`python -I independent_recheck.py`, log in `independent-check.log`): `ALL_CHECKS_PASS`. Specifically:
  - WAPE and bias match `results.json` to 1e-9.
  - origin < target in every case.
  - 57 unique targets.
  - Denominator ₱382,702,459.53, nonzero.
- **No external join was performed,** so join cardinality doesn't apply. The sales reconciliation passed (above).
- **Absent months:** none inside the 2020-01 to 2026-09 window. Of the 10 absent source months, the last precedes 2020-01, so absent months are never imputed as zeros.
- **Unverified:**
  - There is no prospective outcome yet. The November 2026 window is unissued.
  - The all-recorded and contracts-included scopes were not re-run here. They are inherited from PD0: −27.7% to −0.5% bias, WAPE 49.7% to 53.3%.

## Other forecast models (inventory for later prioritization; separate tracks)

| Track | Evidence | Status |
|---|---|---|
| Company PHP leads 3/6 (mean_6) | `improvement_step4_20261106/results.json` | WAPE 53.67% (n=55), 63.20% (n=52). Control only |
| Area totals (BATANGAS, QUEZON) | same, plus `PREREGISTRATION.md` | PD2 failed. PD3 is a narrow retrospective pass |
| WP4 21-model tournament | `docs/chapters/MedShield_Chapters_1_to_5_Complete_Input_Guide_20261030.md` | Development only; no accepted model |
| Prediction intervals | `docs/PREDICTIVE_OPERATIONS.md` (2 Nov) | Interval candidate failed |
| ABC classification | `abc_accuracy_evidence.py`, `docs/PREDICTIVE_OPERATIONS.md` | Learner shows no gain over the rank policy |
| Verified-unit forecasts | `docs/PREDICTIVE_OPERATIONS.md` | Seasonal naive beats the fixed median. Units are unverified, with no physical-quantity fact |
| Release pointer | `docs/OBJECTIVE_EVIDENCE_REGISTER.md` | `model_release_pointer` empty. No model accepted |

## Open gates, missing evidence and owners

| Gate | Missing evidence | Who can provide it |
|---|---|---|
| Orders / tenders (highest priority) | A dated order or tender archive: order date, expected delivery month, PHP value in the same itemized scope, cancellation and reschedule records, and a link to the `dr_number` or sales line. Fields are listed in `docs/PREDICTIVE_OPERATIONS.md` L33–41. | Client (sales or operations) via the source steward |
| PAGASA | Approved station-to-territory mappings, 2025–26 data, and publication-lag evidence | Source steward plus Adrian (mapping review) |
| DOH | Approved territory mapping and a publication-date vintage per month | Source steward |
| NASA POWER | 2026 data and the fetch vintage per issue; keep it labeled as a proxy | Data engineer (Adrian) |
| Untouched outcomes | Prospective issues from 1–3 Dec 2026 onward under the existing preflight (operator-verified snapshot per issue) | Model owner / operator (Adrian) |

**Recommended next action:** don't register C1 or C2 prospectively, since neither showed any development gain. Keep running the existing forward protocol from the December window. Request the order archive. Once it exists, register a single order-informed challenger against frozen `mean_6`, using the same cases and the predeclared thresholds: at least 15% relative WAPE reduction, absolute normalized bias of 5% or less, paired 95% upper bound below 0, and at least 12 matured cases.

## Reproduce

```bash
# Live read-only inventory (from backend/, uses backend/.env; allows only SELECT / DESCRIBE HISTORY / SHOW)
npx tsx ../outputs/forecast_accuracy_study_20261107/inventory.ts "<read-only statement>"
# Offline, repo root
python -B -X utf8 -m outputs.forecast_accuracy_study_20261107.diagnose
python -B -X utf8 -m outputs.forecast_accuracy_study_20261107.challengers   # refuses to rerun once results.json exists
cd outputs/forecast_accuracy_study_20261107 && python -I independent_recheck.py
```
