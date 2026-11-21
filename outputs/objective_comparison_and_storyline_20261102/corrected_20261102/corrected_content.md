REVISED EVIDENCE COMPANION  |  2 NOVEMBER 2026

# MedShield
Objectives and system storyline

Corrected comparison, four analytics branches and defense guidance

Prepared for Adrian and the capstone research team. Working sales scope: available 2017-September 2026 records; 2026 is a partial observed year.

> Purpose: explain the implemented decision-support system and the research actually evaluated. This companion preserves the original objectives, identifies proposed replacements, and separates technical delivery from formal acceptance.

The system story

MedShield organizes available recorded sales into governed analytical contracts. Sales diagnostics describe trends and supported delivery-area differences. Product and area views identify commercial review priorities. Forecast panels compare historical prediction errors. Planning scenarios compare explicitly entered assumptions. The dashboard brings these outputs together with source and availability notices. [S04] [S17]

Each step supports a review decision. Recorded revenue is a financial observation, a mapped area is a derived attribution, a forecast is an evaluated estimate, and a planning input is an assumption. Those evidence types retain different limitations and approval gates. [S03] [S04]

What this revision establishes

Supported statement | Boundary

Integrated local technical delivery | The proposed checklist records 25/25 credits. This is a bounded delivery rubric.

Evaluated analytical methods | Results retain their actual target, units, model, cohort and retrospective status.

Reviewable planning scenarios | Inputs are explicit assumptions. No actual expiry reduction or purchase authority is inferred.

Approval status: original-objective acceptance, formal scope amendment, source completeness, model activation and measured operating benefits remain separate decisions. This document creates none of those approvals. [S03] [S17]

Reading order: objective comparison; analytics framework; forecast and ABC evidence; diagnostics and planning limits; defense responses; source register and revision record.

REVISED EVIDENCE COMPANION  |  2 NOVEMBER 2026

# 1. Objective comparison: SO1 and SO2

The original column is summarized. Proposed wording is taken from the current Chapter 1-5 guide.

SO1: Sales diagnostics

Original commitment, summarized. Analyze 2021-2025 regional sales across CALABARZON, MIMAROPA and Bicol using year-over-year territorial analysis and STL. [S01]

Proposed wording. To analyze MedShield’s recorded sales performance from 2017 to September 2026 using financial summaries, matched-period year-over-year comparisons, and STL decomposition where sufficient historical data are available, to identify sales trends, seasonal patterns, and differences across supported delivery areas through the Sales Diagnostic module. [S02]

Delivered method and use. Available 2017-September 2026 recorded sales, matched-period comparisons and independently fitted eligible area/province STL. Common-period coverage and weak seasonal findings remain visible. The commercial question is where recorded sales changed within supported coverage. [S05]

Remaining gate. Complete regional medicine-demand coverage, missing-submission attestation and formal amendment are not supplied by a financial comparison. [S03]

SO2: Product and area prioritization

Original commitment, summarized. Identify service territories and client accounts, concentrate capital on revenue-driving SKUs and flag slow movers using Pareto and predictive XGBoost ABC. [S01]

Proposed wording. To identify products and delivery areas that warrant commercial review using recorded sales, revenue contribution, matched-period growth, Pareto analysis, and descriptive ABC classification, supported by a comparative evaluation of baseline and XGBoost ABC classifiers through the Product and Area Prioritization modules. [S02]

Delivered method and use. Descriptive contribution/Pareto/ABC supports commercial review. Baseline and XGBoost classifiers are compared on declared historical source-label cohorts; later comparator results are separate from the original dashboard binding. [S08] [S09]

Remaining gate. Source labels are not automatically approved SKUs or client-account identities. Financial A class does not establish clinical criticality or justify procurement execution. [S03]

> The proposed scope changes what the study evaluates. It should be presented for the applicable adviser/client decision; it is not silently substituted for original commitments.

REVISED EVIDENCE COMPANION  |  2 NOVEMBER 2026

# 2. Objective comparison: SO3 and SO4

Evaluation results and scenarios remain useful even when an accuracy or business-outcome target is unmet.

SO3: Forecast evaluation

Original commitment, summarized. Forecast territorial pharmaceutical demand for December 2026 onward using Prophet, DII/RSI external regressors and XGBoost, with weighted urgency scoring. [S01]

Proposed wording. To evaluate the forecasting performance of baseline and selected statistical and machine-learning models on supported sales series and a documented product-unit pilot using time-ordered historical evaluation, error metrics, and external variables where valid data are available, and to present the results and limitations through the Forecast Modeling module. [S02]

Delivered method and use. Time-ordered comparison on supported sales series and a restricted product-unit pilot. Baselines, unavailable recipes, unsuccessful challengers and errors are retained. External inputs require valid mapping and issue-time availability. [S07] [S11] [S15]

Remaining gate. Retrospective financial forecasts do not establish future territorial unit demand, clinical urgency, an accepted operational model or legitimate prospective performance. [S03]

SO4: Planning scenarios

Original commitment, summarized. Optimize procurement, improve inventory turnover and target expiry-driven wastage ≤5% of the coverage baseline using EOQ, ROP and MCDA-weighted allocation. [S01]

Proposed wording. To develop and evaluate procurement planning scenarios using explicitly entered inventory, demand, cost, lead-time, and expiry assumptions through EOQ, ROP, weighted integer-pack allocation, and dated supply-feasibility checks, to compare budget use, demand coverage, and potential expiry exposure through the Prescriptive Planning module. [S02]

Delivered method and use. Entered-input EOQ/ROP, whole-pack allocation and dated supply-feasibility scenarios compare budget use, fulfillment and expiry exposure. A separate short unit pilot evaluates assumed inventory policies. [S12] [S13] [S14] [S15]

Remaining gate. Actual inventory, supplier, lead-time and expiry inputs and a defined operating baseline are required for operational conclusions. The original ≤5% outcome target remains unverified. [S03]

> A simulated feasible plan describes behavior under its assumptions. It does not establish a company-wide loss reduction, supplier fact, service probability or authority to order.

REVISED EVIDENCE COMPANION  |  2 NOVEMBER 2026

# 3. SO5 and the four analytics branches

One integrated dashboard; different questions and evidence standards.

SO5: Integrated DSS

Original commitment, summarized. Present five modules with CSV validation, official PAGASA Signal-2 alerts and collaborative-filtering recommendations for future planning cycles. [S01]

Proposed wording. To integrate sales diagnostics, product prioritization, area prioritization, forecast evaluation, and prescriptive planning into a decision-support dashboard that provides filters, source provenance, data-availability notices, exportable results, and evidence-based review recommendations to support MedShield’s sales and inventory planning. [S02]

Delivered method and use. The local technical packet covers integrated modules, filters, provenance/availability, exports and bounded review recommendations. Controlled Databricks intake remains separate from direct sales upload; direct upload returns 409 DATABRICKS_INGESTION_REQUIRED. [S04] [S17] [S18]

Remaining gate. Actual scope/client decisions and any official live warning or evaluated collaborative-filtering feature need their own evidence. Mock calculations do not close those requirements. [S03]

Branch | Question and delivered method | Interpretation limit

Descriptive | What happened? Financial summaries, matched-period growth, contribution and observed ABC. | Recorded coverage and paired metric populations.

Diagnostic | Where did change occur? Contribution localization, STL and forecast-error concentration. | Localization or seasonality does not prove a business or disease cause.

Predictive | How well did methods predict later historical observations? Time-ordered model comparison. | Inspected historical tests do not guarantee future performance.

Prescriptive | Which entered-assumption plans are feasible and preferred? EOQ/ROP and bounded whole-pack planning. | Scenario results do not authorize orders or establish measured benefit.

Runtime boundary: Next.js serves the dashboard; the Express gateway validates access and reads Databricks Gold. Supabase owns identity and audit. Python analytics run offline. A required analytical-source failure produces an unavailable state rather than local analytical fallback. [S04]

REVISED EVIDENCE COMPANION  |  2 NOVEMBER 2026

# 4. Forecast evidence with its actual scope

Target: original-itemized, all-buyers recorded net sales in PHP. Lead is calendar months from origin to target.

The registered tournament has 22 recipes, 1,980 prediction attempts and 1,170 supported predictions. 9 Prophet recipes are unavailable in this run. Thirty origins across leads 1, 3 and 6 are 90 origin/lead combinations, not a count of all model fits. [S11]

Cohort | Lead | n | Research recipe | WAPE | Reference WAPE | Relative reduction

Development | 1 | 19 | mean_6 | 71.66% | 71.66% | 0.00%

2025 audit | 1 | 7 | mean_6 | 58.23% | 58.23% | 0.00%

Inspected 2026 | 1 | 4 | mean_6 | 56.53% | 56.53% | 0.00%

Development | 3 | 19 | bias_w24 | 65.10% | 103.15% | 36.89%

2025 audit | 3 | 7 | bias_w24 | 59.72% | 63.97% | 6.64%

Inspected 2026 | 3 | 4 | bias_w24 | 32.65% | 48.81% | 33.11%

Development | 6 | 19 | bias_w12 | 70.09% | 101.46% | 30.92%

2025 audit | 6 | 7 | bias_w12 | 57.49% | 68.92% | 16.59%

Inspected 2026 | 6 | 4 | bias_w12 | 40.27% | 53.22% | 24.33%

Reference: mean-six at lead 1 and the frozen seasonal-naive baseline at leads 3/6. Comparisons use the same actual cases and denominator. bias_w24 and bias_w12 are capped median-residual corrections to mean-six; they are distinct from the separately tested convex LP blends. [S07]

The 32.65% lead-three result covers four already-inspected extension cases. Its 33.11% reduction is against seasonal-naive 48.81%. In the seven-case audit, bias_w24 has 59.72% WAPE; last-value is better at 39.84%. The extension result cannot be presented as general quarterly accuracy or procurement-error reduction. [S07]

Error concentration: five months account for 42.19% of absolute error across 30 one-month mean-six cases. This identifies records for investigation. Unannounced hospital tenders have not been established as their common cause. [S06]

WAPE = 100 × sum of absolute prediction errors / sum of absolute actual values. Report WAPE directly; 100 minus WAPE is not validated forecast accuracy. All these cohorts remain retrospective, with inspected outcomes and substantial errors. No universal predictability floor, absence of leakage, operational activation or future accuracy guarantee is asserted. [S07] [S11]

REVISED EVIDENCE COMPANION  |  2 NOVEMBER 2026

# 5. ABC evidence and legacy Pareto context

Financial contribution classes are different from clinical priority and approved SKU identity.

Portfolio-feature validation: one cohort, matching metrics

Model | n | Accuracy | A precision | A recall | Macro-F1

Majority | 83 | 53.01% | Unavailable | 0.00% | 0.2310

Prior-year ABC | 83 | 60.24% | 75.00% | 54.55% | 0.5367

Portfolio XGBoost d2 | 83 | 62.65% | 83.33% | 45.45% | 0.5093

Stage: development_validation, cohort all. The 75% A precision belongs to persistence; the XGBoost row has 83.33%. Its accuracy advantage over majority is 9.64 percentage points, while A recall and macro-F1 are worse than persistence. The documented selection remains persistence. [S08]

Separate retrospective comparison of original recipes

Window | Method | n | Accuracy | Macro-F1 | A recall

2025 | Prior-year ABC | 140 | 60.71% | 0.4379 | 42.11%

2025 | Original XGBoost d2 | 140 | 63.57% | 0.4496 | 31.58%

Jan-Sep 2026 | Prior-year ABC | 210 | 67.62% | 0.3664 | 16.00%

Jan-Sep 2026 | Original XGBoost d2 | 210 | 67.62% | 0.3664 | 16.00%

These are different original-recipe models, not the portfolio-feature challenger above. The 2025 depth-two gain has lower A recall; the 2026 challenger predictions match persistence. The full report includes depth three. No superiority, blind-test claim or runtime replacement follows. [S09]

Legacy Pareto, explicitly separated

The legacy draft CSV has 4,144 recorded product groups: A contains 361 (8.71%) with 79.9554% of its revenue. C contains 2,990 groups with 5.00294%, rather than strictly less than 5%. The file does not establish its time window or current verified SKU coverage. These are historical artifact figures, not the current full-source result. [S10]

REVISED EVIDENCE COMPANION  |  2 NOVEMBER 2026

# 6. Diagnostics and planning limits

Observed sales components and entered-input scenarios answer different questions.

STL describes qualified recorded-PHP history

Area / fitted window | Months | Seasonal strength

Quezon: June 2020-September 2026 | 76 | 0.0000

Batangas: January 2020-September 2026 | 81 | 0.0737

Cavite Province: January 2020-February 2023 | 38 | 0.2985

Protocol: monthly period 12, seasonal window 13, robust fitting, at least 36 continuous observed months and no gap imputation. Quezon is zero under the defined measure and Batangas is weak. These are retrospective financial components; no standardized-unit monsoon amplitude, disease cause or future forecast skill is established. [S05]

EOQ, reorder review and whole packs

EOQ = sqrt(2 × annual demand × cost per order / annual holding cost per unit). The shipped scenario compares adjacent positive whole-pack candidates. ROP is the integer ceiling of 365-day-based lead-time demand plus entered safety reserve. Safety reserve is an assumption; an achieved 95% service probability is not estimated. [S12]

Weighted allocation uses a bounded TypeScript branch-and-bound integer-pack method; balanced allocation is a separate greedy mode. At a node limit, an open gap means optimality is unproved. Offline MILP/parity studies are separate evidence. Dated scenarios retain entered stock, arrivals, expiry, capacity and daily consumption assumptions. [S13] [S14]

What the short expiry simulation actually shows

The BUPIRIGHT/HOSPITAL pilot evaluates April-September 2026 under assumed shelf lives and lead times. It reports zero simulated expiry within those six months. End-of-window stock and pipeline are not followed to expiry, so the result cannot establish a general expiry bound or actual company loss reduction. [S15]

> Original ≤5% wastage outcome: unverified. No &lt;3.2% guarantee, fixed company order quantity, measured saving or procurement authorization is made. Operational conclusions need verified inputs and a defined comparison baseline.

REVISED EVIDENCE COMPANION  |  2 NOVEMBER 2026

# 7. Defense responses and review status

Use evidence-limited answers and record actual decisions separately.

Why propose refined objectives?

The proposed wording aligns the study with recorded-sales analysis, comparative model evaluation and entered-input planning. It changes the evaluated scope and therefore requires the applicable recorded adviser/client decision. Original commitments remain retained.

Why are forecasting errors still substantial?

The retained methods have substantial historical errors. Five months concentrate 42.19% of one-month baseline absolute error and warrant source investigation. This does not establish tender causes or prove that every legitimate future method must fail. We report all cohorts and baselines, including unsuccessful challengers.

Did the system achieve the expiry target?

The system evaluates scenario feasibility. A short unit simulation reports zero expiry within its assumptions and observation window, without terminal-stock follow-up. Actual company wastage reduction and the original ≤5% outcome target are not established.

What does technical completion mean?

The dated proposed delivery rubric records 25/25 credits. That concerns bounded local implementation/evaluation. It is not original-objective acceptance, certified data, model activation, verified benefit or a human sign-off.

Source basis for the responses: proposed scope and original gates, error localization, scenario pilot and local checklist. [S02] [S03] [S06] [S15] [S17]

Review item | Current record / responsible owner

Document corrections | This companion addresses the review. Generation and QA evidence are supplied alongside it.

Formal objective amendment | Pending actual recorded decision: study lead and adviser/client.

Source / operational inputs | Applicable source, identity, inventory, supplier and outcome evidence gates remain with their owners.

Model activation / benefit | Pending applicable model/business approval and prospective or operational evidence.

REVISED EVIDENCE COMPANION  |  2 NOVEMBER 2026

# 8. Source register: scope and diagnostics

References are local repository evidence, with exact bytes recorded in corrected_manifest.json.

## S01. Original proposal objectives

references/CapstonePaper_1.pdf

Viewer pages 11-12, section 1.3.2. Original-column entries are summaries; original commitments are retained.

## S02. Proposed objective and chapter alignment

docs/chapters/MedShield_Objective_Change_Chapter_1_to_5_Guide_20261102.md

Section 3 supplies the five proposed objectives. This is a conditional companion, not an approved amendment.

## S03. Objective evidence and decision gates

docs/OBJECTIVE_EVIDENCE_REGISTER.md

Current proposed-checklist closeout and original acceptance gates. Technical credit is separate from original acceptance and impact.

## S04. Runtime architecture and decisions

docs/ARCHITECTURE.md

docs/DECISIONS.md

Runtime layers and decisions 001-007. Gold/gateway analytics, Supabase identity/audit and offline Python have distinct responsibilities.

## S05. Supported delivery-area comparisons and STL

outputs/delivery_area_20261102/README.md

outputs/delivery_area_20261102/stl-analysis.json

Source identity, supported area/window matrix and series[].fitted_segments. Retrospective recorded-PHP findings; no disease causation or forecast activation.

## S06. One-month forecast-error concentration

outputs/forecast_error_concentration_20261101/README.md

outputs/forecast_error_concentration_20261101/cases.csv

Thirty mean-six cases; rank absolute_error_php and sum the largest five. Buyer/channel contributions do not establish tender causes.

REVISED EVIDENCE COMPANION  |  2 NOVEMBER 2026

# 9. Source register: models and policy

A result is used only for its named target, method, cohort and evidence status.

## S07. Origin-local forecast adaptation experiment

outputs/accuracy_improvement_20261031/README.md

outputs/accuracy_improvement_20261031/selected-comparison.csv

outputs/accuracy_improvement_20261031/study/forecast-results.json

services/analytics_service/predictive/adaptive_ensemble.py

Comparison rows by stage/lead and capped residual-correction branch. Inspected retrospective cohorts; selected research recipe is not runtime activation.

## S08. Portfolio-feature ABC validation

outputs/accuracy_features_20261031/study/abc-results.json

reports: development_validation / all, with matching model_id. Precision and recall must come from the same model and cohort.

## S09. Separate later-window ABC comparator

outputs/so2_closeout_20261102/README.md

outputs/so2_closeout_20261102/results.json

scores: cohort all in retrospective_test_2025 and partial_2026_extension. Separate frozen-recipe evaluation, no reselection or runtime replacement.

## S10. Legacy draft Pareto population

outputs/model_computation_start_20260623/descriptive_product_abc_pareto.csv

Aggregate revenue and abc_class over 4,144 recorded product groups. Window is not established by this CSV; do not relabel as current verified SKUs.

## S11. Registered sales-model tournament

outputs/wp4_new_tournament_20261030/results.json

protocol, predictions and support. Registered recipes, successful predictions and unavailable recipes are different counts.

## S12. EOQ and reorder-point scenario contract

outputs/inventory_policy_scenario_20261029/README.md

backend/src/inventoryPolicyScenario.ts

Method and decisions; entered reserve, fixed 365-day year and adjacent pack candidates. No estimated service probability or verified operating inputs.

REVISED EVIDENCE COMPANION  |  2 NOVEMBER 2026

# 10. Source register: scenarios and governance

Local file links target the authoring machine; readable repository paths support relocation.

## S13. Runtime weighted allocation and solver bounds

outputs/weighted_allocation_20261029/README.md

outputs/wp9_solver_parity_20261030/README.md

Small TypeScript branch-and-bound allocator; separate offline MILP/parity evidence. A feasible result with an open gap is not a proved optimum.

## S14. Dated supply-feasibility scenarios

outputs/wp9_dated_capacity_20261030/README.md

Entered joint capacity, daily timeline and FEFO feasibility. Synthetic verification does not establish observed warehouse constraints or outcomes.

## S15. Short confirmed-label unit planning pilot

outputs/wp11_unit_planning_pilot_20261030/README.md

Six-month BUPIRIGHT/HOSPITAL simulation, long assumed shelf lives and unobserved terminal-stock expiry. Actual company wastage target remains unverified.

## S16. Durable audit and privilege limits

docs/SECURITY.md

backend/src/auditStore.ts

Durable audit contract and tamper_evident:false. A privileged operator can rewrite a hash chain; no immutable-sink guarantee is established.

## S17. Scoped final local integration evidence

outputs/so5_acceptance_20261102/README.md

outputs/so5_acceptance_20261102/updated-proposed-scorecard.json

Dated local acceptance scope, manifests and provisional checklist. Historical checks are inherited here, not newly executed model or browser tests.

## S18. Mock examples and package version

services/analytics_service/jobs/test_all_models.py

frontend/package.json

Hardcoded EOQ, mocked cosine matrix and disease/typhoon examples do not establish live features. Package version identifies the frontend dependency.

## S19. Correction findings and current model context

outputs/objective_comparison_and_storyline_20261102/REVIEW_20261102.md

docs/CURRENT_STATE.md

Review R1-R12 and current dated model status. This revised document does not amend source/model/publication decisions.

REVISED EVIDENCE COMPANION  |  2 NOVEMBER 2026

# 11. Revision and verification record

Original PDF preserved; formal attestation replaced with scoped status and traceable evidence.

ID | Correction | Remaining boundary

R1 | Original/proposed wording and delivery-area scope distinguished | Formal amendment and acceptance remain pending

R2 | Error concentration retained; tender causes and universal error floor removed | Dated causal/advance-signal evidence required

R3 | Forecast recipe, cohorts, references and WAPE labels corrected | No prospective or operational guarantee

R4 | Same-model ABC precision/recall and selection reported | No clinical-priority or classifier superiority claim

R5 | Expiry simulation horizon and terminal-stock limits disclosed | Actual ≤5% outcome remains unverified

R6 | Hardcoded purchasing quantities and service guarantee removed | Verified operating inputs still required

R7 | Mock affinity and alert examples separated from delivered features | Live/evaluated warning and matching gates remain

R8 | Unsupported unit amplitude removed; qualified PHP STL retained | No epidemiological cause inferred

R9 | Legacy Pareto population and unknown window disclosed | No current verified-SKU claim

R10 | Registered/available model counts and runtime methods corrected | Offline experiments remain separate

R11 | Unsupported universal test attestation removed | Actual human decisions are not invented

R12 | Embedded fonts, plain equations, source links and wider layout | All-page rendering checked in the QA receipt

Implementation names: frontend package declares Next.js ^16.4.2; the HTTP gateway is Express. Audit is durable hash-chained storage with documented privileged-rewrite limits, not an immutable audit-sink guarantee. Mock cosine/disease/typhoon examples are not evidence of live recommendations or official alerts. [S16] [S18]

Fresh verification scope: document generation, retained-result arithmetic, evidence paths, embedded-font coverage, rendered-page inspection and preservation. The accompanying QA receipt records the actual checks. Historical model/browser test passes remain inherited; no training, live analytical query, dashboard build or new business approval is performed to author this companion.

Next owners: research team/Technical Writer for institutional integration; analyst and source/operations owners for missing evidence; adviser/client for actual scope and acceptance decisions.
