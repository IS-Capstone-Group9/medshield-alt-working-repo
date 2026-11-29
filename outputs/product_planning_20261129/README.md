# Product planning: reduce, predict, forecast

29 November 2026 · pinned Gold v0 monthly cells through September 2026 · catalog v2 after decisions 043–047 · rules in
the [run.py](run.py) docstring (SHA in [summary.json](summary.json)), fixed before the first run

Earlier studies showed that peso forecasts for individual products fail: 55 model settings on product families scored
about 78% error or worse ([family comparison](../family_forecast_comparison_20261122/README.md)), and ingredient-quarter
forecasts scored 78% ([decision grain](../decision_grain_20261123/README.md)). This job therefore does three things that
the data supports.

## 1. Reduce: which products to review

Window: the 24 months October 2024 – September 2026. Labels are classed A/B/C by sales in that window.

| Flag | Labels | Sales, 24 months | Meaning |
|---|---|---|---|
| Keep | 633 | ₱201.2M | Active pharmacy, hospital and medical lines |
| Consolidate | 76 | ₱5.0M | Same generic, strength and form as a better-selling label |
| Slow mover | 989 | ₱8.1M | Class C or no sales, sold in 3 or fewer of 24 months |
| Non-core | 880 | ₱19.6M | Non-medical goods and services |
| Dormant | 3,045 | ₱1.0M | No sale since before January 2025 |

633 of 5,623 labels carry about 86% of recent sales. [reduce_review.csv](reduce_review.csv) lists every label with its
reason. Flags are prompts for the owner; they do not approve delisting.

## 2. Predict: will each top family sell next month?

This reuses the P5 rule that passed its pre-registered test
([predictive targets](../predictive_targets_20261117/README.md): 3,448 family-months 2024–2026, AUC 0.87, Brier 0.142 vs
0.244 for "sold last month"). Chance of a sale in October 2026 = share of April–September 2026 with a sale, for the 127
class-A families: 27 likely, 29 possible, 71 unlikely ([predict_2026_10.csv](predict_2026_10.csv)). It predicts whether a
family sells, not how much.

## 3. Forecast: routine pesos where it is reliable

Only ingredients that are class A or B, have smooth demand and are not led by large orders get a peso forecast (14
ingredients). The point is the six-month mean; the range uses the 10th–90th percentile of actual ÷ forecast from
2022–2023 (0 to 1.84 × the point). Backtest on 2024–2026 (462 cases): **40.5% error, bias −0.5%, 87% of actuals inside the
range**. October 2026 total ₱411,231 ([forecast_2026_10.csv](forecast_2026_10.csv)). Many single months have no sale,
which is why the low end is ₱0. Company and region totals keep their existing forecasts (28–34% error).

## Warehouse and dashboard

[load_warehouse.ts](load_warehouse.ts) writes `product_review_flags_v1`, `product_sell_outlook_v1`,
`ingredient_routine_forecast_v1` and `product_planning_summary_v1` to `workspace.medshield_warehouse`
([receipt](warehouse_receipt.json)). `GET /api/sales/product-planning` checks the tables against the summary, and
Products → Planning studies shows them. No delisting, forecast or procurement approval.

Reproduce: `python -B -X utf8 outputs/product_planning_20261129/run.py`, then from `backend/`
`npx tsx ../outputs/product_planning_20261129/load_warehouse.ts`.
