# Detailed execution backlog

This section expands the eight closeout packages in the assessment. All tasks, schedules, contract examples and deliverable names below are **proposed implementation work**. They do not assert that code was changed or that a gate was accepted. Reuse the current implementation and retained evidence first.

## 8. How to execute this plan

### 8.1 Intended outcome

Deliver a study-ready MedShield DSS in which a reviewer can follow one selected recorded-sales population from source and period, through the analytical method and limitations, to the chart and downloaded result. The reviewer should distinguish a commercial follow-up recommendation from an approved operational purchase.

For Objective 1, the outcome is a defensible explanation of recorded financial change and conditional seasonality. For Objective 2, it is a reproducible commercial-priority review and an honest baseline/XGBoost comparison. For Objective 3, it is a supported model-performance evaluation, including negative results and the precise unit-pilot boundary. For Objective 4, it is a comparison of entered planning scenarios. For Objective 5, it is a coherent source-bound workflow with notices, filters and matching exports.

### 8.2 Ready, executing and accepted

Use the repository lifecycle: assessing, ready, executing, verifying, done; needs-fix returns failed work to its owner. A blocked record names the exact missing input, its owner and the scope that can still proceed.

Before starting a package, confirm its objective, owner, source identity, allowed files, dependencies and expected-result basis. Before closing it, retain the change identity, actual commands, results, source/model/assumption identities, output path, residual limits and next reviewer. Distinguish package implementation from integrated verification, manuscript assembly and human acceptance.

### 8.3 First working session

1. Review the current dirty tree and active services; preserve user edits and isolate implementation changes.
2. Confirm the January 2017-September 2026 study cutoff and the distinction from dynamic All available years.
3. Read the source and artifact manifests and reconcile the retained controls before editing consumers.
4. Assign the S1 contract owner and one responsible owner for S2-S8. One person may perform several roles sequentially.
5. Choose an exact delivery revision and intended reporting scope. Keep optional cloud intake and operational use separately declared.
6. Select the first hand-solvable or independently reproducible acceptance example for each package.
7. Record open dependencies. Begin available work without waiting for unrelated operational records.

The first visible implementation improvement should be correct study-period behavior across the filter, request metadata, chart and export. Changing only the label is insufficient.

## 9. S1 - Study identity, coverage and source contract

**Accountable:** Orchestrator. **Responsible:** data/backend engineer and analyst. **Supports:** frontend engineer and QA. **Objectives:** all five. **Dependency:** verified current or explicitly retained source snapshot; no source activation is implied.

### 9.1 Inputs and allowed implementation scope

Read the original itemized release and receipt, measure-eligibility rules, nine-label regional mapping, current model packages and the financial-scope decision. Inspect the actual filter implementation in [dashboard-enhancements](../../../frontend/services/api/dashboard-enhancements.ts), [filter panel](../../../frontend/services/api/dashboard-filter-panel.ts), [period runtime](../../../frontend/services/api/descriptive-period-runtime.ts) and [sector scope label](../../../frontend/services/api/overview-sector-runtime.ts).

The existing study preset has a 2025 endpoint. Define a versioned study context that ends in September 2026 while retaining an independent dynamic available-data range. A frozen model's training/test dates remain part of that model run and do not change when the display preset changes.

### 9.2 Task backlog

| Task | Concrete implementation action | Evidence to retain |
|---|---|---|
| S1.1 | Inventory dataset/table/Delta, receipt, mapping, category-policy and model artifact identities. Separate serving identity from a local retained extract. | One source register with verified/read-only or retained-only status for each entry. |
| S1.2 | Define study start, study cutoff, source latest month and filter scope as distinct concepts. Document existing field mappings before adding new fields. | Reviewed contract example and consumer list. |
| S1.3 | Update study label, date predicate, overview scope text and export metadata together. Preserve single-year and paired year-comparison controls. | Scoped diff and actual selected-period outputs. |
| S1.4 | Carry eligible, missing, outside-window and unallocated states through the common metadata path. | Coverage calendar and before/after field comparison. |
| S1.5 | Invalidate stale requests/results/downloads when source, period or relevant scope changes. | Contract/browser sequence with response-generation checks. |
| S1.6 | Verify original itemized, contracts-only and unreconciled combined behavior against their allowed analytical dimensions. | Reconciled financial-scope table and rejected unsupported-dimension examples. |

### 9.3 Acceptance and failure probes

The retained snapshot must reproduce 40,171 records, 39,286 net-eligible records, 107 observed company months and the stated net-sales total. The study calendar must show 117 slots and the ten explicit missing months. The 2026 comparison must identify its nine observed months and use the same months in the prior year.

Probe the old study preset, an out-of-window month, a missing historical month, a source identity change during an outstanding request, and an unavailable source. The expected result is an accurate period/coverage notice or unavailable state, with no stale export. Contract summaries must not acquire fabricated product or geographic detail.

**Deliverables:** study/source manifest, field mapping, scoped consumer change, coverage fixture and verified exports. **Exit owner:** QA checks the current named revision; analyst signs off numerical meaning. Business/academic publication remains separately recorded.

## 10. S2 - Sales Diagnostic completion

**Accountable:** Data Analyst. **Responsible:** analyst and gateway/frontend owners. **Supports:** QA. **Objectives:** 1 and 5. **Dependency:** S1 population and period contract.

### 10.1 Calculation and presentation scope

Reconcile net sales and paired gross margin separately. Use the supported paired-margin revenue basis for margin percentages. Keep signed adjustments and the 2017 derived/low-trust status visible. Explain which company-month, regional-label and product-label populations are being summarized.

For each requested comparison, export base/target periods, matched observed months, unsupported months and numerator/denominator eligibility. A missing product observation can have a bounded accounting interpretation in a contribution bridge without becoming proof of zero physical demand.

### 10.2 Task backlog

| Task | Concrete implementation action | Evidence to retain |
|---|---|---|
| S2.1 | Rebuild financial control totals by year and selected period using existing eligibility predicates. | Independent Decimal comparison to the gateway response. |
| S2.2 | Produce a measure-availability table for net, paired margin and their supported revenue bases. | Counts, amounts, exclusions and inherited-versus-recomputed reason labels. |
| S2.3 | Reconcile matched-period YoY and signed contribution changes by supported dimension. | Base, target, delta, growth denominator and conservation checks. |
| S2.4 | Publish regional observation coverage and unallocated channels next to regional results. | Full-calendar and model-window coverage shown as distinct denominators. |
| S2.5 | Retain the 36-contiguous-month STL rule, period 12 and seasonal-window policy for the existing analysis. | Fit-window, missing-month, component-reconstruction and strength table. |
| S2.6 | Verify cards, charts, tables, notices and CSV use the same selected population. | One source-bound diagnostic walkthrough and downloaded results. |

### 10.3 Required study outputs

Prepare a financial summary, matched-period growth table, regional coverage table, signed contribution bridge and conditional STL figure. The STL caption must identify retrospective fitting, exact fit interval and weak or unavailable structure. Do not describe a seasonal-strength value near 0.0834 as proof of a strong recurring surge.

### 10.4 Acceptance and failure probes

Expected cases include full matched history, partial 2026, a missing early-year month, zero/nonpositive comparison denominators, net-supported but margin-unsupported records, signed negative adjustments and a region with insufficient contiguous history. Check totals with exact money arithmetic before display rounding.

For the retained regional source, CALABARZON should expose its 81-month fit; MIMAROPA/Bicol should retain explicit insufficient-history outcomes under that policy. A different future method requires its own registered eligibility rule and evidence rather than silent weakening of the existing minimum.

**Deliverables:** five study outputs, numerical reconciliation, source/coverage captions and current module/export evidence. **Exit owner:** analyst confirms interpretation and QA confirms the source-bound consumer.

## 11. S3 - Product, Area and ABC evaluation completion

**Accountable:** Data Analyst/model owner. **Responsible:** analyst with Product/Area gateway/frontend owners. **Supports:** QA and study lead. **Objectives:** 2 and 5. **Dependency:** S1; S2 definitions are shared.

### 11.1 Preserve two distinct analyses

Descriptive ABC classifies current positive contribution using the full eligible population and 80%/95% pre-item cutoffs. Predictive ABC uses prior-year features to estimate a later class under its frozen protocol. Their labels, dates, performance meanings and missing-data states must be documented separately.

Commercial review should expose revenue share, matched-period change, available margin evidence, coverage, concentration, suggested owner and next check. It should describe exact source labels and confirmed delivery areas accurately. An unallocated channel cannot become a province or stable account through a display label.

### 11.2 Task backlog

| Task | Concrete implementation action | Evidence to retain |
|---|---|---|
| S3.1 | Verify positive-contribution Pareto and descriptive ABC before Top-N or cohort display filters. | Cutoff-crossing, tie, nonpositive and full-population oracle cases. |
| S3.2 | Reconcile product and area matched growth, including missing-prior and unallocated cases. | Contribution/growth table with coverage and actual comparison sets. |
| S3.3 | Assemble the four-model validation comparison with class support, confusion, macro-F1 and A recall. | Retained protocol, recipes, six prior-year inputs, preprocessing and score tables. |
| S3.4 | Record the comparative-design decision for absent XGBoost later-window results. | Validation-only conclusion or a separate predeclared frozen-comparator protocol. |
| S3.5 | If executing the optional comparator extension, retain the same fixed target/cohort and prohibit test-based retuning. | New run identity, all failed/successful cases and unchanged original experiment. |
| S3.6 | Verify current Product/Area charts, recommendation text, notices and downloads. | Authenticated current-revision evidence plus independent export reconciliation. |

### 11.3 Comparative-design decision

Option A is to report the existing validation comparison explicitly: persistence wins the stated macro-F1/A-recall rule, and only selected baselines have later-window evaluation. This supports a bounded comparative finding with a clear design limitation.

Option B is a separately registered retrospective comparison of the already frozen challenger recipes on identical later cohorts. Record that those periods have been inspected in other analyses; do not call the new report an untouched test or use it to rewrite the original selection. Agree this design with the study lead before claiming a stronger evaluation.

Calibration is conditional on future probability-based decisions. Exact-label-disjoint partitions must retain that name until verified SKU-family linkage supports a stronger split.

### 11.4 Acceptance and failure probes

Verify a label crossing 80% or 95%, an exact tie, nonpositive contribution, new/no-prior-history cases, partial-2026 targets, unavailable challenger holdouts and unallocated areas. A missing score remains unavailable. Compare every model over the same declared target/cohort before interpreting relative performance.

**Deliverables:** commercial-review table, descriptive ABC/Pareto methods note, classifier comparison and limitations, design decision and current exports. **Exit owner:** model owner plus study lead for comparative scope; QA for integrated behavior.

## 12. S4 - Forecast Modeling evidence completion

**Accountable:** model owner. **Responsible:** analyst/model engineer with Forecast gateway/frontend owners. **Supports:** QA. **Objectives:** 3 and 5. **Dependency:** S1 source/run identity.

### 12.1 Supported-series matrix

Prepare one matrix identifying target, unit, source population, geography/channel, observed history, evaluation window, origin count, actual calendar lead, method availability, selection rule and approval status. Separate company PHP, confirmed-region PHP and BUPIRIGHT HOSPITAL ampoules.

The 22-recipe tournament includes unavailable Prophet configurations in its retained run. The matrix must distinguish code implemented, dependency available, fit attempted, prediction produced and result displayed. Older fitted Prophet studies may be referenced with their actual run identities.

### 12.2 Task backlog

| Task | Concrete implementation action | Evidence to retain |
|---|---|---|
| S4.1 | Inventory source/run/recipe identities and available prediction groups by lead. | Supported-series/model/lead matrix and exception ledger. |
| S4.2 | Check training cutoffs, origin-local preprocessing and target calendars. | As-of receipt with future-value/label invariance probes. |
| S4.3 | Independently recompute errors on identical target cohorts. | MAE, RMSE, WAPE, signed bias and supported MASE with denominator policies. |
| S4.4 | Assemble the exact BUPIRIGHT pilot confirmation, April 2025-September 2026 window and lead-specific baseline results. | Unit/channel/source table, 40 predictions and eight metric groups. |
| S4.5 | Preserve development selection, later inspected periods, failed guards and unavailable methods. | Selection history and limitations ledger; no retrospective promotion. |
| S4.6 | Verify Forecast table/chart/CSV agreement for company, regional and unit research panels. | Current source-bound responses, downloaded cases and visible unavailable notices. |

### 12.3 Metric contract

Use error = prediction minus actual when interpreting signed bias. WAPE uses the sum of absolute actuals as denominator; an unusable denominator produces unavailable. MASE uses a training-history naive/seasonal-naive scale local to that origin. Include case counts, failure counts and target months for every metric group.

MAE on PHP is a monetary error; MAE on ampoules is a count error. They cannot be directly pooled or ranked without an explicitly justified common evaluation. A WAPE result is not classification accuracy, and 100 minus WAPE is not a validated accuracy measure.

### 12.4 Acceptance and failure probes

Confirm target-month minus origin-month equals the requested lead. Test absent dependencies, missing training months, failed fits, zero scaling denominators, future-feature contamination, mismatched run/source and empty eligible cohorts. Unsupported regions remain visible; new methods can only be added under their own protocol.

The objective can conclude that baselines remain preferable and error is substantial. A new accuracy target or prospective deployment study belongs to a separately registered extension. Genuine forward evidence requires verified successor history, custody and issue-time capture before outcomes.

**Deliverables:** model/series matrix, metric tables, pilot methods/results, exceptions, interpretation and matching exports. **Exit owner:** model owner verifies study meaning; QA verifies current consumption.

## 13. S5 - Conditional external-variable admissibility

**Accountable:** data/external owner. **Responsible:** source engineer and analyst. **Supports:** model owner and QA. **Objectives:** conditional part of 3 and relevant notices in 5. **Dependencies:** source holdings, reviewed geography and historical availability evidence.

### 13.1 Gate before model fitting

Create a declared-key join contract. Each observation needs provider/model, territory or station/point, observation period, variable/unit, source identity, publication/revision vintage when available, and known-at/available-at treatment. Document station-to-delivery and disease/product interpretation separately.

The current pipeline can support historical context before it supports an origin-safe model experiment. A later observed weather value or revised disease total cannot silently become information available at an earlier forecast origin. A proxy provider must keep its identity even when its values fill a research cohort.

### 13.2 Task backlog

| Task | Concrete implementation action | Evidence to retain |
|---|---|---|
| S5.1 | Inventory actual files/tables, coverage, variables and vintages; distinguish declared range from dense usable coverage. | Source availability matrix and missingness calendar. |
| S5.2 | Review geography, disease definitions, date semantics and provider/station identity. | Controlled mapping and interpretation evidence. |
| S5.3 | Validate one row per declared join key and noninflating measures. | Pre/post counts, unmatched keys and amount/series conservation. |
| S5.4 | Check every lagged feature against origin availability and revisions. | As-of failure ledger and allowed feature list. |
| S5.5 | If admissible, register and run baseline-versus-external ablations on common cohorts. | Frozen protocol, held-out design, metrics, failed fits and limits. |
| S5.6 | If inadmissible, publish an explicit blocked/unavailable result and retain supported sales-only models. | Reason code, affected scope, source-owner action and UI/export notice. |

### 13.3 Acceptance

The gate passes only when join cardinality, units, mapping, periods and as-of treatment support the specific use. A synthetic DII/RSI test demonstrates method mechanics only. A real external benefit requires results on a valid real cohort with a comparable baseline.

S5 may remain conditional while the remaining study modules proceed. Scope expansion must not delay a truthful no-external evaluation or invent incidence/population values.

**Deliverables:** admissibility report; valid cohort/ablation or explicit unavailable result. **Exit owner:** external/source owner for evidence and model owner for analytical use.

## 14. S6 - Prescriptive scenario casebook

**Accountable:** analyst/scenario owner. **Responsible:** analyst and planning backend/frontend owners. **Supports:** operations reviewer and QA. **Objectives:** 4 and 5. **Dependencies:** S1 shortlist/source identity and explicitly chosen scenario assumptions.

### 14.1 Scenario specification

Every case must state product/source label, unit, pack size, demand horizon, demand assumption, initial stock/reserve, acquisition/ordering/holding costs, supplier cap, lead/arrival date, shelf/expiry assumption, budget, criterion weights and applicable capacity unit. Include an assumption reference and author/review date.

The main allocation, optional EOQ/ROP policy calculation and dated feasibility review answer different questions. Preserve their respective constraints and objectives. Do not treat a coarse shelf warning as an enforced dated expiry constraint.

### 14.2 Task backlog

| Task | Concrete implementation action | Evidence to retain |
|---|---|---|
| S6.1 | Select an interpretable baseline and a compact scenario matrix using existing engines. | Case catalogue with purpose and assumption IDs. |
| S6.2 | Verify EOQ and ROP against hand-solvable values, pack rounding and entered reserve. | Formula/units worksheet and independent cost comparison. |
| S6.3 | Verify balanced/weighted allocation using exact money and finite enumeration. | Objective, packs, feasibility, spend, upper bound and gap. |
| S6.4 | Verify dated FEFO with known demand/arrival/expiry and reserve conventions. | Daily conservation, unmet demand, expiry and event trace. |
| S6.5 | Exercise infeasible/bounded/missing-input states and source/input invalidation. | Failure outcomes and stale-result/export-clearing evidence. |
| S6.6 | Compare baseline and proposed cases using identical assumptions. | Spend, per-product/weighted coverage, unmet units, expiry exposure and tradeoff table. |

### 14.3 Minimum case matrix

| Case | Question to answer | Required evidence |
|---|---|---|
| P0 No purchase | What demand is covered by entered stock alone? | Baseline stock, reserve, demand and unmet quantities. |
| P1 Adequate budget | Does a feasible pack plan satisfy the declared rules? | Whole packs, exact spend and all constraint checks. |
| P2 Tight budget | How does coverage change as budget binds? | Comparable coverage/spend and explicit service shortfall. |
| P3 Supplier/pack bound | Does the plan respect pack size and supplier availability? | Pack integrality, caps and residual demand. |
| P4 Zero/mixed capacity | Is known zero capacity distinct from missing or incompatible units? | Zero-capacity outcome or validation failure. |
| P5 Late receipt | Does demand before arrival remain unmet? | Dated trace; no use of future receipts. |
| P6 Expiry stress | Can stock expire before it covers demand? | FEFO/event convention, expiry quantities and exposure. |
| P7 Node exhaustion | Is a feasible bounded answer distinguished from a proved optimum? | Status, bound/gap and search-domain disclosure. |
| P8 Input/source edit | Does changing assumptions invalidate old results and downloads? | Before/edit/cleared/recalculated states. |

### 14.4 Acceptance

For weighted selection, all active criterion scores and weights must be entered/declared; weights total 100. Whole packs, exact cents, supplier, budget, service/reserve and optional common-unit capacity must hold. Optimal means the proof completed inside its declared domain; bounded results retain certified bounds and gaps.

For dated selection, disclose the one-slot-per-product and 0-20 pack domain. For the retained pilot simulation, report fill-versus-inventory/turnover tradeoffs and terminal expiry censoring. User-entered values and simulated outcomes must remain visibly assumed/simulated in every export.

**Deliverables:** scenario assumption register, P0-P8 casebook, independent expected-result evidence, comparison tables and current downloads. **Exit owner:** scenario owner confirms interpretation and QA verifies current behavior. Procurement approval is separate.

## 15. S7 - Integrated dashboard verification

**Accountable:** QA. **Responsible:** QA with frontend/backend owners. **Supports:** analyst, identity and release/data owners. **Objectives:** 1-5. **Dependencies:** S2-S4 and S6; S5 only when its real outputs enter the delivery.

### 15.1 Revision and environment identity

Choose the exact delivery revision and describe relevant uncommitted changes. Bind source and model/run identities and record environment configuration names without secret values. Preserve Next.js dev and gateway tasks unless an explicitly planned isolated verification environment is needed.

The earlier 100 passing core tests and supplemental localhost failures are retained evidence, not a full current-release pass. Reproduce unresolved route checks in a permitted isolated environment and keep infrastructure failures distinct from product failures.

### 15.2 Integrated acceptance scenarios

| ID | User action / condition | Observable expected result |
|---|---|---|
| U01 | Open the current study scope | January 2017-September 2026 is consistently labelled; coverage and partial-year status are visible. |
| U02 | Compare 2026 with a prior year | Identical observed month sets drive comparison; excluded/missing months are disclosed. |
| U03 | Select an early missing month | Missing/unavailable remains distinct from observed zero. |
| U04 | Inspect regional STL | Fit window and strengths are visible; unsupported regions retain reasons. |
| U05 | Change Top-N/product display | Pareto/ABC denominator remains the declared complete eligible population. |
| U06 | Open ABC research | Validation and later-window support, baseline winner and absent challenger results are explicit. |
| U07 | Change forecast lead/model/window | Table, chart and CSV agree on saved run, target dates, units, errors and unavailable recipes. |
| U08 | Move forecast context into Planning | Assumption fields remain blank until entered; research results do not approve demand inputs. |
| U09 | Solve feasible/infeasible/bounded scenarios | Correct status, assumptions, constraints, proof scope and exports appear. |
| U10 | Edit an assumption or change source | Stale results/downloads clear and late responses cannot restore old values. |
| U11 | Fail/retry a required source | Explicit unavailable state appears, then verified recovery; no alternate analytical source supplies values. |
| U12 | Exercise access, keyboard and narrow layout | Applicable roles/session failures, focus, readable tables/notices and downloads behave as documented. |

### 15.3 Evidence packet and exit

Retain source-bound API responses, actual downloaded CSV/JSON files, screenshots of key states, command logs and independent numerical comparisons. Include exact source/run identities and the case outcome. A screenshot alone does not prove numeric agreement.

Required CI must match the selected delivery revision. The older isolated QA candidate's hosted success does not certify later dirty files or excluded intake code. Build only with next dev stopped or in an isolated checkout.

If delivery includes controlled intake, obtain actual private volume/Job configuration, run/source/report identities, correction completeness, serving-release verification and rollback evidence. Reporting-only study acceptance may preserve those optional paths as explicit unverified limitations.

**Deliverables:** U01-U12 results, revision/source manifest, resolved-defect log, exports and bounded acceptance summary. **Exit owner:** QA; release/identity/source owners retain their separate prerequisites.

## 16. S8 - Study and reviewer handoff

**Accountable:** study lead/Technical Writer. **Responsible:** writer with analyst/model/scenario owners. **Supports:** QA and adviser/client reviewer. **Objectives:** all five. **Dependency:** S7 for any integrated-verification claim.

### 16.1 Assembly tasks

| Task | Concrete implementation action | Evidence to retain |
|---|---|---|
| S8.1 | Map each supplied objective to methods, source, outputs and limitations. | One objective-to-evidence matrix. |
| S8.2 | Prepare figure/table captions with period, population, unit, source identity and evidence type. | Reproducible figure/table inventory. |
| S8.3 | Present baseline winners, substantial forecast errors and unavailable methods honestly. | Final result/conclusion statements linked to actual metrics. |
| S8.4 | Explain scenario assumptions, finite-domain optimization and unmeasured operational benefit. | Scenario methods/results/limitations text. |
| S8.5 | Reconcile supplied wording with the older original-objective register. | Explicit scope comparison and recorded adviser action where required. |
| S8.6 | Record actual technical, client and academic review outcomes separately. | Reviewer, scope, date, decision and unresolved actions. |

### 16.2 Acceptance

All five objectives have evidence-backed results and conclusions. Every material number and figure traces to its source/run and eligible population. Conditional external work, missing identities, incomplete geography and operational limits remain visible. A prepared document or captured memory note cannot close a gate.

This plan does not edit the assembled manuscript or original objective scores. Those changes must be executed and reviewed under their own bounded assignments.

**Deliverables:** study methods/results handoff, traceability matrix, figure/table index, limitations register and review record. **Exit owner:** study lead for integration; actual adviser/client for their respective decisions.

## 17. Proposed data and evidence contracts

### 17.1 Contract design principles

The following are logical requirements for implementation. They are not a claim that a new API/schema has already been deployed. Reuse existing fields where their meaning matches; add versioned adapters where it does not. Do not rename stable fields without checking all consumers.

| Logical field group | Minimum information | Validation and downstream use |
|---|---|---|
| Study context | Study start/cutoff, selected range, source latest month, filter mode | Separate fixed study scope from dynamic available range and frozen experiment windows. |
| Source identity | Dataset ID, table, Delta version, receipt/key hashes, quality policy | Bind every derived response; reject changed/conflicting identities. |
| Population | Itemized/contract scope, predicates, eligible/excluded counts | Same filters across API, chart, table and export; no unsupported contract dimensions. |
| Coverage | Calendar slots, observed/eligible/missing/outside-window months, mapped/unallocated amounts | Missing remains distinct from zero; report both record and monetary coverage. |
| Measure | Name, unit, formula, denominator population, rounding, null/zero policy | Prevent unsupported margin rates and pooled incompatible units. |
| Mapping | Product/area policy version, evidence basis, approval state, unmatched labels | Derived labels remain derived; category approval does not grant unit/geography approval. |
| Model result | Run/recipe/hash, origin/target/lead, support, errors, selection stage, availability | Fixed saved experiments remain reproducible and independent of unrelated filters. |
| Scenario | Assumption reference, entered units/costs/dates, objective, constraints, search domain | Keep assumptions, proof/bound and simulation conventions in exports. |
| Acceptance | Candidate/publication/model/operational status, decision reference where applicable | False/unknown remains explicit until the relevant actual decision exists. |

### 17.2 Response and failure rules

On a required source failure, return the existing sanitized error contract and clear dependent UI/export state. Keep unavailable, empty eligible population, ineligible-only input and valid zero outcomes distinguishable. Never supply local files, Python snapshots, bundled demonstrations or Supabase analytical values as replacement dashboard measures.

On a model dependency or history failure, retain the model row with an availability reason and no fabricated score. On planning infeasibility, return the named violated constraints or honest infeasible/bounded status. On a source/model mismatch, invalidate the result rather than joining it to a different release.

### 17.3 Evidence packet contents

Each meaningful package should retain a concise README, exact checked revision/diff description, input identities/hashes, reproducible command or steps, expected-result basis, actual outputs, verification result and residual limitation. Reuse canonical records and existing packets rather than duplicating changing metrics in every document.

## 18. Roles, sequence and resource assumptions

### 18.1 Responsibility matrix

| Package | Accountable | Main responsible role | Required reviewer/dependency |
|---|---|---|---|
| S1 | Orchestrator | Data/backend + analyst | Frontend/QA check shared contract |
| S2 | Data Analyst | Analyst + Sales module owners | QA; source/finance for stronger facts |
| S3 | Data Analyst/model owner | Analyst + Product/Area owners | Study lead for comparative design; QA |
| S4 | Model owner | Analyst/model + Forecast owners | QA; source owner for identities |
| S5 | Data/external owner | Source engineer + analyst | Mapping/source and model-use reviewers |
| S6 | Scenario owner | Analyst + Planning owners | Operations scenario review + QA |
| S7 | QA | QA + frontend/backend | Identity/release/data owners |
| S8 | Study lead/writer | Writer + analytical owners | Actual adviser/client review |

One accountable role is assigned per package. These are responsibilities, not a requirement to create eight separate agents or hire eight people. Where one person performs multiple roles, record sequential self-review honestly.

### 18.2 Illustrative four-week closeout sequence

This sequence is a planning assumption, not a delivery promise. It assumes the current implemented methods are reused, a developer and analyst can work in parallel, QA has timely access, and no broad replatforming or new raw-data collection is introduced.

| Window | Primary work | Gate before the next window |
|---|---|---|
| Week 1 | S1 shared study/source contract; S2 financial/coverage closeout; start S3/S4 evidence inventory | Correct scope and reconciled source/measure definitions |
| Week 2 | S3 comparative-design/result closeout, S4 forecast matrix, S6 scenario casebook | Current analytical outputs and documented limitations |
| Week 3 | S7 integrated source-bound walkthrough, exports, unresolved HTTP/role checks and focused fixes | Named-revision technical acceptance or explicit bounded deferrals |
| Week 4 | S8 study assembly/review, feedback resolution and contingency | Traceable study package and actual decisions recorded |
| Conditional parallel lane | S5 real external admissibility; wider identity/history/operating data | Independently passes evidence gate before entering results |

If only one implementer is available, sequence the parallel Week 2 packages and revise the dates. If remote access or real identities are unavailable, retain explicit unverified states and continue the documentary/numerical work that does not depend on them. Agree revised estimates after S1 inventories the actual diff and delivery scope.

### 18.3 Scope control

Keep new procurement automation, broad SKU remapping, live disease alerts, account collaborative filtering, new warehouse platforms and repeated accuracy tuning outside this closeout unless explicitly assigned. Their inclusion requires a separate requirement, data contract, expected result and owner. Existing candidate or legacy code does not silently expand this study.

## 19. Risk and issue register

| Risk | Effect on the study | Mitigation / owner |
|---|---|---|
| Old preset or partial-year mismatch | Incorrect 2026 comparisons and export scope | S1 coordinated period/filter/export repair; frontend/backend + analyst |
| Incomplete source/region capture | Overgeneralized financial or territorial conclusions | Explicit observed/missing/unallocated reporting; source owner retains completeness gate |
| Source or artifact drift | Saved results attached to the wrong population | Hash/Delta/receipt binding and current read-only parity; data/model owners |
| Label aliases and weak history | Misleading SKU-family or cold-start claims | Exact-label language, cohort support and conditional master review; analyst/source owner |
| Test reuse or feature leakage | Inflated comparative model claims | Frozen origin-local preprocessing and explicit inspected-period status; model owner |
| Missing external vintages | Future/revised observations used as past-known inputs | S5 admissibility gate and unavailable result; external/model owners |
| Unverified operations | Scenario outputs described as real purchase instructions | Entered-input labels, assumption register and separate operational extension; scenario owner |
| Search bound or finite domain hidden | Unproved global-optimum claim | Expose solver status, bound, gap, objective and domain; backend/QA |
| Source failure or stale responses | Old analytical values/export survive a failed read | Cancellation/generation/state clearing tests; frontend/backend/QA |
| Dirty release and inherited CI | Earlier candidate success overstates present integration | Exact revision/source manifest and matching verification; release/QA |
| Missing legitimate roles/access | Incomplete access/recovery acceptance | Provision real test prerequisites or record bounded deferral; identity/data owners |
| Manuscript scope mismatch | Study conclusions do not match retained commitments | S8 explicit wording/evidence reconciliation and actual adviser decision; study lead |

Record likelihood/severity using the team's existing tracker when execution begins; do not manufacture quantified probabilities. The currently observed issue is the scope-preset mismatch. Other entries describe evidenced constraints or implementation risks to verify.

## 20. Verification and reviewer checklist

### 20.1 Existing commands to reuse when their scope is relevant

These commands were present in the earlier assessment or repository checks. They are **planned re-verification commands**, not new executions performed merely by creating this PDF. Run from the stated directory and record the actual result and source identity.

~~~text
Repository root:
python -X utf8 -m unittest services.tests.test_regional_stl -v
python -B -X utf8 -m unittest services.tests.test_abc_protocol services.tests.test_abc_evaluation services.tests.test_bupiright_lineage services.tests.test_sales_external_tournament -v
node frontend/e2e/planning-scope-recovery.cjs
node frontend/e2e/planning-research-boundary.cjs
node frontend/e2e/dashboard-navigation-contracts.cjs
node frontend/e2e/descriptive-export-scope.cjs
node frontend/e2e/dashboard-runtime-lifecycle.cjs

From backend/:
node --import tsx --test tests/planningScenario.test.ts tests/inventoryPolicyScenario.test.ts tests/weightedPlanning.test.ts tests/inventoryFeasibility.test.ts tests/datedPlanReview.test.ts tests/datedPlanSelection.test.ts tests/purchaseCapacity.test.ts tests/datedCapacity.test.ts
node --import tsx --test tests/regionalStrength.test.ts tests/originalStl.test.ts
node --import tsx --test tests/abcResearch.test.ts tests/unitBaselineResearch.test.ts tests/tournamentResearch.test.ts tests/areaPriorityReview.test.ts tests/regionalProductPriority.test.ts
~~~

Use existing package scripts for types/lint/build after discovering the current manifests. Do not invent a missing typecheck script. Avoid a Next.js build alongside next dev.

### 20.2 Reviewer questions

1. Can every displayed result identify source, eligible population, period and unit?
2. Do 2026 growth comparisons use comparable observed months?
3. Are missing observations, ineligible measures and zero values distinct?
4. Does STL disclose fit window, retrospective use and insufficient-history states?
5. Are descriptive ABC and predicted ABC separate, with complete class/cohort support?
6. Are model availability, baseline winners, actual leads and substantial errors preserved?
7. Does the BUPIRIGHT confirmation remain confined to its exact unit/channel scope?
8. Have real external features passed geography/cardinality/as-of checks before use?
9. Are all planning assumptions explicit, with correct objective, constraints and proof scope?
10. Do source/input changes clear stale charts, results and downloads?
11. Do API, chart, table and actual exported files agree numerically and semantically?
12. Are client, academic, publication and operational decisions supported by actual records?

### 20.3 Definition of complete for this supplied study scope

The study package is complete when the five objectives have supported methods, results and bounded conclusions; S1-S8 applicable evidence is checked; current integrated reporting behavior is verified or explicitly limited; and the actual required study reviews are recorded. Optional external/operational extensions can remain unavailable when their limitations are visible and the supplied wording permits it.

This PDF is a detailed implementation plan and feasibility deliverable. The proposed tasks, code changes, study acceptance and operational deployment remain future work until executed and verified.
