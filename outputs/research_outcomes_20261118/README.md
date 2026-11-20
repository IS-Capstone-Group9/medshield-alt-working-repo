# Ten-method comparisons and improvement investigation — 18 November 2026

Both requested parts are delivered: inspectable historical comparisons for all ten screenshot methods and an investigation of the next supported improvement for each. No new model was fitted and no lower WAPE was demonstrated.

## Open the outputs

**Forecast → Past accuracy → Models tested → the method → View results and next step** opens the corresponding method. Alternatively use **Forecast → Research → Tested methods and next steps** and choose a method. Existing SARIMA and seasonal-naive comparisons remain separate.

Each method shows its original scope, finding, up to four measures, one comparison chart and its next step. Closed Details contains the exact retained evaluation rows, improvement assessment, dependencies, limitations and source hashes. Comparison and exact-evidence CSVs include dataset, source/payload identity and false approval flags. The research scope is fixed; topbar filters do not redefine historical studies.

## Findings and improvement paths

1. **Split total forecast:** the routine-plus-large recipes did not beat the total mean_6 reference at leads 1/3/6. The first lead-1 recipe has 50.7783% WAPE against 49.6729%. Better order timing requires permissible aggregate order amounts/delivery dates captured before forecast issue, reconciled to prevent double counting, followed by a registered untouched test. Confidential contract product details are not required or requested.
2. **Day-15 estimate:** original WAPE 27.7827% misses its bias rule (−5.438%); final retry has WAPE 29.5417% and bias −9.6048%. The existing day-20 result is a separate alternative (28.8% WAPE versus 41.8%, bias −2.3%), conditional on timely sales entry and a day-20 decision. This uses in-month information and does not improve advance forecasting. The final day-15 retry remains retired.
3. **DII/RSI inputs:** stronger pooled associations weaken after territory/year adjustment. Retained evidence is a documented exploratory Markdown result with 18.1% coverage, not independently recomputed raw statistical evidence. Preserve planning context; any distinct future challenger needs approved joins, issue-time vintages and a pre-registered held-out win under decision 017.
4. **Category/disease links:** 0/64 survive Holm correction; mapping sensitivity retains the negative result. Keep descriptive comparisons. New hypothesis testing needs verified product identities/units and delivery geography before new evidence and registration.
5. **Disease/typhoon alerts:** 0/8 usable alerts. Preserve the raw diarrhoeal statistical pass separately from the final trend-confounded usability decision. Keep observed calendar/reminders. A new predictor needs trend controls, balanced comparators, local exposure and issue-time evidence.
6. **Weather ranges W1:** 66.1% coverage versus the 75–85% rule; first-half coverage also fails. The registered R2 routine-interval alternative requires at least 12 eligible unseen months, and must retain width as well as coverage criteria. It is not permission to retune weather inputs.
7. **Typhoon disruption W2:** median activity ratio 1.03, p≈0.4266; individual low-activity storms do not validate disruption. A new local hypothesis needs impact dates and order/delivery timestamps with matched controls and untouched events. Keep planning reminders meanwhile.
8. **Segment/calendar chance P1:** Government/Hospital exponential Brier scores 0.2611/0.3291; calendar scores are worse (0.3111/0.3654). Other has zero observed test events and is not a meaningful success. The existing Government amount-readiness range is a narrower separate task; better occurrence timing requires permissible issue-time order-calendar snapshots.
9. **Product survival P3:** AUC 0.662 misses 0.70; mean predicted survival 0.311 versus observed 0.174. Keep early-activity rates descriptive. Verify introduction/alias/discontinuation identities before registered recalibration on untouched cohorts; first recorded sale is not a verified launch date.
10. **P90/12-month reserve:** assessment coverage 69.7% misses 70%. All eight reserve trade-offs remain visible without choosing a new winner retrospectively. A user-chosen scenario can support discussion; a new default policy needs explicit service/cost/credit constraints and untouched evaluation. Sales-value reserves do not establish physical stock quantities or procurement authority.

The latest accepted sales month remains September 2026: **zero new months** are available beyond the previous assessment. The existing [five-miss diagnosis](../routine_error_diagnosis_20261118/README.md) and [frozen retest queue](../retest_queue_20261112/README.md) remain prerequisites. mean_6 remains the reference; disease and weather inform planning.

## Evidence and runtime

[Protocol](PROTOCOL.md), [compiled payload](payload.json), [source-field verification](verification.json), [warehouse readback](stage-verification.json) and [signed-in browser receipt](browser-live-verification.json) retain the audit trail. `build.py` compiles existing studies without fitting. `verify.py` checks 522 source fields/conversions and usability labels; it does not rerun the original statistical tests. DII/RSI is explicitly documented-only evidence. Historical external-provider and mapping vintages are not certified as current live external joins.

The immutable Delta0 candidate is `workspace.medshield_warehouse.reference_research_outcomes_e06c9bb9d7beec7b_candidate`, payload SHA-256 `e06c9bb9d7beec7b5c74abed0a47bfffade569dfd38d5e4891b9c3ad89fc5c9b`. It binds 13 source artifacts and 107 monthly Gold eligible-row/net controls for dataset `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`, fact v0 through September 2026. Prepare/apply/readback and a separate verify reconcile all controls. The authenticated no-query endpoint reads only Databricks and returns explicit 503 on missing, changed or inconsistent evidence; repository files never supply request-time fallback. No active forecast pointer or source fact changed.

## Verification

- Python: `python -X utf8 outputs/research_outcomes_20261118/verify.py` — 522 source-field assertions pass.
- Gateway: from `backend`, `npx tsx --test tests/researchOutcomes.test.ts tests/http-boundaries.test.ts tests/readiness.test.ts` — 17 pass, including actual isolated auth/query/unavailable HTTP boundaries.
- Browser fixtures: from `frontend`, `npx playwright test e2e/research-outcomes.spec.ts e2e/sarima-comparison.spec.ts e2e/seasonal-naive-comparison.spec.ts --workers=1` — 12 pass. All ten selections, both CSV kinds, exact row counts, keyboard links, mobile fit, source outage and recovery are covered; retained data uses mocked transport.
- Shared workspace and signed-in live checks: `e2e/ui-simplification-structure.spec.ts`, `e2e/forecast-workspace.spec.ts`, `e2e/research-outcomes-live.spec.ts` — 13 pass (12 shared fixtures and one signed-in live case); receipt in [handoff](handoff.json). The live test checks every source detail cell and every exported CSV cell for all ten methods, model-row keyboard links and 1440/390px fit. Twenty CSVs and four representative captures are retained here.
- Frontend lint and frontend/backend/script TypeScript pass. [Isolated build](frontend-build.json) compiles successfully without using the shared dev cache. The temporary dependency junction causes 27 standalone tracing omissions: compilation passes, deployment packaging remains unverified. No hosted deployment was performed.

Review is implementer self-review. Numerical/statistical usability, business/model/adviser acceptance, new prospective accuracy, source/mapping gates, real-user readability and operational benefit remain separate from these technical checks. Working Chapter 4 text is updated; formatted manuscript assembly/review is not part of this delivery.
