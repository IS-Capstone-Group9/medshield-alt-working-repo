# MedShield forecasting pipeline and Q4 2026 planning figures — 23 November 2026

[`pipeline.py`](pipeline.py) produces forward planning figures from sales through September 2026. It is not a new model
search: every step reuses a rule that already passed its own pre-registered test. Before writing anything, it reproduces
the registered quarterly-range backtest; it did (routine 72.7% coverage, 32.0% WAPE; total 72.7%, 35.8%). Full output:
[`forecast.json`](forecast.json). These are planning figures, not purchase quantities, and are not approved forecasts
(decision 030 approves the sales data only).

## Step 1: preprocessing

Approved sales (decision 030), eligible net, January 2020–September 2026 (81 months). Routine means delivery receipts under ₱500,000 in a
month (₱284.5M); large orders are the rest (₱229.1M, 44.6%). Contracts and lines without a product are excluded at
source (decisions 026, 029). No external factors: disease, weather, inflation, calendar and PhilGEPS were all tested and
none improved accuracy (decision 017; PhilGEPS study 20 November).

## Steps 2–3: routine sales, with ranges

| Figure | Forecast | 80% range | Method | Backtest 2024–2026 |
|---|---|---|---|---|
| October 2026, routine | **₱7.45M** | — | Six-month mean (mean_6) | 32.7% error, bias −20.0% |
| Q4 2026 (Oct–Dec), routine | **₱22.35M** | ₱15.61M–₱36.83M (registered) | 3 × six-month mean | 32.0% error, 72.7% of quarters in range, bias −24.0% |
| Q4 2026, all sales incl. large orders | ₱55.57M | ₱26.65M – ₱119.23M | Same | 35.8% error, 72.7% in range, bias −30.7% |

The registered interval uses 32 ratio errors from the 2017-start history. This pipeline's 2020-start variant uses 25 errors,
and its original bounds remain in the raw JSON for reproducibility. [Registered study](../forecast_alternatives_20261119/README.md)

The Q4 routine figure is also the next rolling three-month total, the grain with the lowest company-level error (27.8%
in the decision-grain study).

## Step 4: large orders (readiness, not forecast)

| Figure | Value | Basis |
|---|---|---|
| Chance of at least one large order in a month | **66.7%** | Share of months since 2020 (passed) |
| Size if one occurs (10th–90th percentile, last 24 months) | ₱0.20M – ₱13.91M | Passed range |
| Government large orders (same basis) | ₱0 – ₱6.63M | P1, passed |
| Cash or supplier-credit reserve (90th percentile) | **₱13.91M** | Covered 78.4% of months |

## Step 5: products

No product peso forecasts, because the error is 78% per ingredient per quarter and the top-down split failed. Instead,
the October 2026 watchlist (P5 six-month rule; 94.1% of 10-slot picks sold the next month in testing) ranks 20 of 49
eligible medicine families. The top 12 sold in all six of the last six months: SPEEDA, SHARJVAX, BUPIRIGHT, FERGLOBIN,
ENHAMOX, AMBIDOL, EPIX, KZIDINE, EMZART, LAZICARE, BENERVA PLUS, PHYTOBAS. The list ranks how likely each family is to
sell, not quantities. The "last 3-month average" shown in the JSON is the recent level, not a forecast.

## Step 6: bias

Trailing averages ran low during 2024–2026 growth: −20% monthly, −24% quarterly (routine). No correction is applied,
because the bias corrections in round 4 failed. If growth continues, actual sales are more likely to land above the
point forecast than below it. Plan with the 80% range, and finance toward its upper half.

## How to use these figures

| Decision | Use |
|---|---|
| Q4 budget and cash | Routine range ₱15.6M – ₱38.7M, plus the large-order reserve ₱13.9M |
| Monthly baseline | October ₱7.45M as a floor, not a target |
| Tender readiness | 66.7% chance of a large order each month; keep the reserve or credit line |
| Stock review | Start with the 20 watchlist families; size stock with the service-level table (paper §4.11.5) |
