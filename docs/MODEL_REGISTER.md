# Model register

Status of every model assessed for MedShield, as of 12 November 2026. **Every model marked In use passed its
pre-registered rule; failed models are retired, not retuned.** All results are retrospective (months already inspected),
so none is future accuracy, business approval or a procurement basis. Prospective accuracy is unmeasured: the
forward-test windows for November and December 2026 lack new sales data
([runbook](../outputs/forward_test_december_2026/README.md)).

Standard win rule for forecasts: 90% block-bootstrap interval of the paired error difference below zero, absolute
normalized bias of 5% or less, and the gain present in both halves of the cases.

## In use

| Model | Purpose | Result against its rule | Where | Evidence |
|---|---|---|---|---|
| 6-month mean (mean_6) | Reference sales forecast | No challenger beat it (more than 15 tested); lead-1 WAPE 49.7%, routine sales 36.7% | Forecast page | [scorecard](../outputs/model_scorecard_20261107/README.md), [D3](../outputs/large_document_split_20261111/README.md) |
| Family ABC–XYZ (mapping v1.1) | Product classes and handling suggestions | A-X value kept 82% vs 60% for random groupings; passed | Products page (candidate, decision 015) | [family rerun](../outputs/family_rerun_20261111/README.md) |
| Per-family safety stock at 95% | Method check for stock buffers | 96.2% service (rule 90–98%); median buffer about 2.3× forecast | Not on dashboard; needs unit data | [family rerun](../outputs/family_rerun_20261111/README.md) |
| Day-20 mid-month estimate | Estimate of the current month's total | 28.8% vs 41.8% WAPE, bias −2.3%; passed | Not on dashboard; needs timely sales entry | [round 2](../outputs/accuracy_round2_20261111/README.md) |
| Large-order frequency | Stock and cash readiness, not prediction | Brier 5.8–9.5% better than all-history; narrow pass, amounts unpredictable | Forecast page | [patterns](../outputs/large_order_patterns_20261111/README.md) |

## Retired

| Model | Result | Evidence |
|---|---|---|
| Split forecast (routine plus large orders) for the total | Total not better than mean_6 at leads 1/3/6 | [D3](../outputs/large_document_split_20261111/README.md) |
| Seasonal naive, ETS, SARIMA, Ridge, HistGBDT and other tournament recipes | None met the win rule; ML had the highest error | [accuracy table](../outputs/model_accuracy_table_20261106/README.md) |
| Routine-sales methods (median_6, SES, combination) | Did not beat mean_6 on evaluation | [round 2](../outputs/accuracy_round2_20261111/README.md) |
| TSB for intermittent products | Worse than mean_6 at label and family level | [models 1–5](../outputs/models_1_to_5_20261111/README.md), [family rerun](../outputs/family_rerun_20261111/README.md) |
| Unit (quantity) forecasts | 18% worse than pesos; pack meaning unverified | [round 2](../outputs/accuracy_round2_20261111/README.md) |
| Hierarchical reconciliation | No change: mean_6 forecasts already add up | [models 1–5](../outputs/models_1_to_5_20261111/README.md) |
| Company-level 80% prediction ranges | 69–71% coverage (rule 75–85%) | [models 1–5](../outputs/models_1_to_5_20261111/README.md) |
| Day-15 mid-month estimate | Bias −5.4%; one registered retry made it −9.6%; final | [round 2](../outputs/accuracy_round2_20261111/README.md) |
| DII and RSI as forecast inputs | No significant association with sales; used as context only | [signal analysis](../outputs/signal_analysis_20261110/README.md) |

## Queued for re-test (registered 12 November 2026)

Retired models with a stated reason to expect a different result on unseen months. Plans are frozen; each runs once at
least 12 months after September 2026 are loaded ([queue](../outputs/retest_queue_20261112/README.md)). Status today: pending.

| Model | Change from the failed test | Pass rule |
|---|---|---|
| ETS | Fitted to routine sales instead of the total | Standard win rule vs mean_6 |
| 80% prediction ranges | Built on routine sales instead of the total | Coverage 75–85% |
| TSB | Approved families, discontinued families dropped | Standard win rule vs mean_6 |
| 4-method blend, routine sales (addendum R4) | New candidate from the exploratory search: 37.3% vs 37.8% | Standard win rule vs mean_6 |
| Growth-adjusted 6-month mean for budgeting (addendum R5) | New candidate: bias +0.4% vs −11.9% at 51.2% vs 49.4% error | Bias within ±5% and error at most 3 points above mean_6 |

R4 and R5 come from an [exploratory search](../outputs/exploration_20261112/report.html) on inspected months, where each
method choice used only errors known at the forecast date. Exploratory figures are not evidence; only the queued test on
new months can confirm them.

## Research only (shown on the dashboard, labelled "not approved")

| Model | Status |
|---|---|
| ABC classifiers (XGBoost, logistic) | Barely above the majority floor; prior-year class stays the baseline |
| Volatility-scaled ranges (PD3) | Met coverage narrowly; pre-2026 check failed; not activated |
| Unit baseline (BUPIRIGHT ampoules) | Too few cases to rank |
| External-variable regression | Joins and issue-time data not approved |

## Rules for changing this register

A retired model may get one new pre-registered attempt with a stated reason, and the outcome is final. Promotion to an
operational forecast or stock rule needs prospective evidence and business approval, neither of which exists today.
