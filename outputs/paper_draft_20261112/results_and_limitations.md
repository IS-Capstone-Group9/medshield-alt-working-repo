# Chapter 4. Results

## 4.1 Data and evaluation design

The analysis uses MedShield's original itemized sales records from January 2017 to September 2026 (39,286 eligible
lines; ₱638,015,351.53 net), excluding contract summaries, which carry no product breakdown. Forecast experiments use the
contiguous window January 2020 to September 2026 (81 months). Accuracy is reported as the weighted absolute percentage
error (WAPE), the total absolute miss divided by total actual sales, together with normalized bias (negative values mean
under-forecasting).

Every confirmatory test was pre-registered: the method, parameters, evaluation months and pass rule were fixed and
hashed before any result was computed. The standard rule required a 90% block-bootstrap interval of the paired error
difference wholly below zero, absolute bias of 5% or less, and the improvement present in both halves of the evaluation
period. Because all months had been inspected by earlier studies, results are retrospective; the exploratory search in
Section 4.6 selected methods at each forecast date using only errors known at that date.

## 4.2 Baseline: simple averages are hard to beat

Across a tournament of fifteen methods (simple averages, seasonal naive, ETS, SARIMA, Ridge regression and gradient
boosting), no method met the pre-registered rule against the six-month mean (mean_6). Company-level WAPE ranged from
61.1% (ETS) to 85.2% (Ridge) on pooled 1-, 3- and 6-month forecasts. Machine-learning models had the highest error
(77–85%), consistent with the short series. On the wider rolling study (57 months, one month ahead), mean_6 scored 49.7%
WAPE with −10.8% bias. Accuracy is much higher in the CALABARZON regional series (24.9–31.7% WAPE), where sales are less
dominated by single large orders.

## 4.3 The source of error: large institutional orders

A decomposition of monthly variance showed that document size, not document count, explains 77% of the variation in
log monthly sales. The 231 delivery documents of ₱500,000 or more (2.6% of documents) carry 44.6% of net sales. Removing
them leaves a routine series with a coefficient of variation of 0.60 against 0.84 for the total, and a one-month-ahead
WAPE of 36.7–38.4% against 49.7%. Large orders on their own were not predictable (68–89% WAPE across all methods), and
rebuilding the total from routine forecasts plus a large-order allowance did not beat mean_6 (50.8–58.0%). A
frequency analysis showed large orders arrived in 71% of recent months for Government and Hospital buyers, but timing was
only weakly predictable (Brier score 5.8–9.5% better than the long-run rate) and amounts were not (84–95% WAPE).

## 4.4 Data quality outweighed model choice

Product-level analysis was initially limited by label churn: 35–61% of top-value product labels each year were new. A
rule-based product-family mapping grouped 5,623 labels into 3,508 families. At family level, the share of top steady
products' value retained the next year rose from 52% to 82%. A pre-registered null test confirmed this was not an effect
of group size alone: 200 random groupings of identical sizes averaged 60%, and only 3.5% reached 82%. An AI-assisted
review of a 50-family sample found 46 of 48 classifiable families correct (95.8%), rising to 48 of 48 after two
formulation splits. The same change reduced the over-forecasting of the TSB intermittent-demand method from +77% to +18%,
although TSB still did not beat mean_6.

The 2025 family ABC–XYZ classification shows why total sales resist forecasting: 91 high-value families with erratic
monthly sales carry 72.8% of net sales, while only 8 steady high-value families (3.4%) suit automatic reorder rules.

## 4.5 The largest accuracy gain: day-level data

Delivery dates allow an estimate of the current month before it closes. A blend of month-to-date sales, scaled by the
usual share delivered by that day, and the six-month mean, with the blend weight fixed on 2022–2023 data, was evaluated on
33 months (January 2024 to September 2026). By day 20, the estimate reached 28.8% WAPE with −2.3% bias, against 41.8%
WAPE and −24.2% bias for the forecast available before the month (a 31% reduction). It met the pre-registered rule. The
day-15 estimate was similarly accurate (27.8%) but missed the bias limit (−5.4%); its single registered retry worsened
bias to −9.6%, and it was retired.

## 4.6 Exploratory search for well-fitting models

Fourteen methods and four selection or blending schemes were compared with no-hindsight selection on 2022–2026 targets.
Gains over mean_6 were modest:

| Use | Best-fitting method | WAPE | Bias | mean_6 WAPE |
|---|---|---|---|---|
| Routine sales, 1 month ahead | Blend of 3- and 6-month means, 6-month median and growth-adjusted mean | 37.3% | −6.9% | 37.8% |
| Routine sales, 3 / 6 months | 3-month mean | 38.2% / 46.9% | about −10% | 40.9% / 48.3% |
| Total sales, 1 month ahead | Same blend | 48.4% | −11.2% | 49.4% |
| Budgeting (bias focus) | Growth-adjusted 6-month mean | 51.2% | +0.4% | 49.4% (−11.9% bias) |

ETS, Theta, trend extrapolation and automatic method selection added little or increased bias. These figures are
exploratory; the blend and the growth-adjusted mean are queued for confirmation on new months.

## 4.7 Model status

Of all models assessed, five are in use because they passed their pre-registered rules: the six-month mean as the
reference forecast, family ABC–XYZ, per-family safety stock at a 95% service level (96.2% achieved, though buffers average
about 2.3 times the forecast), the day-20 estimate, and large-order frequency for readiness. Failed models were retired
rather than retuned. Five candidates (ETS and prediction ranges on routine sales, TSB on approved families, the routine
blend, and the growth-adjusted budget mean) are registered for one confirmatory test once twelve months beyond September
2026 are available.

# Chapter 5. Limitations

1. **Retrospective evidence only.** Every evaluated month had been inspected by earlier work. Pre-registration and
   no-hindsight selection limit, but cannot remove, this bias. A forward test was implemented and registered, but no
   sales after September 2026 were available, so prospective accuracy is unmeasured.
2. **Accuracy target not reached.** No forecast reached the 10–15% error target. The ceiling is structural: erratic
   institutional orders dominate revenue, and the client could not share its order and tender pipeline because it is
   commercially sensitive.
3. **Pesos, not medicine units.** Recorded quantities exist but their pack and unit meaning is unverified; unit forecasts
   were 18% less accurate than peso forecasts. Results are not purchase quantities.
4. **Incomplete coverage.** Contract sales (₱118.3M) lack product detail and are excluded, and only 18.1% of net sales
   carries a confirmed delivery territory, which limits regional and disease-signal analysis.
5. **External signals.** Disease incidence (DII) and rainfall severity (RSI) showed no significant association with
   detrended monthly sales; DOH territory mappings remain pending approval.
6. **Family mapping not expert-validated.** The mapping passed a statistical null test and an AI-assisted review, but
   confirmation by the client's catalog owner and generic-name linkage remain outstanding.
7. **Operational dependency.** The day-20 estimate requires sales to be entered within days of delivery, which the
   current batch upload process does not provide.

None of the results authorizes procurement or replaces business judgment.
