# Original capstone objective progress and next steps — 25 October 2026

## Meaning and limits of these percentages

These are provisional analyst-assessed requirement-progress figures, not a panel-approved grade, percentage of coding finished, model accuracy, or achieved business benefit. The unchanged original paper supplies the five objectives; the existing 16 October matrix divides them into 33 clauses. Newer source/delivery evidence supersedes older implementation status in its actual scope.

Each original clause has maximum **1 point**: 1 = demonstrated clause-level behavior/evidence; 0.5 = working but narrower or incompletely integrated delivery; 0 = promised output/outcome not demonstrated. Partial credit is a declared scoring convention, not proof that half the labor is complete. Repeated clauses already present in the objective matrix are retained; this measures wording-level objective progress, not independent feature counts. Whole-objective acceptance remains separate.

**Aggregate linked-requirements progress: 10.5 / 33 = 31.8%. Fully demonstrated original objectives: 0 / 5.** The general objective is not demonstrated: complete original demand-to-replenishment integration and measured wastage reduction are absent. The aggregate is a progress proxy, not 31.8% expiry improvement.

Do not compare this score with earlier 80/60/40 workflow checkpoints. The current software delivers useful narrower financial/historical/research/scenario capabilities. The original paper denominator additionally includes medicine units/territories, DII/RSI, XGBoost, inventory methods, matching, alerts and outcomes. The approved financial scope is retained; no repeat approval is needed.

## Objective summary

| Objective | Original paper | Points | Requirement progress | Main remaining exit |
|---|---|---:|---:|---|
| O1 | PDF p11 | 3.0/5 | 60.0% | Verified territory/YoY coverage; original daily/territorial STL and forecast linkage; intended-scope acceptance. |
| O2 | PDF p11 | 2.5/7 | 35.7% | Supported SKU/unit/account identity and slow-mover meaning; held-out XGBoost ABC and retained-scope integration. |
| O3 | PDF p12 | 1.5/8 | 18.8% | Evaluated medicine-unit/territory targets, DII/RSI and urgency; honest original metrics and accepted operational model use. |
| O4 | PDF p12 | 2.0/8 | 25.0% | Genuine operational inputs; retained EOQ/ROP/buffers/weighted allocation; measured turnover/expiry outcomes. |
| O5 | PDF p12 | 1.5/5 | 30.0% | Complete original end-to-end behaviors; retained official-warning/matching branches or an actual scope reconciliation. |

## All 33 scored requirements

### O1 — 60.0%

To analyze MedShield's 2021–2025 sales performance across CALABARZON, MIMAROPA, and Bicol in order to establish a baseline for all subsequent analyses year-over-year per territory using STL decomposition in the Sales Diagnostic module.

| Clause | Original requirement | Points / 1 | Assessment |
|---|---|---:|---|
| O1.01 | 2021–2025 sales baseline | 1 | Approved financial history and source-reconciled annual results include the original 2021–2025 baseline; the user-confirmed wider history remains explicit. |
| O1.02 | CALABARZON, MIMAROPA and Bicol territory scope | 0.5 | Mapped territory reporting works, but unresolved/derived geography prevents complete verified three-region attribution. |
| O1.03 | Year-over-year per territory | 0.5 | Matched-period financial comparisons exist; verified territory scope and coverage remain incomplete. |
| O1.04 | STL decomposition as analytical baseline | 0.5 | Current-source monthly company-PHP STL is verified; original daily/territorial decomposition and forecast linkage are not fulfilled. |
| O1.05 | Sales Diagnostic module | 0.5 | Sales Diagnostic workflow is implemented and financial use accepted; the broader original geography/decomposition contract and new manual QA are not closed. |

### O2 — 35.7%

To identify MedShield's service territories and client accounts based on sales volume, revenue contribution, and demand growth in order to concentrate capital on revenue-driving SKUs and flag slow movers using 80/20 Analysis in the descriptive layer and ABC classification through the XGBoost classifier in the predictive layer in the Product and Area Prioritization modules.

| Clause | Original requirement | Points / 1 | Assessment |
|---|---|---:|---|
| O2.01 | Service territory identification | 0.5 | Derived geographic ranking exists; actual delivery-territory evidence remains incomplete. |
| O2.02 | Client account identification | 0 | No demonstrated complete stable account-to-transaction identity; a directory/DR label is not account linkage. |
| O2.03 | Sales volume, revenue contribution and demand growth | 0.5 | Revenue contribution and matched financial growth are implemented; compatible medicine quantities and demand interpretation remain unsupported. |
| O2.04 | Revenue-driving SKUs and slow movers | 0.5 | Commercial source-label rankings support review; verified sellable SKU and stocked/slow-mover meaning are absent. |
| O2.05 | 80/20 Analysis | 0.5 | Pareto/observed ABC calculation is implemented; original SKU/account population and its scope acceptance remain incomplete. |
| O2.06 | XGBoost ABC predictive classifier | 0 | No qualifying held-out-product XGBoost ABC evaluation; deterministic observed ABC is a separate output. |
| O2.07 | Product and Area Prioritization modules | 0.5 | Product and Area modules work for narrower commercial evidence; original identities/account/classifier functions remain incomplete. |

### O3 — 18.8%

To forecast territory-level pharmaceutical demand for December 2026 and onwards and to provide weighted scoring for product urgency in order to allow procurement teams with quantified demand visibility using Facebook Prophet with DII (Disease Intensity Indicator) and RSI (Rainfall Severity Index) external regressors and XGBoost in the Forecast Modeling module.

| Clause | Original requirement | Points / 1 | Assessment |
|---|---|---:|---|
| O3.01 | Territory-level pharmaceutical demand | 0 | No accepted evaluated territory-level medicine-unit forecast; company-PHP projections do not fulfill this target. |
| O3.02 | December 2026 and onwards | 0.5 | Financial candidate points cover December 2026 onward; original supported territorial medicine-demand horizon remains unfulfilled. |
| O3.03 | Weighted scoring for product urgency and procurement visibility | 0 | No defined urgency ground truth or evaluated original urgency/procurement-visibility output. |
| O3.04 | Facebook Prophet | 0.5 | Prophet challengers were actually evaluated for company PHP; the original territory/unit target and specified design are not fulfilled. |
| O3.05 | DII disease external regressor | 0 | No qualifying evaluated original Prophet+DII model; historical case context is not that result. |
| O3.06 | RSI rainfall external regressor | 0 | No qualifying evaluated Prophet+original RSI forecast-probability model; historical rainfall is different. |
| O3.07 | XGBoost urgency model | 0 | No original XGBoost urgency model and evaluated truth. |
| O3.08 | Forecast Modeling integration | 0.5 | Gold-backed financial research API/UI/CSV is delivered; original-target operational model release/integration is not accepted. |

### O4 — 25.0%

To optimize procurement decisions in order to reduce losses from expired stock and improve inventory turnover, targeting expiry-driven wastage ≤ 5% of the overall coverage baseline, using EOQ, ROP, and linear programming allocation under MCDA-weighted criteria (revenue rank, demand growth, outbreak risk) in the Prescriptive Planning module.

| Clause | Original requirement | Points / 1 | Assessment |
|---|---|---:|---|
| O4.01 | Optimize procurement decisions | 0.5 | Entered-input allocation and feasibility provide a tested planning foundation; no verified operational procurement optimum/outcome. |
| O4.02 | Reduce expired-stock losses and improve turnover | 0 | No measured expired-stock reduction or turnover improvement from a defined operational baseline. |
| O4.03 | Expiry-driven wastage ≤5% of coverage baseline | 0 | No defined-and-measured original expiry-wastage outcome proving the 5% target. |
| O4.04 | EOQ | 0 | No verified operational EOQ result with quantity, ordering/holding costs and baseline evaluation. |
| O4.05 | ROP | 0 | No verified operational ROP using lead time, inventory position and service policy. |
| O4.06 | Linear programming allocation | 0.5 | Allocation code and an offline mixed-integer foundation exist, but active greedy output is not the promised MCDA-weighted regional optimum. |
| O4.07 | MCDA criteria: revenue rank, demand growth, outbreak risk | 0.5 | Commercial sales/coverage MCDA and sensitivity are implemented; promised growth/outbreak criteria and allocation linkage differ. |
| O4.08 | Prescriptive Planning module | 0.5 | Source-bound scenario/draft/review-reset module is implemented; original operational inputs, method integration and outcomes are missing. |

### O5 — 30.0%

To present five modules, i.e. Sales Diagnostic, Product Prioritization, Area Prioritization, Forecast Modeling, and Prescriptive Planning, in order to enable evidence-based procurement and inventory decisions for MedShield's December 2026 and future planning cycles, using a dashboard with CSV upload validation, PAGASA Signal-2 typhoon alerts, and collaborative filtering recommendations.

| Clause | Original requirement | Points / 1 | Assessment |
|---|---|---:|---|
| O5.01 | Five named analytical modules | 0.5 | All five module areas and narrower tested workflows exist; original full behaviors and end-to-end acceptance remain incomplete. |
| O5.02 | Evidence-based procurement/inventory for Dec2026 and future | 0.5 | Financial evidence and explicit scenarios support discussion; original quantity-based operational procurement/inventory chain is not established. |
| O5.03 | Dashboard CSV upload validation | 0.5 | Controlled Databricks ingestion, validation and approved financial publication exist; original dashboard submission and complete original client workflow remain partial. |
| O5.04 | PAGASA Signal-2 typhoon alerts | 0 | No validated official PAGASA Signal-2 intervention chain; historical-only weather view is separately delivered. |
| O5.05 | Collaborative filtering recommendations | 0 | No qualifying evaluated collaborative-filtering recommendation output. |

## Ordered next steps and evidence needed

1. **Align the retained scope with the adviser/study lead.** Use the existing detailed gap report and Chapters 1–3 errata. Preserve the current user-confirmed 2017–2025 study and separately label 2026. Identify which original unit/territory/external/urgency/optimization/matching/alert/outcome claims remain required. If essential operational records are unavailable, present the narrower financial-research/scenario contribution explicitly for an actual scope decision. Prepared wording is not approval. Historical viewing does not require live alerts.

2. **Validate one medicine-presentation × territory pilot.** Use the current master review/reference files to select a commercial priority and one supported location, such as Quezon where attributable. Establish exactly what Qty counts, the sellable presentation and effective dates, packaging conversion if used, transaction-to-delivery territory/account linkage, signed corrections and observed calendar coverage. Record evidence and real decisions. A product title alone is not a unit conversion. Exit: a stable, supported original-target series with source reconciliation.

3. **Obtain the real operations inputs if retaining operational planning.** For the same pilot/site collect dated usable stock, on-order/commitments, pack sizes, supplier costs/limits/lead times, ordering/holding costs, lots/expiry and relevant stock movements/procurement baseline. Mark unavailable fields unknown. Existing sales files and approved financial scope do not provide these independently. Exit: source-bound input sheet, meaningful units and defined expiry/turnover denominator/period.

4. **Freeze and evaluate the retained original model tasks.** Analyst defines the target, calendar origins/leads, test design, training-only transformations, DII/RSI feature policy and urgency truth. Weather RSI in the paper is forecast probability, not observed mm. Run matching-case benchmarks/challengers only after prerequisites are supported. Report all errors, including missed targets, without reselecting on inspected audit results. If XGBoost ABC is retained, use held-out products and per-class evaluation. Exit: evaluated original-target artifacts, honest limitations and actual permitted-use decision.

5. **Complete retained inventory methods and evaluate outcomes.** With supported unit demand and operational inputs, reconcile the objective/constraints and implement/check EOQ, ROP, calculated buffers and the chosen MCDA-weighted allocator. Keep active greedy versus offline MILP labels accurate. Define the real baseline and observation period for cost/turnover/expiry; distinguish simulation from measured benefit. Matching or official-warning features are separate retained branches, not historical-view prerequisites.

6. **QA and integrate the manuscript.** Adrian may perform the already-deferred UI QA when ready, in parallel with input/scope work. Inspect the five modules, filters, historical context, research stages/errors, source identity, drafts and exports. Engineering corrects concrete defects. Writer updates dated Chapters 4–5 and applies selected errata, preserving source/date and unmet-objective conclusions. Actual client/adviser/panel decisions close their own acceptance scope; a checked screen cannot close a missing method or outcome.

## Immediate practical handoff

For Adrian: arrange the scope discussion using the existing report, and identify who can substantiate one selected product’s unit/location and operating records. For root/analyst/engineering: organize existing evidence and the source-bound pilot/input checklist; continue independent software corrections from QA. If records do not exist, record the limitation and resolve the intended academic claim rather than invent inputs or endlessly repeat model fits.

## References and verification

- [Detailed output-to-paper review](README.md): all 17 named methods, exact original pages, working chapter locations and concrete exits.
- [Structured 33-clause scorecard](objective-scorecard.json): every rationale, original exit/owner, aggregation and source hashes.
- [Score verification](objective-score-verification.json): independently checked counts, fractions, source identities and local links.
- [Original objective matrix](../scope_reconciliation_20261016/scope_packet.json): retained clause definitions, not current completion scores.
- [Original paper](../../references/CapstonePaper_1.pdf): O1–O2 PDF p11; O3–O5 PDF p12.
- [Current state](../../docs/CURRENT_STATE.md) and [canonical objective register](../../docs/OBJECTIVE_EVIDENCE_REGISTER.md).
- [Prepared paper errata](../../docs/paper_errata/README.md): not yet an incorporated or accepted amendment.

Fresh work: rubric/requirement assessment and independent aggregation/link/source-identity checks only. Prior runtime/model/source receipts are inherited at their actual dates; no new fit, warehouse operation, user acceptance or manuscript rewrite. No operational outcome percentage is invented.
