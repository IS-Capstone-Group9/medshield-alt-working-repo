# Model register

## Retained model set — 3 December 2026 (draft, decision 072 awaiting approval)

Simple references stay the forecasts; complex models keep only the jobs they passed. **Retained:** mean_2 quarterly receipts (9.99%), segment mean_2 (9.7/15.6/18.8%), mean_6 monthly (14.0% receipts, 32.7% routine pesos), quarterly 80% ranges (72.7%, 81.8%), Day-20 estimate (28.8% vs 41.8%), P5 XGBoost (AUC 0.87), activity watchlist (offline), large-order chance and Government range, late-reorder flag P4, dengue NB GLM (outlook only). **Supporting:** STL/SARIMA, seasonal naive (FVA baseline), ARIMA(1,1,1) (best observed, did not generalize), ABC–XYZ, 95% safety stock. **Retired to comparison evidence:** every other forecast and classifier listed below. No figure or threshold changes. [Decision 072](DECISIONS.md#072-retained-predictive-model-set-draft--awaiting-adrians-approval).

## SO4 replay with client operating inputs — 2 December 2026

Post-hoc (not pre-registered), 278 ingredients on catalog v2. Client lead time 7–30 days and shelf life 24–36 months: SINGLE 84.8–91.4% routine fill, ₱12.3M–₱26.0M stock, 1.5–3.7% simulated expiry (₱0.66M–₱1.99M/yr; client reports ₱0.5M–₱1M actual). The 12-month assumption overstated expiry two to five times. Ordering unchanged; stock held, not expiry, is now the main cost of more coverage. Applies to routine, non-contract replenishment (buying is contract-driven). [Evidence](../outputs/so4_client_inputs_20261202/README.md).


## Prescriptive tools — Growth Scenario (SO4), 24 November 2026

*(Removed 29 November 2026, [decision 041](DECISIONS.md#041-growth-scenario-removed-supersedes-037).)*

Decision 037 adds a what-if tool for planner-entered growth, buyer segments and preparation.
It scales the registered receipt, routine sales and readiness baselines using recorded eligible
net-sales mix. The tool compares unused carrying and simulated expiry exposure against unmet
workload and routine sales value for cash-first, full-stock and staged preparation. Simulated
expiry is 7.8% in the single-policy replay at a 12-month shelf life. This entry is Scenario only
and carries no forecast or purchase approval.
[Decision 037](DECISIONS.md#037-growth-scenario-supports-so4-what-if-planning) · [Verification](../outputs/growth_scenario_20261124/README.md)

## Dashboard review navigation — 24 November 2026

The dashboard model list now defaults to Study focus for the recorded-sales breakdown, prior-year ABC comparison and seasonal preparedness views. Eleven failed research tests move out of the compact list into the Research archive; their original findings, verdicts and exact-evidence exports remain available. Other retained, waiting and benchmark entries remain filterable, with an All fallback for older registers without study IDs. These presentation changes add no accepted model, forecast activation or procurement approval. [Integration evidence](../outputs/nicolai_frontend_merge_20261124/README.md).

## Disease & Weather Medicine Outlook Stage 1 and seasonal timing test — 23 November 2026

| Model | Job | Result against its rule | Evidence |
|---|---|---|---|
| Dengue case forecast (NB GLM: recent cases, calendar month, population; rain severity index tested) | Outlook Stage 1 (decision 033): reported dengue cases 1 month ahead, 7 provinces; never a sales input | 27.5% WAPE vs 47.2% best simple rule, both years; rain adds no skill (p 0.29) → used **without** weather claims; 80% coverage 83% | [Stage 1](../outputs/disease_outlook_stage1_20261123/README.md) |
| Leptospirosis case forecast | Outlook Stage 1 | FAIL (2025 worse than calendar mean); outlook uses risk calendar | same |
| Pre-season / in-season timing (infection medicines) | Test of seasonal buying | Apr–Jun 1.16×, Jul–Oct 0.99×; both FAIL | [timing test](../outputs/preseason_procurement_test_20261123/README.md) |

## Receipt forecast (decision 031) and model redirect — 23 November 2026

Model redirect (pre-registered, second freeze `dfb0b87`): all 23 benchmark model families on routine receipts, lines and
pesos (monthly) and receipts (quarterly). None passed the win rule on any target; every model's error roughly halved on
receipts. [Evidence](../outputs/model_redirect_20261123/README.md). Receipt forecast (pre-registered, sha `272081b0`):
October 2026 109.5 receipts (83–140; 14.0%, coverage 81.8%), Q4 2026 328.5 (278–378; 10.0%, coverage 81.8%). Receipts ×
value-per-receipt peso range not adopted (coverage 36.4%). Databricks view `sales_routine_activity_v1` matches the input in
all 107 months. [Evidence](../outputs/receipt_forecast_20261123/README.md).

## Count-target study — 23 November 2026

Pre-registered (`131db9a`), routine, lead 1, 33 test months, six-month mean on each target: delivery receipts 14.0% WAPE
(bias −3.7%; supported as more predictable than pesos), lines 27.1% (not significant), pesos 32.7% (−20.0%). Value per
receipt drives peso error. [Evidence](../outputs/count_target_20261123/README.md).

## Decision-grain study — 23 November 2026

Pre-registered (`1f21449`), routine sales, test 2024Q1–2026Q3. Reference errors by grain: rolling 3-month 27.8%, company
quarter 32.0%, company month 32.7%, region × quarter 33.8%, buyer × quarter 42.1%, ingredient × quarter 78.2%. Challengers
(region and buyer last-quarter, rolling 12-month mean, ingredient top-down split) all failed; bias about −20% at every grain.
[Evidence](../outputs/decision_grain_20261123/README.md).

## SO4 third test: occurrence × size — 22 November 2026

Pre-registered (`96c4af3`), 246 medicine ingredients, replay 2022–2026, rule H vs the single policy. OCC (XGBoost
sell-next-month probability × recent selling-month sizes, 95%/90% point) served 88.5% vs 87.0% but held +56% stock with
17.8% vs 7.8% expired: failed on stock and expiry. Classifier calibrated (Brier 0.122 vs 0.130 baseline).
[Evidence](../outputs/so4_occurrence_size_20261122/README.md).

## Accuracy round 4 and model jobs — 22 November 2026

Pre-registered (`f8f796f`), company routine PHP, lead 1, 33 test months; mean_6 32.7%. Smeared log mean_6 31.2% (bias
−16.9%), ratio-corrected global XGBoost 30.1% (−15.2%), Tweedie global XGBoost 45.3% (+2.1%): all failed the interval,
bias and both-halves checks. Separate pandas code reproduces REF and LOG_SM to four decimals.
[Evidence](../outputs/bias_correction_round4_20261122/README.md). Model jobs from decision 027:

| Model | Job (decision 027) | Status of that job |
|---|---|---|
| mean_6 / quarterly 80% range | Planning baseline, shown as a range | Reference (decision 017); range passed (72.7% coverage) |
| Day-20 estimate | Current-month estimate (where this month will close) | Passed; Forecast page |
| XGBoost / gradient boosting | Classification: will a family sell next month; stock-preparation watchlist | P5 passed (AUC 0.87); watchlist offline candidate |
| Large-order chance and ranges | Readiness (cash and stock), never added to the forecast | Narrow passes; Forecast page |
| SARIMA / STL / Prophet / seasonal naive | Description: seasonality, unusual months, risk calendar | Comparison outputs only |
| ABC–XYZ, demand classes | Which products get careful planning vs a simple rule | Family ABC–XYZ passed (decision 015) |
| Safety stock at 95% | Buffer sizing once billing units are verified | Method passed (96.2%); needs units |
| Log mean_6, global XGBoost variants, Theta, Ridge, ensembles | Retired as company forecasts; kept as comparison evidence | Failed rounds 1–4 |

## Transformation round 2 — 21 November 2026

Pre-registered (`241aa6a`), company routine PHP, lead 1, 33 test months, settings chosen on 2022–2023. Box-Cox (λ 0.25,
mean_6) 33.4%, STL seasonal adjustment 49.0% (significantly worse), quantity × price 32.7% (selected setting identical to
mean_6; design flaw disclosed), hierarchy by ATC group (SES bottom-up) 33.8%: all failed vs mean_6 32.7%.
[Evidence](../outputs/transformation_round2_20261121/README.md).

## Multi-scale benchmark — 21 November 2026

Pre-registered (`7484a43`); 23 model families at five scales (company routine quarterly, company total and routine
monthly, 13 ATC groups, top 50 ingredients), lead 1, 33 test months. No challenger passed at any scale. References: MEAN2
32.0% (Q), mean_6 41.8% (LT), 32.7% (LR), 53.9% (M), 86.2% (S). Machine learning (per-series and pooled RF, HGB, XGBoost,
LightGBM) ranked in the lower half everywhere; Prophet in the bottom four. Ingredient MEDIAN6 80.2% had a significant
error reduction but −40.7% bias (fail). [Evidence](../outputs/multiscale_benchmark_20261121/README.md).

## Preprocessing and scale round — 21 November 2026

Pre-registered (`72bc664`); log, price-index, outlier-cap and working-day preprocessing for mean_6, Theta, Ridge and the
global model, selected on 2022–2023, tested on the 33 routine months. Selected: Theta inflation-adjusted 33.5%, Ridge log
39.6%, global XGBoost (squared error) 92.5% (bias +58%); all failed vs mean_6 32.7%. Log has the lowest test errors (mean_6
30.7%, Theta 30.3%) but is worse in development; it is an upward bias shift. [Evidence](../outputs/preprocessing_round_20261121/README.md).

## Accuracy round 3 — 21 November 2026

Pre-registered (`17fcac6`), company routine PHP, lead 1, 33 test months 2024-01–2026-09; mean_6 32.7% WAPE. Equal-weight
ensemble (mean_6, Theta, global, pattern) 35.7% (bias −27.2%), method per ingredient pattern (mean_6/SBA/none) 38.9%
(−31.1%), global XGBoost across ingredients summed 46.2% (−40.8%): all failed. Secondary: the global model's ingredient-level
WAPE was 85.2% vs 94.1% for per-ingredient mean_6 (median objective; medians do not sum to totals).
[Evidence](../outputs/accuracy_round3_20261121/README.md).

## ARIMA(1,1,1) second chance on receipts — 24 November 2026

Pre-registered (`9ddf5222…`), single challenger, seven quarterly routine-receipt series pooled, 2024Q1–2026Q3: ARIMA
17.7% vs two-quarter mean 16.0%; interval +1.3 to +22.3 (ARIMA worse); worse in the first half. **Did not win.** Its 8.73%
on the company total did not generalize (private accounts 18.4% vs 9.7%). [Evidence](../outputs/arima_receipts_20261124/README.md).

## Activity breakdown forecasts — 23 November 2026

Pre-registered (rules SHA `24cc63e0…`), one run, 2020-01–2026-09, test 2024Q1–2026Q3 / 2024-01–2026-09; simple
references (mean of last 2 quarters / 6 months); no challenger won anywhere. **Usable:** routine receipts from private
accounts, 9.7% WAPE, coverage 81.8% (Q4 2026: 135.5, range 109–158). **Not usable:** routine receipts for government
56.7%, hospital 27.5%, house accounts 28.2%, QUEZON 15.6%, BATANGAS 18.8%, MARINDUQUE 80.0% (CAM SUR, CAM NORTE and CAVITE
too sparse); lines per receipt 21.1%; distinct products 28.8%; gross margin % MAE 4.8 pts. Large-order chance by buyer type
failed for every type (government Brier 0.261, hospital 0.329). **Decision 035:** private accounts, QUEZON and BATANGAS approved for planning under a 20% bar set after the results. [Evidence](../outputs/activity_breakdown_20261123/README.md).

## SO4 stock-policy challengers — 21 November 2026

Two pre-registered replays (246 medicine ingredients, Jan 2022–Sep 2026, 14-day lead time, first-expiry-first-out,
lost sales; shelf life 12 months shown). The single policy (6-month mean plus error buffer, all demand) stays the reference:
87.0% routine served, ₱12.58M average stock, 7.8% expired. Segment policy (decision 024 readings): 68.5% / ₱4.96M / 4.1%,
failed service. Routine-stock policy (large orders to order): 76.1% / ₱6.69M / 7.4%, failed service. XGBoost 95% quantile
buffer (XGBoost 3.4.1, retrained yearly): 88.3% / ₱14.93M / 14.8%, calibrated (94.4% coverage) but failed stock and
expiry. Two months of cover (descriptive): 80.8% / ₱8.14M / 5.1%. [First test](../outputs/so4_segment_policy_20261121/README.md),
[second test](../outputs/so4_hybrid_xgb_20261121/README.md).

## Historical synthesis and October constraint — 19 November 2026

[Final historical comparison](../outputs/historical_model_closeout_20261119_7a5ab6d6/README.md) combines four family-selected adaptations, mean_6 and earlier SARIMA/Theta/calendar-SARIMAX/seasonal-naive comparisons in a separate Gold-backed Research panel. Same33 routine-PHP targets; existing36-entry register and original predictions remain intact. Ridge31.7942% versus mean_632.6732% fails full guards; overall development choice remains weighted averaging. No promotion or prospective confirmation. October2026 sales are unavailable per Adrian; later-month acceptance remains unmet with current inputs. Five diagnosed misses and signed contributions remain descriptive, without outcome-based exclusion or causal claims.

## Additional offline adaptation comparison — 18 November 2026

Nine fixed settings across recent-weighted mean, fixed-alpha exponential smoothing, capped residual-corrected mean and local-scale Ridge were tested on the same routine-PHP lead1 target. Development-selected family assessment WAPE is32.5446%,32.7971%,35.8556% and31.7942%, respectively; reference mean_6 is32.6732%. Local Ridge improves the prior reported41.9798% same-target Ridge, with a revised36-row, three-ratio-feature specification. Settings were chosen using2022–2023 development WAPE only; the overall choice is recent-weighted mean. All2024–2026 assessment outcomes were already inspected in earlier studies.

**All four family choices fail the full numerical guard.** Lower historical WAPE for Ridge/weighted mean does not establish a reliable replacement or prospective gain. All570 candidate/reference cases are retained; ten focused tests and33,556 independent numerical assertions pass, actual second execution is refused, and comparison controls reconcile. [Frozen protocol, all settings, traces, predictions and limits](../outputs/sales_only_improvement_20261118_2f24b69e/README.md). No source/runtime/model activation, altered R1/R4 queue, accepted new month, business/adviser approval or original-objective credit. This offline comparison is additional to the unchanged36-entry gateway review, not a new published register candidate.

## Additional offline challenger: calendar-only SARIMAX — 18 November 2026

One fixed SARIMAX with target calendar weekday-count X was tested on the same routine-PHP lead1 targets: assessment WAPE **37.6467%** versus mean_6 **32.6732%** and fresh no-X SARIMA **38.3366%**. Bias−14.0847%; paired/bias/both-halves guards fail. All57 candidate/control forecasts available, with23/24 starting-parameter warnings retained. Earlier SARIMA already used the SARIMAX library without X; this is a genuine calendar-input test, not a renamed fit. It is not order-aware, disease/weather-driven or a test of verified company operation days.

[Protocol, source, controls, fit warnings, exact predictions and verification](../outputs/sarimax_challenger_20261118/README.md). Negative result retained without activation; future/order-aware performance remains unmeasured. Prior control forecasts have explicitly recorded numerical drift, not an exact-cent reproduction claim. This additional offline result and Theta remain separate from the unchanged36-entry gateway review.

## Additional offline challenger: non-seasonal Theta — 18 November 2026

One fixed additional Theta candidate was evaluated after the 36-entry review. Routine itemized PHP, lead 1, 33 assessment targets in 2024-01–2026-09: WAPE **33.3752%** versus mean_6 **32.6732%**, bias **−16.7174%**, wins 17/33. Paired 90% difference interval crosses zero; bias and both-halves guards fail. All 57 development/assessment fits available with zero warnings. Retain as a negative exploratory result; no activation or altered acceptance rule. Earlier missing months remain gaps; the fixed adapter uses the latest contiguous calendar run beginning January 2020.

[Protocol, source/fit traces, chart, CSV and checks](../outputs/theta_challenger_20261118/README.md). This new offline result is additional to the unchanged immutable 36-entry gateway response described below. No new retrospective score is treated as prospective evidence. Order-aware regression remains untested because no verified issue-time order archive was identified in the scoped source check; delivered contract records do not supply advance knowledge.

## Full register review and fresh historical tests — 18 November 2026

All **36** gateway-register entries now open **Research → Model results and test review** with source-bound outputs, original status, CSV/evidence, next action and fresh-test status. Grouped entries retain individual recipes. There are 13 historically retained, 14 failed, five waiting and four benchmark groups; these counts are not a count of newly fitted estimators or operational approvals. The UI uses “Retained method” instead of “In use”. Dedicated SARIMA/seasonal comparisons remain available.

19 historical rerun jobs, original/both-comparator ABC refits, logistic comparison and PD3 replay preserve original results (84,697 field assertions; zero material differences). DII/RSI cannot receive a fresh raw reconstruction from the retained Markdown alone. New-month tests remain pending at 0/12. O4 original T2 failed where its half-window comparator was infeasible; later supplementary simulation does not overturn that rule or validate the revised policy-v2 cohort. [Scope, exact coverage and live checks](../outputs/all_models_20261118/README.md). No model activation or business/adviser approval.

## Comparison outputs and improvement review — 18 November 2026

All ten failed screenshot methods now have **View results and next step** in Forecast → Past accuracy → Models tested. They open the corresponding selection in Research → Tested methods and next steps: split total, day-15, DII/RSI, category links, surge alerts, W1/W2, P1/P3 and P90 reserve. Original statuses and acceptance rules remain unchanged. The explorer preserves historical scope/units, raw-versus-usable verdicts, full retained rows and source-bearing comparison/evidence CSVs. It does not activate these methods. Existing day-20 and Government amount-range alternatives have different timing/tasks; registered R2 and new source/identity/vintage requirements remain pending. [Full investigation and checks](../outputs/research_outcomes_20261118/README.md).

Status of every model assessed for MedShield, as of 18 November 2026. **Every model marked In use passed its
pre-registered rule; failed models are retired, not retuned.** All results are retrospective (months already inspected),
so none is future accuracy, business approval or a procurement basis. Prospective accuracy is unmeasured: the
forward-test windows for November and December 2026 lack new sales data
([runbook](../outputs/forward_test_december_2026/README.md)).

For future sales forecast challenger studies, the standard win rule requires the paired 90% block-bootstrap
interval for the error difference to lie entirely below zero, **absolute normalized bias of 15% or less**,
and lower error than the reference in both halves. A pre-registered protocol can require a stricter interval.
Earlier studies and frozen protocols retain their own rules and verdicts, including the 5% bias limit
where registered. [Decision 038](DECISIONS.md#038-sales-forecast-challenger-bias-limit-is-15).

**SARIMA comparison update, 18 November:** the Forecast Research view now retains one numerically safer diagnostic specification, with matched assessment WAPE **38.3353%** versus **32.6732%** for mean_6 and bias **−14.7346%** over 33 routine-PHP cases. All 57 fits converged; 24 starting-parameter warnings remain visible (23 development, one assessment). The earlier extreme development error was reproduced even with reported convergence. This scoped diagnostic check preserves earlier results and does not revive SARIMA as the reference. [Evidence, CSV, method and verification](../outputs/sarima_comparison_20261118/README.md). Open **View comparison** on the SARIMA model-list row.

Seasonal-naive **comparison output** added 18 November (not a new in-use forecasting model): **Forecast → Research**, linked from its model-list row, repeats exactly last year's month and compares it to mean_6. Same 33 retrospective routine-PHP targets as SARIMA: **57.4494% versus 32.6732% WAPE**, bias **−24.9548%**, seasonal wins **7/33**. No training, future forecasts or activation. [Source/metrics/export verification](../outputs/seasonal_naive_comparison_20261118/README.md). Earlier company-total results keep their own scope.

## In use

| Model | Purpose | Result against its rule | Where | Evidence |
|---|---|---|---|---|
| 6-month mean (mean_6) | Reference sales forecast | No challenger beat it (more than 15 tested); lead-1 WAPE 49.7%, routine sales 36.7% | Forecast page | [scorecard](../outputs/model_scorecard_20261107/README.md), [D3](../outputs/large_document_split_20261111/README.md) |
| Family ABC–XYZ (mapping v1.1) | Product classes and handling suggestions | A-X value kept 82% vs 60% for random groupings; passed | Products page (candidate, decision 015) | [family rerun](../outputs/family_rerun_20261111/README.md) |
| Per-family safety stock at 95% | Method check for stock buffers | 96.2% service (rule 90–98%); median buffer about 2.3× forecast | Not on dashboard; needs unit data | [family rerun](../outputs/family_rerun_20261111/README.md) |
| Day-20 mid-month estimate | Estimate of the current month's total | 28.8% vs 41.8% WAPE, bias −2.3%; passed | On the Forecast page since 21 Nov 2026 (`GET /api/forecast/month-end-estimate`) as a replay only: September 2026 is the last month the client can provide | [round 2](../outputs/accuracy_round2_20261111/README.md) |
| Large-order frequency | Stock and cash readiness, not prediction | Brier 5.8–9.5% better than all-history; narrow pass, amounts unpredictable | Forecast page | [patterns](../outputs/large_order_patterns_20261111/README.md) |

Note, 16 November 2026: the family ABC–XYZ panel was being removed from the Products page whenever the page opened, from
11 November until a fix on 16 November (a page cleanup step deleted runtime panels along with sample tables). Its
endpoint and figures were correct throughout; a browser test now covers it.

## Comparison benchmarks (in use, as comparators only)

These failed as forecasters, but their job in the evaluation is to be compared against. Each supports only the claim
listed; none is used to forecast. Evidence: [accuracy table](../outputs/model_accuracy_table_20261106/README.md).

| Benchmark | Result | Claim it supports |
|---|---|---|
| Seasonal naive | Company total: 68.6% WAPE vs 49.7% for mean_6 | Repeating last year's values did not outperform mean_6 on this target; this alone does not prove all seasonality absent |
| Last value, 12-month mean, 6-month median, simple combinations, routine-sales alternatives | None beat mean_6 under the win rule | The reference was not cherry-picked |
| SARIMA | 63.3–76.9% WAPE | Classical seasonal models do not beat a simple average here |
| Ridge, HistGBDT | 77.3–85.2% WAPE, the highest | Machine learning needs more history than 81 months |
| Large-order chance (long-run share since 2020; added 15 Nov) | Holdout 2024–2026: Brier 0.216 vs 0.25 coin flip; predicted 61% vs 70% observed; narrow pass | A floor for the chance of a large order next month ([profile](../outputs/large_order_profile_20261115/README.md)) |
| Large-order range (10th–90th percentile of last 24 months; added 15 Nov) | Coverage 83% (2021–2023) and 73% (2024–2026), rule 70–90%; all 15 misses above the range | A floor for next month's large-order value ([profile](../outputs/large_order_profile_20261115/README.md)) |
| Government large-order range (P1, 17 Nov) | Coverage 77.8% (2021–23) and 78.8% (2024–26), rule 70–90%; passed | Readiness amount for government tenders ([new targets](../outputs/new_prediction_targets_20261117/README.md)) |
| Late-reorder flag per area (P4, 17 Nov) | Late areas lapsed 88% vs 7%; passed, inflated by dormant labels; active-area exploratory 42% vs 7% | Candidate sales follow-up list ([new targets](../outputs/new_prediction_targets_20261117/README.md)) |
| Top family sells next month (P5, 17 Nov) | Test 2024-01 to 2026-08, 3,448 cases: Brier 0.142 vs 0.244 for "sold last month"; AUC 0.87; predicted 47% vs 42% observed; passed all four checks | Eligible for a dashboard "likely to sell" list for class-A families ([P5/P6](../outputs/predictive_targets_20261117/README.md)) |
| Routine sales by therapeutic group (P6, 17 Nov) | Test WAPE 70.1% vs 78.5% last value and 73.1% top-down, but the gain was not reliable and bias was −17.9% (limit 5%); failed | Company-level routine forecast stays the reference; groups are description only ([P5/P6](../outputs/predictive_targets_20261117/README.md)) |
| Second chance with 2017–2019 history and units (18 Nov) | Routine PHP: SARIMA 35.9%, Ridge 42.0%, HistGBDT 45.3%, seasonal naive 57.4% vs 32.7% for mean_6; units per product: all far worse because 7 of 10 products stopped selling under the same names in 2024–26; none passed | More history and a units target do not rescue these models; units need the product master first ([second chance](../outputs/forecast_second_chance_20261118/README.md)) |
| Disease → Quezon sales (18 Nov, after decision 021) | Routine sales of matching products: dengue ρ +0.10 (Holm 0.73), leptospirosis −0.07 and −0.29; with big orders −0.37 to +0.07; failed | Decision 017 confirmed on territory-matched data covering 80% of sales ([Quezon test](../outputs/quezon_disease_sales_test_20261118/README.md)) |
| Prophet and Prophet + external regressors (18 Nov, prophet 1.5.0) | Test 2024-01 to 2026-09, lead 1: total sales 65.6% / 63.6% WAPE vs 41.8% for mean_6; routine 52.6% / 53.7% vs 32.7%; both failed | Prophet does not beat mean_6; Quezon rain, dengue, leptospirosis and ONI (lag 1) add nothing ([Prophet test](../outputs/prophet_test_20261118/README.md)) |
| Units per generic, renamed labels merged (18 Nov) | 7 generics (selected on 2020–23), test 2024-01 to 2026-09: mean_6 82.8% WAPE; HistGBDT 95.3%, SARIMA 97.5%, seasonal naive 99.9%, Ridge 193.8%; none passed | Merging by candidate generic name fixed continuity, but unit demand is too lumpy to forecast; needs verified billed units ([generic units](../outputs/generic_units_test_20261118/README.md)) |
| Bottom-up routine forecast from P5 (19 Nov) | Test 2024-01 to 2026-09: 34.6% WAPE vs 32.7% for mean_6, bias −28.6%; failed | P5 stays a product list, not a sales forecast ([alternatives](../outputs/forecast_alternatives_20261119/README.md)) |
| Quarterly forecast with 80% range (19 Nov) | 2024Q1–2026Q3: coverage 72.7% (8 of 11) for total and routine, rule 70–90%; width 137% / 91% of forecast; passed narrowly | Planning ranges for budgeting; quarterly WAPE 35.8% (total) and 32.0% (routine) ([alternatives](../outputs/forecast_alternatives_20261119/README.md)) |

## Diagnostic rules (descriptive, no forecast claim; added 15 November 2026)

| Rule | Result | Claim it supports |
|---|---|---|
| Margin mix/rate split and yearly sales-change bridge | Exact accounting identities; family mix −17.1 pts of the −21.3 pt margin fall (2019–2025) | Why margin fell and where growth came from ([breakdowns](../outputs/diagnostic_breakdowns_20261115/README.md)) |
| Unusual-month flag (robust z ≥ 3 against the previous 12 recorded months) | 16 of 101 months flagged; 11 of 15 high months mainly large orders; December 2017 data gap | Which past months were unusual and why; not an alert ([unusual months](../outputs/unusual_months_20261115/README.md)) |
| Demand profile per product group (planning classes; 15 Nov) | Forecast error rises across classes as expected (uneven 54.3% < erratic 93.2%), but only 7 of 13 groups kept their class (53.8% vs 60% rule): failed as a planning guide | Describes how each product group behaves; half of recent sales sit in groups driven by large orders ([profile](../outputs/demand_profile_20261115/README.md)) |
| New-product early signal (sold in ≥ 3 of first 6 months) | Year-2 survival 52% vs 19%, same direction in 5 of 5 cohorts | Early repeat sales mark products more likely to last; not a calibrated forecast ([survival](../outputs/product_survival_20261115/README.md)) |

## Waiting for data

| Model | Result so far | Needs |
|---|---|---|
| Hierarchical reconciliation | No change while every level uses mean_6 | New months with different methods per level |
| Company-level 80% prediction ranges | 69–71% coverage (rule 75–85%) | New months (routine version queued as R2) |
| Unit (quantity) forecasts | 18% worse than pesos | Verified units and pack sizes |
| TSB for intermittent products | Worse than mean_6 at label and family level | New months (family version queued as R3) |

## Retired

| Model | Result | Evidence |
|---|---|---|
| Split forecast (routine plus large orders) for the total | Total not better than mean_6 at leads 1/3/6; the split itself is in use | [D3](../outputs/large_document_split_20261111/README.md) |
| Day-15 mid-month estimate | Bias −5.4%; one registered retry made it −9.6%; final | [round 2](../outputs/accuracy_round2_20261111/README.md) |
| DII and RSI as forecast inputs | No significant association with sales; RSI is used as territory context | [signal analysis](../outputs/signal_analysis_20261110/README.md) |
| Large-order readiness reserve (90th percentile of last 12 months; 15 Nov) | 69.7% coverage on 2024–2026 missed the original 70% rule and passed a 65% cutoff chosen after the result. Scenario only. | [readiness sensitivity check](../outputs/readiness_sizing_20261115/README.md#sensitivity-check-at-65) |
| Disease link at therapeutic-category level (15 Nov) | 9 DOH diseases, 64 pre-registered tests, 0 supported after Holm (best COVID-19 → anticoagulants ρ 0.34, raw p 0.005); no category seasonal (0 of 18); sensitivity rerun with corrected mapping v0.1 unchanged (0 of 64, 0 of 19) | [category test](../outputs/category_disease_test_20261115/README.md) |
| Calendar timing of large orders (15 Nov) | Within-year permutation test p = 0.134 (rule p < 0.05) | [profile](../outputs/large_order_profile_20261115/README.md) |
| Weather-regime 80% ranges, W1 (17 Nov) | 66.1% coverage (55.2% / 75.8% by half) vs 75–85% rule; baseline 67.7% | [weather tests](../outputs/weather_prediction_tests_20261117/README.md) |
| Typhoon delivery-disruption flag, W2 (17 Nov) | 25 TY/STY events: median activity ratio 1.03, p = 0.43 (rule p < 0.05) | [weather tests](../outputs/weather_prediction_tests_20261117/README.md) |
| Large-order chance by segment and budget-cycle model, P1 (17 Nov) | Government Brier 0.261, Hospital 0.329 (rule < 0.25); calendar model worse than long-run share in all segments | [new targets](../outputs/new_prediction_targets_20261117/README.md) |
| New-product survival model, P3 (17 Nov) | AUC 0.662 (rule ≥ 0.70); predicted 31% vs 17% observed on 2023–24 cohorts | [new targets](../outputs/new_prediction_targets_20261117/README.md) |
| Private-channel directly-indicated protocol-generic disease → sales link (1 Dec, Phase 3) | Pre-registered (SHA-256 `1a17c6c46d9e…`), 100 recorded months (2018-01–2026-09), `private_accounts` + `house_accounts` routine orders (`₱120.33M`): **0 of 6 passed** after Holm (Dengue `paracetamol`+ORS lag 0 ρ −0.1146, lag 1 −0.1094, Holm 1.00; Leptospirosis `doxycycline` `INSUFFICIENT_SAMPLE` 1 positive month / ₱225; Typhoid `azithromycin`+`cefixime` lag 0 −0.0684, lag 1 +0.0994, Holm 1.00). Decision 017 & 067 stand. | [Phase 3 test](../outputs/disease_weather_program_20261201/sales_link_test/README.md) |

**DII vs disease-linked medicine units** (decision 016): not testable. 4 territory-months with linked units for dengue,
0 for the other diseases (60 required). Needs generic names for brand labels and delivery locations for Government and
Hospital orders. [Test](../outputs/disease_units_test_20261112/README.md).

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
| Data-driven order-up-to policy, A-class families, 14-day lead time (addendum R6, registered 13 Nov) | New O4 candidate: 94.4% service vs 91.1% target; 34–39% less stock than a uniform months-of-cover rule ([O4 study](../outputs/o4_prescriptive_policy_20261113/README.md)) | Service within ±5 points of target AND at least 10% less stock than the best uniform rule in both halves |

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

## Predictive strengthening study — 27 November 2026 (retrospective)

Pre-registered and hashed before scoring ([outputs/predictive_strengthening_20261127](../outputs/predictive_strengthening_20261127/README.md)). Standard win rule (decision 038).

| Candidate | Target | Result | Outcome |
|---|---|---|---|
| Receipts mean_6 × 3-month value per receipt + 12-month large-order mean | Total pesos, monthly, 57 targets | 50.8% vs mean_6 49.7%; routine part 37.9% vs 38.4% (not significant) | Failed |
| Growth-adjusted mean_6 (R5 formula) | Routine receipts, monthly | 17.7% vs 16.6% | Failed |
| Growth-adjusted mean_2 | Routine receipts, quarterly, 11 targets | 11.6% vs 9.99% | Failed |

Registered R5 (total pesos, new months only) is unchanged and still pending.
