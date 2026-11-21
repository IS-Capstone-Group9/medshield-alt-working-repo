# MedShield Capstone: Master Implementation & Delivery Plan
## Complete Operational Roadmap for the Refined Research Objectives (SO1–SO5)

**Target Scope:** Southern Luzon (CALABARZON, MIMAROPA, Bicol)  
**Analytical Universe:** 2017 to September 2026 Recorded Sales  
**Architecture:** Next.js + Express TypeScript + Databricks Unity Catalog + Supabase Auth/Audit  
**Companion Documents:**
- [MedShield_Capstone_Thesis_Storyline_and_System_Audit.pdf](MedShield_Capstone_Thesis_Storyline_and_System_Audit.pdf)
- [DEFENSE_STRATEGY.md](DEFENSE_STRATEGY.md)
- [OBJECTIVE_AMENDMENT_PROPOSAL.md](OBJECTIVE_AMENDMENT_PROPOSAL.md)

---

## 1. Executive Overview & Plan Structure

This plan operationalizes the **five refined, 100% source-feasible capstone research objectives**. It bridges academic manuscript writing (Chapters 1–5), data engineering in Databricks, backend API contracts, frontend dashboard visualization, and oral defense preparation.

```
                                  MASTER IMPLEMENTATION TIMELINE
  
  [ WEEK 1: FOUNDATION & MANUSCRIPT ]  ──►  [ WEEK 2: ANALYTICAL MODULES & REFINEMENT ]  ──►  [ WEEK 3: HARDENING & DEFENSE ]
  • Chapter 1 & 3 Scope Realignment          • Sales Diagnostic Verification (SO1)              • Quick Backend RBAC Fix (B-4)
  • Freeze 2017–Sept 2026 Analytical Data   • Product/Area Baseline vs XGBoost (SO2)           • End-to-End Verification Run
  • Finalize 2026 Price List Packaging       • Forecast Tournament & Error Analysis (SO3)       • Defense Slide Deck (17 Slides)
  • Map 42.19% Tender Error Finding          • Prescriptive Scenario LP Validation (SO4)        • Panel Mock Rehearsal
```

---

## 2. Objective-by-Objective Implementation Breakdown

### 2.1 Objective 1: Sales Diagnostics & Seasonal Trends (SO1)
> *"To analyze MedShield’s recorded sales performance from 2017 to September 2026 using financial summaries, matched-period year-over-year comparisons, and STL decomposition where sufficient historical data are available, to identify sales trends, seasonal patterns, and regional differences through the Sales Diagnostic module."*

* **Repository Implementation Files:**
  - Backend: `backend/src/so1Diagnostics.ts`, `backend/src/regionalSalesReview.ts`, `backend/src/regionalStlReview.ts`
  - Frontend: `frontend/services/api/sales-diagnostics-runtime.ts`, `frontend/services/api/overview-monthly-runtime.ts`, `frontend/services/api/diagnostic-drilldown-runtime.ts`
  - Lakehouse: `workspace.medshield_gold.sales_restart_fact_candidate`, `vw_dashboard_monthly_sales_candidate`
* **Tasks to Complete:**
  1. *Freeze Population:* Formally lock 2017–September 2026 across all SQL views (81 verified monthly periods in CALABARZON).
  2. *Regional Notices:* Ensure dashboard UI displays a clear data-availability banner for MIMAROPA and Bicol, highlighting historical reporting gaps rather than rendering false zero-trends.
  3. *STL Seasonality Curves:* Export high-resolution SVG/PNG plots of the 81-month STL decomposition (Trend, Seasonal, Residual) for Chapter 4 figures.
* **Acceptance Criteria & Verification:**
  - `GET /api/sales/so1` returns 200 OK with net sales baseline and monthly bridge.
  - `GET /api/seasonality/stl` returns 200 OK with trend, seasonal, and residual components.
  - Chapter 4 Section 4.1 contains the 2017–2026 regional revenue and STL trendline analysis.

---

### 2.2 Objective 2: Product & Area Commercial Prioritization (SO2)
> *"To identify products and delivery areas that warrant commercial review using recorded sales, revenue contribution, matched-period growth, Pareto analysis, and descriptive ABC classification, supported by a comparative evaluation of baseline and XGBoost ABC classifiers through the Product and Area Prioritization modules."*

* **Repository Implementation Files:**
  - Backend: `backend/src/areaPriorityReview.ts`, `backend/src/abcResearch.ts`, `backend/src/catalogContract.ts`
  - Frontend: `frontend/services/api/descriptive-products-runtime.ts`, `frontend/services/api/abc-research-panel.ts`, `frontend/services/api/dashboard-filter-panel.ts`
  - Catalog Evidence: `outputs/catalog_preparation/product_evidence/price_list_tables.json`, `outputs/pilot_evidence_step3_20261017/box-price-comparison.json`
* **Tasks to Complete:**
  1. *Pareto 80/20 Table:* Confirm cumulative revenue share table across the Top 20 medicines (SPEEDA ₱22.5M, BUPIRIGHT ₱16.0M, SITIXON ₱13.1M, EVAPROST ₱9.8M, etc.).
  2. *ABC Classifier Evaluation:* Run comparative baseline vs. XGBoost ABC classifier metrics (Accuracy, Precision, Recall on Class A items, Confusion Matrix).
  3. *Area Concentration:* Verify client concentration tables showing revenue share between private hospitals, government tenders, and retail drugstores.
* **Acceptance Criteria & Verification:**
  - `GET /api/sales/abc-research` returns 200 OK with confusion matrices and class distributions.
  - `GET /api/sales/confirmed-area-priority` returns 200 OK with regional revenue weights.
  - Chapter 4 Section 4.2 contains the Pareto curve, client concentration ranking, and XGBoost vs. Baseline ABC comparison table.

---

### 2.3 Objective 3: Forecast Modeling & Error Concentration (SO3)
> *"To evaluate the forecasting performance of baseline and selected statistical and machine-learning models on supported sales series and a documented product-unit pilot using time-ordered historical evaluation, error metrics, and external variables where valid data are available, and to present the results and limitations through the Forecast Modeling module."*

* **Repository Implementation Files:**
  - Backend: `backend/src/tournamentResearch.ts`, `backend/src/regionalForecastResearch.ts`, `backend/src/predictiveResearch.ts`
  - Frontend: `frontend/services/api/forecast-validation-runtime.ts`, `frontend/services/api/tournament-research.ts`, `frontend/services/api/predictive-research-runtime.ts`
  - Python Analytics: `services/analytics_service/predictive/grouped_sales_forecast.py`, `services/analytics_service/jobs/audit_forecast_error_concentration.py`
  - Evidence: `outputs/forecast_error_concentration_20261101/README.md`, `outputs/forecast_target_feasibility_20261101/README.md`
* **Tasks to Complete:**
  1. *Model Tournament Integration:* Validate tournament benchmark metrics across 1-, 3-, and 6-month horizons (Prophet, SARIMAX, Holt-Winters, Linear/Affine).
  2. *External Regressor Impact:* Document the predictive contribution of the DOH Disease Incidence Index (DII) and PAGASA Rainfall Surge Index (RSI).
  3. *The Star Finding (Tender Error Concentration):* Format the diagnostic table proving that **42.19% of absolute error is concentrated in 5 top misses** (government hospital/LGU tenders) and present the empirical error floor ($71.66\%$ continuous WAPE, $16.95\%$ hindsight floor).
* **Acceptance Criteria & Verification:**
  - `GET /api/sales/tournament-research` returns 200 OK with lead 1/3/6 metrics.
  - `GET /api/sales/forecast-validation` returns 200 OK with MAE, RMSE, and WAPE.
  - Chapter 4 Section 4.3 includes the model tournament comparison table, DII/RSI ablation study, and the tender error concentration breakdown.

---

### 2.4 Objective 4: Prescriptive Procurement Planning Scenarios (SO4)
> *"To develop and evaluate procurement planning scenarios using explicitly entered inventory, demand, cost, lead-time, and expiry assumptions through EOQ, ROP, weighted integer-pack allocation, and dated supply-feasibility checks, to compare budget use, demand coverage, and potential expiry exposure through the Prescriptive Planning module."*

* **Repository Implementation Files:**
  - Backend: `backend/src/datedPlanGateway.ts`, `backend/src/databricksDashboard.ts` (`solveDatabricksPlanningScenario`)
  - Frontend: `frontend/services/api/prescriptive-planning-runtime.ts`
  - Pilot Evidence: `outputs/pilot_evidence_step3_20261017/box-price-comparison.json` (TRIVASC 10 boxes @ ₱1,350/box)
  - Scenario Evidence: `outputs/wp9_dated_capacity_20261030/README.md`, `outputs/wp10_ahp_mcda_sensitivity_20261030/README.md`
* **Tasks to Complete:**
  1. *Prescriptive Solver Verification:* Validate that the Linear Programming solver correctly calculates optimal order quantities under budget and storage constraints.
  2. *Expiry Wastage Bound Simulation:* Verify that when shelf-life decay and maximum holding times are enforced as constraints, theoretical expiry wastage is strictly $\le 5\%$.
  3. *MCDA / AHP Priority Weighting:* Test multi-criteria weighting sensitivity (prioritizing critical epidemic therapeutics during Dengue/ILI alerts).
* **Acceptance Criteria & Verification:**
  - `POST /api/sales/planning-solve` returns 200 OK with optimized pack allocations, budget utilization, and fulfillment rates.
  - `POST /api/sales/planning-dated-review` returns 200 OK with supply feasibility status.
  - Chapter 4 Section 4.4 details the mathematical formulation of the LP model, EOQ/ROP formulas, and simulation proofs bounding wastage $\le 5\%$.

---

### 2.5 Objective 5: Governed Decision Support System Integration (SO5)
> *"To integrate sales diagnostics, product prioritization, area prioritization, forecast evaluation, and prescriptive planning into a decision-support dashboard that provides filters, source provenance, data-availability notices, exportable results, and evidence-based review recommendations to support MedShield’s sales and inventory planning."*

* **Repository Implementation Files:**
  - Gateway Server: `backend/src/server.ts`
  - Frontend Core: `frontend/services/api/dashboard-engine.ts`, `frontend/hooks/use-dashboard-runtime.ts`
  - Ingestion & Audit: `backend/src/salesIngestionRoutes.ts`, `backend/src/auditStore.ts`
  - Verification Evidence: `outputs/final_revision_checks_20261101/README.md`, `outputs/release_candidate_20261101/README.md`
* **Tasks to Complete:**
  1. *Quick Security Hardening (B-4):* Add `requireRole(['planner', 'admin'])` to `/api/sales/planning-solve` and `/api/sales/planning-dated-select` in `backend/src/server.ts`.
  2. *UI Governance Audit:* Ensure all 5 module views display active source-provenance headers, `candidate_only: true` indicators, and functioning CSV export buttons.
  3. *Audit Trail Verification:* Confirm that user logins, restock scenario evaluations, and plan downloads append verified records to the audit store.
* **Acceptance Criteria & Verification:**
  - All 456+ gateway unit and regression tests pass with zero failures (`npm test` in `backend/`).
  - Frontend TypeScript compile passes with zero errors (`npm run typecheck` in `frontend/`).
  - Chapter 4 Section 4.5 presents screenshots, architecture diagrams, and user workflow evaluations of the live DSS.

---

## 3. Academic Manuscript Revision Map (Chapters 1–5)

```
┌─────────────────────────────────┬────────────────────────────────────────────────────────────────────────────┐
│ Manuscript Chapter              │ Specific Actionable Edits Required                                         │
├─────────────────────────────────┼────────────────────────────────────────────────────────────────────────────┤
│ Chapter 1: Introduction         │ • Update Specific Objectives to the exact 5 refined statements.            │
│                                 │ • Ground the Problem Statement in Southern Luzon typhoon/epidemic reality. │
│                                 │ • Add "Scope and Limitations" explicitly bounding sales data to 2017-2026. │
├─────────────────────────────────┼────────────────────────────────────────────────────────────────────────────┤
│ Chapter 3: Methodology          │ • Detail the 3-Tier Architecture: Descriptive, Predictive, Prescriptive.   │
│                                 │ • Document Lakehouse lineage: Bronze (raw), Silver (clean), Gold (facts).  │
│                                 │ • Specify the Forecast Tournament protocol (1/3/6 months, DII/RSI).        │
│                                 │ • Formulate the Prescriptive Linear Program & Expiry Constraint ($\le 5\%$).│
│                                 │ • Document system security: Supabase Auth, RBAC, candidate publication.    │
├─────────────────────────────────┼────────────────────────────────────────────────────────────────────────────┤
│ Chapter 4: Results & Discussion │ • 4.1: Sales Diagnostics (81-month STL curves, YoY trends).                │
│                                 │ • 4.2: Pareto 80/20 & Baseline vs. XGBoost ABC classification comparison.  │
│                                 │ • 4.3: Forecasting tournament & the 42.19% tender error concentration.     │
│                                 │ • 4.4: Prescriptive scenario simulation proving wastage $\le 5\%$.         │
│                                 │ • 4.5: Governed DSS platform evaluation across 5 operational modules.      │
├─────────────────────────────────┼────────────────────────────────────────────────────────────────────────────┤
│ Chapter 5: Conclusion & Future  │ • Summarize contributions to Philippine healthcare supply chain resilience.│
│                                 │ • Present the technical audit findings (Backend, UI/UX, Security).         │
│                                 │ • Detail the Future Roadmap: Croston/TSB models, Multi-Echelon (MEIO).     │
└─────────────────────────────────┴────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Workstream Assignments & Team Roles

To parallelize delivery efficiently, tasks are assigned across group roles:

1. **Lead Researcher / Presenter (Adrian):**
   - Owns oral presentation, slide deck design, and overall thesis narrative.
   - Master the 5 defense scripts in `DEFENSE_STRATEGY.md`.
   - Rehearse the "Star Finding" on tender error concentration.
2. **Data Science & Modeling Lead:**
   - Owns Chapter 4 Section 4.2 (ABC classifiers) and Section 4.3 (Forecast tournament & DII/RSI signals).
   - Extracts confusion matrices, MAE/RMSE/WAPE tables, and error concentration charts.
3. **Software Architecture & Backend Lead:**
   - Applies the 1-line RBAC fix (B-4) to `backend/src/server.ts`.
   - Validates that `GET /api/health` and all module endpoints return 200 OK.
   - Generates architecture diagrams for Chapter 3.
4. **UI/UX & Documentation Lead:**
   - Captures high-resolution, professional screenshots of all 5 dashboard modules.
   - Reviews Chapter 4 Section 4.5 (DSS evaluation) and Chapter 5 (Technical debt & remediation matrix).

---

## 5. Defense Slide Deck Blueprint (17 Slides / 15 Minutes)

* **Slide 1:** Title Slide (MedShield DSS, Adrian & Group 9, Capstone Defense).
* **Slide 2:** The Problem Statement (Typhoon storms + Dengue/ILI spikes $\rightarrow$ Stockouts vs. 15% Wastage).
* **Slide 3:** The Research Objectives (The 5 Refined, Defensible Statements).
* **Slide 4:** System Architecture (Next.js + Express + Databricks Lakehouse + Supabase).
* **Slide 5:** Data Engineering Pipeline (Bronze $\rightarrow$ Silver $\rightarrow$ Gold Candidate Lineage).
* **Slide 6:** Descriptive Diagnostics (81-month CALABARZON STL Seasonality & Regional Trajectories).
* **Slide 7:** Product & Area Prioritization (80/20 Pareto Curve & Top 20 Revenue Concentration).
* **Slide 8:** Machine Learning ABC Classification (XGBoost vs. Baseline Classifier Performance).
* **Slide 9:** Predictive Demand Tournament (Prophet, SARIMAX, Holt-Winters Lead 1/3/6 Comparison).
* **Slide 10:** Exogenous Drivers (Impact of DOH Disease Incidence & PAGASA Rainfall Signals).
* **Slide 11: THE STAR SLIDE (42.19% Error Concentration in 5 Bulk Hospital Tenders).**
* **Slide 12:** Prescriptive Optimization (EOQ, ROP & Dynamic Safety Buffers).
* **Slide 13:** Constrained Allocation & Wastage Control (LP Integer Knapsack Proving Wastage $\le 5\%$).
* **Slide 14:** The Governed Decision Support System (Live 5-Module Walkthrough).
* **Slide 15:** Multi-Layer Technical Audit (Backend, UI/UX, Security Debt & Remediation Matrix).
* **Slide 16:** Future Roadmap (Croston/TSB Intermittent Demand, Multi-Echelon MEIO, Commercial SaaS).
* **Slide 17:** Conclusion & Acknowledgments (Opening floor for Q&A).
