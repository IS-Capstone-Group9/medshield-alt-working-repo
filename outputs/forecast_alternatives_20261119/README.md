# Forecast alternatives A and B — results (19 November 2026)

Rules: docstring of [run.py](run.py), SHA-256 `a0464609959e…`, committed in [PREREGISTRATION.md](PREREGISTRATION.md) before the single
execution. Retrospective; test months 2024-01 to 2026-09 (A) and quarters 2024Q1 to 2026Q3 (B).

## Summary
| Method | Result |
|---|---|
| A. Bottom-up routine forecast (families' chance of selling × typical value) | **Failed**: 34.6% WAPE vs 32.7% for mean_6; bias -28.6% |
| B. Quarterly forecast with 80% range, routine sales | **Passed** (range rule): coverage 72.7% of 11 quarters; width 91% of forecast |
| B. Quarterly forecast with 80% range, total sales | **Passed** (range rule): coverage 72.7%; width 137% of forecast |

## A. Bottom-up from the top-family prediction
The P5 chance of selling ranks families well (AUC 0.87), but multiplying it by each family's typical routine value did not
beat the company 6-month mean (test WAPE 34.6% vs 32.7%; bootstrap interval of the error
difference ₱-0.02M to ₱+0.14M per month). It under-forecast more (-28.6%), because new
families that start selling are invisible to it. P5 stays a product-level list, not a sales forecast.

## B. Quarterly forecast with a range
| Target | Quarterly WAPE | Monthly WAPE, same period | Quarterly bias | 80% range coverage | Mean range width |
|---|---|---|---|---|---|
| Total | 35.8% | 41.8% | -30.7% | 72.7% | 137% |
| Routine | 32.0% | 32.7% | -24.0% | 72.7% | 91% |

Routine sales by quarter (test):

| Quarter | Actual | Forecast | 80% range | Inside range |
|---|---|---|---|---|
| 2024Q1 | ₱5.3M | ₱5.4M | ₱2.7M – ₱8.2M | yes |
| 2024Q2 | ₱5.7M | ₱4.9M | ₱2.5M – ₱7.2M | yes |
| 2024Q3 | ₱6.5M | ₱5.5M | ₱3.0M – ₱8.0M | yes |
| 2024Q4 | ₱4.3M | ₱6.1M | ₱3.4M – ₱8.8M | yes |
| 2025Q1 | ₱8.3M | ₱5.4M | ₱3.1M – ₱7.7M | **no** |
| 2025Q2 | ₱8.7M | ₱6.3M | ₱3.8M – ₱9.6M | yes |
| 2025Q3 | ₱14.1M | ₱8.5M | ₱5.3M – ₱12.9M | **no** |
| 2025Q4 | ₱14.0M | ₱11.4M | ₱7.3M – ₱18.0M | yes |
| 2026Q1 | ₱11.1M | ₱14.1M | ₱9.3M – ₱22.0M | yes |
| 2026Q2 | ₱15.2M | ₱12.6M | ₱8.5M – ₱19.5M | yes |
| 2026Q3 | ₱29.5M | ₱13.2M | ₱9.2M – ₱20.3M | **no** |

The ranges are honest (they cover about the promised share of quarters) but wide, and they passed narrowly (8 of 11). Aggregating
to quarters reduced error only a little, because the forecast trails MedShield's 2024–2026 growth (bias −24% to −31%).
Usable for budgeting as "planning ranges", not as precise quarterly targets.

## PhilGEPS (public tender data) — availability check
PhilGEPS's open-data portal (open.philgeps.gov.ph) states that award data is shared as JSON, CSV or XML **through the PhilGEPS
API**, which requires a registered account; the public pages show only aggregate analytics. Obtaining Quezon award notices
therefore needs an API registration or an FOI request by the team. Not attempted: no account was created and no login was used.
