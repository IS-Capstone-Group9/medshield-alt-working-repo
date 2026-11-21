# Per-model accuracy table — 6 November 2026

Accountable Data Analyst; single agent, self-review. Offline and read-only on retained case evidence. Nothing was fitted or selected, and no source, model, score, runtime or approval changed. Checked on `36aa42b` (`medshield/update_05`) with no tracked edits. Sales identity `e87cae21…ff10`, Delta 0, as recorded in the 5 November receipts; history ends September 2026.

**Every figure is retrospective.** All these outcomes were already inspected by earlier studies, so none is future accuracy, business acceptance or a procurement basis. Prospective accuracy remains unmeasured.

## What the percentages mean

| Measure | Definition | Read it as |
|---|---|---|
| **On-target rate** | Share of predictions within ±15% of the actual, boundary included | How often the forecast landed close. Higher is better |
| WAPE | `100 × sum(abs(prediction − actual)) / sum(abs(actual))` | Error. Lower is better |
| Bias | `100 × sum(prediction − actual) / sum(abs(actual))` | Negative means underforecast |
| ABC accuracy | Share of classes correct | Compare with the majority-class floor, and read with A recall |

The ±15% band was fixed before any on-target rate was computed. It is the upper end of the retained, unmet 10–15% error target, applied per prediction instead of in aggregate. It is a reporting band, not a client tolerance; none has been agreed. ±10% and ±25% rates are in the CSV.

`100 − WAPE` is not used: [MODEL_EXPLAINER.md](../../docs/MODEL_EXPLAINER.md#read-the-error-before-using-the-prediction) rejects reading WAPE that way. Money, classes and ampoules are not combined into one overall percentage, as the same guide directs.

## Result

- **No forecast reaches the 10–15% error target.** Lowest pooled WAPE is 61.1% for company and 24.9% for CALABARZON.
- **Company forecasts land within ±15% only 6.7–15.6% of the time;** CALABARZON 28.9–46.7%.
- **Complex models do not beat simple ones.** Ridge and HistGBDT have higher company WAPE (77–85%) than the simple means (61–63%), though with less bias. The simple means carry −18% to −19% company bias.
- **ABC classifiers barely clear the majority floor** (61.7%) and detect only a quarter to a third of actual A labels.
- Differences between neighbouring models are mostly noise (see Limits). This table ranks nothing and selects no model.

## PHP forecast tournament (15 scored recipes)

Each model: 90 predictions per scope (30 cases × leads 1/3/6), pooling the development, audit and inspected-extension windows. Pooling is descriptive, and only here to give one row per model.

| Family | Model | Company on-target | Company WAPE | Company bias | CALABARZON on-target | CALABARZON WAPE | CALABARZON bias |
|---|---|---:|---:|---:|---:|---:|---:|
| Simple baselines | Last value | 13.3% | 71.1% | -8.6% | 31.1% | 31.7% | -2.0% |
| Simple baselines | 3-month mean | 12.2% | 61.2% | -17.7% | 41.1% | 25.9% | -1.9% |
| Simple baselines | 6-month mean | 14.4% | 63.2% | -19.1% | 43.3% | 25.1% | -1.3% |
| Simple baselines | Seasonal naive | 15.6% | 72.1% | -15.5% | 45.6% | 27.9% | -4.8% |
| Statistical | ETS | 13.3% | 61.1% | -14.6% | 41.1% | 25.4% | -9.1% |
| Statistical | ETS damped | 11.1% | 65.4% | -10.6% | 34.4% | 28.5% | +4.7% |
| Statistical | SARIMA airline | 7.8% | 63.3% | -15.4% | 41.1% | 24.9% | +1.9% |
| Statistical | SARIMA AR seasonal | 6.7% | 76.9% | -9.4% | 37.8% | 25.5% | -12.7% |
| Machine learning | Ridge direct a1 | 11.1% | 85.2% | +2.6% | 41.1% | 27.3% | -7.3% |
| Machine learning | Ridge direct a10 | 8.9% | 81.0% | +1.7% | 46.7% | 25.1% | -6.5% |
| Machine learning | Ridge recursive a1 | 10.0% | 79.4% | -0.9% | 40.0% | 28.3% | -7.7% |
| Machine learning | Ridge recursive a10 | 11.1% | 77.3% | -1.4% | 42.2% | 26.0% | -7.8% |
| Machine learning | HistGBDT direct | 11.1% | 83.1% | -3.8% | 45.6% | 26.8% | -2.1% |
| New candidates (rejected) | Recent level + seasonal | 6.7% | 65.7% | -23.7% | 40.0% | 26.4% | -1.7% |
| New candidates (rejected) | Seasonal drift | 15.6% | 63.7% | -16.5% | 28.9% | 30.6% | -3.0% |

### By lead: on-target % / WAPE %

Thirty cases per cell. Window-level rows are in the CSV.

| Model | Co L1 | Co L3 | Co L6 | CAL L1 | CAL L3 | CAL L6 |
|---|---:|---:|---:|---:|---:|---:|
| Last value | 10.0 / 83.6 | 16.7 / 59.0 | 13.3 / 70.5 | 36.7 / 29.7 | 33.3 / 32.7 | 23.3 / 32.8 |
| 3-month mean | 13.3 / 66.0 | 16.7 / 51.2 | 6.7 / 65.7 | 33.3 / 24.4 | 46.7 / 26.4 | 43.3 / 27.0 |
| 6-month mean | 20.0 / 64.1 | 13.3 / 57.2 | 10.0 / 67.5 | 46.7 / 21.5 | 46.7 / 24.7 | 36.7 / 29.0 |
| Seasonal naive | 16.7 / 71.9 | 16.7 / 73.9 | 13.3 / 70.7 | 46.7 / 22.7 | 50.0 / 27.9 | 40.0 / 33.0 |
| ETS | 16.7 / 62.8 | 16.7 / 55.5 | 6.7 / 64.5 | 40.0 / 20.6 | 40.0 / 27.0 | 43.3 / 28.4 |
| ETS damped | 13.3 / 65.6 | 16.7 / 60.7 | 3.3 / 69.4 | 26.7 / 24.0 | 40.0 / 29.4 | 36.7 / 32.1 |
| SARIMA airline | 6.7 / 64.7 | 13.3 / 55.5 | 3.3 / 68.6 | 36.7 / 21.5 | 46.7 / 24.6 | 40.0 / 28.6 |
| SARIMA AR seasonal | 10.0 / 75.2 | 6.7 / 74.2 | 3.3 / 80.7 | 40.0 / 22.8 | 36.7 / 27.2 | 36.7 / 26.5 |
| Ridge direct a1 | 13.3 / 77.0 | 10.0 / 72.8 | 10.0 / 103.1 | 43.3 / 24.3 | 40.0 / 26.9 | 40.0 / 30.6 |
| Ridge direct a10 | 13.3 / 75.1 | 10.0 / 69.5 | 3.3 / 96.0 | 40.0 / 21.6 | 53.3 / 24.8 | 46.7 / 28.8 |
| Ridge recursive a1 | 13.3 / 77.0 | 10.0 / 68.8 | 6.7 / 90.6 | 43.3 / 24.3 | 40.0 / 28.3 | 36.7 / 32.2 |
| Ridge recursive a10 | 13.3 / 75.1 | 13.3 / 69.0 | 6.7 / 86.3 | 40.0 / 21.6 | 43.3 / 26.3 | 43.3 / 30.2 |
| HistGBDT direct | 16.7 / 76.3 | 6.7 / 78.5 | 10.0 / 92.9 | 46.7 / 20.3 | 43.3 / 28.9 | 46.7 / 31.2 |
| Recent level + seasonal | 6.7 / 60.4 | 13.3 / 62.1 | 0.0 / 73.4 | 36.7 / 22.2 | 46.7 / 27.2 | 36.7 / 29.8 |
| Seasonal drift | 10.0 / 69.7 | 23.3 / 62.4 | 13.3 / 59.8 | 23.3 / 26.0 | 33.3 / 30.1 | 30.0 / 35.6 |

Pooling hides instability. Across all 15 recipes, CALABARZON 3- and 6-month WAPE was 7.3–34.0% in the 7-case audit and 52.5–66.6% in the 4-case 2026 extension.

## Wider rolling study, lead 1: on-target % / WAPE %

45–57 rolling origins per cell across leads (50–57 at lead 1), same sales series as the tournament. Leads 3 and 6 are in the CSV. No candidate met the registered win rule in [the 6 November study](../model_accuracy_run_20261106/README.md), and higher rates below do not change that. For example, `combo_robust` (22.8% company) carries −14.0% bias against a ±5% guard.

| Method | company | BATANGAS | HOSPITAL | QUEZON | three_area_sum |
|---|---:|---:|---:|---:|---:|
| mean_3 | 14.0 / 49.7 | 40.4 / 25.9 | 14.0 / 58.4 | 30.8 / 46.6 | 16.0 / 48.6 |
| mean_6 | 19.3 / 49.7 | 33.3 / 26.6 | 20.0 / 57.8 | 34.6 / 39.3 | 20.0 / 48.1 |
| seasonal_naive_12 | 15.8 / 68.6 | 21.1 / 39.9 | 12.0 / 74.4 | 32.7 / 43.4 | 16.0 / 59.6 |
| median_6 | 21.1 / 46.9 | 31.6 / 27.2 | 12.0 / 58.8 | 34.6 / 35.4 | 12.0 / 48.9 |
| winsor_mean_12 | 14.0 / 52.9 | 36.8 / 28.6 | 4.0 / 59.2 | 36.5 / 35.4 | 16.0 / 48.3 |
| combo_equal | 19.3 / 51.2 | 33.3 / 26.8 | 14.0 / 57.2 | 38.5 / 39.7 | 18.0 / 47.1 |
| combo_robust | 22.8 / 48.1 | 35.1 / 26.2 | 20.0 / 57.2 | 28.8 / 39.9 | 16.0 / 47.9 |
| bias_mean_6 | 15.8 / 59.7 | 35.1 / 29.1 | 16.0 / 79.8 | 32.7 / 48.5 | 12.0 / 86.6 |

Company mean_6 shows 64.1% WAPE in the tournament and 49.7% here because the months differ. The tournament's 30 lead-1 targets are Jan 2023–Jul 2024, Jan–Jul 2025 and Jan–Apr 2026; the rolling study uses all 57 months from Jan 2022 to Sep 2026. Predictions and actuals agree on every shared target.

## ABC classifiers (exact recorded labels)

| Model | 2024 validation (83) | 2025 test (140) | Jan–Sep 2026 (210) | Pooled accuracy (433) | Pooled A recall | Pooled macro-F1 |
|---|---:|---:|---:|---:|---:|---:|
| Majority class (floor) | 53.0% | 59.3% | 66.7% | 61.7% | 0.0% (0/55) | 25.4% |
| Prior-year class | 60.2% | 60.7% | 67.6% | 64.0% | 32.7% (18/55) | 44.0% |
| Transition learner | 60.2% | 60.7% | 67.6% | 64.0% | 32.7% (18/55) | 44.0% |
| 3-year class memory | 60.2% | 57.1% | 66.7% | 62.4% | 32.7% (18/55) | 42.8% |
| 3-year balanced logistic | 60.2% | 57.9% | 65.2% | 61.9% | 36.4% (20/55) | 42.6% |
| XGBoost depth 2 | 59.0% | 63.6% | 67.6% | 64.7% | 25.5% (14/55) | 41.2% |
| XGBoost depth 3 | 59.0% | 62.9% | 67.6% | 64.4% | 25.5% (14/55) | 40.7% |

The transition learner made the same prediction as prior-year class on all 433 labels. Prior-year class remains the selected baseline. Accuracy intervals overlap the majority floor in every stage ([uncertainty review](../objective_model_assessment_20261106/README.md#6-follow-up-error-and-accuracy-uncertainty-same-day)). The separate rank-policy recipes are in [abc_results.json](../model_accuracy_run_20261106/abc_results.json); none met the win rule.

## BUPIRIGHT/HOSPITAL ampoule pilot

| Method | Lead 1 on-target (6 cases) | Lead 1 WAPE | Lead 3 on-target (4 cases) | Lead 3 WAPE |
|---|---:|---:|---:|---:|
| Last value | 16.7% | 52.0% | 0.0% | 53.8% |
| 3-month mean | 50.0% | 40.0% | 25.0% | 41.0% |
| 6-month mean | 16.7% | 37.3% | 25.0% | 32.1% |
| Seasonal naive | 33.3% | 31.6% | 50.0% | 30.0% |
| Median of four baselines | 16.7% | 35.3% | 25.0% | 30.8% |
| Recent level + seasonal | 16.7% | 37.3% | 25.0% | 32.1% |
| Seasonal drift | 0.0% | 37.8% | 0.0% | 47.7% |

One case moves these rates by 17–25 points, so no ranking is supportable. No operational method is selected.

## Prediction ranges (inherited, not recomputed)

Coverage is the share of actuals inside an 80% range, averaged across 15 cells. The registered rule requires 75–85% mean coverage and at least 12 of 15 cells in 70–90%.

| Method | Mean coverage | Cells in band | Registered rule |
|---|---:|---:|---|
| Percentile | 70.4% | 9/15 | Not met |
| Conformal, all errors | 76.5% | 8/15 | Not met |
| Conformal, last 24 errors | 76.8% | 11/15 | Not met |
| Conformal at 90% level | 88.1% | 8/15 | Not met (reported against 80%) |
| Volatility-scaled retry (PD3) | 75.7% | 12/15 | Met narrowly, retrospective; pre-2026 sensitivity fails; not activated |

Sources: [interval addendum](../model_accuracy_run_20261106/README.md#addendum--interval-recalibration-same-day), [PD3](../volatility_intervals_20261106/README.md).

## Earlier rejected experiments (inherited, not recomputed)

Quoted from [Current State](../../docs/CURRENT_STATE.md). All are company lead-1 PHP unless noted, and none qualified. Compare with mean_6: development 71.66%, audit 58.23%.

| Experiment | Reported WAPE | Why rejected |
|---|---:|---|
| Lagged activity regressors (31 Oct) | 68.08% development | Bias −10.24%; later errors worse |
| Signed component recipes (31 Oct) | 58.82% development | Bias −22.30%; later errors worse |
| Joint-affine target test (1 Nov) | 86.92 / 78.12 / 79.22% development | Worse than mean_6 |
| Category recipes (1 Nov) | 60.44% development | Bias −21.85%; audit 66.83% |
| Occurrence calibration (1 Nov) | 71.54 / 61.98 / 70.66% development | Failed gain/bias guard |
| Calendar scaling (5 Nov) | Higher in all three windows | Failed development guard |
| Halfway-shrunk growth, 6/12-month totals (6 Nov) | 18.10–25.56% | 0 of 4 cells passed |

## No accuracy percentage available

| Model or method | Status | Reason |
|---|---|---|
| Prophet (nine configurations) | Unscored here | `prophet` module absent, 1,620 null predictions. An earlier 24 October run reported 2025 MAPE 63.72–64.47% against last value 84.82%: a different target, window and metric, so not comparable and not in the table |
| DOH/PAGASA/NASA external-signal and surge models | No real score | Only synthetic fixture runs exist; reviewed joins and issue-time vintages are pending |
| MIMAROPA and Bicol forecasts | Excluded | 56/81 and 38/81 eligible months |
| Territory-wide medicine units | No score | No verified item/pack mapping or scoped quantity history |
| Collaborative recommender | No evaluation | Listed as not evaluated in current evidence |
| STL | Not a predictor | Retrospective decomposition, judged on source and component checks |
| Observed ABC/Pareto | Not a predictor | Deterministic calculation of recorded contribution |
| EOQ/ROP, allocation, MCDA | Not predictors | Judged on arithmetic and feasibility using entered assumptions; no measured inventory outcome |

The undated legacy [model_evaluation_report.md](../model_evaluation_report.md) (monthly quantity; Prophet MAPE about 1,640%, XGBoost 166.79%, SARIMA 220.82%) was not recomputed and is not current evidence.

## Limits

- **Small, dependent samples.** With 90 pooled predictions, the Wilson 95% interval for 14/90 is 9.5–24.4% and for 42/90 is 36.7–56.9%. Those treat predictions as independent, which they are not, because leads share target months. Gaps of a few points between models are not meaningful. For ABC, 277/433 gives 59.3–68.4%, which contains the 61.7% floor.
- **On-target rate and WAPE can disagree.** Recent level + seasonal has the lowest company lead-1 WAPE (60.4%) but only 6.7% on-target. Read both, with bias.
- **Target scope.** Itemized recorded PHP sales excluding contracts, not complete company revenue or physical demand. It holds 47.7–99.7% of stated sales by year for 2020–2026, so 2023–2026 compare unlike populations ([plan](../analytical_improvement_plan_20261106/README.md)).
- **Labels.** ABC labels are exact recorded labels, not verified SKUs; 2026 is partial.

## Verification

| Criterion | Result | Evidence |
|---|---|---|
| Every inventory model has a row or a stated reason | Pass | Sections above against [MODEL_EXPLAINER.md](../../docs/MODEL_EXPLAINER.md) |
| WAPE/bias match the retained 551-row table | Pass | 284 forecast rows reconciled |
| ABC metrics match the retained table | Pass | 21 rows; pooled accuracy rebuilt from raw classes |
| Rolling WAPE matches retained results | Pass | All 120 method cells; four methods rebuilt independently |
| On-target rates recomputed separately | Pass | Exact-fraction, standard-library [verify.py](verify.py) with no import of [build.py](build.py) or `rolling_accuracy` |
| Hand-solved edge cases | Pass | Inclusive boundary, negative actual, zero actual |
| Both studies score the same series | Pass | Actuals and mean_6 predictions agree on all shared targets |
| Input integrity | Pass | Hashes match the retained 5 November verification |
| Verifier detects errors | Pass | Three deliberately corrupted cells in a scratch copy all failed |
| Live gateway read, new fits | Not run | Out of scope. The 5 November packet matched 444 served groups to API captures; this packet inherits that |

[verification.json](verification.json) records 3,834 checks, 0 failures. On-target rates for `median_6` and the three baselines are recomputed independently; the other four rolling candidates are reconciled on WAPE only. Same-agent self-review, so not independent review.

Run from the repository root: `PYTHONPATH=. python -X utf8 outputs/model_accuracy_table_20261106/build.py`, then `python -X utf8 outputs/model_accuracy_table_20261106/verify.py`.

Data: [forecast-accuracy.csv](forecast-accuracy.csv) (545 rows, every model, lead and window) · [abc-accuracy.csv](abc-accuracy.csv) · [summary.json](summary.json).

## Skills applied

[analytics-frameworks.md](../../.skills/analytics-frameworks.md): forecast error, bias and same-population rules, accuracy versus A recall, no causal or operational claims, separate recomputation. Execution contract: evidence identity and pass/fail/not-verified reporting. [database-standards.md](../../.skills/database-standards.md) not needed: no join or lineage change.

Owners unchanged: model owner registers any new experiment; data operator supplies a controlled snapshot for prospective scoring; Adrian, adviser and client own the D1 error wording and any acceptable-error tolerance.
