# Chapter 5 supplement. Conclusions and abstract (draft, 23 November 2026)

## 5.1 Conclusions

The study set out to give an institutional pharmaceutical distributor in Southern Luzon a decision-support system for
sales and inventory planning under seasonal disease surges. On 2017–2026 recorded sales, it reached five conclusions.

1. **Sales structure (SO1).** MedShield moved from many small orders to fewer, larger institutional ones. The median
   delivery document rose from ₱3,150 (2017) to ₱15,260 (2026), and documents of ₱500,000 or more grew from none to 60%
   of 2026 sales. Medicine margin fell from 73.4% (2019) to 51.5% (2025). This shift, not seasonality, shapes every
   later result.
2. **Product priorities (SO2).** Family ABC–XYZ classes passed a null test (A-X value kept 82% against 60% for random
   groupings) and are used to decide which products get careful planning and which a simple rule. A six-month activity
   rule lists the medicine families most likely to sell next month (94.1% of top-ten picks sold).
3. **Forecasting (SO3).** What to forecast mattered far more than which model to use. Across about 25 model families,
   from moving averages to Prophet, gradient boosting and global machine-learning models, and with disease, weather,
   price, calendar and public-procurement inputs, no method beat the six-month mean on pesos (32.7% error on routine
   sales). Peso error comes from order size: value per receipt nearly tripled in 2024–2026 while the number of receipts
   rose 19%. The number of routine delivery receipts is forecast with 14.0% monthly and 10.0% quarterly error and almost
   no bias, the lowest error in the study and within the original 10–15% target, although for order activity rather
   than sales value. Every model's error roughly halved when
   moved from pesos to receipts, yet none beat the simple averages there either. MedShield therefore forecasts order
   activity, plans pesos as an 80% quarterly range (72.7% coverage), and treats large orders as readiness (decision 031).
4. **Stock policy (SO4).** No stock policy beat the single 95% policy on service, stock and expiry together. The
   objective is met as a decision tool: each extra point of service above the single policy cost about ₱1.8M–₱4.7M of
   average stock in the replays, so the planner chooses the service level that fits cash and shelf-life limits.
5. **Decision support (SO5).** The dashboard reads only governed warehouse data through a gateway that fails closed,
   shows each figure with its test status, and keeps forecasts, scenarios and approvals distinct.

Disease and weather data did not improve any forecast. Rainfall and temperature precede disease, but disease did not move
MedShield's sales, so these data inform the risk calendar and readiness rather than order quantities (decision 017).

## Abstract (draft)

Pharmaceutical distributors that serve hospitals and government buyers face demand driven by a few large institutional
orders as well as by seasonal disease. This study built MedShield, a decision-support system for a Southern Luzon
distributor, from 2017–2026 recorded sales, DOH disease surveillance, PAGASA and NASA POWER weather data and PhilGEPS
procurement records, following CRISP-DM. Every confirmatory test was pre-registered and scored once on January 2024 to
September 2026. No forecasting method, including Prophet, ARIMA, gradient boosting and global machine-learning models,
with or without external factors, beat a six-month moving average on monthly sales value (32.7% weighted absolute
percentage error). The error came from order size, not order count: forecasting the number of routine delivery receipts
reduced the error to 14.0% monthly and 10.0% quarterly. The system therefore forecasts order activity, presents peso
budgets as an 80% range, treats large orders as cash and delivery readiness, and lets planners choose a stock service
level from its cost in stock held and expired. Disease and weather data informed a risk calendar but did not improve
forecasts. For institutional distributors, choosing the forecast target matters more than model complexity.
