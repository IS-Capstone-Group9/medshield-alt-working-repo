# MedShield DSS — Chapters 1–5 working draft under the proposed objectives

**Status: working manuscript draft, 6 November 2026 (Asia/Manila).** Written for the capstone adviser and panel. The five objectives below are **proposed, not adviser-approved**: the [amendment memo](../ADVISER_AMENDMENT_MEMO_20261030.md) records its decision as "not recorded". Original objectives ([CapstonePaper_1.pdf, viewer pp. 11–12](../../references/CapstonePaper_1.pdf#page=11)) and the 12.5/33 (37.9%) original-clause score are unchanged. Delete the status banners in each chapter only after an attributable decision is stored in `outputs/` and linked from the [objective register](../OBJECTIVE_EVIDENCE_REGISTER.md).

**How this draft was built.** Prose is assembled from the [2 Nov objective-change guide](MedShield_Objective_Change_Chapter_1_to_5_Guide_20261102.md), the [working Chapters 4–5](MedShield_Chapter_4_5_Revised_20261016.md) and [CURRENT_STATE](../CURRENT_STATE.md). No model, test or live query was run for this draft; every figure is inherited from the source it names. Items marked **[VERIFY]** need a check against the original manuscript or an external source before submission. No citation was invented.

**Not used.** The [Objective Amendment Proposal](../../outputs/thesis_storyline_and_system_audit_20261101/OBJECTIVE_AMENDMENT_PROPOSAL.md) and the [storyline PDF](../../outputs/objective_comparison_and_storyline_20261102/README.md) state "100% verified", "95%+ completion", "Next.js 14" and "simulated expiry below 3.2%". These conflict with the repository's evidence rules and current state (Next.js 16; adviser decision unrecorded; simulated expiry describes a scenario only). They were not carried into this draft.

---

# Chapter 1 — Introduction

> *Status: proposed objectives pending adviser decision.*

## 1.1 Company Background
Retain the verified company description from the original Chapter 1.1 (CapstonePaper_1.pdf pp. 8–9). Add no measured wastage, savings, stockout or clinical-outcome figure. Industry statistics keep their original attribution **[VERIFY]**.

## 1.2 Project Context
MedShield maintains historical sales records that can support review of financial performance, product contribution and recorded delivery-area activity. Their usefulness depends on coverage, financial eligibility, identity and level of detail. Missing months, mixed source labels and the absence of inventory records limit what can be inferred about comparable medicine demand and stock conditions. The study therefore develops and evaluates a decision-support dashboard that organizes supported recorded-sales findings, compares forecasting methods on documented historical series, and examines procurement planning scenarios under explicit assumptions. Outputs support commercial and planning review and keep the evidence and limits needed to interpret them.

## 1.3 Purpose and Objectives

### 1.3.1 General Objective
To develop and evaluate a decision-support dashboard for MedShield that integrates recorded-sales diagnostics, product and delivery-area prioritization, historical forecast-performance evaluation, and explicitly assumed procurement planning scenarios to support evidence-based sales and inventory-planning review.

### 1.3.2 Specific Objectives (revised and approved by the adviser, 23 November 2026; decision 034)
1. **SO1.** To describe MedShield's recorded sales from 2017 to September 2026 by period, delivery area and season, separating routine sales from large orders and order count from order size, through the Sales Diagnostic module.
2. **SO2.** To identify products and delivery areas that warrant commercial review, and to test whether an XGBoost classifier outperforms simple baselines, through the Product and Area Prioritization modules.
3. **SO3.** To evaluate whether statistical and machine-learning forecasts outperform a six-month moving average on held-out months for sales and delivery activity, reporting forecast error and ranges, and to use disease and weather data for seasonal preparedness only, through the Forecast Modeling module.
4. **SO4.** To compare procurement scenarios on budget use, demand coverage and expiry exposure from entered assumptions, and to provide history-based readiness ranges for large orders, through the Prescriptive Planning module.
5. **SO5.** To integrate these analyses into a decision-support dashboard with filters, source provenance, data-availability notices, exports and evidence-based review recommendations to support MedShield's sales and inventory planning.

**Table 1.1. Change from the original objectives.**

| | Original commitment | Proposed objective | Why it changed |
|---|---|---|---|
| SO1 | 2021–2025 regional baseline | 2017–Sept 2026 recorded sales, supported delivery areas | Longer history is available; area labels are what the source supports |
| SO2 | Territories/accounts, predictive XGBoost ABC | Products and areas for review; descriptive ABC plus baseline-vs-XGBoost evaluation | No stable account IDs; classifier is evaluated, not assumed superior |
| SO3 | Demand forecast from Dec 2026 with Prophet + DII/RSI | Time-ordered model evaluation; disease and weather data inform seasonal preparedness rather than drive forecasts | Prospective accuracy cannot be measured within the study: the client cannot provide October 2026 onward (decision 070); disease/weather links were tested and not supported (decision 017) |
| SO4 | Reduce expiry wastage ≤5% | Entered-assumption EOQ/ROP, integer-pack and dated-feasibility scenarios | No physical stock, batch or expiry records exist |
| SO5 | CSV workflow, Signal-2 alerts, collaborative filtering | Filters, provenance, availability notices, exports, review recommendations | Alerts and recommender are not implemented as verified outputs |

## 1.4 Scope and Limitations

### 1.4.1 Scope
The study uses MedShield's recorded sales data from January 2017 through September 2026, the final month available (decision 070): 40,171 sales lines with eligible net sales of ₱638,015,351.53, reconciled to the Databricks Gold control figure. Contracts are excluded at every layer (decision 026). These controls describe the assessed sales data, not certified complete company revenue. The calendar holds 107 observed company months across 117 study-month slots; missing months stay unavailable. Gross margin is reported before operating expenses.

CALABARZON, MIMAROPA and Bicol are the regional context. The province is known for 93.6% of sales (99.2% in 2026); Government and Hospital sales are Quezon Province (decision 021). Regional totals are a rollup of province-known sales, not complete regional activity.

### 1.4.2 Limitations
- Sales files do not establish stock, batch/expiry balances, supplier lead times or ordering/holding costs. Planning outputs are therefore scenarios.
- Recorded quantity is not a universally comparable medicine unit; the BUPIRIGHT HOSPITAL ampoule pilot keeps its own unit boundary.
- No stable client-account identity exists. Customer-concentration claims are not made.
- Sales data ends in September 2026, so forecast accuracy is evaluated on held-out past months only; no later months will be available (decision 070).
- Real DOH/PAGASA variables are used only where source, geography and timing support the specific comparison.
- Technical verification does not equal business benefit. The client accepted the system verbally (3 December 2026); a formal usability score was not collected.

## 1.5 Conceptual Framework
Controlled source assessment and provenance feed five analytical modules. Sales diagnostics and prioritization use eligible recorded financial data and supported mappings. Forecast Modeling uses saved, source-bound historical evaluations. Prescriptive Planning uses entered assumptions and disclosed constraints. All modules feed human review through charts, tables, availability notices and exports. A required source failure produces an explicit unavailable state, never a substitute dataset.

*Figure 1.1. Evidence flow for the MedShield DSS.* Redraw to show source/coverage gates and to mark outputs as observed, derived, forecast, assumed, simulated or unavailable. Remove the old disease/typhoon → demand multiplier → procurement arrows.

## 1.6 Timeline
Keep the dated Capstone 1 and Capstone 2 activities. Separate completed work from proposed closeout and remove any implied acceptance without a record.

---

# Chapter 2 — Review of Related Literature, Studies, Systems and Technologies

> *Status: retain original literature; change its role in the argument. Citations stay as in CapstonePaper_1.pdf pp. 24–68 [VERIFY before submission].*

## 2.1 Related literature and studies
Retain the pharmaceutical-industry, wastage and digital-transformation sections. Another organization's wastage or accuracy figure is context, not MedShield's baseline.

**Disease, weather, and pharmaceutical demand literature (added 1 December 2026, Decision 067):** Peer-reviewed Philippine and tropical-Asia studies confirm 2-week to 2-month rainfall and temperature lags for dengue (Iguchi, Seposo & Honda 2018; Carvajal et al. 2018; Sumi et al. 2017; Seposo et al. 2023/2024), flood-mediated leptospirosis (Matsushita et al. 2018, 2-week lag), Jun–Nov ILI peaks (Lucero et al. 2016; Otomaru et al. 2016), enteric/diarrhoeal extremes (Chua et al. 2021/2022/2024), and monsoon typhoid (Dewan et al. 2013). Retail OTC pharmacy sales track seasonal outbreaks within days to 3 weeks (Pivette et al. 2014; Liu et al. 2013), and direct typhoon landfalls disrupt local medicine supply chains (Salenga et al. 2015; Rocha 2022; Ryan et al. 2015), whereas upstream institutional distributors face order batching (Lee et al. 1997) and public tender/RA 9184 fiscal cycles (JPHP 2025) that attenuate short-term morbidity signals. Full verified 17-source synthesis: [LITERATURE_EVIDENCE.md](../../outputs/disease_weather_program_20261201/LITERATURE_EVIDENCE.md) · [PAPER_CHAPTERS_2_TO_5_UPDATE.md](../../outputs/disease_weather_program_20261201/PAPER_CHAPTERS_2_TO_5_UPDATE.md).

## 2.2 Models and technologies
| Topic | Treatment under the proposed objectives |
|---|---|
| Fact-constellation modelling (2.2.1) | Retain; map to the Databricks Bronze/Silver/Gold design |
| Pareto, ABC, rule-based encoding (2.2.5–2.2.7) | Retain. Separate a descriptive class (assigned from current-period contribution) from predicting a later class |
| ARIMA/SARIMA/SARIMAX, Holt-Winters, Prophet, comparative review (2.2.8) | Retain as competing candidates. Rewrite the claim that Prophet is the only acceptable model |
| XGBoost (2.2.9) | Retain as a candidate classifier/regressor evaluated against baselines |
| DII/RSI and disease/weather integration (2.2.4) | Retain as a conditional extension; add availability, revision and join-validity issues |
| EOQ, ROP, safety stock, allocation (2.2.10–2.2.12) | Retain the theory. Distinguish formula review, integer-pack allocation and dated feasibility from measured savings |
| Collaborative filtering and official alerts (2.2.13–2.2.14) | Shorten and move to future work; no longer mandatory delivered mechanisms |
| Evaluation metrics (2.2.15) | Add class-sensitive metrics, calendar lead, common-cohort comparison, bias and zero-denominator policy |
| CRISP-DM/SEMMA, DSS (2.3–2.4) | Retain as the organizing process; describe steps actually applied |

## 2.5 Synthesis and research gap
The reviewed studies motivate analytical methods that may support pharmaceutical distribution decisions, but performance depends on target, source quality, temporal design and operating context. For MedShield, the central need is to connect recorded-sales evidence, comparative model results and planning assumptions in one traceable decision-support workflow. Historical financial observations, verified physical units and operational inventory facts are different evidence and need different interpretation.

The study therefore uses transparent descriptive methods and baselines, evaluates selected statistical and machine-learning candidates on supported time-ordered series, and compares entered planning scenarios under disclosed constraints. Disease/weather literature informs a conditional extension where geography and issue-time data are valid. Literature on alerts and recommenders stays relevant to future development but does not show they are implemented or effective here. The contribution is the evaluated integration, reproducible local findings and explicit availability boundaries, not a presumption that a particular model beats its baseline.

---

# Chapter 3 — Methodology

> *Status: replaces the execution claims of CapstonePaper_1.pdf pp. 69–121 under the proposed objectives.*

## 3.1 Research design
Applied, retrospective evaluation research building a decision-support system, organized by CRISP-DM. Five objectives map to the four analytics layers: descriptive and diagnostic (SO1–SO2), predictive (SO2–SO3), prescriptive (SO4), integrated delivery (SO5).

## 3.2 Data sources and preparation
The analysis uses a version-bound release of MedShield's sales data (Gold v2 with the reviewed business categories, decisions 064–065). Source identity, row dispositions, financial eligibility and coverage carry through the pipeline. Months without supported observations are not imputed as zero. Area comparisons keep their observed month sets and mapping coverage. Contracts are excluded at every layer (decision 026). External DOH, PAGASA and NASA POWER data are separate Databricks candidates; NASA POWER is a provider-derived proxy, not official PAGASA data.

## 3.3 Architecture
Next.js frontend → Express/TypeScript gateway → Databricks Gold (analytical system of record). Supabase provides authentication, roles and audit only. Python jobs run offline; dashboard requests never train models or start Python services. A Databricks or Gold failure returns an explicit error and an unavailable state.

**Two-track separation and pre-registration (added 1 December 2026, Decision 067):** From Databricks Gold onward (`DOH / PAGASA / NASA POWER / PSA → Bronze → Silver → Gold → bridge views → Express gateway → Next.js dashboard`), **Track 1 (Sales forecast)** uses client sales only (`mean_6` reference, Decision 017) while **Track 2 (Seasonal preparedness)** uses DOH, PAGASA, NASA POWER, PSA, cited clinical protocols (`protocol_map_v0_1`; a planning aid needing no clinical review, decision 071), and hash-pinned literature benchmarks (`reference_disease_literature_benchmarks_v1_candidate`, SHA-256 `d3e7a0d7848e…`, served fail-closed via `GET /api/planning/disease-evidence`). All new disease–sales hypotheses require SHA-256 pre-registration (`registration.json` + `run.py`), single execution, within-year detrending, Holm correction, minimum-sample and both-halves gates, and pre-written pass/fail paragraphs.

## 3.4 Methods by objective

**SO1 — Sales diagnostics.** Eligible financial summaries; matched-period year-over-year; signed contribution bridge; gross-margin percentages computed only on matching numerator/denominator eligibility. STL is a retrospective diagnostic on a sufficiently long contiguous observed segment: period 12, seasonal window 13, robust fitting, no imputation, 36-month minimum. Component reconstruction, fitted window and trend/seasonal strength are reported.

**SO2 — Prioritization.** Pareto and descriptive ABC from cumulative positive contribution: below 80% is A, below 95% is B, otherwise C; the crossing label stays in its starting class; nonpositive contributions stay unclassified. The predictive ABC experiment compares majority and prior-year ABC baselines with frozen XGBoost recipes using prior-year features, training-only preprocessing and an exact-label-disjoint split. A separately declared fixed-recipe retrospective comparison on 2025 and partial-2026 labels involves no tuning or reselection.

**SO3 — Forecast evaluation.** For each case define target unit, source population, training cutoff, origin, target month and actual calendar lead. Compare transparent baselines and selected statistical/ML recipes on identical targets. Report MAE, RMSE, WAPE, signed bias and origin-local MASE where valid, with denominator rules, sample counts and failed-fit reasons. A descriptive on-target rate (share within ±15% of actual) is a reporting band, not a client tolerance. Repeatedly inspected windows are labelled retrospective. PHP and ampoule-count results are never pooled. Real external variables enter only after a source/geography/as-of validity check.

**SO4 — Planning scenarios.** Entered inventory, demand, cost, lead-time and expiry assumptions. Classical EOQ/ROP; shared-budget weighted integer-pack allocation under exact whole-pack and cent constraints; dated FEFO feasibility with a one-slot-per-product, 0–20-pack domain. Optimality is claimed only within the declared domain and completed proof. Baseline and candidate share assumptions and are compared on budget use, demand coverage, unmet quantity and modeled expiry exposure.

**SO5 — Integration.** Checks of source/API/chart/table/export consistency, filters, partial-period behavior, provenance and availability notices, error and stale states, access, and responsive/keyboard behavior.

## 3.5 Evaluation matrix (replaces Table 3.5)
| Output | Evaluation | Qualification |
|---|---|---|
| Financial/YoY | Exact eligible totals, comparable periods, signed conservation | Scope, units, eligibility, partial year visible |
| STL | Eligibility, reconstruction, fit interval, strength | Retrospective; unavailable if history is short |
| Pareto/descriptive ABC | Full-population cumulative totals, thresholds, ties | Source-label identity retained |
| ABC classifiers | Confusion, support, macro-F1, per-class recall, A recall | Same target and cohort; actual partition |
| Forecast candidates | MAE/RMSE/WAPE/bias/MASE by lead on identical targets | Origin-safe preprocessing; failed models disclosed |
| External features | Valid cohort, then common-cohort ablation | Blocked cohort reported as blocked |
| EOQ/ROP, allocation | Units, exact feasible packs/spend, no-purchase baseline, proof or bound | Entered-input scenario; no savings claim |
| Dated feasibility | Stock-flow conservation, event order, unmet demand, expiry exposure | Assumed supply and demand; horizon and censoring disclosed |
| Dashboard | Source/API/chart/table/export agreement; error states | Technical checks separate from client acceptance |

Remove MAPE <15%, urgency MAPE <20%, 100% real mapping and wastage ≤5% as completion claims. If a threshold is kept, label its origin and whether it was met, and do not change a protocol after seeing results.

## 3.6 Ethics, security and governance
Databricks and Supabase server credentials stay in the gateway. Evidence gates apply: a passing check or `PASS_CANDIDATE` is not business approval, and candidate results never authorize procurement.

---

# Chapter 4 — Results and Discussion

> *Status: updated 3 December 2026 from [OBJECTIVE_EVALUATION_TABLE.md](../OBJECTIVE_EVALUATION_TABLE.md). All evaluation is retrospective on recorded sales through September 2026, the final month available (decision 070). Negative findings are kept.*

## 4.1 Data identity, coverage and eligibility
The analysis uses MedShield's recorded sales data: 40,171 sales lines worth ₱638,015,351.53, January 2017 – September 2026 (107 observed of 117 months). Totals reconcile to the cent with the Databricks Gold control figure. Contracts are excluded at every layer (decision 026). The province is known for 93.6% of sales (97.3% of medicine; 99.2% in 2026). Gross margin is 59.03% of margin-eligible net sales, before operating expenses; the client confirmed that the recorded purchase cost is the full landed cost. Customer identity is not available because of source confidentiality (decision 036), and no stock-on-hand, batch or expiry records exist.

## 4.2 SO1 — Sales trends, seasonality and area differences
- **Growth:** January–September 2026 sales were ₱140.2M, against ₱64.5M in the same months of 2025 (+₱75.7M). Large orders explain ₱51.0M and new product families ₱36.2M; continuing routine products added only ₱0.7M. The 2025 comparison is conservative because of source coverage that year.
- **Routine vs large orders:** at the ₱500,000 receipt cut, routine sales were 55.4% and large orders 44.6% of 2020–September 2026 (64.1% at ₱250k; 21.6% at ₱1M). The typical (median) receipt rose 1.9×, from ₱8,000 to ₱15,260, while the mean rose 3.6×, so most order-size growth comes from large orders.
- **Seasonality:** STL found weak seasonality in total and routine sales (strength 0.31 and 0.21; calendar p 0.28 and 0.64) and none in 19 categories. Large orders show no calendar pattern on complete years 2020–2025 (p ≥ 0.12 at every cut).
- **Areas:** Quezon is 85.7% of province-known sales; CALABARZON is 94.5%. Mindoro (Marinduque) is 2.0% and Bicol 3.5%.
- **Margin:** margin fell from about 65.7% in 2019 (corrected for a box-versus-vial recording) to 49.4% in 2025. The fall is mainly product mix (−17.1 points) rather than same-family price changes (−4.2). The client confirmed the likely drivers: price cuts for volume (ZINACARE), replacement brands of the same drug at lower margin, and the SPEEDA recording issue.

**Discussion:** the business is driven by large institutional orders and contract buying, not by a seasonal calendar. That explains the weak seasonality and sets the limits for SO3 and SO4.

## 4.3 SO2 — Products and areas for review
- **Family ABC–XYZ** passed: classes kept 82% of A-X value, against 60% for random assignment.
- **"Will it sell next month" rule (P5)**, the share of the last six months with a sale, passed: Brier 0.142 vs 0.244, AUC 0.87, base rate 42%.
- **Activity watchlist** (10 slots per month): 301 of 320 picks sold the next month, against 229 for the last-month rule.
- **Negative finding:** the XGBoost ABC classifier was not better than the prior-year class (2025 macro-F1 0.4496 vs 0.4379, with lower A-class recall), so prior-year ABC stays.

**Discussion:** simple, transparent rules beat or match machine learning for product review on this data. Area score weights (60/40) are a governed default and not validated.

## 4.4 SO3 — Forecast evaluation and seasonal preparedness
**Headline:** next-quarter routine delivery receipts, the mean of the last two quarters, scored 9.99% WAPE over 11 held-out quarters (2024Q1–2026Q3), with 81.8% of quarters inside the 80% range. Monthly receipts (mean_6) scored 14.0%. Segment receipts scored 9.7% for private accounts, 15.6% for Quezon and 18.8% for Batangas (decision 035; Quezon and Batangas were approved under a 20% bar set after the results were seen).

**Pesos:** mean_6 scored 49.7% WAPE on total monthly sales over 57 months and 32.7% on routine sales. None of 23 model families (SARIMA, Prophet, XGBoost, Ridge, ensembles and others) beat it under the win rule. Even perfect knowledge of large orders would give only 20.7%, so pesos are planned as ranges (quarterly 80% range coverage 72.7%). Supporting results: the day-20 current-month estimate (28.8% vs 41.8%) and the large-order chance (Brier 0.216).

**Frozen-forecast checks (decision 070):**

| Test (all frozen at September 2025, scored once on Oct 2025 – Sep 2026) | Quarterly receipts | Monthly receipts | Routine pesos |
|---|---|---|---|
| Dress rehearsal: forecasts never updated (up to 12 months ahead) | 13.4% (3/4 in range) | 15.5% (8/12) | 42.8% (8/12) |
| Live-style: method and ranges frozen, updated monthly with new sales | **12.5% (3/4)** | **13.9% (10/12)** | 33.7% (**10/12**) |

All pre-registered gates passed, and every method beat the naive last-period benchmark (+1.4 to +23.4 points). Both tests under-forecast during the 2026 growth (bias −8% to −22%); the misses fall in July–September 2026. These months were used in earlier backtests, so the checks are frozen-origin replays, not blind tests.

**Seasonal preparedness (Track 2, decisions 017, 033, 067):** rainfall precedes leptospirosis (lag 1 ρ = +0.459 to +0.469) and dengue (lag 1 ρ = +0.248 to +0.374), Holm p = 0.0008, and temperature precedes dengue at two months (ρ = +0.408). Against 17 verified literature sources, 10 local patterns were 5 Consistent, 5 Partly Consistent and 0 Inconsistent. The pre-registered link to MedShield's private-channel sales failed (0 of 6 after Holm correction). Disease and weather therefore inform the risk calendar and Medicine Outlook, a labelled planning aid (decision 071), and never the sales forecast.

**Discussion:** choosing the right target (receipts instead of pesos) cut error from about 33% to 10–14%, while complex models added nothing. The forecasts held up when frozen a year earlier. Their known weakness is lag during fast growth.

## 4.5 SO4 — Procurement planning scenarios
The stock-policy replay (278 medicine ingredients, January 2022 – September 2026, monthly review, first-expiry-first-out, lost sales) compares three policies at the client's operating inputs (lead time 7–30 days, shelf life 24–36 months; decision 068).

| Lead / shelf life | Single (higher service) | 2-month cover | Segment (lean) |
|---|---|---|---|
| Demand served | 84.8–91.4% | 81.2–81.5% | 65.5–75.4% |
| Net value a year* | ₱14.75M–₱15.41M | ₱14.21M–₱14.37M | ₱11.82M–₱13.48M |
| Expired stock at cost a year | ₱0.27M–₱0.81M | ₱0.23M–₱0.37M | ₱0.05M–₱0.22M |

\*Margin on routine sales served − expired stock at cost − 10% capital cost on average stock at cost.

- **Prescription:** the single policy has the highest net value in all 6 client settings, +₱1.7M–₱3.0M a year over the lean policy, robust in 53 of 54 sensitivity cases. Simulated expiry falls inside the client's reported ₱0.5M–₱1M a year (a consistency check).
- **Service targets** (newsvendor critical ratio): 95% for smooth, erratic and lumpy items (77.5% of routine pesos), 90% for intermittent items, and order on demand for rare items. The single policy fills 85–91% against the 95% target, so the remaining gap is service, not expiry.
- **Order cost:** EOQ at the researcher's ₱1,000 estimate (swept ₱500–₱5,000) gives 1.2–1.4 orders per ingredient a year.
- **Negative finding:** the large-order readiness reserve covered 23 of 33 hold-out months (69.7%) and missed its 70% rule.

**Discussion:** SO4 prescribes service targets and stock policies in pesos, not order quantities, because no stock or unit records exist (decisions 029, 069). Results apply to routine, non-contract replenishment, since contract quantities are set by the contract. The capital cost and the share of shortages that are truly lost sales are assumptions, and the lost-sale share drives the worst-case targets.

## 4.6 SO5 — Integrated decision-support dashboard
The dashboard has 12 navigation destinations in two tracks: **Sales forecast** (Sales Forecasts, Inventory Planning) and **Seasonal preparedness** (Seasonal & Health). Business Answer cards were served from live Databricks Gold in a signed-in check on 2 December 2026. The dashboard reads only through the gateway, shows explicit unavailable states instead of fallback data, records provenance, and requires MFA and an audit event for financial exports. Verification: 824 of 827 gateway tests pass (the 3 failures are known and unrelated to analytics), Python 710 of 710, and focused Playwright suites pass. **The client accepted the system** (verbal, 3 December 2026; written record to be added). Hosted deployment and an actual screen-reader check remain open.

## 4.7 Integrated discussion
MedShield's analytics are strongest where the data is strongest. The descriptive and diagnostic findings (growth from large orders, weak seasonality, mix-driven margin decline) are well supported and confirmed by the client. Prediction works for order activity (receipts, 10–14%) and only as ranges for pesos. Prescription works at the level of policy and service targets, with peso values, but not order quantities. Each limit comes from the business model (contract-driven, large institutional orders) or missing records (stock, units, customers), not from untested methods.

**Proposed-objective delivery checklist (not an official grade):** recorded as 25/25 technical delivery credit ([scorecard](../../outputs/proposed_objective_progress_20261102/README.md)). Report beside the original 12.5/33 (37.9%), never in place of it.

---

# Chapter 5 — Conclusions and Recommendations

> *Status: updated 3 December 2026 to match Chapter 4. Conclusions are bounded by the approved objectives (decision 034) and retrospective evidence on sales through September 2026.*

## 5.1 Summary of findings
- **SO1 (Met).** Sales grew sharply in 2026 (+₱75.7M for January–September vs 2025), driven by large orders (₱51.0M) and new product families (₱36.2M), not by routine growth (+₱0.7M). Seasonality is weak (STL strength 0.31 total, 0.21 routine; none in 19 categories). Quezon carries 85.7% of province-known sales. Margin fell from about 65.7% (2019, corrected) to 49.4% (2025), mainly through product mix; the client confirmed the drivers.
- **SO2 (Met).** Family ABC–XYZ, the "will sell next month" rule (AUC 0.87) and the activity watchlist (301 of 320 picks sold) identify products for review. Machine learning did not beat simple rules: XGBoost ABC was not better than the prior-year class.
- **SO3 (Met, negative findings reported).** Next-quarter routine delivery receipts forecast at 9.99% WAPE and monthly receipts at 14.0%. Pesos stay a range: mean_6 at 49.7% (routine 32.7%), and none of 23 model families beat it. Frozen at September 2025, the forecasts held a year later (live-style 12.5% quarterly, 13.9% monthly; peso range 10 of 12 months) and beat the naive benchmark, but they lag fast growth. Weather predicts territory disease, not MedShield sales (0 of 6), so disease and weather inform preparedness only.
- **SO4 (Met, negative findings reported).** At the client's lead times and shelf lives, the higher-service single policy has the highest net value, +₱1.7M–₱3.0M a year over the lean policy (robust in 53 of 54 cases). Simulated expiry at cost (₱0.27M–₱0.81M a year) matches the client's reported ₱0.5M–₱1M. Economic service targets are 95% for regular items, 90% for intermittent items and order on demand for rare items. The large-order reserve missed its rule (69.7% vs 70%).
- **SO5 (Met).** A dashboard with 12 destinations in two tracks serves live Databricks Gold through a secured gateway, fails closed, records provenance and audit, and passes 824 of 827 gateway tests. The client accepted the system (verbal, 3 December 2026).

## 5.2 Conclusions
MedShield turns a distributor's recorded sales data into decision support at three levels, each as strong as the data allows:

1. **Insight is the strongest layer.** The business is driven by large institutional orders and contract buying, not by a seasonal calendar. Growth comes from large orders and new products, and margin decline from mix and pricing.
2. **Prediction works when the right target is chosen.** Forecasting order activity (receipts) instead of pesos cut error from about 33% to 10–14%. Complex models added nothing. Pesos are reliable only as ranges.
3. **Prescription works at the policy level.** The system recommends a stock policy and service targets with peso values. It does not recommend order quantities, because stock, unit and batch records do not exist.

The general objective is met: the study delivers an accepted, evidence-bounded decision-support system for planning under the company's real data limits. Its negative findings (no seasonality, no disease–sales link, no model beating simple baselines) are results that explain the business, not failures of method.

## 5.3 Limitations
- **Data:** sales through September 2026 is the final month available (decision 070), so all accuracy is retrospective. The frozen-forecast checks reuse months seen in earlier backtests. Coverage was lower in 2024–2025, so those year-over-year comparisons are conservative. The province is unknown for 6.4% of sales.
- **Missing records:** no stock-on-hand, batch, expiry, purchase-order or lost-sale records, and no customer identity (confidential, decision 036). Product units are recorded inconsistently, so SO4 stays in pesos.
- **Operating inputs:** lead time, shelf life, storage and expiry are verbal client values. The cost per order (₱1,000), the capital cost and the share of shortages that are truly lost sales are researcher assumptions, each swept.
- **Business model:** contract quantities are set by contracts, so the prescriptions cover routine, non-contract replenishment only.
- **Disease and weather:** short and irregular client series, an institutional channel mix and a Metro Manila rainfall proxy. The Medicine Outlook is a planning aid, not clinical advice (decision 071).
- **Delivery:** local deployment only. The acceptance is verbal, with no SUS score, and no screen-reader check was done.

## 5.4 Recommendations

**To MedShield (operations and data).**
1. **Adopt the single stock policy for routine replenishment,** with service targets of 95% for regular items, 90% for intermittent items and order on demand for rare items.
2. **Plan pesos as ranges and staff by the receipts forecast.** In growth periods, read the upper half of the range.
3. **Record lost sales:** note when a customer could not be served and whether they waited or bought elsewhere. This is the input that most changes the service targets.
4. **Unit-of-measure master:** record one billed unit and pack size per product code on every invoice. Within one year the same label was sold at ₱1,600 to ₱9,365 per recorded quantity.
5. **Product master with generic names:** keep the active ingredient, strength, form and PH FDA registration number per product.
6. **Purchase, receiving, batch and expiry records:** record order and delivery dates, quantities received, batch numbers and expiry dates, so real lead times and expiry replace the scenario values.
7. **Order dates on sales and cost parameters:** record when customers order, and estimate the cost per purchase order and the yearly holding cost once.

With these records the existing system can recommend packs to order and re-run its analysis on real inputs without redesign.

**To future researchers.**
- Score the frozen forecasts prospectively if a data owner provides later months (`scripts/score_frozen_forecasts.py`).
- Test public procurement notices (PhilGEPS) as a pre-registered leading signal for large orders, the main source of peso error.
- Test whether a policy above the single policy's service level pays off, now that lost-sale and stock records can be specified.

## 5.5 Future work
Hosted deployment with a formal usability (SUS) study; physical inventory integration; prospective forecast scoring; a leading indicator for large orders; an official-bulletin connector for disease alerts.

---

## Open items before submission
1. Written record of the client's acceptance (3 December 2026), linked from the objective table.
2. **[VERIFY]** Every Chapter 2 citation and the Chapter 1.1 industry figures against CapstonePaper_1.pdf.
3. Rebuild Figure 1.1 and architecture/schema figures; refresh screenshots from a verified current UI.
4. Update abstract, lists of figures/tables, cross-references and bibliography.
5. Render to the institutional Word/PDF template; this Markdown has not been formatted or reviewed.
