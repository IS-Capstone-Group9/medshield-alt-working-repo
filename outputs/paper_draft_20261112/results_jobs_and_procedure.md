## 4.12 What each model is used for

After four forecasting rounds and three stock replays, no model beat the six-month mean on next-month sales, and no stock
policy beat the single policy on service, stock and expiry together. The system therefore gives each model the decision
it supports, rather than asking every model to forecast sales (decision 027):

| Model | Decision it supports | Evidence |
|---|---|---|
| Six-month mean on routine delivery receipts (monthly), two-quarter mean (quarterly) | Workload, staffing and delivery scheduling | 14.0% / 10.0% error, range coverage 81.8% (decision 031) |
| Six-month mean and quarterly 80% range | Planning baseline and budgets, shown as a range | Reference; range coverage 72.7% (passed) |
| Day-20 estimate | Where the current month will close, for mid-month checks | 28.8% vs 41.8% error (passed) |
| XGBoost classifier | Which product families will sell next month; stock-preparation watchlist | AUC 0.87, Brier 0.142 vs 0.244 (passed) |
| Large-order chance and ranges | Cash, credit and delivery readiness for tenders | Narrow passes; Government range 77.8–78.8% coverage |
| SARIMA, STL, Prophet, seasonal naive | Seasonality, unusual months and the risk calendar | Description only (decision 017) |
| ABC–XYZ and demand classes | Which products get careful planning and which a simple rule | Family ABC–XYZ passed (decision 015) |
| Safety stock at 95% | Buffer sizing, in pesos | 96.2% service in testing |

The failed forecasting variants (log mean_6, the global models, Theta, Ridge and the ensembles) are kept as comparison
evidence only.

## 4.13 The forecasting procedure the evidence supports

The tests above define a procedure rather than a single model. A decision-grain study (pre-registered, 23 November
2026) first measured the error at the grain of each planning decision, using the same simple reference throughout:
27.8% for the company's rolling three-month routine total, 32.0% per quarter, 32.7% per month, 33.8% by region and
quarter, 42.1% by buyer type and quarter, and 78.2% per medicine ingredient and quarter. No challenger selected on
2022–2023 improved any grain. The bias stayed near −20% at every grain, so choosing the grain lowers the random part of
the error but not the 2024–2026 level shift.

The procedure therefore has six steps, each reusing a rule that passed its own test:

1. **Preprocess.** Approved recorded sales (decision 030), January 2020 onward; routine sales (delivery receipts under
   ₱500,000 in the month) are separated from large orders. No external factors are used, because disease, weather,
   inflation, calendar and public procurement (PhilGEPS) data were all tested and none improved accuracy.
2. **Forecast routine sales at the decision grain.** Use the six-month mean for the month and three times it for the
   quarter or rolling three months.
   **2b. Forecast order activity.** Forecast the number of routine delivery receipts with the six-month mean (monthly)
   and the mean of the last two quarters (quarterly). This is the most accurate target in the study: 14.0% monthly and
   10.0% quarterly error, with almost no bias (−3.7%). All 23 model families were re-run on receipts, lines and pesos,
   and none beat these averages on any target (model redirect study, 23 November 2026). Every model's error roughly
   halved when moved from pesos to receipts, so the choice of target mattered far more than the choice of model.
   Multiplying the receipt forecast by a recent value-per-receipt range was also tested as a peso range, but it covered
   only 36.4% of quarters because value per receipt kept rising, so the peso range in step 3 stays.
3. **Give a range.** The 80% range comes from the method's own past quarterly errors (72.7% coverage on 2024–2026).
4. **Treat large orders as readiness.** Report the monthly chance of a large order, its size range and a cash or credit
   reserve, rather than an amount to forecast.
5. **Rank products rather than forecast them.** A six-month activity rule lists the medicine families most likely to
   sell next month (94.1% of top-ten picks sold).
6. **State the bias.** Report each method's past bias with its forecast instead of applying a correction.

Applied to sales through September 2026, the procedure gives the following planning figures for the fourth quarter.
Before writing any figure, it reproduced the registered quarterly backtest exactly.

| Planning figure | Value | 80% range | Past error (bias) |
|---|---|---|---|
| October 2026 routine sales | ₱7.45M | — | 32.7% (−20.0%) |
| October 2026 routine delivery receipts | 109.5 | 83–140 | 14.0% (−3.7%) |
| Q4 2026 routine delivery receipts | 328.5 | 278–378 | 10.0% (−3.7%) |
| Q4 2026 routine sales | ₱22.35M | ₱15.61M–₱36.83M (registered) | 32.0% (−24.0%) |
| Q4 2026 all sales, including large orders | ₱55.57M | ₱26.65M–₱119.23M | 35.8% (−30.7%) |
| Monthly chance of a large order | 66.7% | — | Long-run share (passed) |
| Large-order reserve (90th percentile, last 24 months) | ₱13.91M | — | Covered 78.4% of months |

The registered routine interval uses 2017-start calibration. The 2020-start pipeline variant uses fewer ratio errors.

Because trailing averages ran low during growth, actual sales are more likely to land above the point forecasts than
below. Planners should use the range and finance toward its upper half. These are planning figures, not approved
forecasts or purchase quantities.

---

*Addition to Chapter 5 (Limitations), replacing Limitation 8 in Section 4.8:*

8. **Prescriptive outputs rest on assumed costs and lead times.** Stock levels are derived from tested forecasts and
   error distributions, but supplier lead time, holding cost and ordering cost are researcher assumptions. Order
   frequency was not robust to these assumptions, and lead time changed the recommended stock by up to 68%. Purchase
   quantities require stock-on-hand records and verified pack units.
