# Chapter 3 Methodology Guide

## Purpose

Use this document when revising Chapter 3. It gives the simple methodology wording for the current MedShield system.

## Current evidence alignment — 29 October 2026

For page-specific manuscript wording, use the [working Chapters 1–3 alignment companion](chapters/MedShield_Chapters_1_3_Alignment_20261029.md).
Its ten passages preserve original objectives and distinguish written companion
text from complete institutional manuscript/figure/bibliography integration.

The working analysis uses available original sales from 2017 through September
2026. Earlier frozen study/model windows retain their own dates and populations;
the source PDFs are preserved. The [current Chapters 4–5 synthesis](chapters/MedShield_Chapter_4_5_Revised_20261016.md#51-conclusions)
and [objective register](OBJECTIVE_EVIDENCE_REGISTER.md) define what the evidence
supports. Original objectives are retained, not rewritten to match implementation.

Use the original Gold itemized candidate's 40,171 records with separate net-sales
and margin-support eligibility. Retain provenance, legitimate repeated records,
signed values, missing months and quality status. Contract summaries remain a
separate financial population with unavailable product/physical-unit detail;
never create product allocation children or infer medicine quantities from PHP.
Ten-file local/uploaded content reconciliation is recorded; do not request the
existing 2026 submission again. Source consistency is not reporting completeness.

User-confirmed delivery labels support only their scoped regional attribution;
channel and unconfirmed labels remain unallocated. The confirmed BUPIRIGHT label
pair supports recorded fulfilled ampoules within HOSPITAL, a channel rather than
a verified territory. Neither confirmation establishes global SKU approval,
unconstrained demand or a disease/weather join.

Report the exact source, target/unit, origin, target calendar and issue-time
availability for each forecast design. The current unit comparison is conditional
retrospective research with small cohorts. The prospective design/writer/Gold
adapter are locally prepared/tested only; no business-data forecast is issued.
Planned issue-month leads 1/3 are source-relative leads 2/4 under its reporting
gap, and are not identical to the earlier retrospective leads. Keep both labels.
Operational error limits remain unset. See [predictive operations](PREDICTIVE_OPERATIONS.md).

For evaluation, separate source reconciliation, numerical/contract tests,
synthetic scenario controls, actual engineering browser checks, developer review
and actual client/adviser acceptance. Synthetic passing cases do not measure
future accuracy, procurement benefit or unaided user understanding. No client's
acceptance is inferred from the developer/researcher role or continuation request.

## Recommended Methodology Position

MedShield uses a combined CRISP-DM and SEMMA methodology.

- CRISP-DM is the overall project lifecycle.
- SEMMA is the data mining and modeling workflow inside the analytics phase.
- The system is a historical decision-support system, not a live prediction, live alerting, or automated procurement system.

## Simple Chapter 3 Wording

The study followed a combined CRISP-DM and SEMMA methodology to guide the development of the MedShield Business Analytics Decision Support System. CRISP-DM was used as the overall lifecycle because the project required business understanding, data understanding, data preparation, modeling, evaluation, and deployment. SEMMA was applied within the analytics phase to organize the data mining steps: sampling, exploration, modification, modeling, and assessment.

The observed sales analysis uses original recorded sales from 2017 through September 2026. Historical external-source candidate windows are separately recorded as 2018–2026 DOH surveillance (2026 partial) and 2017–2024 PAGASA station observations; those period labels do not establish an approved join or a new provider refresh. NASA POWER observations based on latitude and longitude remain separately labelled provider-derived proxies. Exact included periods, exclusions, source versions and join-readiness are reported for each analysis. The system supports recorded-sales analysis, forecast research, product prioritization and entered-assumption planning; it does not establish live disease surveillance, an official live PAGASA warning chain or automatic procurement. Unpublished estimates and prepared future evaluations are identified separately from observed actuals and accepted operational forecasts.

## CRISP-DM Application

Updated 21 November 2026 to match what was actually done. The system publishes the same mapping on the Data Source page
(`GET /api/methodology`, registry in `backend/src/methodology.ts`, which cites the evidence for each entry).

| CRISP-DM phase | MedShield application | Evidence |
|---|---|---|
| Business Understanding | Objectives SO1–SO5 across the four branches of analytics; the SO4 stock-policy decision brief for the owner. | `outputs/analytics_improvement_plan_20261120/PLAN.md`, `outputs/so4_segment_policy_20261121/decision_brief_2026_09.md` |
| Data Understanding | Workbook reconciliation; itemized coverage by year (about half of stated sales in 2024–2025); demand profile, unusual months and data audit. | `docs/CURRENT_STATE.md`, `outputs/demand_profile_20261115/`, `outputs/transformation_round2_20261121/` |
| Data Preparation | Bronze/Silver/Gold layers with pinned Gold; product catalog with generic names and ATC groups; routine sales separated from large-order documents (₱500k+). No invented contract itemization. | `databricks_updated_2/README.md`, `outputs/catalog_standardization_20261119/`, `outputs/large_order_profile_20261115/` |
| Modeling | SEMMA, below. | |
| Evaluation | Pre-registered win rule against mean_6 (WAPE, bias, bootstrap interval, both halves); results recomputed by separately written code. mean_6 kept; the day-20 estimate and the quarterly range passed. | `docs/MODEL_REGISTER.md`, `docs/DECISIONS.md` |
| Deployment | Express gateway over Databricks; dashboard cards fail closed and recompute passed results on read. | `docs/API.md`, `docs/ARCHITECTURE.md` |

The lifecycle was iterative: evaluation sent the work back to data preparation (large orders split out) and to data
understanding (the test years span a change in recording coverage, now a client question).

## SEMMA Application

| SEMMA step | MedShield application | Evidence |
|---|---|---|
| Sample | All rows are used; "sample" is the fixed split into development months (2022–2023), where settings are chosen, and test months (2024-01–2026-09), where each method is scored once from data known before each month. | `outputs/multiscale_benchmark_20261121/PREREGISTRATION.md` |
| Explore | Descriptive and diagnostic analysis by buyer, product, area and ingredient. | `outputs/diagnostic_breakdowns_20261115/`, `outputs/ingredient_segments_20261120/` |
| Modify | Large-order split; log, price index, outlier capping, working days, Box-Cox, seasonal adjustment, quantity × price, drug-group reconciliation. | `outputs/preprocessing_round_20261121/`, `outputs/transformation_round2_20261121/` |
| Model | 23 model families (simple averages to ARIMA, Prophet, random forest, XGBoost, LightGBM) at five scales; stock-policy replays. | `outputs/multiscale_benchmark_20261121/`, `outputs/so4_hybrid_xgb_20261121/` |
| Assess | Pre-registered rules hashed before results; WAPE and bias; block-bootstrap interval; development–test rank checks. | `docs/MODEL_REGISTER.md` |

## RRL Notes

Use these sources in Chapter 2 or Chapter 3 when explaining the methodology and data sources:

Use `docs/RRL_DISEASE_WEATHER_PHARMA_DEMAND_GUIDE.md` for the literature-backed argument connecting disease, weather, and pharmaceutical demand forecasting.

| Topic | Source | How to use it |
|---|---|---|
| CRISP-DM | Chapman et al., CRISP-DM 1.0, and IBM SPSS Modeler CRISP-DM documentation | Supports the six-phase project lifecycle used in the capstone. |
| SEMMA | SAS SEMMA / Enterprise Miner references and Azevedo & Santos comparison of KDD, SEMMA, and CRISP-DM | Supports the sample, explore, modify, model, assess modeling workflow. |
| Historical weather proxy | NASA POWER API documentation | Supports describing NASA POWER as an API for historical analysis-ready weather data. |
| Historical weather proxy | NASA POWER Daily API documentation | Supports describing NASA POWER as provider-derived historical weather data by coordinates. |
| Decision support | Decision-support system and analytics literature from the paper RRL | Use to justify dashboard, forecast comparison, and scenario recommendations. |

## Claims To Use

- The system supports decision-making using historical sales and external context data.
- Weather API data is a provider-derived weather proxy, not official PAGASA data.
- DOH data supports historical disease signal analysis, not live alerting.
- The gateway exposes transparent baseline evidence; the separate offline comparison evaluates benchmarks, ETS, Prophet and exploratory SARIMA/ridge on common calendar leads 1–12. A 3/6/12-month display length is distinct from the actual lead from the accepted origin. No approved champion is served.
- Scenario outputs require human review before action.

## Claims To Avoid

- Do not say the system predicts disease outbreaks.
- Do not say the system provides official PAGASA alerts.
- Lagged observational regression measures conditional association; these results do not establish weather or disease causality.
- Do not call `net_income` company net income.
- Do not present EOQ, ROP, or allocation as real procurement optimization without inventory, lead time, and cost-policy data.

## Chapter 3 Checklist

1. State that CRISP-DM is the overall methodology.
2. State that SEMMA is used inside the analytics/modeling phase.
3. List all data sources with exact year coverage.
4. Explain the sales cleaning and contract-name row allocation.
5. Explain product/SKU alias mapping and area classification.
6. Explain 2025 data limitations.
7. Explain descriptive, predictive, and scenario analytics separately.
8. Explain common time-ordered forecast pairs, overlapping development folds, origin-local preprocessing, the inspected 2025 retrospective audit, paired metrics and the distinction between scenarios and approved operational recommendations.
9. State that final outputs are historical decision-support outputs.

## Predictive methods and paper results

Use [the predictive explanation](logic/PREDICTIVE_ANALYTICS_EXPLAINER.md) for the
executed model families, target/unit, evaluation protocol, formulas and defensible
interpretation. The [recomputed scorecard](../outputs/predictive_explanation_20261010/SCORECARD.md)
supports its own dated population, not the current original-source result table.
[Current state](CURRENT_STATE.md) owns current numerical results and acceptance
status. Working sales analysis spans 2017–September 2026, while original study
commitments and frozen 2020–2025 or other model windows retain their named scope.
Use the source-bound current Chapters 4–5 evidence for later results, disclose
partial coverage and preserve archived source PDFs. Existing 2026 source records
are observed data; October–December are not observed zeros. Expanding the working
analysis does not retrospectively retrain or validate an older saved model, turn
previously inspected targets into an untouched holdout, or amend original objectives.

## Historical sector diagnostic method — implemented 19 October 2026

Within that historical 2017–2025 study, compare January–December 2025 with the
same calendar dates in 2024. Pin dataset, Delta version, policy and mapping
identities. Select eligible signed net sales, retaining negative adjustments;
match company months with eligible evidence on both sides before grouping
Government, Private, Internal and Unknown. Do not silently remove Internal or
unknown groups. Earlier study years retain their actual observed coverage.

For group `g`, contribution is `Δg = sales(g, 2025) − sales(g, 2024)`; its signed
share is `100 × Δg / ΔAll`, unavailable if `ΔAll = 0`. Reconcile all sector and
month/product/raw-area/source-evidence partitions to the same total before
ranking. Shares may exceed 100% when other groups offset the increase. A missing
company month is excluded from both periods. Group absence within a matched
company period is an accounting zero; it does not establish zero real activity.
The observed trend preserves absent sector periods as unavailable.

Compute gross margin as `100 × eligible gross profit / matching eligible net
sales`, with a nonpositive or missing denominator unavailable. Report the basis
and changing eligibility rather than comparing rates as whole-sector profit.
Keep proposed ownership, approved geography and product-identity/unit review
separate. Drill down sector → month → product reporting group → raw area label,
retaining original versus adjusted financial evidence. Generic labels do not
establish individual accounts. Contributions localize change; contracts, price,
inventory, disease/weather and causal explanations require independently linked
evidence. The available study sources do not establish the underlying cause.

Use the [checked findings](../outputs/sector_diagnostic_20261019/FINDINGS.md),
[reproducible verification](../outputs/sector_diagnostic_20261019/README.md) and
[updated working Chapters 4–5](chapters/MedShield_Chapter_4_5_Revised_20261016.md)
for the implementation, results and bounded conclusion. The supplied Chapters
1–3 PDF is preserved; final complete-paper assembly remains a separate step.

## External context and cross-check method — 20 October 2026

The [external/source/formula audit](../outputs/analytics_external_audit_20261020/README.md) supplies a predeclared Private–Quezon revenue pilot with Dengue and PAGASA rainfall each from one month earlier. Aggregate eligible sales to one unique buyer/product/approved-territory/month key before aligning each unique provider/signal/month key. Reject duplicate signal keys; never multiply sales through a multi-signal transaction join. Preserve missing versus zero, peso/case/mm units, original/adjusted source counts and pending mappings. Count co-observed months separately from approved joins. Revenue remains a financial target.

The supplied sources support historical candidate context, not an admissible external model: station/territory mappings are unapproved, official 2025 weather is absent and DOH reporting/revision timestamps are missing. Do not claim that onset-month lagging proves real-time availability. After these dependencies are resolved, freeze the sales-only versus augmented temporal comparison on identical cases, fit transformations on training only and reserve genuinely unseen evidence. Already inspected 2025 results are a retrospective audit. A retrospective sensitivity study must remain explicitly separate from operational forecast validation.

Cross-check financial sums, contributions and matching margin denominators with a separate Decimal calculation; recompute MAE, RMSE, WAPE and mean prediction-minus-actual bias from stored pairs. Verify full common evaluation keys and consistent actuals; reject contradictory calibration evidence. Test positive-sales ABC at 80%/95% cutoffs with crossing items retained. Reconstruct observed STL as trend+seasonal+residual. Check planning packs/cents, stock protection and budget feasibility against a hand-calculated example. The current gateway planning method is bounded greedy allocation, with no global-optimality claim. Keep source approval, technical verification and academic acceptance distinct.

## Historical implemented revision methods (September 12, 2026) — retained note

Use [the Section 8 evidence record](SECTION_8_ACCEPTANCE_EVIDENCE.md) and its reproducible JSON for the implemented methods. Heatmaps and forecast quantities use one raw product at a time and exclude estimated rows. Government, Private and Unknown ownership remain separate. Regression uses earlier signal months and reports retrospective evaluation limitations. The historical offline planning solver uses equal-product fulfillment and cost objectives. The current gateway instead uses a bounded greedy scenario with integer packs, budget, stock protection and supplier caps; it does not certify a global optimum. Client acceptance of that objective remains pending.
