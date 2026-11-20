# Local historical data and model validation — 5 November 2026

User direction: keep deployment local and continue data/model validation. Primary Data Analyst; preceding Compose phase owned by DevOps. No future outcomes, new fits, model-selection changes or publication approval.

**29,876 checks passed**: all 551 historical score rows independently recomputed, 444 fresh served groups matched, 720 origin-local transparent baseline predictions and 3,960 origin-only seasonal scales checked. Fraction-based class checks use 1e-12; numerical forecasts use max(1e-7 absolute, 1e-12 relative); financial source conservation uses exact micros. Five hand-solvable empty/zero/negative/class probes are included.

Scope: original itemized sales, contracts excluded; company coverage is incomplete/unknown. Source-label classification does not establish physical SKU identity.

## Source findings

| Check | Observed result | Interpretation |
|---|---|---|
| Source identity | 40,171 unique record IDs; zero duplicate/missing IDs | Ingestion identity holds; this does not approve business SKU identity |
| Eligible signed net | ₱638,015,351.53 reconciled exactly to the independent area contract | Same eligible population; 885 rows have no eligible net measure |
| Coverage | 107 observed of 117 calendar months, January 2017–September 2026 | Ten absent months, all before 2020; unavailable, not zero |
| Negative eligible net | 432 records, total −₱1,622,699.58 | Preserved signed adjustments, not automatically erroneous outliers |
| Source review | 3,343 unreviewed-source records | Review queue prepared; no review approval inferred |
| General product identity | 5,693 source-label keys; canonical SKU/unit/pack fields absent across the general catalog | Source-label keys are not approved physical SKUs |

The confirmed BUPIRIGHT/HOSPITAL ampoule study remains a separately evidenced two-label scope. Global absent unit fields do not invalidate that narrow confirmation or extend it to other products. Missing months: 2017-05, 2017-06, 2017-07, 2017-08, 2017-10, 2018-01, 2018-02, 2019-10, 2019-11, 2019-12.

## Frozen PHP research choices

WAPE is error as a percentage of total absolute actuals, not percent correct. These inspected historical windows do not establish future accuracy. No chosen model or original gate changed.

| Scope | Lead | Frozen research choice | Development WAPE (n) | Audit WAPE (n) | Inspected extension WAPE (n) |
|---|---:|---|---|---|---|
| Company PHP | 1 | mean_6 | 71.66% (19) | 58.23% (7) | 56.53% (4) |
| Company PHP | 3 | seasonal_naive | 103.15% (19) | 63.97% (7) | 48.81% (4) |
| Company PHP | 6 | seasonal_naive | 101.46% (19) | 68.92% (7) | 53.22% (4) |
| CALABARZON PHP | 1 | mean_6 | 22.19% (19) | 17.40% (7) | 26.14% (4) |
| CALABARZON PHP | 3 | mean_6 | 21.43% (19) | 7.30% (7) | 58.56% (4) |
| CALABARZON PHP | 6 | ridge_direct_a10 | 21.93% (19) | 20.87% (7) | 63.37% (4) |

MIMAROPA/Bicol remain excluded from these trained regional comparisons where history is ineligible. This does not remove their available descriptive histories.

## ABC classifier evidence

| Window | Model | Labels | Accuracy | Macro-F1 | A labels detected / actual |
|---|---|---:|---:|---:|---|
| development_validation | prior_abc | 83 | 60.24% | 0.537 | 6/11 |
| retrospective_test_2025 | prior_abc | 140 | 60.71% | 0.438 | 8/19 |
| partial_2026_extension | prior_abc | 210 | 67.62% | 0.366 | 4/25 |

Overall label accuracy must not hide missed A labels. No calibrated probability or standalone priority-review approval follows.

## Confirmed ampoule baseline comparison

| Method | Lead | Historical cases | MAE (ampoules) |
|---|---:|---:|---:|
| last_value | 1 | 6 | 21.67 |
| mean_3 | 1 | 6 | 16.67 |
| mean_6 | 1 | 6 | 15.56 |
| seasonal_naive_12 | 1 | 6 | 13.17 |
| last_value | 3 | 4 | 17.50 |
| mean_3 | 3 | 4 | 13.33 |
| mean_6 | 3 | 4 | 10.42 |
| seasonal_naive_12 | 3 | 4 | 9.75 |

No operational unit method is selected. Six/four cases support an inspected comparison only.

## Records and next actions

[All 551 score rows](validated-model-summary.csv) retain empty/incomplete cohorts; `cohort` is explicit. Classification accuracy/macro-F1/A-recall are fractions (0–1) in CSV; WAPE/normalized bias are percentages; MAE/RMSE/bias use the row’s target unit. `validation_basis` distinguishes fresh API agreement from retained offline-only candidate scores. Historical benchmark had 375 complete nonempty score rows; unavailable/empty groups are retained, not made into successes.

[Source review queue](source-review-queue.csv) groups pending counts by recorded area label/year; it does not assign geographic or business approval. Data steward/source owner reviews those records and confirms whether absent periods mean missing submissions or no transactions. Catalog owner supplies source-linked SKU/pack decisions. Model owner retains frozen choices and registers any further development-only experiment before running it. Previously inspected audit/extension cannot be renamed untouched tests.

Capture notes: fresh catalog, area and company inputs succeeded; the initial regional request used a wrong route and returned 404. That harness mistake is retained in `capture.json`; the corrected documented `/api/sales/regional-php-research` and ABC/unit reads succeeded in `capture-remaining.json`. The same immutable image/source pins were used; no successful source was substituted with a local runtime fallback. Raw catalog records are not retained by this packet, only aggregate profile/hash. Model research snapshots are local validation inputs, never dashboard fallback.

Evidence: `verification.json`, `catalog-profile.json`, source captures, `review.py`, both capture receipts and scripts. Source/case checksums are retained. No new predictions, operational activation, actual client acceptance, procurement or remote deployment. Analytical and database/lineage skills applied; testing/security guidance reused, self-review.

STL remains retrospective decomposition with its earlier source/component evidence; planning scenarios retain calculation/feasibility evidence rather than measured inventory outcomes. Neither is forecast percent accuracy in this table.
