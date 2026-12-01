# Forecast by business category — October and Q4 2026

30 November 2026 · Gold v2 (corrected categories, decisions 064–065) · decision 066 · rules in the [run.py](run.py)
docstring, fixed before the first run

Method: the project reference, mean_6 (the average of the last six months of routine sales; decisions 017 and 027).
Routine = delivery receipts under ₱500,000 in a month; large orders are reported separately and not forecast. Each series
was backtested one month ahead on every month from January 2024 to September 2026, and its 80% range was calibrated on
2021–2023, so the range is tested on months it did not see. A series gets a peso forecast only when its backtest error
(WAPE) is 50% or less.

## Forecasts (sales data through September 2026)

| Series | October 2026 | 80% range | Q4 2026 (Oct–Dec) | Backtest error | Bias | Actuals in range |
|---|---|---|---|---|---|---|
| **Company total (routine)** | **₱7.45M** | ₱3.65M – ₱14.22M | **₱22.35M** | 32.7% | −20.0% | 87.9% |
| **All medical** | **₱6.30M** | ₱2.82M – ₱12.15M | **₱18.91M** | 31.1% | −17.1% | 87.9% |
| **Medicines (Rx & OTC)** | **₱3.34M** | ₱1.54M – ₱5.53M | **₱10.01M** | 34.3% | −13.1% | 75.8% |
| Supplements & nutrition | ₱15,061 | ₱0 – ₱23,719 | ₱45,183 | 43.7% | −11.1% | 84.8% |

The company figures equal the existing [forecast pipeline](../forecast_pipeline_20261123/forecast.json) (₱7.45M and
₱22.35M), which confirms the categories add up to the same base.

**Bias:** mean_6 under-forecasts by about 13–20%, in line with the pipeline's recorded bias; a challenger must keep bias within 15% (decision 038). Read the point as a conservative floor;
the range is the planning figure.

## Too irregular for a peso forecast

| Series | Backtest error | Likely reason (interpretation) |
|---|---|---|
| Vaccines & biologics | 63.7% | large government and hospital orders |
| Vitamins & minerals | 62.4% | lumpy institutional orders |
| Medical & surgical supplies | 69.3% | project and tender purchases |
| Medical equipment, IV fluids, antiseptics, laboratory, patient care | 117–184% | few, irregular orders |
| All non-medical | 83.3% | one-off purchases (events, furniture, food) |

These categories keep their monthly history as description; use the watchlist and sell-next-month outlook (decision 048)
for whether they will sell, not how much.

## Other forecasts refreshed on the corrected categories

- [Medicine scope](../medicine_scope_20261121/README.md): medicines with an identified generic are 74.3% of 2020–2026
  sales; October routine medicine candidate ₱5.42M; backtest error 32.1%, bias −18.4%. (This is narrower than
  "Medicines (Rx & OTC)" above, which also includes medicines without an identified generic and excludes vitamins.)
- [Forecast pipeline](../forecast_pipeline_20261123/forecast.json): company figures unchanged; the October watchlist now
  draws from 65 eligible families (was 63).

## Warehouse

`workspace.medshield_warehouse.forecast_business_category_v1` holds every series with its status, backtest and forecast
([receipt](warehouse_receipt.json)). Candidate planning figures only: no forecast, purchase or stock-level approval.

Reproduce: `python -B -X utf8 outputs/category_forecast_20261130/run.py`, then from `backend/`
`npx tsx ../outputs/category_forecast_20261130/load_warehouse.ts`.
