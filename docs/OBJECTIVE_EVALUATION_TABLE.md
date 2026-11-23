# Objective evaluation table (proposed SO1–SO5) — 17 November 2026

This table is for Chapter 4. Objective wording comes from the
[proposed-objectives draft](chapters/MedShield_Chapters_1_to_5_Proposed_Objectives_Draft_20261106.md), locked by the
researcher on 17 November 2026 (decision 018) and **approved by the adviser on 23 November 2026** (decision 034;
[approval memo](ADVISER_OBJECTIVE_APPROVAL_MEMO_20261117.md)). Original-objective clause scores (12.5/33) are unchanged by this table. The status values
are:

- **Met**: the method was implemented and evaluated, and the result is reported against its rule.
- **Met with limits**: delivered, but a named gap remains.
- **Open**: needs data or acceptance that does not exist yet.

Detailed traceability lives in [ANALYTICS_EVIDENCE_MATRIX.md](ANALYTICS_EVIDENCE_MATRIX.md) and
[MODEL_REGISTER.md](MODEL_REGISTER.md).

## Summary

| Objective | Status | Key result | Main limit |
|---|---|---|---|
| SO1 Sales trends, seasonality, area differences | Met with limits | 2017–Sept 2026 summaries, matched-period Y/Y, STL; seasonality weak (0 of 19 categories seasonal) | Only 18.1% of sales have a confirmed territory |
| SO2 Products and areas for review | Met | Family ABC–XYZ passed (82% A-X value kept vs 60% random); XGBoost ABC evaluated and not better than prior-year class | No stable account IDs; mapping is a candidate |
| SO3 Forecast evaluation and seasonal preparedness | Met (negative findings reported) | mean_6 lead-1 WAPE 49.7%; beat 15+ challengers incl. SARIMA, Ridge, HistGBDT; external variables tested and not supported | No prospective accuracy yet; the 10%/5% original targets are not reached |
| SO4 Procurement planning scenarios | Met with limits | EOQ/ROP/allocation scenarios; data-driven stock policy 94.4% service vs 91.1% target, 15–52% less stock than a uniform rule (simulated) | No stock, batch or expiry data, so expiry exposure is not measured |
| SO5 Integrated decision-support dashboard | Met with limits | 9 pages, provenance, unavailable states, exports, surge preparedness, 662 gateway tests | Client acceptance, hosted deployment and actual screen-reader checks pending |

## Detail

| Obj. | Method | Metric and rule | Result | Outcome | Evidence |
|---|---|---|---|---|---|
| SO1 | Financial summaries 2017–Sept 2026 | Reconciles to Gold control ₱638,015,351.53 | Exact reconciliation | Met | `docs/DESCRIPTIVE_ANALYTICS_LOGIC.md` |
| SO1 | Matched-period year-over-year | Same months only | Implemented in Sales Diagnostic | Met | `outputs/delivery_area_20261102/` |
| SO1 | STL decomposition (company, area, province) | Seasonal strength reported | Weak or zero seasonal strength in most series | Met (finding: weak seasonality) | `outputs/delivery_area_20261102/` |
| SO1 | Category seasonality test | Permutation, Holm p < 0.05 | 0 of 19 categories seasonal | Met (negative finding) | `outputs/category_disease_test_20261115/` |
| SO1 | Diagnostic breakdowns | Exact accounting identities | Family mix explains −17.1 of −21.3 pt margin fall (2019–25) | Met | `outputs/diagnostic_breakdowns_20261115/` |
| SO2 | Pareto and descriptive ABC | Classes by value share | Implemented (Products / Areas pages) | Met | `docs/AREA_AND_PRODUCT_PRIORITIZATION_IMPLEMENTATION_PLAN.md` |
| SO2 | Family ABC–XYZ (mapping v1.1) | A-X value kept vs random groupings (60%) | 82% | Met | `outputs/family_rerun_20261111/` |
| SO2 | Baseline vs XGBoost/logistic ABC classifier | Beat prior-year class | Barely above the majority floor; baseline kept | Met (negative finding) | `docs/MODEL_REGISTER.md` |
| SO2 | Area prioritization score | Scale × coverage | Implemented; only labels the source supports | Met with limits | `docs/AREA_PRIORITIZATION_AND_BUYER_SECTOR_REFERENCE.md` |
| SO3 | Time-ordered evaluation, win rule vs mean_6 | Bootstrap difference < 0, bias ≤ 5%, both halves | No challenger beat mean_6 (WAPE 49.7%) | Met | `outputs/model_scorecard_20261107/` |
| SO3 | Statistical and ML challengers | Same rule | SARIMA 63–77%, Ridge/HistGBDT 77–85% WAPE | Met (negative finding) | `docs/MODEL_REGISTER.md` |
| SO3 | Day-20 mid-month estimate | Win rule | 28.8% vs 41.8% WAPE, bias −2.3%: passed | Met | `outputs/accuracy_round2_20261111/` |
| SO3 | Large-order chance and range | Brier < 0.25; coverage 70–90% | 0.216; 73–83%: narrow pass. Government range 78–79%: passed | Met | `outputs/large_order_profile_20261115/`, `outputs/new_prediction_targets_20261117/` |
| SO3 | Disease and weather for seasonal preparedness (decisions 017, 033) | Pre-registered tests; outlook case model must beat simple rules in both years | Weather → disease passed; disease → sales and seasonal timing failed; dengue case forecast 27.5% vs 47.2% (rain adds no skill); territory Medicine Outlook live in Planning | Met with limits (protocol not clinically reviewed) | `outputs/disease_outlook_stage1_20261123/`, `outputs/disease_outlook_20261123/`, `outputs/paper_draft_20261112/so3_disease_weather_outlook_sections.md` |
| SO3 | External variables (DOH, PAGASA, NASA POWER) | Pre-registered tests | Disease 0/64; DII/RSI not significant; alerts 0 usable of 8; weather ranges W1 and disruption W2 failed | Met (negative finding, decision 017) | `outputs/category_disease_test_20261115/`, `outputs/weather_prediction_tests_20261117/` |
| SO3 | Product-unit pilot | Units vs pesos | Units 18% worse; too few unit cases | Met with limits | `outputs/accuracy_round2_20261111/` |
| SO4 | EOQ, ROP, integer-pack allocation, dated feasibility | Entered assumptions, explicit status | Implemented with exports and draft validation | Met | `docs/CURRENT_STATE.md` (Planning) |
| SO4 | Data-driven stock policy (mean_6 + error-quantile safety stock) | Service within ±5 pts of target | 94.4% vs 91.1% (14 days) | Met (exploratory; re-test R6 queued) | `outputs/o4_prescriptive_policy_20261113/` |
| SO4 | Benefit vs uniform months-of-cover rule | Less stock at equal service | 15–52% less across lead 7–30 days and targets 90–95%; about ₱312k/yr carrying cost at 25% holding, 65 families (illustrative) | Met with limits (simulated) | `outputs/benefit_sensitivity_20261117/` |
| SO3 | Seasonal preparedness (disease and weather inform planning) | Observed calendar; alerts tested | Jul–Nov window shown on Planning; 0 of 8 alerts usable, kept as reminders | Met (decision 017) | `outputs/surge_preparedness_20261117/` |
| SO4 | Surge buffer scenario | Planner-chosen +20/40/60% | Extra stock per category in outbreak months | Met (scenario) | `outputs/surge_preparedness_20261117/` |
| SO4 | Expiry exposure | Measured expiry | Not measurable: no batch or expiry data; client confirmed unavailable | Limitation (decision 019) | Chapter 5 recommendation |
| SO4 | Operating inputs (lead time, holding and ordering cost) | Client values | Unavailable; cited assumption ranges with sensitivity; the conclusion holds across all | Met with limits (decision 019) | `docs/ASSUMPTIONS_REGISTER.md`, `outputs/benefit_sensitivity_20261117/` |
| SO5 | Dashboard integration (9 pages) | Live Gold only, explicit unavailable states | Implemented; no analytical fallbacks | Met | `docs/ARCHITECTURE.md` |
| SO5 | Provenance, exports, availability notices | Dataset IDs, hashes, CSV per panel | Implemented | Met | `docs/API.md` |
| SO5 | Automated verification | Gateway and browser suites | 662 gateway tests pass; focused Playwright suites pass | Met | `docs/TESTING.md` |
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
