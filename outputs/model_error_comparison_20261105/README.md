# Model error comparison — 5 November 2026

The new recipes lowered error in several small historical windows. All 14
development checks rejected the new PHP and ABC candidates. The BUPIRIGHT
seasonal-naive baseline still had the lowest MAE at both leads. Production
model decisions require prospective evidence and the applicable approvals.

[Full model table](model-metrics.csv) includes every retained PHP tournament
recipe, ABC comparator and ampoule baseline in the compared studies, alongside
the new candidates. Each row identifies the series, stage, lead, cohort, support
and metrics. Unavailable fit reasons are retained. ABC rates are fractions in
the export. WAPE and normalized bias are percentages.

## Summary

| Scope and lead | Comparator | New candidate | Development or pilot | Inspected audit | Inspected extension |
|---|---|---|---|---|---|
| Company PHP, 1 month | Mean6 | Recent level + seasonal effect | WAPE 71.66% → 77.00% | 58.23% → 44.20% | 56.53% → 47.09% |
| Company PHP, 3 months | Mean3 | Recent level + seasonal effect | WAPE 68.41% → 85.42% | 45.46% → 61.19% | 36.41% → 35.21% |
| Company PHP, 6 months | Mean6 | Seasonal drift | WAPE 96.55% → 96.32% | 58.16% → 60.52% | 56.79% → 36.69% |
| CALABARZON PHP, 1 month | Mean6 | Recent level + seasonal effect | WAPE 22.19% → 22.64% | 17.40% → 26.28% | 26.14% → 10.87% |
| CALABARZON PHP, 3 months | Mean6 | Recent level + seasonal effect | WAPE 21.43% → 24.58% | 7.30% → 13.44% | 58.56% → 54.11% |
| CALABARZON PHP, 6 months | Mean3 | Recent level + seasonal effect | WAPE 20.98% → 23.63% | 18.82% → 27.26% | 58.51% → 55.26% |
| Financial ABC | Prior-year class | Three-year balanced logistic | Accuracy 60.24% → 60.24%. A detected 6/11 → 5/11 | Accuracy 60.71% → 57.86%. A detected 8/19 → 10/19 | Accuracy 67.62% → 65.24%. A detected 4/25 → 5/25 |
| BUPIRIGHT ampoules, 1 month | Seasonal naive | Recent level + seasonal effect | MAE 13.17 → 15.56 on six cases | | |
| BUPIRIGHT ampoules, 3 months | Seasonal naive | Recent level + seasonal effect | MAE 9.75 → 10.42 on four cases | | |

The PHP columns each use 19, seven and four cases per lead, respectively.
The company lead-one candidate had −40.83% normalized bias on audit even with
its lower WAPE. The CALABARZON lead-one extension gain followed an audit
regression. The ABC logistic validation macro-F1 fell from 0.5367 to 0.4984.
Three-year class memory tied persistence in validation and was worse on later
macro-F1. Both new unit methods regressed against seasonal naive at both leads.
The recent-level candidate equaled mean6 in the short unit history because
no matching historical origin had six preceding observations.

## Scope of unavailable scores

| Model or scope | Reason and owner |
|---|---|
| MIMAROPA and Bicol financial forecasts | 56/81 and 38/81 observed eligible months. Source owner needs a defensible complete window or a separately registered incomplete-history design. |
| Real DOH/PAGASA/NASA revenue ablation and surge models | Reviewed joins and issue-time provider vintages are pending. The source and external-model owners hold these dependencies. Existing fixture metrics measure workflow behavior. [Fixture scope](../wp5_external_dii_rsi_ablation_20261030/README.md) |
| Territory-wide medicine units and inventory outcomes | Verified item/pack mappings, scoped quantity history and observed stock, lead-time and expiry outcomes are needed. Source and operations owners hold these dependencies. |

Observed ABC, STL and scenario optimization are documented separately because
their evaluation concerns source reconciliation, decomposition or feasibility.
See the [model inventory](../../docs/MODEL_EXPLAINER.md).

## Method and verification

Data Analyst accountable with QA and documentation self-review. The experiment
reuses pinned original Gold captures and the fixed ABC label partitions.
Both seasonal recipes use only the contiguous history available at their origin.
The ABC classifier's scaler and coefficients fit the training-label partition
only. Its prior-year portfolio features come from already recorded years. The
later 2026 ABC target covers January–September. All outcome windows had
already been inspected. Absolute normalized bias and the 5% MAE gain rule
apply to PHP development only. The ABC guard requires a macro-F1 gain of 0.02
and no A-recall loss on 2024 validation. [Frozen rules and inputs](registration.json)

The [runner](../../services/analytics_service/jobs/compare_model_errors.py)
created the [development gates](development-gates.json) before later scoring.
The [case evidence](cases.json) and [full score data](summary.json) retain
regressions and the candidate comparisons. A separate standard-library checker
recomputed the new forecast arithmetic, actuals, support, calendar keys,
forecast error measures and ABC confusion metrics. It passed 17,509 checks
across 551 score rows. The 25 [focused tests](tests.log) passed.
[Verification and hashes](verification.json)

The runner's `register` and `execute` actions take `--output` with a new
directory. Reproduce the verifier in a separate complete copy of this packet
under `outputs/` without the generated table, test log or verification receipt.
Local evidence remains separate from the Databricks/Gateway runtime.

The next accuracy comparison needs new approved observations. The source
operator and model owner own controlled issue snapshots and actuals. They also
own investigating legitimate dated order and tender inputs for the large PHP
misses and verifying label history for ABC before any new research registration.
