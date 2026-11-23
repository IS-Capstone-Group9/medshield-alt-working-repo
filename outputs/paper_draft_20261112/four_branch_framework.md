# 4.8 The four branches of analytics

This section groups the results by analytics branch: descriptive (what happened), diagnostic (why), predictive (what
will happen) and prescriptive (what to do). Each method is reported with its test outcome. Results marked
*exploratory* come from a reliability check run on 12 November 2026 on the same 81 months
(`outputs/branch_model_check_20261112`). Its pass rules were fixed before the first run, but every month had already been
inspected, so these results are not registered evidence.

## Summary

| Branch | Method | Outcome | Used as |
|---|---|---|---|
| Descriptive | Family ABC–XYZ | Passed (A-X value kept 82% vs 60% for random groupings) | Product classes (candidate) |
| Descriptive | Pareto concentration | Share steady; family ranking not steady (exploratory) | Context only |
| Descriptive | Syntetos–Boylan demand classes | Failed stability rule (exploratory) | Context only |
| Diagnostic | Routine vs large-order decomposition | Document size explains 77% of variation in log monthly sales | Main error explanation |
| Diagnostic | Level-shift detection | Shift significant, timing unstable (exploratory) | Context only |
| Diagnostic | Disease and rainfall signals | No association after trend removal | Negative result |
| Predictive | Six-month mean (mean_6) | Not beaten by any challenger | Reference forecast |
| Predictive | Day-20 mid-month estimate | Passed (28.8% vs 41.8% WAPE) | Current-month estimate |
| Predictive | Large-order frequency | Passed narrowly (Brier 5.8–9.5% better) | Readiness signal |
| Predictive | Theta method | Did not beat mean_6 (exploratory) | Retired challenger |
| Predictive | Conformal 80% intervals | Near miss, 72–79% coverage (exploratory) | Candidate for re-test |
| Prescriptive | Safety stock at 95% | Passed (96.2% achieved) | Stock-buffer method check |
| Prescriptive | Order-up-to level at 90–95% service | Calibrated at high targets only (exploratory) | Stock-level recommendation candidate |
| Prescriptive | Segment stock policy vs single policy (with expiry) | Failed service rule (68.5% vs 87.0% fill); 61% less stock, less expiry | Single policy kept; expiry exposure 1.4–18.6% by shelf life |
| Prescriptive | Routine-stock policy and XGBoost 95% buffer vs single policy | Both failed (76.1% served; XGBoost calibrated but +19% stock, 14.8% expired) | Stock–service–expiry trade-off table |

## 4.8.1 Descriptive

**Concentration.** In every year from 2020 to 2025, the top 20% of product families with sales carried 79.6–84.5% of
net sales. Which families made up that top group changed a great deal. The rank correlation of family sales from one
year to the next averaged 0.36, against a stability rule of 0.70. Part of this churn reflects the fine grain of the
family mapping (about 3,000 families in the window), where many small families appear and disappear. The paper may
claim that sales are concentrated, not that the same families lead each year. The ABC–XYZ result in Section 4.4 is the
stable view of the product range, because its pass rule measures value retained rather than exact rank order.

**Demand patterns.** Classified by the Syntetos–Boylan scheme over 2023–2025, the 112 families with enough sales in both
periods were 15 smooth, 10 erratic, 34 intermittent and 53 lumpy. Only 50% kept their class from 2020–2022 (rule: 60%),
so the classes describe the product range but cannot assign forecasting methods. The dominance of lumpy and
intermittent demand is consistent with the failure of every challenger in Section 4.2.

**Seasonality.** Seasonal naive forecasting scored 68.6% WAPE against 49.7% for mean_6, so month-of-year patterns are
too weak to forecast from.

## 4.8.2 Diagnostic

**Large orders.** As shown in Section 4.3, document size rather than document count explains most of the month-to-month
variation, and removing documents of ₱500,000 or more lowers forecast error from 49.7% to 36.7–38.4% WAPE.

**Level shift.** Monthly sales rose roughly threefold over the window (geometric mean about ₱3.8M per month before the
detected shift and ₱10.4M after). A single-split test on log monthly sales found the shift highly significant (no
permutation in 2,000 matched it). The location of the split was not stable, however. With all data it fell in May 2025.
With data only to September 2025 it fell in July 2023. Growth therefore came in more than one step, and the paper should
not name a single break date.

**External signals.** As noted in Limitation 5, disease incidence and rainfall severity showed no
significant association with monthly sales once the shared multi-year trend was removed.

## 4.8.3 Predictive

The reference forecast, the day-20 estimate and large-order frequency are reported in Sections 4.2–4.5. Two further
methods were checked.

**Theta method.** The Theta method won the M3 forecasting competition and often does well on short series. It did not
meet the win rule against mean_6 at any lead:

| Series and lead | Theta WAPE | mean_6 WAPE | Theta bias |
|---|---|---|---|
| Total, 1 month | 52.1% | 49.7% | −6.8% |
| Total, 3 months | 52.6% | 52.6% | −10.3% |
| Total, 6 months | 64.1% | 61.9% | −14.1% |
| Routine, 1 month | 39.6% | 38.4% | −5.6% |
| Routine, 3 months | 39.0% | 40.3% | −6.4% |
| Routine, 6 months | 48.4% | 45.8% | −5.6% |

**Conformal prediction intervals.** An 80% interval around mean_6, with a half-width taken from the 80th percentile of
the last 24 known errors, covered 72–74% of months for total sales and 74–79% for routine sales (rule: 75–85% at every
lead). This is closer to target than the existing ranges (69–71%) but still a failure under the rule. The routine version
is a candidate for one registered re-test on new months.

## 4.8.4 Prescriptive

**Safety stock.** Per-family safety stock at a 95% service level achieved 96.2% service (Section 4.7), with buffers
averaging about 2.3 times the forecast.

**Order-up-to levels.** The prescriptive question is how much stock to hold so that demand over the next one or three
months is covered with a chosen probability. For each high-value (A-class) family of the prior year, the stock level was
set to mean_6 times the lead time plus a quantile of the family's last 24 known lead-time errors. The rule required the
achieved service to fall within 5 points of the target:

| Target service | Achieved, 1-month lead time | Achieved, 3-month lead time |
|---|---|---|
| 50% | 59.9% | 62.8% |
| 80% | 88.6% | 89.5% |
| 90% | 93.9% | 94.9% |
| 95% | 96.2% | 96.1% |

The levels are calibrated at the 90% and 95% targets, which are the ones relevant for medicine distribution. At lower
targets they deliver more service than requested and so would hold more stock than intended. Results cover 7,008
(1-month) and 6,784 (3-month) family-months.

Three conditions limit how this result can be used. First, pesos stand in for units, so the levels are stock values,
not purchase quantities. Second, the service target is a policy choice. The classical newsvendor model would derive it
from the cost of running out against the cost of holding stock, and those costs have not been supplied. Third, budget
allocation across areas by linear programming and economic order quantities were not tested, because both require
holding, ordering and stockout costs. These inputs have been requested from the client.

The order-up-to levels are a recommendation candidate. They do not authorize procurement.

---

*Addition to Chapter 5 (Limitations):*

8. **Prescriptive outputs are not cost-optimized.** Stock levels are calibrated to chosen service targets, not to
   MedShield's holding, ordering and stockout costs, which were not available. Budget allocation and order-quantity
   models were therefore not evaluated.
