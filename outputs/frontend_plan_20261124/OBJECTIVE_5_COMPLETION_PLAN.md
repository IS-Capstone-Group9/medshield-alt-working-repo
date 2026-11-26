# Objective 5 frontend completion plan

Prepared 23 November 2026, Asia/Manila, for work beginning 24 November. Owner: user/frontend with Codex assistance. Scope: integrate and present the existing Sales, Product, Area, Forecast and Planning outputs as a clear, reliable decision-support dashboard. This expands [the first-day plan](PLAN.md); the first target remains Planning.

## Target and baseline

Near completion means the required Objective 5 workflows are implemented, checked against the current version and source, and ready for an actual reviewer to use. Additional charts or a higher feature count do not demonstrate that outcome. The earlier roughly 65% estimate remains a provisional judgment, not a measured score or a promised starting point for automatic increases.

Baseline: `medshield/update_frontend_03`, commit `88670b7419310c770de8e10a62f766c9ea304920`, including the uncommitted Product Sales redesign. [baseline.json](baseline.json) retains hashes for 345 frontend files and 29 selected working-copy snapshots. Tomorrow compare incoming group changes first and mark each work package still needed, already supplied, needs adaptation or blocked by a named dependency.

No new forecasting model, analytical calculation, operating-data collection or publication approval is assigned to the frontend contributor. Keep the gateway's units, evidence labels, source identity and analytical boundaries intact.

## Current implementation evidence

| Existing capability | Current source | Implication for the plan |
|---|---|---|
| Planning task tabs, retained inputs and conditional advanced fields | `frontend/services/api/planning-workspace.ts` | Improve the existing journey; preserve state and keyboard behavior. |
| Scenario assumptions, validation, stock-only comparison and native CSV | `frontend/services/api/prescriptive-planning-runtime.ts` | Surface useful comparisons more clearly; preserve calculations and invalidation. |
| Outlook, Past accuracy and Research tabs | `frontend/services/api/forecast-workspace.ts` | Clarify which question and time period each view answers. |
| Product overview, explorer and planning-study views | `frontend/services/api/product-sales-workspace.ts` | Complete and review the existing local changes before duplicating them. |
| Area summary, history and seasonal-context tabs | `frontend/services/api/area-workspace.ts` | Retain the distinction between recorded areas, interpreted geography and planning context. |
| Navigation and filter infrastructure | `frontend/services/api/dashboard-navigation.ts`, `dashboard-filter-panel.ts` | Check task access and filter scope after all page rearrangements. |
| Per-page findings, native-export shortcuts and section links | `frontend/services/api/analytics-output-hub.ts` | Verify shortcuts against current tabs and panels; reuse existing exports. |
| Source loading/failure handling and skeletons | `frontend/hooks/use-dashboard-runtime.ts`, `frontend/services/api/dashboard-loading.ts` | Check recovery and stale-value removal consistently across pages. |
| Help, printable management summary and client feedback survey | `frontend/services/api/dashboard-help.ts`, `management-summary-panel.ts`, `acceptance-survey-panel.ts` | Review the existing features and collect real feedback; no replacement reporting or survey system is needed. |

These are code-inspection findings, not a fresh browser acceptance result. Existing fixture suites provide starting checks. The plan candidates below become confirmed defects only after reproduction, or become agreed usability improvements after the walkthrough.

## Prioritized work packages

| Order | Work package | Improvements to inspect and implement where needed | Completion evidence |
|---|---|---|---|
| 1 | Planning workflow | Clear entry action; understandable required inputs and units; inline field/product errors; optional policy fields kept secondary; a short baseline-versus-scenario result; exact detail available. | A user can enter explicit assumptions, calculate, explain budget/coverage/unmet demand, edit an input and export only the valid recalculated result. Phone and keyboard checks pass. |
| 2 | Forecast interpretation | Explain the reference, historical error, target unit and dates in plain language. Clearly distinguish an available outlook, replayed historical estimate and waiting/unavailable state. Put lengthy model research behind its existing Research view. | The reviewer can distinguish a forecast from historical evaluation, explain what the error measures, and find the supporting comparison/export without model coaching. |
| 3 | Product and Area review | Finish current layouts; explain why an item or area warrants review; make contribution, matched growth and ABC basis discoverable; retain search, paging and full selected-cohort export behavior. | The ranking reason is understandable. Filtering and search preserve the intended ABC denominator. Selected values and exports agree. Geography and unit evidence retain their correct labels. |
| 4 | Navigation, context and recommendations | Make the active scope evident with the existing period, area/category and source metadata. Label independently scoped research. Review existing section/export shortcuts and add a direct next-action link only where it helps complete a task. | Moving between pages, tabs, Details and existing links opens the intended view and focus target. Filters affect exactly the outputs they claim to control. Review recommendations identify their evidence and limits. |
| 5 | Availability, recovery and exports | Consistent loading, empty, zero and unavailable states; a clear recovery action where absent; source evidence in Details; native export scope and disabled-state explanations. Check the existing printable summary's dates, units and assumptions. | Source loss clears affected results and disables their exports. Recovery uses the returned source and scope. Chart/table/export populations and exact amounts agree. Missing is never silently zero or a fallback dataset. |
| 6 | Accessibility and final review | Consistent hierarchy, spacing and focus; responsive layouts; accessible table scrolling; concise contextual help; a five-module walkthrough and actual feedback through the existing survey. | Desktop, phone and keyboard tasks pass. Actual reviewer responses and defects are recorded separately from automated evidence. Address serious task-blocking defects and repeat the affected check. |

Potential small additions are limited to demonstrated gaps: a current-scope summary, a useful next-action link, inline validation guidance, a concise result comparison, a recover/retry control or a clearer export label. Reuse existing features when they already satisfy the task. Saved views, new charts and a large onboarding tour are optional future work, outside this completion plan.

## Required Objective 5 acceptance checks

| ID | Requirement | Observable pass criterion |
|---|---|---|
| O5-A | All five analytical modules are integrated | Sales, Product, Area, Forecast and Planning are reachable with no broken required navigation or lost task state. Existing useful cross-links work after page/tab changes. |
| O5-B | Filters are understandable and correct | Current selection is visible; equal observed periods, partial years and missing observations retain their meaning. Independently scoped research is labelled rather than made to appear globally filtered. |
| O5-C | Source provenance is available | Users can find the actual source period, coverage, unit and evidence status. Dataset/run/version details remain available in Details without overwhelming the main task. |
| O5-D | Data availability is truthful | Loading, no matching rows, observed zero and source failure are distinguishable. Failed sources clear their dependent figures and prevent stale exports; recovery is checked. |
| O5-E | Results are exportable | Each required native export reflects its stated filter, period, population, units and exact values. A displayed-text summary is labelled separately from a full analytical export. |
| O5-F | Recommendations are evidence based | A review suggestion names the observed reason and relevant limit. No presentation change invents causation, inventory facts, a forecast approval or an executable purchase instruction. |
| O5-G | Required tasks are usable | Desktop, phone and keyboard flows work, with visible focus and readable content. Input mistakes and unavailable results provide a practical next step. |
| O5-H | Final evidence and review are current | Bind the common dashboard revision and relevant local changes to the checked source identity. Record the current integration results and actual reviewer outcomes; unresolved gaps remain visible. |

Use pass, fail or not verified for each check. Reuse a prior result only while its code, data/configuration identity and tested scope still match. No required check should be silently removed because it is difficult to verify. A completed feature is not automatically an accepted outcome.

## Five reviewer tasks

1. **Sales:** compare the current partial year with matching prior-year observations, explain the largest supported change and export matching values.
2. **Products:** select a reporting scope, identify a commercial-review candidate, explain its ranking and export the intended cohort. Search should not silently redefine its ABC basis.
3. **Areas:** compare supported delivery areas, distinguish recorded labels from interpreted geography and explain coverage before exporting.
4. **Forecast:** identify the reference, target unit, evaluation period and error; distinguish historical research from an actual available outlook or waiting state.
5. **Planning:** use explicitly illustrative assumptions, compare stock-only and calculated coverage, edit a value, observe invalidation and export the valid scenario. The user should understand that no purchase is executed.

Record unaided versus assisted responses, relevant screen/CSV evidence and concrete defects. Use the existing feedback survey after the tasks. Actual client acceptance requires an attributable client representative; a developer login or a self-review does not supply it.

## Verification and ownership

Frontend/QA verifies the affected types, lint and focused Playwright suites first. Existing starting points include `planning-workspace.spec.ts`, `prescriptive-planning.spec.ts`, `forecast-workspace.spec.ts`, `product-page-layout.spec.ts`, `product-readability.spec.ts`, `area-readability.spec.ts`, `navigation-redesign.spec.ts`, `dashboard-filter-placement.spec.ts`, `analytics-output-hub.spec.ts`, `api-client-errors.spec.ts` and relevant Overview cases. Expand coverage only for affected consumers or unresolved concerns.

Use fixture checks for controlled failure probes without disrupting shared services, and keep authenticated current-source/chart/table/native-export checks distinct. Inspect desktop/phone screenshots and complete the keyboard task. Check running processes before builds; never share `.next` between a build and active development. Any new inline handler must follow the existing global handler and window bridge contract.

The data/model owner resolves analytical definition or API-contract gaps discovered by the frontend. The frontend displays those gaps honestly and can continue unrelated UI work. Formal source/model publication, real procurement outcomes and adviser approval retain their named authorities. Hosted deployment and actual assistive-technology checks remain explicit release requirements where applicable; they do not authorize a new hosting project during this frontend task.

After O5-A through O5-G pass on the checked current version, report the frontend as ready for final review. O5-H records the actual integration and reviewer results needed to close the delivery. A defensible claim of full Objective 5 completion requires those records, rather than a predicted percentage from this plan.

## Tomorrow and subsequent work

On return, read this plan and [PLAN.md](PLAN.md), compare incoming group changes with [baseline.json](baseline.json), then save `UPDATE_COMPARISON.md` with task dispositions and evidence pointers. If the push is absent, start a current-code Planning walkthrough and one isolated improvement. If the push already supplies that improvement, verify it and advance to the next remaining task.

Complete one bounded Planning slice first. Continue with Forecast interpretation, Product/Area closeout and the cross-dashboard checks according to the comparison and observed defects. Save the final acceptance checklist, tested revision/source, screenshots/exports, failures and next owner alongside this plan. No automatic future run is scheduled.
