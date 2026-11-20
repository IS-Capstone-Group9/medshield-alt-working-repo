# MedShield implementation plan and feasibility assessment

Assessment: 2 November 2026, Asia/Manila. Accountable role: Orchestrator. Scope: the five objectives supplied for this assessment, using recorded sales from 2017 through September 2026.

**The study is feasible as a retrospective recorded-sales DSS with comparative model evaluation and explicitly assumed planning scenarios. Much of the necessary implementation already exists.** Complete regional history, verified identity for every medicine presentation, valid historical external-feature vintages, and actual operating inventory are unavailable or unresolved. They limit the conclusions and extensions that can be supported. They do not justify rebuilding functioning methods or substituting invented observations.

This is an assessment and proposed closeout plan, not an implementation release or approval. Only assessment/evidence documents were created. Application code, configuration, sources, trained models, serving releases, manuscripts and objective scores were not changed.

## 1. Scope, ownership and evidence standard

### Assessment contract

The study user is a MedShield reviewer deciding which recorded commercial changes warrant investigation, how competing models performed historically, and how entered planning assumptions change budget, coverage and expiry exposure.

The observable acceptance criteria for this deliverable are:

1. Each objective receives a bounded status backed by actual code and data/result artifacts.
2. Coverage, financial eligibility, granularity, identities and external availability are explicit, including missing months and partial 2026.
3. Implemented methods, executed experiments, fresh checks, inherited evidence, unavailable methods and operational approvals are distinguished.
4. Remaining work has an owner, dependency, exact component scope and observable exit criteria.
5. Existing user changes and running services are preserved; actual checks and their limits are recorded.
6. The report links an evidence trail and the required project-memory turn record is completed.

The primary role applies the repository's product-management, business-analysis, architecture, analytics, database, security, testing, documentation, DevOps and technology-stack skills to sequence work, define comparable populations, preserve trust boundaries and separate technical evidence from acceptance. Three supporting workers own the [data/Sales audit](audit-data-sales.md), [prioritization/model audit](audit-models-priority.md), and [planning/dashboard audit](audit-planning-dashboard.md). Their handoffs contain detailed skills, commands and source citations. No supporting worker owns canonical files, application edits or a separate memory turn record.

### Checked state and limits

The checked repository is HEAD 7ee2fd66cc68a1543d3b08720c86a624791cb06a on medshield/update_02 **plus pre-existing dirty files**. The [context receipt](audit-context.json) records the initial hashes of 76 changed source/document files; a commit alone does not identify this working tree. Process inspection found the gateway running under tsx watch and the frontend under next dev. Services were left running. No Next.js build was run.

Fresh verification in this assessment covers retained-source aggregation, saved-result arithmetic, selected protocol/method tests and isolated compiled UI contracts. It does not establish a fresh Databricks extraction, current remote Delta parity, a full signed-in browser walkthrough, hosted CI for this dirty tree, deployment recovery, operational benefit or client/adviser acceptance.

Evidence precedence is current implementation and bound machine-readable source/results, followed by applicable canonical contracts and dated receipts. A plan, polished narrative or dangling historical link is insufficient capability evidence. In particular, the broad Passed/Verified wording in the [1 November storyline narrative](../thesis_storyline_and_system_audit_20261101/README.md) is not used to override the scoped candidate and acceptance limits in [CURRENT_STATE](../../docs/CURRENT_STATE.md) and the actual artifacts below.

### Relationship to older objectives

This report evaluates the five objectives supplied in the request. Older original-paper scorecards and the [existing WP0–WP14 plan](../../docs/IMPLEMENTATION_PLAN_SALES_EXTERNAL_DATA.md) cover additional commitments, including operational outcomes and other recommendation/alert features. Their scores are not recomputed here and their approval records are not amended.

For the supplied wording, baseline/XGBoost evaluation can yield a baseline winner; forecast evaluation can yield substantial errors; external regressors are conditional on valid data; and entered-input planning is a scenario study. A specified accuracy improvement, prospective forecast, official warning feed, collaborative filtering, or demonstrated real expiry reduction is not added as a new requirement for these five objectives. Any manuscript alignment with the older wording remains a separate study-lead/adviser action.

### Applied repository skills

The accountable role read [Orchestrator](../../.agents/orchestrator.md), the [operating model](../../.agents/worker-operating-model.md) and [execution contract](../../.agents/execution-contract.md). These skill reads informed the actual work:

| Skill | Application in this assessment |
|---|---|
| [Product management](../../.skills/product-management-frameworks.md) | Prioritize closeout by supported decision value; reuse delivered methods and sequence dependencies. |
| [Business analysis](../../.skills/business-analysis-frameworks.md) | Turn the five supplied objectives into observable acceptance criteria; separate evaluation from operational benefit. |
| [Architecture patterns](../../.skills/architecture-patterns.md), [technology stack](../../.skills/technology-stack.md) | Preserve gateway/Gold/offline-Python/auth boundaries and inspect actual package/runtime paths. |
| [Analytics frameworks](../../.skills/analytics-frameworks.md), [database standards](../../.skills/database-standards.md) | Match metric/cohort populations, retain units/missingness, verify cardinality and source identity, and distinguish retrospective/scenario claims. |
| [Testing standards](../../.skills/testing-standards.md) | Use focused numerical/protocol/contract checks and report incomplete HTTP/live checks; avoid application builds for this documentation task. |
| [Security standards](../../.skills/security-standards.md) | Keep inspection aggregate-only and secret-free; retain authenticated server boundaries. |
| [Documentation standards](../../.skills/documentation-standards.md) | Produce one dated synthesis linked to detailed evidence while preserving existing canonical/user edits. |
| [DevOps standards](../../.skills/devops-standards.md) | Inspect running services, bind dirty-tree identity and keep selected-candidate CI separate from full current-release acceptance. |

## 2. Objective-by-objective feasibility

“Implemented & Verified” below means the named bounded method and retained evidence exist and relevant fresh checks pass. It does not mean an entire production release or study has received human acceptance. “Data-Constrained” identifies an unsupported population or extension, rather than permission to fill gaps.

| Objective | Current state | What is supported now | Remaining closeout |
|---|---|---|---|
| **1. Sales Diagnostic** | **Implemented & Verified within observed coverage; Data-Constrained for complete regional history** | Financial summaries, matched-period comparisons, signed contribution diagnostics, coverage calendars and sufficient-history STL exist. Retained company data has 107 observed months; CALABARZON has an 81-month contiguous STL window. | Bind the current study view to September 2026; carry missingness, partial periods, limited regional attribution and weak/absent seasonal evidence consistently into tables, exports and study conclusions. Sources: [SO1 retained extract](../original_so1_20261027/input/source.json), [regional source](../so1_regional_stl_20261028/source.json), [regional STL](../../services/analytics_service/regional_stl.py). |
| **2. Product and Area Prioritization** | **Partially Implemented; descriptive methods and validation comparison verified** | Revenue contribution, Pareto, descriptive ABC, matched growth, regional/source-label review and an actually fitted baseline-versus-XGBoost ABC comparison exist. The baseline wins the frozen validation rule. | Make the comparative evaluation boundary explicit: XGBoost has validation results but no retained held-out 2025/partial-2026 assessment. Resolve that design/reporting gap; preserve exact-label identity and incomplete geography. Sources: [ABC evaluation](../../services/analytics_service/abc_evaluation.py), [retained results](../wp6_abc_classifier_evaluation_20261030/inherited/results.json), [area review](../../backend/src/areaPriorityReview.ts). |
| **3. Forecast Modeling** | **Implemented & Verified for bounded retrospective evaluations; Data-Constrained for broader unit/external forecasting** | Time-ordered company-PHP and supported regional studies, explicit baselines/statistical/ML recipes, error metrics, unsupported-recipe notices, and a documented BUPIRIGHT product-unit pilot exist. Negative or poor results remain valid evaluation findings. | Consolidate the supported-series/model/lead matrix, retained selection histories and limitations. Real external joins need admissible geography, vintage and as-of evidence before fitting. Broader medicine/territory inference remains unsupported. Sources: [tournament results](../wp4_new_tournament_20261030/results.json), [forecast models](../../services/analytics_service/predictive/models.py), [packaged unit pilot](../bupiright_research_connection_20261027/artifact.json). |
| **4. Prescriptive Planning** | **Implemented & Verified for entered-assumption scenarios** | EOQ, ROP, weighted whole-pack allocation, baseline/no-purchase comparisons, dated FEFO feasibility, bounded dated selection, capacity/budget constraints, exports and scenario evaluations exist. | Assemble a concise study scenario casebook and verify its current API/UI/export parity. Preserve solver bounds and assumed-input status. Real stock/supplier data is needed for operational generalization, not for this expressly assumed-input objective. Sources: [policy formulas](../../backend/src/inventoryPolicyScenario.ts), [weighted solver](../../backend/src/weightedPlanning.ts), [dated review](../../backend/src/datedPlanReview.ts), [planning pilot](../wp11_unit_planning_pilot_20261030/README.md). |
| **5. Integrated DSS** | **Partially Implemented as a study-wide acceptance outcome** | The modules, source-bound gateway readers, filters, research panels, notices, downloads and bounded review recommendations are integrated. Isolated lifecycle/stale-data/export checks pass. | Correct the old study preset, bind one current revision/source/model manifest, and perform the scoped integrated numerical/browser/export walkthrough. Current full live-source and applicable role/recovery acceptance remain unverified. Sources: [runtime installation](../../frontend/hooks/use-dashboard-runtime.ts), [old study label:37](../../frontend/services/api/dashboard-filter-panel.ts), [export-window oracle:10](../../frontend/e2e/descriptive-export-scope.cjs). |

No entire module needs to be classified Not Yet Built. Specific missing evidence includes held-out XGBoost results, admissible real external forecasting cohorts, broad verified unit/identity coverage, and current complete-release acceptance. These are different gaps.

## 3. Data-source feasibility

### Current source identity and financial grain

The retained original-itemized source is dataset e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10, table workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates, Delta version 0, policy original_source_layers_v1_candidate_only. Its receipt/hash and source-key identities are in the [regional source](../so1_regional_stl_20261028/source.json) and [tournament source_identity](../wp4_new_tournament_20261030/results.json).

Independent aggregation of the retained 1,032 financial label/month rows reconciles:

- 40,171 retained records;
- 39,286 net-sales-eligible records;
- 885 records outside net eligibility;
- **₱638,015,351.53 recorded eligible net sales**, excluding contract summaries.

These are candidate source controls, not a complete-company or financial-publication attestation. The source identity explicitly keeps complete_company_sales, financial_release_approved, unit_approval and forecast_approval false.

Financial schema completeness also differs by measure: the regional source's company control has **36,798 paired-margin-eligible records**, with **₱566,954,921.92 margin-eligible revenue basis**. That denominator is smaller than independently eligible net sales. A gross-margin rate must use the paired basis; available financial fields do not imply every retained row supports every metric.

The inherited [data-gap findings](../so1_so2_data_gaps_20261029/FINDINGS.md) attribute 884 of the 885 net exclusions to missing net sales, and report 2,488 net-eligible records without paired-margin support, representing ₱71,060,429.61 net sales. Its recorded reason queue is 1,017 missing acquisition cost, 1,346 cost-formula mismatches, 124 missing recorded gross profit and one profit-formula mismatch. Those detailed dispositions were not freshly re-evaluated from raw records here; some historical queue artifacts are absent after migration. The retained aggregate controls and source contracts are available and were checked.

Available CSV staging covers ten annual files under [the current Databricks workspace](../../databricks_updated_2/README.md). Header inspection identifies legacy 2017–2019, modern 2020–2025 and grouped 2026 layouts. Raw source Qty and financial columns exist, but stable SKU, stable customer ID, explicit delivery address and UOM fields are absent from the inspected transaction headers. DR Number is a delivery/source reference. A product-label hash identifies an exact normalized label; it does not prove a stable sellable presentation. See [business-definition scope:3–22](../../docs/BUSINESS_DEFINITIONS.md) and the [data audit](audit-data-sales.md).

CP is the legacy selling-price field; TP/UNIT is historical acquisition price. Net Income is transaction gross margin, not company net profit. Margin rate must use the same eligible records for numerator and denominator. Some legacy values require explicit derivation and low-trust flags; a parsed/derived value must retain that provenance. Current future purchase quotes, ordering costs, holding costs and supplier terms cannot be supplied by relabelling historical ledger fields.

### Calendar coverage

The study calendar has **117 slots, January 2017–September 2026; 107 have observed company records**. Observed months do not establish complete capture of all sales.

| Year | Observed months | Explicit missing slots / treatment |
|---|---:|---|
| 2017 | 7/12 | May–August and October missing |
| 2018 | 10/12 | January–February missing |
| 2019 | 9/12 | October–December missing |
| 2020–2025 | 12/12 each | Observed monthly records; completeness remains separately qualified |
| 2026 | 9/9 through September | Partial year; October–December lie outside the assessed observation window |

Source: [retained financial queries](../original_so1_20261027/input/source.json), independently reaggregated in the [data audit](audit-data-sales.md).

Use identical observed month sets for growth, with base/target coverage in exports. January–September 2026 must not be compared as a full year against January–December 2025. A missing month, an ineligible-only month and an observed eligible zero are separate states. Daily blank-date sensitivity may remain a separately labelled assumption; it cannot supply whole missing months.

### Regional attribution

Nine delivery labels have bounded confirmed regional mappings; 13 of the 22 labels remain unallocated/channel or other unresolved labels. Mapped records are **19,455/40,171 (48.43%)**, including 18,920 eligible records and **₱115,614,895.77 mapped signed net sales**. Record coverage is not value coverage or complete regional coverage. HOSPITAL and GOVERNMENT remain channel/buyer labels unless separately supported geography exists.

| Region | Observed months in full retained study calendar | Longest sufficient-history run / current implication |
|---|---:|---|
| CALABARZON | 105 | 81 contiguous months, January 2020–September 2026; retained STL fits this window |
| MIMAROPA | 79 | Longest run 19 months; retained 36-month STL rule returns unavailable |
| Bicol | 61 | Longest run 31 months; retained 36-month STL rule returns unavailable |

These full-calendar observation counts differ from the narrower 2020–September 2026 forecast-window eligibility counts. Source: [regional coverage and months](../so1_regional_stl_20261028/source.json); [calendar coverage table](../wp1_regional_stl_20261030/T1.2_calendar_coverage_matrix.csv); [STL strength table](../wp1_regional_stl_20261030/T1.3_stl_strength_and_peaks.csv).

The CALABARZON retained decomposition has trend strength about 0.0338 and seasonal strength about 0.0834. A fitted decomposition is not evidence of a strong seasonal effect. Report this observed weakness and the exact fitted interval; unavailable regions remain visible.

### External and operational source matrix

| Source | Available evidence / grain | Feasible use and remaining gate |
|---|---|---|
| DOH surveillance | Historical regional/provincial weekly/monthly candidate data; canonical guidance declares 2018–2026 with partial 2026 and raw 2021–2025 workbooks. Declared range is not a verified dense model cohort. | Historical context after source/definition review. Forecasting requires valid territory/disease mapping, onset/report-date semantics, revision/publication vintages and origin-available values. |
| PAGASA | Official station observations in inspected 2017–2024 source holdings; no official 2025+ coverage established here. | Historical weather context. A station-to-delivery mapping and coverage rule must be approved for model use. Missing later observations remain missing. |
| NASA POWER / Open-Meteo | Implemented coordinate-based provider adapters and warehouse observation contracts; coverage depends on actual saved provider/model/run. | Label as gridded/proxy provider data. Availability of an adapter does not prove a dense historical join or future weather known at a past forecast origin. |
| Client/area and catalog references | Controlled mapping/review artifacts, the nine confirmed labels, candidate product/presentation matches and separate unit pilot confirmation. | Support bounded review and exact proven mappings. References do not create missing transaction customer/SKU/address fields or global unit approval. |
| 2026 price list | Retained review identifies 96 presentation rows, 87 complete price pairs and nine missing pairs. | Identity/pack-review aid. It does not establish historical prices known at earlier origins or the timing of orders. See [price-list assessment](../pricelist_model_readiness_20261101/README.md). |
| Inventory, supplier, expiry and costs | No verified current company stock-on-hand, batch-expiry, supplier lead-time history, ordering/holding-cost or comparable operational record in the inspected scope; prior user confirmation is recorded canonically. | Explicit entered assumptions support O4. Obtain attributable operational records only for a later operational-use extension. See [operating constraint](../../docs/SYSTEM_COMPLETION_PLAN.md). |

External method readiness is ahead of real-data readiness. [External regression code](../../services/analytics_service/external_regression.py) exists; the [DII/RSI ablation packet](../wp5_external_dii_rsi_ablation_20261030/README.md) explicitly uses synthetic inputs. It does not establish a real external forecasting benefit. No verified advance-order/known-at/cancellation history was found in the [surge investigation](../surge_signal_investigation_20261101/README.md); no timing-feature fit is inferred.

## 4. Method and module assessment

### Objective 1: retain the implemented diagnostic path

[so1Financial.ts](../../backend/src/so1Financial.ts), [so1Diagnostics.ts](../../backend/src/so1Diagnostics.ts), [regionalSalesReview.ts](../../backend/src/regionalSalesReview.ts), [originalStl.ts](../../backend/src/originalStl.ts) and [regionalStlReview.ts](../../backend/src/regionalStlReview.ts) implement source-bound financial/diagnostic readers. [regional_stl.py](../../services/analytics_service/regional_stl.py) enforces contiguous sufficient history rather than indiscriminate zero filling.

The main financial overview distinguishes itemized, contract-only and unreconciled combined scopes. Product, area, contribution, unit and model evidence retain their itemized-only scope. Contract summary arithmetic is not proof of no overlap or product-level allocation. This is the approved [financial-scope decision](../../docs/DECISIONS.md), not a missing join to fill.

Complete O1 closeout by presenting the recorded baseline, matched-month comparison, contribution bridge and conditional STL with one source/coverage manifest. Interpret signed changes as localization for commercial review; seasonality and disease causation require their own evidence. The 36-month STL eligibility threshold is an existing method rule, not a demand to invent MIMAROPA/Bicol history.

### Objective 2: distinguish descriptive ABC from future classification

Current [descriptiveMetrics.ts:1–9](../../backend/src/descriptiveMetrics.ts) uses the share **before** the current positive contribution: below 80% gives A, below 95% gives B, otherwise C. The cutoff-crossing label remains in its starting class. Nonpositive/invalid populations are Unclassified; signed adjustments remain separately visible. Ranking is computed over the eligible population before Top-N presentation.

The actual classifier pipeline is [abc_protocol.py](../../services/analytics_service/abc_protocol.py) plus [abc_evaluation.py](../../services/analytics_service/abc_evaluation.py). Prior-year features and label-disjoint partitions exist. “Exact-label disjoint” does not establish verified SKU-family disjointness. The [retained evaluation](../wp6_abc_classifier_evaluation_20261030/inherited/results.json) includes four validation models, rather than an untrained XGBoost placeholder.

At 2024 validation n=83, prior_abc has macro-F1 about **0.5367**, accuracy **60.24%**, and A recall **54.55%**. The two original depth-2/depth-3 XGBoost candidates have macro-F1 about **0.4321/0.4347** and A recall **36.36%**. The baseline wins the frozen macro-F1/A-recall guard. Separate later portfolio-feature experiments are different recipes; a reported higher accuracy there must not replace the original comparison. See [per-class results](../wp6_abc_classifier_evaluation_20261030/T6.1_abc_classifier_per_class_metrics.csv), [model-quality summary](../model_accuracy_status_20261101/README.md), and [model audit](audit-models-priority.md).

Only majority and selected prior_abc have retained 2025 and partial-2026 held-out reports. XGBoost held-out support/rates are unavailable, not zero. The [gateway reader](../../backend/src/abcResearch.ts) and [Product panel](../../frontend/services/api/abc-research-panel.ts) preserve these distinctions. The minimum remaining decision is whether the study reports validation-only challenger comparison with explicit limits, or executes a predeclared frozen-recipe held-out comparator report without reselection. Calibration is needed only if a future decision uses probabilities; it is not a hidden requirement for this deterministic ABC comparison.

Older offline product-priority code has different thresholds and catalog defaults. It must not be used as evidence that the current 80/95 descriptive contract or current dashboard uses those defaults. Source-label review recommendations should retain selected period, contribution/growth/coverage, proposed owner and next check, without claiming a verified SKU, account or stockout.

### Objective 3: consolidate results before proposing more models

The [models library](../../services/analytics_service/predictive/models.py) and [sales_external_tournament.py](../../services/analytics_service/sales_external_tournament.py) provide last-value, seasonal-naive and mean-3/6 baselines; ETS/damped ETS; Prophet configurations; seasonal ARIMA; direct/recursive ridge; and histogram gradient-boosting candidates. The [22-recipe company tournament](../wp4_new_tournament_20261030/results.json) retains 1,980 attempted lead-1/3/6 predictions, including unavailable recipes. The independent saved-output audit verifies 1,170 supported values and 117 metric groups. Nine Prophet configurations are unavailable in this run because the dependency is absent; older experiments retain fitted Prophet evidence. A recipe listing must retain the availability of its particular run.

The company study uses the supported 81-month January 2020–September 2026 history. Its one-month mean6 selection has development WAPE **71.66%**, normalized bias **+2.83%**; retained later audit/extension WAPE is about **58.23%/56.53%**. Development references retain seasonal naive at leads 3/6. These are errors on recorded PHP sales, not quantity demand or a validated “100 − WAPE” accuracy percentage. Further feature, grouped, component, occurrence and calibration experiments retain both regressions and bounded improvements; [current model status](../model_accuracy_status_20261101/README.md) does not establish attainment of earlier 10%/5% error aspirations.

The [packaged BUPIRIGHT pilot](../bupiright_research_connection_20261027/artifact.json) preserves bounded user confirmation for two exact 4 mL labels, HOSPITAL channel and ampoule/box-of-one meaning. The complete research window is **April 2025–September 2026 (18 months)**. Four baseline methods use at least 12 prior months and produce six lead-one/four lead-three targets, totaling 40 predictions and eight metric groups. Seasonal-naive WAPE is **31.6%/30.0%** for those leads, versus mean6 **37.33%/32.05%**; no method is selected. The wider source cohort retains 13 unreviewed-provenance records. The artifact keeps operational_forecasting_approved=false and does not transfer its confirmation to other products or a geographic region. The [model audit](audit-models-priority.md) records source lineage and evaluation limitations.

The [Forecast tournament panel](../../frontend/services/api/tournament-research.ts) and [regional research panel](../../frontend/services/api/regional-forecast-research.ts) consume source-checked research candidates. Fixed experiments remain independent of ordinary Analysis filters; exports must state that scope. MIMAROPA/Bicol unsupported histories remain unavailable.

For closeout, report MAE/RMSE/WAPE/bias and origin-local MASE where supported, baseline comparisons on identical targets, failures and denominators by lead, training/selection cutoffs, and the status of already-inspected later periods. Retrospective time ordering supports the supplied objective. A genuinely prospective deployment claim needs new controlled history, a registered issue and custody; that is a conditional extension. No backdated November issue or future accuracy is created by this assessment.

### Objective 4: preserve the existing scenario engines and their distinct objectives

The implemented methods have different decision meanings:

| Method | Implemented rule | Required interpretation |
|---|---|---|
| EOQ/ROP | [inventoryPolicyScenario.ts:6–41](../../backend/src/inventoryPolicyScenario.ts): EOQ sqrt(2DS/H), adjacent whole-pack policy-cost comparison, ROP ceil(D × lead/365) + entered reserve, and stock + inbound − backorders | Constant-demand, 365-day scenario with entered costs/reserve. It is a separate policy review from shared-budget allocation. |
| Balanced allocation | [planningScenario.ts:62–92](../../backend/src/planningScenario.ts): minimum-fulfillment feasibility followed by greedy pack additions, bounded at 100,000 steps | A heuristic; exhaustion is an explicit not_solved result. |
| Weighted integer packs | [weightedPlanning.ts:4–96](../../backend/src/weightedPlanning.ts): entered criterion weights totaling 100, whole packs/exact cents, weighted normalized fulfillment, branch-and-bound with 25,000-node request cap | An optimum requires a completed proof. feasible_bound must retain its upper bound and gap; no unproved cost optimum. |
| Dated feasibility | [datedPlanReview.ts:10–92](../../backend/src/datedPlanReview.ts): daily demand, stock/batch state, dated receipts, FEFO, reserve, budget, supplier, capacity, coverage and expiry checks | Fixed-plan simulation/review; receipt and expiry event order are explicit scenario conventions. |
| Dated pack selection | [datedPlanSelection.ts:4–69](../../backend/src/datedPlanSelection.ts): one entered receipt/expiry slot per product, 0–20 packs, bounded search, weighted fulfillment then spend tie-break | Optimality applies only to the entered finite domain and dates. Multiple fixed receipts can be reviewed without implying joint multi-date optimization. |

The [planning runtime](../../frontend/services/api/prescriptive-planning-runtime.ts) keeps operating assumptions blank until explicitly entered; edit/source-failure paths clear calculations and exports. The coarse shelf-life screen is a warning and does not silently constrain the ordinary allocator; use dated checks for timed feasibility.

Evaluation already exists: [weighted enumeration](../weighted_allocation_20261029/README.md), [policy sensitivity](../wp8_unit_policy_sensitivity_20261030/README.md), [capacity/solver comparison](../wp9_capacity_budget_frontier_20261030/README.md), and [unit planning pilot](../wp11_unit_planning_pilot_20261030/README.md). The latter retains 27,000 simulated policy runs, a fill-versus-stock/turnover tradeoff, and zero modeled expiry under long assumed shelf lives. Terminal expiry is censored; those outcomes cannot establish measured company expiry reduction.

A hand-solvable fresh regression uses D=10,000, ordering cost 2 and annual holding cost 0.16: EOQ=500, five packs of 100, annual ordering/cycle cost 80, ROP=294 and inventory position 140 under its entered lead/reserve values. The [focused policy test](../../backend/tests/inventoryPolicyScenario.test.ts) and separate enumeration checks provide expected-result evidence.

### Objective 5: close the current study contract across installed panels

The actual runtime is decomposed across [use-dashboard-runtime.ts:154](../../frontend/hooks/use-dashboard-runtime.ts), specialized panel modules and [dashboard-engine.ts](../../frontend/services/api/dashboard-engine.ts). The engine's registry/bridge remains necessary for inline handlers. Source failure destroys charts and presents explicit unavailable/auth states; stale requests and prior exports are cleared.

A concrete current gap is:

- [dashboard-enhancements.ts:102](../../frontend/services/api/dashboard-enhancements.ts) and [dashboard-filter-panel.ts:37](../../frontend/services/api/dashboard-filter-panel.ts) name a 2017–2025 study preset;
- [descriptive-period-runtime.ts:244–246](../../frontend/services/api/descriptive-period-runtime.ts) caps that preset at 31 December 2025;
- [descriptive-export-scope.cjs:10](../../frontend/e2e/descriptive-export-scope.cjs) deliberately distinguishes extended September 2026 from historical study December 2025.

The existing distinction works, but it does not yet express the supplied study window. Implement a versioned study start/cutoff and label it consistently; retain a dynamic All available years range and keep historical experiments at their actual dates. Updating only a label would leave the filter and exports inconsistent.

Source reload, candidate intake, correction integrity and revalidation have substantial local engineering. [API.md](../../docs/API.md) states that direct /api/sales/upload remains 409 DATABRICKS_INGESTION_REQUIRED, controlled intake may be disabled without private Job/volume configuration, and a correction preview is not serving replacement or publication. These cloud/recovery gaps matter if release scope includes intake; the supplied O5 does not require adding a new ingestion feature before its reporting workflow can be evaluated.

## 5. Phased technical roadmap

This is a **closeout roadmap for the supplied objectives**, using existing components. S1–S8 below are assessment package identifiers, not replacements for the historical WP0–WP14 register. Proposed file scopes are starting points; source/contract changes must retain the canonical review and migration process.

### Phase A — establish one study identity

**S1. Source, scope and evidence manifest — Orchestrator accountable; analyst and data/backend engineer implement.**

- Inputs: retained source controls, current read-only Gold/receipt verification, regional mappings, model artifacts and [business definitions](../../docs/BUSINESS_DEFINITIONS.md).
- Work: define study January 2017–September 2026 separately from source-latest date; bind dataset/table/Delta/receipt, policy/mapping/category versions, record eligibility, missing months, evidence type, candidate/approval flags and model/run hashes. Reuse current provenance fields rather than adding an unrelated metadata store.
- Scope: Databricks source/release contracts, gateway metadata, descriptive period/filter/export components and study evidence index. Correct the three old study-label/date consumers together.
- Acceptance: 117 calendar slots reconcile to 107 observed company months and declared missing sets for this snapshot; 2026 has nine observed months; itemized/contract scopes remain explicit; API, UI and export report the same period/identity; source change invalidates cached results; a missing source yields unavailable.
- Dependency: first package for shared meaning. A new remote source version is not activated merely to assemble the report.

### Phase B — finish the observed-sales and prioritization study evidence

**S2. Sales diagnostic closeout — Data Analyst accountable; frontend/backend and QA support.**

- Reuse financial, contribution, regional and STL readers plus current regional tables.
- Work: build a current financial/paired-margin eligibility table; matched-month YoY table; regional coverage/unallocated-value summary; contiguous STL eligibility and strength table. Include 2017–2019 gaps, partial 2026, signed corrections and explicit failed/short-history states.
- Acceptance: independent Decimal totals reconcile by identical eligible population; zero denominators remain null; selected-region and signed contributions conserve totals; no missing-month zero fill; CALABARZON decomposition reconstructs observed values within documented currency tolerance; MIMAROPA/Bicol show explicit unavailable reasons. Check chart/table/CSV population parity.
- Depends on S1. Complete missing historical capture or wider regional mapping only when attributable evidence is supplied; bounded study conclusions may proceed.

**S3. Prioritization and ABC comparison closeout — Data Analyst/model owner accountable; Product/Area frontend and QA support.**

- Reuse descriptiveMetrics, areaPriorityReview, current priority/recommendation panels, abc_protocol/evaluation and existing Product research reader.
- Work: reconcile full-population Pareto/ABC before presentation filters; compare matched periods; show raw-label versus confirmed-delivery coverage. Produce one classifier table with model, stage, n, support, confusion/per-class metrics, macro-F1, A recall and selection rule.
- Decide explicitly between a validation-only XGBoost comparative conclusion and a frozen-recipe retrospective held-out comparator extension. The latter must predeclare identical cohorts and metrics, retain baseline performance, avoid retuning from test outcomes and retain the original frozen report.
- Acceptance: known cutoff/crossing/tie/nonpositive cases reproduce the 80/95 contract; all compared models share the stated target/cohort; unavailable XGBoost holdout metrics remain null until actually run; partial-2026 classes retain January–September scope; exact-label partitions are never renamed SKU-family partitions. UI and export show the baseline winner and limitations.
- Depends on S1; can run alongside S2. SKU-family identity/probability calibration is conditional on making those stronger claims.

### Phase C — consolidate forecasting and scenario evaluation

**S4. Forecast evaluation closeout — Model owner accountable; gateway/frontend and QA support.**

- Reuse company/regional tournaments, current models/metrics, BUPIRIGHT packaged pilot and existing Forecast readers.
- Work: create a supported-series × unit × model × lead × evaluation-window matrix; retain training cutoff, preprocessing scope, origin/target dates, unavailable recipes, support, errors/bias/MASE and strongest comparable baseline. Bind the pilot's precise label/channel/unit confirmation and its 18-month support.
- Acceptance: actual lead equals target month minus origin month; learned preprocessing/features use origin-available history; common-cohort comparisons retain all failures; saved predictions independently reproduce metrics; denominator-zero and missing-horizon cases are explicit; baseline selection uses its stated development rule; later inspected periods retain their actual status. API/table/chart/CSV show the same saved run.
- Depends on S1. Poor error metrics are reportable findings; an accuracy-improvement campaign is not required to finish this evaluation package.

**S5. Real external-feature admissibility — Data/external owner accountable; analyst/model owner support. Conditional on usable inputs.**

- Reuse existing provider, territory-mapping, regression and DII/RSI code.
- Work: build a one-row-per-declared-key join contract with provider/model, territory, source/vintage timestamp, available_at, period, variable/unit, mapping basis and missingness. Check unmatched records, cardinality and financial/series conservation before modeling. Declare which historical vintages can legitimately be reconstructed.
- Acceptance: no sales multiplication; valid lag/available_at at every origin; no future actual weather masquerading as an issue-time regressor; official/proxy providers remain distinct. Execute baseline versus external ablation on identical valid cohorts only when the gate passes, with held-out metrics and caveats. Otherwise deliver a blocked-admissibility table and retain the supported no-external models.
- Depends on S1 and admissible source evidence. Does not block S2–S4 or assumed-input O4.

**S6. Planning scenario casebook — Analyst/operations scenario owner accountable; backend/frontend and QA support.**

- Reuse EOQ/ROP, balanced/weighted allocation, dated review/selection and retained sensitivity/pilot outputs.
- Work: select a compact matrix covering no-purchase baseline, feasible budget, tight budget, pack rounding, supplier/reserve cap, zero capacity, late receipt, early expiry, incompatible/missing units and node exhaustion. Each case specifies demand, stock, costs, lead/expiry conventions, criterion weights, snapshot reference and assumption IDs.
- Acceptance: independently check hand-solvable and exhaustive finite cases; baseline and proposed plan share demand/event assumptions; compare spend, per-product/weighted coverage, unmet units, expected arrivals and simulated expiry. Record proof status, bound/gap and finite-domain limits; infeasible/bounded states remain honest. Current JSON/CSV/UI fields match exact assumptions/results; edits/reload/failure clear stale results.
- Depends on S1 and scenario-owner input choices. Actual operational records are not a dependency for this scenario-only package.

### Phase D — verify the integrated delivery and study handoff

**S7. Five-module integrated acceptance — QA accountable; frontend/backend and release/identity owners support.**

- Work: choose the intended current revision and exact source/model candidates; rerun affected unit/contract checks and the source-bound authenticated walkthrough. Test scope/filters, missing/empty/unavailable data, export downloads, stale requests, refresh/retry, source change and keyboard/narrow layout for the five modules.
- Acceptance: one retained revision/source manifest; independent API/chart/table/download reconciliation; notices visible in both UI and exports; missing sources never expose old values. Exercise legitimate roles/session/recovery paths applicable to the chosen delivery. A subset candidate's old hosted CI receipt cannot certify excluded dirty changes.
- For a reporting-only study delivery, keep optional intake/cloud/recovery limitations explicit. If intake or operational deployment is included, the operator must supply the configured private Job/volume, real run/Delta identity, correction/completeness/serving and rollback evidence before those paths count as verified.
- Depends on S2–S4 and S6, and S5 only if real external results enter the delivery. Preserve current next dev; run any future build in a stopped-service or isolated checkout.

**S8. Study results and review packet — Technical Writer/study lead accountable; analyst and adviser review.**

- Work: assemble objective → source → method → result → graph/export → limitation trace, with a table/figure list and exact evaluation cohorts. Link the original evidence instead of duplicating changing totals. Reconcile supplied objective wording with the older objective register in the manuscript handoff.
- Acceptance: each of five objectives has a result and conclusion within its verified scope; poor and unavailable model results are retained; scenario outputs retain assumed/simulated labels; older scores/approvals are not silently changed. Technical verification, manuscript integration and actual client/adviser decisions are recorded separately.
- Depends on S7 for claims of integrated verification. Manuscript editing is a later execution task; none was performed in this assessment.

~~~mermaid
flowchart LR
    S1["S1 Study/source identity"] --> S2["S2 Sales diagnostics"]
    S1 --> S3["S3 Priority and ABC"]
    S1 --> S4["S4 Forecast evaluation"]
    S1 --> S6["S6 Scenario casebook"]
    E["Admissible external evidence"] --> S5["S5 External comparison"]
    S1 --> S5
    S2 --> S7["S7 Integrated verification"]
    S3 --> S7
    S4 --> S7
    S6 --> S7
    S5 -. "if used" .-> S7
    S7 --> S8["S8 Study review packet"]
~~~

The critical path is S1 → parallel S2/S3/S4/S6 → S7 → S8. Source recovery, wider identities, real external vintages and genuine prospective/operational deployment run as conditional extensions. There is no defensible completion date for externally owned gates; estimate effort after S1 and the intended release scope are fixed.

## 6. Guardrails and impact of implementation

| Boundary | Required implementation behavior / verification |
|---|---|
| Analytical runtime | Next.js → Express/TypeScript → Databricks Gold/Gold-input calculations. Python prepares/evaluates offline. No runtime training or local/Supabase analytical fallback. |
| Source/publication | Keep dataset, table/version, receipt/hash, source quality, provenance and candidate flags through pipeline/API/UI/export. PASS_CANDIDATE and test success do not approve publication. |
| Identity and units | Keep exact labels, approved mappings, Qty presentation, pilot units and unknown states separate. Never pool incompatible medicine counts or infer SKU/account/address from DR labels. |
| Statistics | Same eligible population and month set; signed amounts retained; gross-margin terminology; null/zero rules; predeclared comparisons; origin-local features; no causal or clinical claims from contribution/correlation. |
| Scenario semantics | Entered inputs remain assumptions; simulated outcomes remain simulated; disclose objectives, costs, event order, search domain, bounds and expiry censoring. No automatic replenishment/order side effect. |
| Authentication/secrets | Supabase owns auth/roles/audit. Gateway enforces data access. Credentials remain server-only, absent from browser/NEXT_PUBLIC variables, logs and artifacts. This assessment did not inspect .env values. |
| UI execution | Update actual decomposed modules; register/bridge inline global handlers, preserve scoped sidebar pseudo-elements and emit real UTF-8 currency/punctuation. Clear charts/results/downloads on source or input changes/failure. |
| Database/operations | No schema migration or live publication occurred in this turn. Future contract additions follow Databricks release process; auth/audit migrations remain separate. Preserve active services and unrelated diffs. |
| Acceptance | Technical correctness, data/model readiness, intended-use approval, actual measured benefit and academic review remain separate evidence dimensions. |

Business impact is a more defensible commercial-review and scenario-comparison study. Analytics impact is principally scope/eligibility coherence and honest generalization. Security/database/operations impacts of the current deliverable are documentation-only; the roadmap explicitly assigns future boundary changes and their verification to the owning roles.

## 7. Verification, remaining issues and handoff

### Fresh checks performed for this assessment

| Check | Actual outcome | Evidence / limit |
|---|---|---|
| Working tree, memory connection and processes | Inspected; valid configured memory folder; pre-existing dirty state captured; gateway/next dev left running | [Context](audit-context.json). Initial sandbox CIM query failed; approved read-only inspection succeeded. No configuration secrets read. |
| Independent retained financial/calendar aggregation | Exact record/count/net reconciliation and explicit 107/117-month coverage | [Data audit](audit-data-sales.md); retained source, not a new warehouse extract. |
| Regional STL unit tests | 6 passed | python -X utf8 -m unittest services.tests.test_regional_stl -v |
| ABC protocol/evaluation, pilot lineage and tournament tests | 34 passed | python -B -X utf8 -m unittest services.tests.test_abc_protocol services.tests.test_abc_evaluation services.tests.test_bupiright_lineage services.tests.test_sales_external_tournament -v |
| Independent saved model-result arithmetic | 3,644 assertions passed | [Model audit](audit-models-priority.md): 1,032 ABC cases/40 score groups, 1,980 tournament attempts/1,170 supported values/117 groups, 40 pilot predictions/eight groups. No model fitting. |
| Planning policy/allocation/dated/capacity tests | 60 passed, no failure/skip | [Exact eight-file command](audit-planning-dashboard.md); isolated synthetic/known-case checks. |
| Five compiled UI/contract commands | Passed | planning-scope-recovery, planning-research-boundary, dashboard-navigation-contracts, descriptive-export-scope, dashboard-runtime-lifecycle under frontend/e2e; scope/boundary/export/lifecycle, not a fresh native browser check. |
| Supplemental backend HTTP-route attempts | 9/10 and 38/42 passed; five temporary-localhost fetch failures across the two runs | Exact commands below. Escalated retries were interrupted without a verified completion; route checks remain incomplete. These failures are neither passes nor established product defects. |
| Assessment citations, file identities and preservation | See final [verification receipt](verification.json) | Documentation/link/source-hash checks only; does not broaden runtime certification. |

Thus **100 tests in the fully passing focused Python/planning suites passed**, alongside independent aggregate/model arithmetic and isolated UI contracts. The supplemental HTTP failures remain visible and are excluded from that count; this is not an all-tests-pass claim. Historical browser, cloud and hosted CI receipts remain dated inherited evidence.

Supplemental commands, both from backend/:

~~~text
node --import tsx --test tests/regionalStrength.test.ts tests/originalStl.test.ts
node --import tsx --test tests/abcResearch.test.ts tests/unitBaselineResearch.test.ts tests/tournamentResearch.test.ts tests/areaPriorityReview.test.ts tests/regionalProductPriority.test.ts
~~~

The first route failure is the local HTTP case in originalStl.test.ts; the second run's four failures are ABC, confirmed-area, tournament and unit-research HTTP cases. Detailed TAP was returned in worker tool output, without saved log files. Source/validator checks and the explicitly listed successful suites retain their own bounded evidence.

The initial documentation-verifier attempt also caught pending worker handoff files and a month-start-date versus YYYY-MM key mismatch in the new checker. The checker was corrected, handoffs were completed and verification rerun; [the initial receipt](verification-initial.json) is preserved. No application data or method was changed to satisfy that check.

### Highest-priority remaining actions

| Issue | Next action / owner | Study effect |
|---|---|---|
| Old study preset excludes 2026 | S1: frontend/backend + analyst bind the requested cutoff and coherent scope/export metadata | Direct O1/O5 closeout gap |
| Challenger held-out ABC absent | S3: model owner freeze a fair comparator report or explicitly finalize a validation-only comparative conclusion with study lead | O2 evaluation-design/reporting gap |
| Fragmented forecast/pilot evidence and unavailable recipes | S4: model owner consolidate results, units, leads and limitations | Evidence closeout; poor errors are retained findings |
| Scenario results dispersed | S6: analyst/operations scenario owner assemble bounded comparative casebook | Presentation/current-parity closeout; methods already verified |
| Current full source-bound delivery unverified | S7: QA/release owner select revision/source and execute applicable integrated acceptance | O5 remains partial |
| Wider identities/history and real external vintages | Source/data/external owners supply attributable evidence; analyst checks admissibility | Conditional expansion; retain explicit unavailable states |
| Older versus supplied objective wording | S8: study lead/writer/adviser reconcile manuscript scope without rewriting historical scores | Academic traceability; no amendment inferred |

The report is the completed planning deliverable. The proposed implementation packages, current integrated release acceptance, broader data/model approvals and manuscript work remain with their named owners.

Supporting evidence: [data/Sales audit](audit-data-sales.md) · [model/prioritization audit](audit-models-priority.md) · [planning/dashboard audit](audit-planning-dashboard.md) · [context](audit-context.json) · [verification](verification.json).
