# Request for approval of the revised specific objectives

17 November 2026

**To:** Capstone adviser
**From:** MedShield DSS project team
**Subject:** Approval of revised specific objectives SO1–SO5

We ask for your written approval of the revised specific objectives below. With them, the project can be completed and
evaluated against goals that MedShield's records can support.

## Why the objectives were revised

The original objectives assumed data that MedShield does not record:

- physical stock, batch and expiry balances
- supplier lead times and ordering or holding costs
- stable customer account IDs

The only internal source is the sales ledger (2017 to September 2026). We tested the original targets wherever the data
allowed:

- **Forecasting:** no model reached the 10%/5% accuracy targets. A simple six-month average beat more than 15
  statistical and machine-learning models, because large government and hospital tenders dominate monthly sales.
- **Disease and weather:** pre-registered tests found no supported link between DOH or PAGASA data and sales (0 of 64
  disease–category tests; weather tests failed).
- **Expiry reduction:** this cannot be measured without batch and expiry records.

The revised objectives keep the four analytics layers (descriptive, diagnostic, predictive, prescriptive) and the
integrated dashboard. They change targets the data cannot support into evaluations it can.

## Revision, 23 November 2026 (supersedes the wording below; approval still pending)

The objectives were shortened to one action and outcome each, with methods moved to the methodology chapter. They now
name what the later studies answered: routine sales vs large orders (SO1), XGBoost against baselines for more than ABC
classes (SO2), delivery activity and forecast ranges (SO3), and history-based readiness ranges (SO4).

1. **SO1.** To describe MedShield's recorded sales from 2017 to September 2026 by period, delivery area and season, separating routine sales from large orders and order count from order size, through the Sales Diagnostic module.
2. **SO2.** To identify products and delivery areas that warrant commercial review, and to test whether an XGBoost classifier outperforms simple baselines, through the Product and Area Prioritization modules.
3. **SO3.** To evaluate whether statistical and machine-learning forecasts outperform a six-month moving average on held-out months for sales and delivery activity, reporting forecast error and ranges, and to use disease and weather data for seasonal preparedness only, through the Forecast Modeling module.
4. **SO4.** To compare procurement scenarios on budget use, demand coverage and expiry exposure from entered assumptions, and to provide history-based readiness ranges for large orders, through the Prescriptive Planning module.
5. **SO5.** To integrate these analyses into a decision-support dashboard with filters, source provenance, data-availability notices, exports and evidence-based review recommendations to support MedShield's sales and inventory planning.

The 17 November wording is kept below for the record.

## Revised specific objectives

1. **SO1.** To analyze MedShield's recorded sales performance from 2017 to September 2026 using financial summaries,
   matched-period year-over-year comparisons, and STL decomposition where sufficient historical data are available, to
   identify sales trends, seasonal patterns, and differences across supported delivery areas through the Sales
   Diagnostic module.
2. **SO2.** To identify products and delivery areas that warrant commercial review using recorded sales, revenue
   contribution, matched-period growth, Pareto analysis, and descriptive ABC classification, supported by a comparative
   evaluation of baseline and XGBoost ABC classifiers through the Product and Area Prioritization modules.
3. **SO3.** To evaluate the forecasting performance of baseline and selected statistical and machine-learning models on
   supported sales series and a documented product-unit pilot using time-ordered historical evaluation, error metrics,
   and external variables where valid data are available; to use disease and weather data to inform seasonal
   preparedness; and to present the results and limitations through the Forecast Modeling and Prescriptive Planning
   modules.
4. **SO4.** To develop and evaluate procurement planning scenarios using explicitly entered inventory, demand, cost,
   lead-time, and expiry assumptions through EOQ, ROP, weighted integer-pack allocation, and dated supply-feasibility
   checks, to compare budget use, demand coverage, and potential expiry exposure through the Prescriptive Planning
   module.
5. **SO5.** To integrate sales diagnostics, product prioritization, area prioritization, forecast evaluation, and
   prescriptive planning into a decision-support dashboard that provides filters, source provenance, data-availability
   notices, exportable results, and evidence-based review recommendations to support MedShield's sales and inventory
   planning.

## What changed from the original objectives

| | Original | Revised | Reason |
|---|---|---|---|
| SO1 | 2021–2025 regional baseline | 2017–Sept 2026, supported delivery areas | Longer history is available; area labels are what the source records |
| SO2 | Territories/accounts; XGBoost predicts ABC | Products and areas; XGBoost evaluated against a baseline | No stable account IDs; the classifier did not beat the prior-year class |
| SO3 | Forecast with Prophet plus disease and weather data | Time-ordered evaluation; disease and weather inform seasonal preparedness | Future accuracy cannot be measured yet; disease and weather links were tested and not supported |
| SO4 | Reduce expiry wastage to 5% or less | Scenarios from stated assumptions | No stock, batch or expiry records |
| SO5 | CSV workflow, alerts, recommender | Filters, provenance, exports, recommendations | Alerts and recommender could not be verified with available data |

## Current status against the revised objectives

| Objective | Status | Key result |
|---|---|---|
| SO1 | Met with limits | Summaries, Y/Y and STL delivered; seasonality is weak (0 of 19 categories) |
| SO2 | Met | Family ABC–XYZ passed (82% vs 60% for random groupings) |
| SO3 | Met | The six-month average beat 15+ models; the day-20 month-end estimate passed (28.8% vs 41.8% error); seasonal risk calendar delivered |
| SO4 | Met with limits | Stock policy reached 94.4% service against a 91.1% target, with 15–52% less stock than a uniform rule (simulated) |
| SO5 | Met with limits | Nine-page dashboard with provenance and exports; client walkthrough and survey scheduled |

Full detail with evidence for each method is in the attached *Objective evaluation table* (`docs/OBJECTIVE_EVALUATION_TABLE.md`).

## Remaining work

1. A client walkthrough and usability survey (SUS), for SO5 acceptance.
2. A request for client operating inputs (lead times, costs, stock on hand), to replace the SO4 assumptions where provided.
3. A hosted deployment and an accessibility check.

## Decision requested

Please indicate one:

- [ ] Approved as written
- [ ] Approved with changes (please note them)
- [ ] Not approved; the original objectives remain in force

Adviser: ______________________  Date: ____________

Comments:
