# Historical model benchmark and error review — 5 November 2026

Accountable role is Data Analyst, with QA and documentation self-review. This is the current historical-only comparison requested by the user.

## What was completed

Recomputed all 551 retained score rows from the existing predictions: 432 PHP, 105 ABC and 14 ampoule summaries. 375 rows have complete nonempty cases; 176 remain unavailable/incomplete/empty. No model was fitted and no new prediction was generated. ABC cohort rows overlap the all-label group, so score rows and cohort totals must not be added as independent samples.

[All-model table](benchmark.csv) · [Reference summary](reference-summary.csv) · [Error cases](error-cases.csv) · [Concentration](error-concentration.csv) · [ABC A-label misses](abc-misses.csv) · [Decisions and identities](decision-summary.json)

## Fixed historical reference table

The comparator column is the strongest transparent baseline or incumbent on the existing development cases under the latest registered comparison. The original frozen research choice is shown separately. Neither descriptive ranking nor this report changes that original choice or grants publication. The three WAPE columns use 19, 7 and 4 cases per lead. All these outcomes had already been inspected.

| Recorded target | Lead | Fixed comparison reference | Original frozen research choice | Development WAPE | Audit WAPE | Inspected extension WAPE |
|---|---:|---|---|---:|---:|---:|
| company_PHP | 1 | mean_6 | mean_6 | 71.66% | 58.23% | 56.53% |
| company_PHP | 3 | mean_3 | seasonal_naive | 68.41% | 45.46% | 36.41% |
| company_PHP | 6 | mean_6 | seasonal_naive | 96.55% | 58.16% | 56.79% |
| CALABARZON_PHP | 1 | mean_6 | mean_6 | 22.19% | 17.40% | 26.14% |
| CALABARZON_PHP | 3 | mean_6 | mean_6 | 21.43% | 7.30% | 58.56% |
| CALABARZON_PHP | 6 | mean_3 | ridge_direct_a10 | 20.98% | 18.82% | 58.51% |

The original choice at company leads 3/6 is seasonal naive; the newer comparison uses mean3/mean6 as stronger transparent comparators. The original CALABARZON lead-6 choice is ridge_direct_a10; the newer comparison uses mean3. The detailed CSV retains both sets of scores.

## Lowest development error versus bias

These are descriptive rankings across complete cases, not a new model selection. The frozen development guard and original choices remain unchanged.

| Target | Lead | Lowest inspected development MAE model | Its development WAPE | Its normalized bias |
|---|---:|---|---:|---:|
| company_PHP | 1 | mean_6 | 71.66% | +2.83% |
| company_PHP | 3 | mean_3 | 68.41% | +26.51% |
| company_PHP | 6 | ets_none | 92.53% | +66.82% |
| CALABARZON_PHP | 1 | hist_gbdt_direct | 20.23% | -8.28% |
| CALABARZON_PHP | 3 | mean_6 | 21.43% | +2.74% |
| CALABARZON_PHP | 6 | sarima_ar_seasonal | 20.74% | -12.32% |

Error is prediction minus actual, so negative bias means underforecasting. Lower WAPE alone is insufficient when bias, gain or completeness rules fail. All 12 new PHP candidate checks and both new ABC candidate checks retain their rejected outcomes. Prophet recipes retain their frozen unavailable reasons and receive no numerical rank.

## Confirmed ampoule pilot

| Lead | Lowest observed MAE method | MAE in ampoules | Cases |
|---:|---|---:|---:|
| 1 | seasonal_naive_12 | 13.17 | 6 |
| 3 | seasonal_naive_12 | 9.75 | 4 |

This is the user-confirmed BUPIRIGHT/HOSPITAL scope. Small inspected pilot cohorts support a comparison, with no selected operational method. Mean6 is only the fixed pairing comparator in the full table.

## ABC consequences

| Stage | Prior-year comparator accuracy | A detected / actual A | A missed |
|---|---:|---:|---:|
| development_validation | 60.24% | 6/11 | 5 |
| retrospective_test_2025 | 60.71% | 8/19 | 11 |
| partial_2026_extension | 67.62% | 4/25 | 21 |

The partial-2026 prior-year comparator and XGBoost depth-2/depth-3 classifiers have identical confusion matrices. The three-year logistic candidate catches one extra A label there, while lowering overall accuracy and failing its development guard. Descriptive ABC remains a separate calculation of observed positive financial contribution. Predicted classes and financial contribution do not establish clinical priority.

## Where the fixed-reference errors concentrate

The following combines the already-inspected windows only to locate errors. It is not a new assessment or a reason to delete difficult months. The source ledger preserves each stage, target and origin.

| Target | Lead | Underforecast cases / all cases | Top-five share of absolute error | Largest-error target months |
|---|---:|---:|---:|---|
| company_PHP | 1 | 13/30 | 42.19% | 2026-04, 2026-02, 2023-02, 2023-05, 2025-06 |
| company_PHP | 3 | 15/30 | 46.63% | 2026-04, 2025-06, 2025-09, 2023-05, 2023-10 |
| company_PHP | 6 | 17/30 | 48.39% | 2026-09, 2026-07, 2025-09, 2025-06, 2023-12 |
| CALABARZON_PHP | 1 | 13/30 | 42.52% | 2025-01, 2023-05, 2023-10, 2023-04, 2024-03 |
| CALABARZON_PHP | 3 | 15/30 | 55.86% | 2026-06, 2023-10, 2023-05, 2023-04, 2024-09 |
| CALABARZON_PHP | 6 | 10/30 | 53.90% | 2026-06, 2023-10, 2024-07, 2024-09, 2026-09 |

These are observed financial misses, not established disease, stockout, order or tender causes. Source-linked events with actual availability dates would be needed for those explanations. Keep returns, negative adjustments and missing-history boundaries intact.

## What the benchmark does not score

- MIMAROPA/Bicol financial forecasts retain the existing incomplete-history exclusion.
- Real external-signal models retain timing/mapping/join gates; synthetic method fixtures do not supply real accuracy.
- STL is retrospective decomposition, with source/component and eligible-window checks rather than forecast accuracy.
- Observed ABC, MCDA and procurement scenarios retain calculation, sensitivity and feasibility evidence. Real inventory/expiry/turnover outcomes are not measured here.

## Reproducibility and next action

The plan fixes scope and tolerances. Source/version and policy identities, registered input hashes, exact cases, original choices and inherited decisions are retained in the JSON records. Forecast metrics use only complete same-case groups for ranking. ABC ranks use macro-F1 within the same stage/cohort. Pilot ranks use MAE within each lead. Paired wins/losses count lower/higher absolute error for numeric forecasts and correct/incorrect decisions for ABC; ties include cases where both ABC predictions are wrong.

A separate Decimal/Fraction verification checks these outputs against saved cases and guards. [Verification](verification.json) records actual results and limitations. Reproduce in a fresh sibling folder under outputs with this review.py and plan.json, then run review.py followed by verify.py from the complete packet. Existing output files are never overwritten.

Model owner uses the fixed-reference comparison and error diagnosis for the current proposed study. The guide and Current State link this report; main manuscript and client review remain deferred. Source/operations/model owners retain identity, completeness, operational and publication gates. Future outcome validation remains separate future work; no future accuracy improvement is claimed.

Applied repository analytics-frameworks (same cases, units, bias, inspected-outcome labels), database-standards (source hashes and grain), coding/testing standards (small offline review, independent arithmetic and edge cases), technology-stack (offline-only boundary) and documentation-standards (dated evidence and owners).
