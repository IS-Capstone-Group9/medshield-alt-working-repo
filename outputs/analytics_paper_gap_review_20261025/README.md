# Analytical outputs versus capstone commitments — 25 October 2026

## Assessment and scope

**Useful implemented outputs are ready for user QA. That is different from
fulfilling every original paper method or demonstrating an inventory outcome.**
The main remaining gaps are data meaning, different analytical targets/methods,
unexecuted original-model evaluations, unmet performance claims and missing
operational outcomes. They are not all unfinished software or approval forms.

The previous 80% / 60% / 40% figures were conversation-specific scores for five
equally weighted delivery milestones. They were not measured against every
capstone requirement, omitted diagnostic as a separate category, and must not
be cited as whole-project or original-objective completion. This report replaces
that shorthand with explicit output-level evidence and exits; it introduces no
new completion percentage.

Authoritative requirement source: [original post-defense paper](../../references/CapstonePaper_1.pdf),
149 pages, SHA-256
`4c40147be0de0563e2a58bc0210c0a13cf850bf1382577fff497422b44ebe862`.
All page references below are **one-based physical PDF page numbers**. Relevant
pages were freshly extracted; pages 11, 104, 116 and 117 were rendered and
visually checked. [Source identity](paper-identity.json),
[extracted source pages](paper-pages.json). The original PDF was not changed.

The user confirmed the current working study as **2017–2025**. The original
PDF still says 2021–2025 and its forecast design trains on 2021–2024 and tests
2025. The supplied wider history and the separately labelled 2026 extension
must be reconciled in the working manuscript; they do not automatically replace
the original medicine/territory/model commitments. The latest financial
extension trains from 2020 and contains observations through September 2026.

The [working Chapters 4–5](../../docs/chapters/MedShield_Chapter_4_5_Revised_20261016.md)
are a separate evolving source, not an accepted amendment to Chapters 1–3.
Their section references below identify where results/conclusions belong. Some
dated text and tables predate the 24–25 October source, sales approval and new
UI deliveries; preserve historical evidence but update current-state statements.
The existing [Chapters 1–3 errata packet](../../docs/paper_errata/README.md)
contains prepared corrections; its presence does not mean those corrections
have already been incorporated or academically accepted.

Accountable role: Business Analyst/root with sequential analytical/documentation
self-review. [Plan and applied guidance](PLAN.md). No agents were delegated;
no independent academic or client review occurred in this assessment.

## What is already completed in its bounded scope

- **Financial descriptive business approval is complete.** Janice Palima, COO,
  was explicitly confirmed as the final approver for company financial history
  and source-label commercial reporting, January 2017–September 2026, with
  listed limitations. The approved serving fact/manifest is published and
  source-bound. Earlier authenticated Overview and All-sector annual CSV checks
  passed. Do not keep requesting this same sales approval.
- Financial amounts, matched-population gross margin, period filters, coverage,
  observed contribution/Pareto/ABC and source-aware exports have implemented
  calculations with recorded tests. This does not make raw product labels
  verified sellable SKUs or buyer labels verified accounts/territories.
- Monthly company-PHP STL for the active source is persisted and verified:
  81 contiguous observed months, January 2020–September 2026. Its reconstruction
  and source checks passed. This specific repair is complete.
- Historical DOH/PAGASA comparison and NASA POWER monthly proxy context are
  implemented and source-checked. Historical viewing needs no live-alert
  reviewer. No new external reviewer is a prerequisite for inspecting it.
- Current-source financial research is evaluated and stored in Gold, with 15
  models, separate 2025/2026/future evidence, errors, exact table/chart and CSV.
  It is explicitly unpublished research; selecting a display model does not
  promote it or replace frozen development selection.
- The planning scenario calculator, blank/explicit-example inputs, draft
  save/load, changed-input review reset, source-release/window checks, feasible/
  infeasible states and CSV are implemented and tested. Test assumptions are
  not real inventory/supplier records, and no purchase is executed.

Evidence: [sales acceptance](../../docs/DESCRIPTIVE_PUBLICATION_ACCEPTANCE.md),
[financial publication](../sales_publication_20261025/README.md),
[STL persistence](../paper_analytics_closure_20261024/README.md),
[historical comparison](../historical_comparison_ui_20261025/README.md),
[Forecast/planning delivery](../workflow_completion_20261025/README.md),
[planning integrity follow-up](../planning_release_integrity_20261025/README.md).
These checks are inherited at their actual dates; no runtime or warehouse
validation was rerun for this document review.

## 1. Descriptive outputs: what happened?

The paper places much of the Sales Diagnostic module under its descriptive
layer (Chapter 3, §3.4.1). Diagnostic interpretation is discussed separately in
the next section without double-counting STL as an additional completed method.

| Output / paper cross-reference | Current implementation | Exact remaining gap and completion evidence |
|---|---|---|
| **Recorded sales, gross profit, margin, annual/monthly trends and YoY.** O1 p11; §3.4.1 p91. Working §§4.2.1, 4.3.1, 4.3.2. | Completed for the approved financial reporting population, with source/provenance and comparable-period controls. | Not waiting for another financial approval. Remaining broader claim: verified territory/product-volume demand is not established by financial reconciliation. Complete user QA for the newly changed views; use the approved source/population in paper tables rather than old release totals. Gross profit is not company net profit; operating expenses are absent. |
| **Physical sales volume by medicine/presentation.** O2 p11; §§3.4.1, 3.4.2.1.2 pp91, 99. Working §§4.1.4, 4.2.2. | Source Qty can be displayed with evidence limitations. | Reviewed sellable identity, exact meaning of Qty, packaging unit and effective dates are missing. Unchanged retained master audit has 4,561 labels, zero assigned canonical SKUs and zero forecast-eligible aliases; unit statuses remain needs_review. Do not add boxes, strips and tablets together or infer contained units from invoice quantity. Exit: one or more evidence-supported stable presentation/unit series and reconciliation to its eligible source rows. |
| **Territory/province/region segmentation — M01.** §3.4.1.1.1.1 p92; Table 3.5 p117; O1–O2 p11. Working §§4.2.3, 4.3.4. | Derived area mappings and mapped rankings exist; unresolved values are disclosed. | The paper expects valid territory assignment with 100% completeness. Generic labels such as GOVERNMENT/HOSPITAL do not identify delivery province. Current retained mapping has proposed/unresolved assignments and legacy approvals not fully revalidated; all external-join statuses remain pending. Exit: evidence-supported transaction-to-territory linkage and measured unmatched/ambiguous coverage. Unknown is truthful handling, not proof of complete geographic mapping. |
| **Industry/customer-type segmentation — M02.** §3.4.1.1.1.2 p92; Table 3.5 p117. Working §§4.1.4, 4.2.3. | Government/Private/Internal/Unknown buyer grouping and separate channel meanings exist. | Government is ownership, Hospital is a facility/channel, Pharmaceutical is a channel/business type. These are not necessarily mutually exclusive categories. Paper assumes direct customer_type lookup, while source meaning/linkage is incomplete. Exit: reconcile the dimensions and supported assignments; do not infer that every hospital is Private. |
| **Product Pareto/concentration and observed ABC — M04 product output.** §3.4.1.3.2 p95; bands pp94–95; Table 3.5 p117. Working §§4.2.2, 4.3.3. | Deterministic source-label revenue ranking, cumulative shares and observed A/B/C grouping exist. | The paper names 3,631 SKUs and fixed concentration counts; current master labels are not that verified SKU population. Exit: version-bound product cohort and identity, declared positive-sales/signed-return denominator, tie/boundary rules and recomputed 80/95/100 results for that cohort. Observed ABC cannot close the separate held-out XGBoost requirement. Do not force new data to reproduce old counts. |
| **Client-account contribution, concentration and transaction frequency — M04 account output.** §3.4.1.3.1 p94; O2 p11. Working §§4.2.3, 4.3.4. | Raw area/buyer summaries and a client-reference directory exist. | A registry is not complete transaction-to-account linkage. Paper specifically expects DR numbers matched to client names and account-level frequency. Exit: stable account IDs and traceable DR/account matches, eligible frequency definition, unknown/duplicate treatment and reconciled account concentration. DR availability in the export need not mean a physical receipt is available; use supported source evidence without demanding unavailable original receipts again. |
| **Coverage, missing months and source quality.** Supports O1 and Table 3.5 pp116–118; working §§4.1.1–4.1.7. | Observed/null/zero, adjusted/estimated provenance, partial periods and missing-source states are implemented. | User-attested financial completeness is retained. It does not independently prove every transaction event, quantity, account or location. Exit for stronger physical claims requires their own evidence; otherwise retain the disclosed narrower scope. Calendar gaps must not become observed zero demand. |

**Why descriptive is not wholly complete against the paper:** the approved
financial arithmetic is complete in scope; the unresolved parts are primarily
physical product/unit, verified territory/account semantics and the broader
daily/territorial decomposition requirement. Rebuilding a financial chart will
not resolve those differences.

## 2. Diagnostic outputs: where did change occur, and what can explain it?

The original paper does **not** define diagnostic as a fourth standalone model
suite. O1 names Sales Diagnostic, while §§3.4.1.2–3.4.1.3 contain the relevant
decomposition/concentration methods. We assess the actual investigative outputs
without inventing a new requirement to prove causality for every chart.

| Output / paper cross-reference | Current implementation | Exact remaining gap and completion evidence |
|---|---|---|
| **Comparable-period variance and signed contribution bridge.** O1 p11; §§3.4.1, 3.4.1.3 pp91, 93–95. Working §§4.2.1, 4.3.2. | Sales/profit changes can be localized to periods, source products, raw areas and proposed sectors; contributions reconcile to the total. Matched observations and signed offsets are retained. | This establishes which recorded groups account for change, not its business cause. Provincial/account conclusions inherit mapping limits; margin changes use potentially different eligible subsets. Exit: verify the intended slice/source and keep attribution language within supported dimensions. Do not present an older fact-20 numerical investigation as a fresh current-source result without rechecking it. |
| **STL trend, seasonality and residual — M03.** §§3.4.1.2–3.4.1.2.2 pp92–93; O1 p11. Working §§4.2.4, 4.3.2. | Current monthly company-PHP decomposition is persisted and verified over 81 contiguous observed months; gaps are preserved elsewhere. | The paper specifies daily sales, portfolio/territory interpretation and direct trend/seasonal use in Prophet. Current result is monthly and company-level. Exit: support the required daily/geographic series and evaluate the intended link, or explicitly reconcile the method in the manuscript through the actual scope process. A full-series retrospective decomposition cannot be passed into an earlier forecast fold with future observations included. |
| **Unusual-period/residual investigation.** STL residual definition p93; working §§4.2.4, 4.3.2. | Unusual financial periods can be selected and traced to underlying recorded contributions. | A residual is not a data-error verdict, disease outbreak or stockout diagnosis. Exit for a cause claim: source corroboration for the named event and treatment of returns/adjusted allocations; absent such evidence, retain an unexplained financial exception. Lack of proven cause is a limitation, not automatically a failed chart implementation. |
| **Sales alongside historical DOH/PAGASA/NASA context.** Supports original DII/RSI discussion pp97–99, but is a narrower new descriptive/diagnostic view. Working §§4.2.6, 4.3.10. | Same-calendar-month Quezon context, distinct station series, nulls, coverage, exact values and CSV are delivered. | Co-observation is not a disease/weather effect, incremental forecast gain or causal explanation. The paper's DII and rainfall-probability RSI are different inputs. Reporting/revision timing is not established and station/province representation remains limited. Exit for stronger inference: supported target, geography/time policy and an appropriate controlled/matched evaluation. No such model evidence is needed merely to view the completed history. |
| **Investigation notes, drill-down and hypothesis review.** Supporting O1/O5; working §4.3.2. | Scope-preserving drill-down, source identity, notes and export are available. | A saved hypothesis or checked UI state does not become verified evidence. Exit: attribute actual review/evidence for any accepted explanation; retain unknown cause when records cannot substantiate it. Recent user manual QA is pending by request; documented browser regressions are separate. |

**Why diagnostic is not wholly complete against the paper:** important financial
investigation functions already work. The original daily/territorial STL and
its forecast link are not fulfilled; verified account/location explanations and
external effects cannot be inferred from the financial bridge. There is no need
to invent a causal disease story to declare the narrower drill-down useful.

## 3. Predictive outputs: what may happen?

O3 is on p12; model tasks are §§3.4.2.1.1–3.4.2.1.2.2 pp96–101;
Table 3.5 pp116–117 supplies the original evaluation requirements.

| Output / paper cross-reference | Current implementation | Exact remaining gap and completion evidence |
|---|---|---|
| **Baseline medicine/territory forecast — M05.** §3.4.2.1.1.1 p97; pp95–96; baseline evaluation p116. Working §§4.2.5, 4.3.5, 5.1.3. | Fifteen company recorded-net-sales PHP recipes are evaluated: four benchmarks, two ETS and nine Prophet variants. The frozen development rule retains last_value; current-source results are Gold-backed and visible as unpublished research. | A company-peso series is not a medicine-unit/territory forecast. Current training begins in 2020, not the paper's 2021–2024 design; 2026 extension is separately retrospective. Exit: support and freeze the exact target/unit/geography/window/forecast leads, evaluate comparable baselines/challengers and state the actual result. Prophet is not automatically selected merely because it is named in the proposal. |
| **Disease-adjusted Prophet and DII — M06.** §3.4.2.1.1.2 pp97–98; evaluation p116. Working §§4.1.5, 4.2.6, 5.1.3. | DOH history and prepared retrospective alignment exist. No accepted executed original Prophet+DII comparison is supplied. | Cases alone do not establish the region/disease/time denominator, normalization, lag, territorial population or product/category use. The paper's 2021–2025 DII mean would include the 2025 test year when fitting the stated 2021–2024 model: normalization must be learned from each training fold. A lag chosen using procurement timing needs actual support, and recorded/revised snapshots lack original issue-time vintages. Exit: supported feature policy and same-case baseline-versus-DII evaluation with training-only transformations. Historical display is already allowed and does not await a live-alert reviewer. |
| **Weather-adjusted Prophet and RSI — M07.** §3.4.2.1.1.3 pp98–99; evaluation p116. Working §§4.1.5, 4.2.6, 5.1.3. | PAGASA measured rainfall and NASA POWER monthly proxy observations are available as historical context. | Original RSI is a probability of above-normal rainfall, not rainfall in mm. The reviewed PAGASA series ends in 2024 and stored NASA context ends in 2025. Neither demonstrates the required archived forecast-probability features with issue dates. Proposed uplift percentages are not measured effects. Exit: obtain/validate the actual feature and station/region interpretation, or reconcile an alternative method explicitly; evaluate incremental error on identical cases without observed future weather leakage. |
| **ABC prediction for new/low-history products — M08.** §§3.4.2.1.2.1 pp99–100; Table 3.5 p117. Working §§4.2.2, 4.3.3, 5.1.2. | Deterministic observed ABC exists. No qualifying XGBoost classifier result for the promised held-out-product task is supplied. | Need supported product identity/features, observed training labels, a held-out product/group design and accuracy plus per-class precision/recall/F1. Calculating ABC directly from the same observed revenue is not evaluating prediction for unseen/low-history products. Prevent target leakage from the label-defining revenue. This is distinct from the North Star's next-period ABC question; choose and document the actual task before fitting. |
| **Product urgency score — M09.** §3.4.2.1.2.2 pp100–101; Table 3.5 p117. Working §§4.3.5, 5.1.3. | Historical commercial ranks and entered scenario inputs exist; no qualifying accepted urgency model/evaluation is supplied. | No measurable urgency truth, outcome horizon and labeled actual score are established. High sales, high ABC rank or a model equation is not stock urgency. Original feature vector additionally needs monthly units, variability, category, DII and RSI. Exit: define/validate the target and features, split by time/product as appropriate and evaluate MAE/RMSE plus a justified percentage metric; define behavior for zero urgency if using MAPE. |
| **Accuracy, uncertainty and model-use evidence.** Table 3.5 pp116–118; working §§4.1.7–4.1.8, 4.2.5, 5.1.3. | MAE, WAPE, RMSE, signed bias, origin/lead records and unsupported-interval reasons are visible. Future actuals/errors are null. | On the narrower 2025 company-PHP audit, ordinary MAPE is 84.82% for selected last_value and 63.72%–64.47% for Prophet variants; these do not demonstrate the paper's planned below-15% baseline MAPE. The 2026 selected-reference WAPE is 56.96%, not 43.04% accuracy. No untouched 2026 twelve-month final test or guaranteed future interval is established. Exit: report the actual metrics at the supported original target; accept/dispose the unmet target honestly. Fitting/tuning cannot guarantee a threshold, and a valid negative research result must not be relabelled success. |
| **Future points, forecast YoY and governed activation.** O3 p12; continuous monitoring p118; working §§4.1.8, 4.3.5. | Current-source selected future candidate covers October 2026–September 2027 with null actuals; the separate original-source research has a source-bound forecast-YoY feature. Selection is preserved; candidate view is Gold-backed. | Showing future values is not approved operational publication. YoY of forecast versus prior actual is a derived outlook, not measured future growth. Need actual permitted-use/error decision and source/model release/monitoring contract before activation. Original December-2026-onward territorial demand and operational procurement linkage remain absent. The old/current research sources must stay visibly distinct. |

**Why predictive is not complete:** financial research has been completed, but
the promised original target, external regressors, classifier and urgency model
are not delivered/evaluated as specified; the reported financial errors do not
establish the planned accuracy; operational publication remains unapproved.
Software correctness is not forecast accuracy.

## 4. Prescriptive outputs: what action should be considered?

O4 and O5 are on p12; §§3.4.3–3.4.3.1.7.2 span pp101–107;
Table 3.5 pp117–118 specifies outcome/optimization/recommendation evaluation.

| Output / paper cross-reference | Current implementation | Exact remaining gap and completion evidence |
|---|---|---|
| **Regional MCDA score — M10.** §3.4.3.1.1 p102; evaluation p118. Working §§4.2.3, 4.3.4, 5.1.4. | Commercial sales-value/active-coverage sensitivity exists, with default 60/40 weighting and weights constrained to 100%. | Paper promises revenue rank + demand growth + outbreak risk, with regional scores passed into allocation. Coverage is not growth or disease risk. Exit: supported comparable growth and epidemiological inputs, reviewed weights/normalization and sensitivity/ranking-consistency evidence; pass the defined coefficients into the actual allocator. |
| **Budget/supplier-constrained allocation scenario — M11 current narrow output.** §§3.4.3.1.2 pp102–103; working §§4.2.6, 4.3.6. | Active gateway performs a bounded greedy allocation over the historical shortlist using entered assumptions; feasibility, packs, spend, protected stock and stale source are checked. | This useful scenario is implemented, not yet a verified operating plan. Entered demand/stock/cost/pack/supplier numbers have not become real inventory records. Exit for operational use: source-bound accepted quantities and actual input provenance, plus intended-scope QA and use acceptance. Recent ₱55 control uses synthetic inputs and demonstrates arithmetic only. |
| **MCDA-weighted optimal multi-territory allocation — M11 original promise.** pp102–103; optimization-gap evaluation p118. Working §§4.3.6, 5.1.4. | An offline mixed-integer implementation exists separately; it is not the active gateway algorithm. | Active equal-fulfillment greedy routine does not establish globally optimal MCDA-weighted territorial allocation. Capacity, stock distribution and other paper constraints are not a verified integrated pipeline. The paper text says MCDA weighting but its displayed example objective is Max Z = x + y; the intended objective/coefficient formulation must be reconciled. Exit: agreed compatible units/objective/constraints, implemented chosen solver, hand-solvable optimum and gap/constraint/sensitivity tests, then actual source-to-UI linkage. |
| **Economic order quantity — M12.** §§3.4.3.1.3 pp103–104; cost-deviation/wastage evaluation p117. Working §§4.3.6, 5.1.4. | No verified operational EOQ output is supplied by the active scenario calculator. | EOQ requires annual quantity demand, ordering cost per order and per-unit annual holding cost. Current pack purchase price is not either of the last two. No accepted unit demand or pre-DSS procurement cost baseline supports this optimization. Exit: source the inputs, compute/test EOQ and compare justified costs/outcomes to the defined baseline. |
| **Reorder point — M13.** §3.4.3.1.4 p104. Working §§4.3.6, 5.1.4. | Entered demand/stock scenarios exist; no verified operational reorder trigger is supplied. | Need lead-time demand, actual supplier lead times, safety stock and inventory position including on-order and commitments. Monthly PHP cannot substitute for daily physical demand. Exit: supported replenishment/position contract and tested triggers under relevant delays/stock conditions. |
| **Calculated safety stock — M14.** §§3.4.3.1.5 pp104–105. Working §§4.3.6, 5.1.4. | Planner accepts an entered protected reserve. | An entered reserve is not a computed uncertainty/service policy. Need consistent-unit demand variability, supplier lead-time uncertainty and a justified service level. The paper's Z wording ties it to expiry ≤5%; the formula alone does not establish that outcome. Exit: define the actual service/uncertainty assumptions, validate buffers/simulation and separately measure expiry consequences. |
| **Product-region recommendations — M15.** §3.4.3.1.6 p105; coverage/relevance evaluation p118; O5 p12. Working §§4.3.4, 4.3.9, 5.1.5. | Product/area historical rankings exist; no accepted held-out collaborative-filtering recommendation result is supplied. | Need supported product-region/account interactions and stocking/availability status, plus held-out coverage/relevance evaluation. No recorded sale is not proof the item was unstocked or unsuitable. Exit: define opportunity labels and eligible interactions, validate similarity/recommendations on unseen evidence and retain unsupported cases. |
| **Disease-triggered procurement intervention — M16.** §3.4.3.1.7.1 pp106–107; precision/recall p117. Working §§4.2.6, 4.3.10, 5.1.5. | Historical disease context is delivered. No validated original procurement-alert intervention is supplied. | Need appropriate weekly baseline/timing, true alert/high-demand events, accepted therapeutic/territorial interpretation, empirically supported uplift and precision/recall/false-alarm evaluation. The paper's mean + 2 SD and example multipliers are a proposed policy, not demonstrated benefit. **Not required for the historical-only view the user requested**; if retained in the capstone, complete this branch or explicitly reconcile the claim. |
| **Typhoon contingency intervention — M17.** §3.4.3.1.7.2 p107; O5 p12. Working §§4.3.9, 5.1.5. | Historical PAGASA/NASA weather context is delivered; no verified official-warning intervention chain is established. | Stored monthly rainfall/proxy data do not demonstrate a PAGASA Signal-2 bulletin, advance official declaration or validated stock-doubling rule. Exit if retained: actual attributed warning evidence, territory/time mapping and tested, reviewed contingency scenario. Do not manufacture an official signal from provider rainfall/wind. Like disease alerts, this is a retained paper gap, not a prerequisite for the user's historical view. |
| **Expiry wastage ≤5%, turnover, cost and stockout outcomes.** O4 p12; EOQ evaluation p117; general objective p11. Working §§4.3.9, 5.1.4–5.1.6. | Scenario spend, unmet demand and fulfillment are computed under entered assumptions; expiry loss is unavailable. | No verified lot/expiry/stock/procurement baseline and observed outcome period establish reduced wastage, turnover gains, cost savings or prevented stockouts. Exit: define the denominator, baseline, evaluation period and actual operational records; compare measured results (or clearly labelled simulation, with any scope change stated). A balanced synthetic allocation does not establish an achieved business outcome. |

**Why prescriptive is not complete:** its scenario software works, but the
original upstream accepted quantity/urgency signals, real operations inputs,
EOQ/ROP/computed buffers, promised weighted optimization, matching/interventions
and outcome evidence are not established.

## 5. How Chapters 4–5 must cross-reference the findings

| Working-paper location | Required treatment now |
|---|---|
| **4.1.1–4.1.6: sources, quality, transformation, integration, readiness** | Bind actual release/window/cohort; distinguish historical study 2017–2025 from recorded 2026 extension. Update source recency and product/territory/quantity meaning. Data capture and non-null labels are not complete physical readiness. |
| **4.1.7–4.1.8: evaluation and publication** | Separate technical pass, financial business approval, model research storage and operational publication. Update the scoped Janice Palima approval and current-source Gold research staging; do not repeat superseded pending-financial-approval or offline-only-candidate statements. No transfer of financial approval to all models. |
| **4.2.1–4.2.3 and 4.3.1–4.3.4: financial, product, area results** | Identify the exact dated source; retain source-label/account/geography limitations. Old fact-19/fact-20 totals and screenshots may be historical evidence, but must not silently identify the current fact-0 release. Recompute any claimed current cohort/ABC count rather than copying the proposal's numbers. |
| **4.2.4 and 4.3.2: STL/diagnostics** | Present verified monthly company-PHP components and narrower contribution investigation. Explain original daily/territory/Prophet-link gap and do not label financial residuals as disease effects. |
| **4.2.5 and 4.3.5: forecasts** | Present actual target, dates, origins/leads, frozen selection, original/current source distinction, MAPE/WAPE differences and the adverse errors. Distinguish 2025 audit, nine-month 2026 extension and null-actual future candidate. New Gold view supersedes offline-only delivery location, not its research-only status. |
| **4.2.6, 4.3.6 and 4.3.10: external context/scenarios** | Include completed historical comparison and planning-draft/source-integrity features. State that current-source context and synthetic scenario checks do not supply DII/RSI model improvement, official alerts or inventory outcomes. |
| **5.1.1 and 5.1.2: O1/O2 conclusions** | Partly supported in original scope; narrower financial/concentration/diagnostic capabilities are delivered. Verified geography/account/SKU meaning and original method/evaluation differences remain. |
| **5.1.3: O3 conclusion** | Original territory medicine-demand, DII/RSI, ABC/urgency and dependable operational forecast claims are not fulfilled. Completed financial research is a valid result, including failure to meet proposed performance; avoid a success claim unsupported by metrics. |
| **5.1.4: O4 conclusion** | Scenario-method support, not demonstrated optimal replenishment or ≤5% expiry outcome. Identify missing records and actual algorithm. |
| **5.1.5: O5 conclusion** | Five module areas and controlled ingestion/existing exports are not every promised integrated feature. CSV ingestion follows the controlled Databricks path; disabled direct dashboard upload is not evidence that the overall ingestion pipeline is absent. Original matching/alert claims and broader user acceptance remain separate. |
| **5.1.6 and 5.2: contribution/limitations/recommendations** | Describe the actual supported DSS and exact future work. An accepted scope amendment is a separate academic decision; editing prose alone cannot convert unsupported original tasks into achieved outcomes. |

The [canonical objective/evidence register](../../docs/OBJECTIVE_EVIDENCE_REGISTER.md)
retains original O1–O5 acceptance; the [dated 24 October requirement matrix](../paper_analytics_closure_20261024/PAPER_REQUIREMENTS.md)
and [M01–M17 source packet](../scope_reconciliation_20261016/scope_packet.json)
supply historical traceability. Newer 25 October source/publication/context/
planning evidence takes precedence for delivered behavior in its actual scope.

## 6. Concrete remaining actions and accountable owners

1. **Source/catalog/geography owner, with analyst:** support a bounded medicine
   presentation/unit, source/account linkage, delivery geography and calendar
   coverage. Existing review references are available; do not infer units or
   demand from names or fill missing months with zero. This is the first data
   dependency for original quantity-based predictive work.
2. **Model/method analyst:** resolve original targets, DII/RSI input definitions,
   lags/timing and urgency truth; freeze the evaluation before any new original-
   task fit. Preserve already inspected audit status. Report actual failure or
   success against the paper targets; do not tune until a desired number appears.
3. **Operations/supplier/finance owner:** supply genuine stock/on-order/
   commitments, packs, supplier limits/lead times, ordering/holding costs and
   lot expiry if operational replenishment claims are retained. Missing records
   remain missing rather than new software defaults.
4. **Engineering and analyst:** implement/evaluate the retained missing methods
   only once their inputs/targets are defensible; integrate actual method
   outputs with source-to-API-to-CSV identity and failure behavior. Existing
   historical/research/scenario capabilities remain usable independently.
5. **Adrian:** complete the deferred manual QA and report concrete issues;
   engineering handles them. User QA cannot supply missing algorithm evaluation
   or inventory outcomes by itself.
6. **Study lead/adviser and client decision owner:** reconcile the actual
   scope/results and appropriate acceptance. Financial approval is already
   recorded. Any narrower academic claim must be stated explicitly and actually
   reviewed rather than assumed from working code or this report.

## Review verification and limits

Fresh work here: direct paper hash/page-count check; extraction of cited pages;
visual checks of four source pages; comparison of retained current product,
transaction, area and station reference hashes to their 24 October audit;
inspection of relevant implementation/contracts and working chapter text;
method/page/section/link coverage checks. A fresh [Decimal arithmetic recheck](metric-recheck.json)
confirms all 15 retained 2025 model MAPE values from their twelve-case artifacts;
it is not a new fit or warehouse evaluation. [Verification and source hashes](verification.json).
The unchanged references confirm the dated findings still describe those files;
this is not a new warehouse audit or an exhaustive search for unpublished
operating records. No model fits, app test runs, approvals, warehouse writes,
manuscript edits or deployment occurred. A new report and project-memory
handoff are the only assigned changes.
