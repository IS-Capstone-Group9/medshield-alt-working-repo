# Objective evaluation table (proposed SO1–SO5) — 17 November 2026

This table is for Chapter 4. Objective wording comes from the
[proposed-objectives draft](chapters/MedShield_Chapters_1_to_5_Proposed_Objectives_Draft_20261106.md), locked by the
researcher on 17 November 2026 (decision 018) and **approved by the adviser on 23 November 2026** (decision 034;
[approval memo](ADVISER_OBJECTIVE_APPROVAL_MEMO_20261117.md)). Original-objective clause scores (12.5/33) are unchanged by this table. The status values
are:

- **Met**: the method was implemented and evaluated, and the result is reported against its rule.
- **Met with limits**: delivered, but a named gap remains.
- **Open**: needs data or acceptance that does not exist yet.

Summary status re-scored 30 November 2026 against the approved objective wording: each objective's stated deliverables
are implemented and evaluated, so SO1, SO4 and SO5 are **Met**. The former "named gaps" (unresolved province share,
assumed operating costs by design "from entered assumptions", client acceptance and hosting) lie outside the objective
wording and are reported as study limitations in Chapter 5. The 17 November adviser memo keeps its original labels as
a historical record.

Detailed traceability lives in [ANALYTICS_EVIDENCE_MATRIX.md](ANALYTICS_EVIDENCE_MATRIX.md) and
[MODEL_REGISTER.md](MODEL_REGISTER.md).

## Summary

| Objective | Status | Key result | Scope note (reported in Chapter 5 limitations) |
|---|---|---|---|
| SO1 Sales trends, seasonality, area differences | Met | 40,171 lines, ₱638,015,351.53, Jan 2017–Sept 2026 (107 observed of 117 months). Matched-period Y/Y and STL found weak seasonality (0 of 19 categories). Routine sales were 55.4% and large orders (≥₱500k receipts) 44.6% of 2020–Sept 2026. Pesos per receipt rose from ₱38,352 in 2020 to ₱137,316 in 2026. The separate 2024–2025 comparison found growth in both order activity and value per order. | A province is known for 93.6% of itemized sales (97.3% of medicine; 99.2% in 2026); the 6.4% unresolved is mostly supply/equipment business lines ([coverage](../outputs/so1_area_coverage_20261129/README.md)). Client identification (O2.02) is limited by source confidentiality (decision 036). |
| SO2 Products and areas for review | Met | Family ABC–XYZ passed (82% A-X value kept vs 60% random). Three separate predictive results: (1) XGBoost ABC classifier not better than prior-year class; (2) next-month "will sell" classifier (P5) passed, Brier 0.142 vs 0.244, AUC 0.87; (3) six-month activity watchlist replay, 10 slots: 301/320 picks sold next month vs 229/320 for last-month rule (corrected categories, decisions 064–065; 1,182 eligible sellers) | No stable account IDs; mapping is a candidate |
| SO3 Forecast evaluation and seasonal preparedness | Met (negative findings reported) | Headline: quarterly routine delivery receipts, mean of last two quarters, 9.99% WAPE over 11 test quarters (2024Q1–2026Q3). Monthly total sales in pesos: mean_6 lead-1 WAPE 49.7% over 57 months; no challenger of 23 families beat it. Disease and weather used for preparedness only | No prospective accuracy before the defense (data ends September 2026). Forecasts are frozen and hash-locked ([packet](../outputs/frozen_forecasts_20261127/README.md)), and `scripts/score_frozen_forecasts.py` scores them once the client loads October 2026 onward after turnover; Medicine Outlook protocol not clinically reviewed |
| SO4 Procurement planning scenarios | Met (negative findings reported) | EOQ/ROP/allocation scenarios with feasible and infeasible results. Stock-policy replay compares coverage, stock held and simulated expiry (reference 87.0% / ₱12.58M / 7.8%). The tested large-order reserve covered 23 of 33 hold-out months (69.7%) and **missed** its 70% rule. | Operating costs, lead time and shelf life are assumptions; a post-hoc sweep (lead 7–30 days × shelf life 6–24 months) keeps the policy trade-off ordering in all 12 cells ([sensitivity](../outputs/so4_segment_policy_20261121/README.md#post-hoc-sensitivity-lead-time--shelf-life-29-november-2026)). Stock, batch and expiry records are unavailable. |
| SO5 Integrated decision-support dashboard | Met | 12 navigation destinations, provenance, unavailable states, exports and surge preparedness. The latest full run passed 782 backend tests and isolated frontend lint/build. Signed-in authentication and analytical-source 503 simulations each cleared analytics and recovered against the live gateway. [E14 receipt](../outputs/analytical_closeout_20261123/receipt.json) | Client acceptance, hosted deployment and actual screen-reader checks pending. |

## Detail

| Obj. | Method | Metric and rule | Result | Outcome | Evidence |
|---|---|---|---|---|---|
| SO1 | Financial summaries 2017–Sept 2026 | Reconciles to Gold control ₱638,015,351.53 | Exact reconciliation: 40,171 lines, ₱638,015,351.53; gross-margin denominator ₱566,954,921.92 (59.03% margin); rechecked on Gold 23 Nov | Met | `docs/DESCRIPTIVE_ANALYTICS_LOGIC.md`, `outputs/analytical_closeout_20261123/` |
| SO1 | Routine sales vs large orders (receipt ≥ ₱500k) | Cent-level split of 2020–Sept 2026 | Routine ₱284,517,337.68 (55.4%), large ₱229,124,850.74 (44.6%); large orders follow no calendar (p = 0.134) | Met | `outputs/forecast_pipeline_20261123/`, `outputs/large_order_profile_20261115/` |
| SO1 | Order count vs order size (pre-registered descriptive) | Four registered statements | All true: receipts steadier than pesos (CV 0.27 vs 0.84); pesos per receipt 3.6× 2020 by 2026; 2026 receipts within 3% of the 2020–2023 pace; 74 large orders in Jan–Sep 2026 | Met | `outputs/activity_value_20261123/` |
| SO1 | Client identification (O2.02) | Stable customer linkage | Recorded 2025 net sales were ₱88.57M versus ₱28.47M in 2024. Government and hospital account for the increase in partially itemized years. Order activity and value rose. The source has no customer field or available coded ID, and the DR-to-customer lookup is confidential. | Source limitation (decision 036) | [Driver checks](../outputs/client_inference_20261124/README.md) |
| SO1 | Matched-period year-over-year | Same months only | Implemented in Sales Diagnostic | Met | `outputs/delivery_area_20261102/` |
| SO1 | STL decomposition (company, area, province) | Seasonal strength reported | Weak or zero seasonal strength in most series | Met (finding: weak seasonality) | `outputs/delivery_area_20261102/` |
| SO1 | Category seasonality test | Permutation, Holm p < 0.05 | 0 of 19 categories seasonal | Met (negative finding) | `outputs/category_disease_test_20261115/` |
| SO1 | Diagnostic breakdowns | Exact accounting identities | Family mix explains −17.1 of −21.3 pt margin fall (2019–25) | Met | `outputs/diagnostic_breakdowns_20261115/` |
| SO2 | Pareto and descriptive ABC | Classes by value share | Implemented (Products / Areas pages) | Met | `docs/AREA_AND_PRODUCT_PRIORITIZATION_IMPLEMENTATION_PLAN.md` |
| SO2 | Family ABC–XYZ (mapping v1.1) | A-X value kept vs random groupings (60%) | 82% | Met | `outputs/family_rerun_20261111/` |
| SO2 | Baseline vs XGBoost/logistic ABC classifier | Beat prior-year class | Barely above the majority floor; baseline kept | Met (negative finding) | `docs/MODEL_REGISTER.md` |
| SO2 | Next-month classification: will a top family sell next month (P5, XGBoost) | Brier below "sold last month"; calibration; four checks | Test 2024-01 to 2026-08, 3,448 cases: Brier 0.142 vs 0.244, AUC 0.87; passed. A product list, not a sales forecast | Met | `outputs/predictive_targets_20261117/` |
| SO2 | Six-month activity watchlist replay (separate rule) | Picks that sold next month vs last-month rule, same slots | 10 slots: 301/320 vs 229/320 (corrected categories, decisions 064–065); 20 slots: 572/640 vs 472/640 (earlier catalog); 32 months ending Sept 2026. Offline candidate, not approved | Met (retrospective) | `outputs/stock_watchlist_20261122/` |
| SO2 | Area prioritization score | Scale × coverage | Implemented; only labels the source supports | Met with limits | `docs/AREA_PRIORITIZATION_AND_BUYER_SECTOR_REFERENCE.md` |
| SO3 | Headline: routine delivery receipts, next quarter, mean of last two quarters (decisions 031–032) | Target receipts (count), horizon 1 quarter, baseline = itself (pre-registered reference), scored 2024Q1–2026Q3 | WAPE 9.99% over 11 quarters, bias −3.7%, 80% range coverage 81.8%. Q4 2026: 328.5 (278–378). ARIMA(1,1,1) 8.73% is best observed but failed the win rule | Met | `outputs/receipt_forecast_20261123/`, `outputs/model_redirect_20261123/` |
| SO3 | Monthly total sales in pesos, mean_6 reference | Target company eligible net PHP, horizon 1 month, scored targets 2022-01–2026-09 (57 observed months) | WAPE 49.7%, bias −10.8%. Routine pesos are planned as a range: Q4 2026 ₱22.35M, 80% range ₱15.61M–₱36.83M (registered 3 × mean_6, ratio errors from 2017; 72.7% coverage over 11 quarters; gateway and dashboard agree). The 2020-start pipeline variant calibrates on 25 ratio errors; the registered range uses 32 | Met (range, not point forecast) | `outputs/model_scorecard_20261107/`, `outputs/forecast_alternatives_20261119/`, `outputs/analytical_closeout_20261123/` |
| SO3 | Quarterly routine receipts by segment | 11 held-out quarters, 2024Q1–2026Q3. The registered bar was 15% WAPE. | Private accounts 9.7%, Quezon 15.6%, Batangas 18.8%. Each covered 9/11 quarters. Forecast and authenticated route agreed on ranges, cutoff and limits. | Only private accounts passed the study rule. Decision 035 authorizes all three for planning under the later 20% bar. | [Study](../outputs/activity_breakdown_20261123/README.md), [E14](../outputs/analytical_closeout_20261123/receipt.json) |
| SO3 | Time-ordered evaluation, win rule vs mean_6 | Bootstrap difference < 0, bias ≤ 5%, both halves | No challenger beat mean_6 (WAPE 49.7%) | Met | `outputs/model_scorecard_20261107/` |
| SO3 | Statistical and ML challengers | Same rule | SARIMA 63–77%, Ridge/HistGBDT 77–85% WAPE | Met (negative finding) | `docs/MODEL_REGISTER.md` |
| SO3 | Day-20 mid-month estimate | Win rule | 28.8% vs 41.8% WAPE, bias −2.3%: passed | Met | `outputs/accuracy_round2_20261111/` |
| SO3 | Large-order chance and range | Brier < 0.25; coverage 70–90% | 0.216; 73–83%: narrow pass. Government range 78–79%: passed | Met | `outputs/large_order_profile_20261115/`, `outputs/new_prediction_targets_20261117/` |
| SO3 | Disease and weather for seasonal preparedness (decisions 017, 033) | Pre-registered tests; outlook case model must beat simple rules in both years | Weather → disease passed; disease → sales and seasonal timing failed; dengue case forecast 27.5% vs 47.2% (rain adds no skill); territory Medicine Outlook live in Planning | Met with limits (protocol not clinically reviewed) | `outputs/disease_outlook_stage1_20261123/`, `outputs/disease_outlook_20261123/`, `outputs/paper_draft_20261112/so3_disease_weather_outlook_sections.md` |
| SO3 | External variables (DOH, PAGASA, NASA POWER) | Pre-registered tests | Disease 0/64; DII/RSI not significant; alerts 0 usable of 8; weather ranges W1 and disruption W2 failed | Met (negative finding, decision 017) | `outputs/category_disease_test_20261115/`, `outputs/weather_prediction_tests_20261117/` |
| SO3 | Product-unit pilot | Units vs pesos | Units 18% worse; too few unit cases | Met with limits | `outputs/accuracy_round2_20261111/` |
| SO4 | EOQ, ROP, integer-pack allocation, dated feasibility | Entered assumptions, explicit status | Implemented with exports and draft validation | Met | `docs/CURRENT_STATE.md` (Planning) |
| SO4 | Data-driven stock policy (mean_6 + error-quantile safety stock) | Service within ±5 pts of target | 94.4% vs 91.1% (14 days), on family mapping v1 (65 A families). Rerun 30 Nov on Gold v2 corrected categories, medical only: 94.2% vs 91.2%, 64 families, T2/T3 unchanged (`outputs/prescriptive_v2_20261130/`). Not evaluated for the served v2 cohort (mapping 8b96ff67, history gates, family cost ratios); see the G05 crosswalk | Met (exploratory, earlier cohort; re-test R6 queued) | `outputs/o4_prescriptive_policy_20261113/` |
| SO4 | Benefit vs uniform months-of-cover rule | Less stock at equal service | 15–52% less across lead 7–30 days and targets 90–95%; about ₱312k/yr carrying cost at 25% holding, 65 families (illustrative). Earlier simulation on mapping v1; it does not carry over to the served v2 policy (27 Nov G05 crosswalk) and is not a current or company benefit | Met with limits (simulated, earlier cohort) | `outputs/benefit_sensitivity_20261117/` |
| SO3 | Seasonal preparedness (disease and weather inform planning) | Observed calendar; alerts tested | Jul–Nov window shown on Planning; 0 of 8 alerts usable, kept as reminders | Met (decision 017) | `outputs/surge_preparedness_20261117/` |
| SO4 | Trade-offs: demand served, stock held, simulated expiry (246 ingredients, replay Jan 2022–Sept 2026, 14-day lead, FEFO, 12-month shelf life assumed) | Pre-registered rule vs the single policy | Single policy 87.0% / ₱12.58M / 7.8% (reference). XGBoost 95% buffer 88.3% / ₱14.93M / 14.8%; occurrence × size 88.5% / +56% stock / 17.8%; two months of cover 80.8% / ₱8.14M / 5.1%; segment 68.5% / ₱4.96M / 4.1%. More coverage costs stock and expiry; no challenger passed | Met (simulated) | `outputs/so4_segment_policy_20261121/`, `outputs/so4_hybrid_xgb_20261121/`, `outputs/so4_occurrence_size_20261122/` |
| SO4 | Budget use and allocation (synthetic entered inputs) | Allocation within budget; infeasible inputs withhold allocation | Budget ₱16: ₱16 used, 3/3 units, 100% weighted coverage (optimal). Budget ₱5 with 100% minimum: infeasible, 0 units allocated. Rechecked in-process 23 Nov | Met | `outputs/analytical_closeout_20261123/` |
| SO4 | Large-order readiness reserve (W12, 90th percentile) | Hold-out coverage ≥ 70% | 23 of 33 months (69.7%): **failed**; original verdict kept, reserve is a scenario only | Met (negative finding) | `outputs/all_models_20261118/reruns/readiness_sizing_20261115__run/` |
| SO4 | Surge buffer scenario | Planner-chosen +20/40/60% | Extra stock per category in outbreak months | Met (scenario) | `outputs/surge_preparedness_20261117/` |
| SO4 | Growth Scenario (removed, decision 041) | Planner-entered growth and preparation choice | Scales workload, routine sales value and the readiness proxy. Compares cash held, unused carrying and simulated expiry costs, and the shortfall at baseline or a staged level. | Implemented (scenario only) | [Decision 037](DECISIONS.md#037-growth-scenario-supports-so4-what-if-planning) · [Verification](../outputs/growth_scenario_20261124/README.md) |
| SO4 | Expiry exposure | Measured expiry | Not measurable: no batch or expiry data; client confirmed unavailable | Limitation (decision 019) | Chapter 5 recommendation |
| SO4 | Operating inputs (lead time, holding and ordering cost) | Client values | Unavailable; cited assumption ranges with sensitivity; the conclusion holds across all | Met with limits (decision 019) | `docs/ASSUMPTIONS_REGISTER.md`, `outputs/benefit_sensitivity_20261117/` |
| SO5 | Dashboard integration (12 navigation destinations) | Live Gold only, explicit unavailable states | Implemented; no analytical fallbacks | Met | `docs/ARCHITECTURE.md` |
| SO5 | Provenance, exports, availability notices | Dataset IDs, hashes, CSV per panel | Implemented | Met | `docs/API.md` |
| SO5 | Automated verification | Gateway and browser suites | 782 gateway tests pass (latest full run); focused Playwright suites pass | Met | `docs/TESTING.md` |
| SO5 | Client acceptance (SUS + usefulness) | SUS ≥ 68 (average usability) | In-app survey built; responses not yet collected | Open | Survey panel (Data Source page) |
| SO5 | Hosted deployment, actual screen-reader check | Release checks | Not done | Open | `docs/DEPLOYMENT.md` |

## Unit of analysis: why forecasts and stock levels are in pesos

Demand, forecasts and stock levels are modelled in **pesos (eligible net sales)**, not units. The
[sales catalog review](../outputs/sales_catalog_review_20261117/README.md) screened all 5,717 recorded product labels
(2017 to September 2026, reconciled to ₱638,015,351.53):

- **Units unresolved:** 4,504 labels are price-checked but have no resolved billed unit, and the review confirmed
  **zero** additional billed units. Only BUPIRIGHT (hospital, one ampoule per box) is confirmed; TRIVASC is a box of
  unknown size.
- **Prices do not reveal the unit:** across 84 qualifying 2026 price-list comparisons, no label matched the printed
  single-item or pack price consistently.
- **Unit forecasts tested worse:** for steady families, quantity forecasts were 18% less accurate than peso forecasts
  (`outputs/accuracy_round2_20261111`).

Pesos therefore give a consistent, additive measure across products and years. Stock levels are reported at sales value
and at cost, using a family's recorded acquisition-cost share where available and the company average (0.4097)
otherwise. Turning stock levels into **packs to order** needs verified billed units, pack sizes and cost per unit. The
client confirmed these records do not exist (decision 019). Within one year the same label sold at ₱1,600–₱9,365 per
recorded quantity (SPEEDA), which shows inconsistent units. This is a limitation and a Chapter 5 recommendation.

## Remaining gaps to close before the defense

1. ~~Adviser approval of SO1–SO5 wording~~: approved 23 November 2026 (decision 034).
2. **Client walkthrough and survey responses** (SO5 acceptance).
3. ~~Client operating inputs~~: confirmed unavailable (decision 019). SO4 uses recorded costs plus cited assumption ranges; units stay in pesos.
4. **Hosted staging deployment** and one actual screen-reader check.
5. **Signed-in regression** (23–24 November, [E14](../outputs/analytical_closeout_20261123/receipt.json)): company and
   QUEZON Jan–Sep Y/Y, Medical product and CALABARZON area filters, the decision 035 segment forecasts and simulated
   source outage and recovery passed on one isolated production build. The five scoped specs have 17 passing cases
   across the full attempt and two corrected reruns.
6. Separate gates, not closed by any check above: prospective forecast testing, measured inventory outcomes, clinical
   review of the Medicine Outlook protocol, and client acceptance.
7. **Client identification (O2.02)** remains limited by source confidentiality. Chapter 5 recommends a stable coded
   customer ID on future sales records so acquisition and repeat purchasing can be measured separately. [Decision 036](DECISIONS.md#036-customer-level-analysis-is-limited-by-source-confidentiality)
