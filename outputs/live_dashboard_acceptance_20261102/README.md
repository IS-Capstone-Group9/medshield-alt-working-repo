# Authenticated live dashboard verification — 2 November 2026

Accountable role: QA Engineer, with Frontend Engineer repairs performed sequentially. **State: scoped local verification passed; human acceptance pending.** Fourteen browser cases pass across the named current runs. Manuscript work remains deferred.

## Delivered scope

This packet uses the current signed-in local Next.js dashboard, existing Express gateway and actual configured Databricks Gold. It supersedes the earlier absence of a current authenticated source/browser/export walkthrough **within the checks listed here**. It is not a production deployment or complete-release approval. [Plan](PLAN.md), [initial dirty-tree identity](initial-context.json) and the final manifest identify the checked scope. No mocked successful analytical response was used.

Source: dataset `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`, original itemized analytical version **0**, policy `original_source_layers_v1_candidate_only`. The preceding [retention repair](../snapshot_retention_20261102/README.md) remains intact. No source, mapping, model, version pin, publication decision, original-objective score or paper was changed by this task.

## Results against the requested steps

| Step / acceptance | Actual evidence and result |
|---|---|
| 1. Signed-in analytical tabs | Configured login succeeds. All nine pages are traversed using actual navigation at 1440/824/390px. Initial [smoke check](browser-smoke.log) passes, including selector sizing at 320px. |
| 2. Filter/date/coverage correctness | [Live Overview parity](parity-final.log) verifies 117 monthly slots, 107 observed and ten unavailable, January 2017–September 2026. Its chart, exact-value table and native CSV agree with independent aggregation of live API sector/day inputs. Eligible net reconciles to ₱638,015,351.53. |
| 2. Partial-year comparison | [Live custom-control comparison](partial-year.log) verifies exactly nine months in each year: January–September 2026 versus January–September 2025. Current ₱140,199,402.67, prior ₱64,499,873.14; matched growth 117.3638425%, not annualized. Mobile viewport has no document overflow. |
| 3. Product/ABC/area outputs | [Native-output numerical suite](parity-final.log) checks product visible-page net/share against CSV, independently derives ABC support/precision/recall/F1 from visible confusion counts, and matches area table values/classes/nulls with its CSV. Source/version metadata is retained. Product native CSV has 5,623 selected source-label rows; this is not a verified SKU count. Area export has nine confirmed labels, preserving unavailable values. |
| 3. Forecast outputs | Same suite compares company API predictions/actuals/errors, chart and table with native CSV; regional and unit exports reconcile with their actual API points. Current company/regional selections have four points each, unit lead-one export 24 method/target rows. Targets/units/stages remain separate, with no model approval inferred. [Overview refresh](overview-forecast.log) also loads the real chart and visibly labels unpublished baseline estimates. |
| 3. Planning output | The real authenticated calculation endpoint receives explicit synthetic assumptions on five source-shortlisted labels: demand10, stock0, reserve0, pack2, pack cost₱10, supplier max5; budget₱100, minimum0. Independent pack arithmetic verifies spend₱100 and20 purchased units. API fulfillment chart and native CSV agree; editing budget clears result and disables export. No draft save or procurement execution. |
| 3. Diagnostic and ledger output | [Additional live check](diagnostic-ledger.log) reconciles nine matched-profit comparisons with the diagnostic API, including independently recomputed paired-margin percentages and signed profit changes. The complete2026 ledger export has3,327 matching rows (not merely25 displayed rows), reconciles API and visible UI totals of ₱140,199,402.67 eligible net and ₱63,478,877.11 supported gross profit, and retains source/version/filter identity. No raw ledger rows are copied into evidence. |
| 4. Failure/recovery | [Repaired live suite](accessibility-repaired.log) passes browser-only503 and network failure injection against the core financial-dashboard request. Stale analytics disappear, unavailable notice appears and normal live source recovers. Shared services/warehouse are never disrupted. |
| 5. Responsive/keyboard/accessibility | Repaired suite passes all five cases: nine pages × three widths with zero detected WCAG-rule violations, no document overflow and no uncaught page errors; expanded blank planning inputs, research scroll regions and help focus trap/return also pass. This is automated coverage plus selected visual review, not human assistive-technology certification. |
| 5. Settled visual and ledger fit | The first settled-page run captured all27 states and passed ledger exact-value fit at390/320/824/1440px, but one audit caught page-entry fade contrast. The test now waits for actual finite animations and fonts before auditing. [Final settled rerun](settled-final.log) passes all27 states with zero detected violations or overflow. |
| 6. Reproducible report | Screenshots, aggregate receipts, API status codes and native-download filename/byte/SHA256 receipts are local to this packet. Download bodies are read for assertions without copying raw exports into the report. Trace/video capture is disabled. Final type/lint/diff/hash/link checks are recorded here and in the manifest. |
| 7. Actual people | [Concrete review checklist](REVIEW_CHECKLIST.md) prepared. Client/adviser approval remains pending their actual decision; no messages sent or signatures fabricated. Paper stays deferred. |

## Repairs and test recovery

1. Removed `role=status` from the readout `dd` elements in `frontend/services/api/analytics-output-hub.ts`. It overrode native definition-list semantics, causing a serious definition-list violation on every active tab. `aria-live=polite` remains, retaining update announcements and valid native terms/descriptions.
2. Added a scoped forecast table-heading color in `frontend/app/overrides.css`. Several12px headings measured4.46:1 against their light background; the primary text color passes current live checks. No numerical or source logic changed.
3. Added `frontend/e2e/system-first-live.spec.ts` for actual API/chart/table/native-export, independent ABC metrics, synthetic planning and partial-year checks. Corrected its first area comparison to preserve null rather than convert an empty CSV field to zero. This was a test-oracle correction, not a product-data change.
4. The first native-output rerun timed out waiting for ABC export. That attempt is retained. A diagnostic rerun recorded HTTP200/current140-case ABC evidence and passed all outputs without requiring a reload; the final stronger full parity run passes. The exact cause of that earlier unavailable wait was not established; do not label it a proven source repair. The regression records visible source-change notices and permits only the documented explicit source-change reload, not a blanket retry masking errors.
5. The first settled visual audit measured a partially transparent page-entry frame. The updated test waits for finite CSS animations and fonts, preserving all accessibility assertions. The separate five-case repaired accessibility suite had already passed every page/width. The final settled rerun also passes every page/width.

Final validation: 14 distinct browser cases pass across the named runs (five accessibility/recovery/keyboard, six live parity/partial-year/refresh/ledger, three selector/settled/ledger visual checks). [Frontend types](frontend-types-final.log), [frontend lint](frontend-lint.log) and scoped diff checks pass. These counts do not include failed/retried runs or duplicate assertions as extra passed cases. The [final manifest](verification-manifest.json) binds checked source and evidence bytes; [command receipt](commands.json) lists actual executions.

Initial [accessibility run](accessibility.log) passed both source-failure cases but failed three cases due to the actual semantics/contrast issues. [Repaired run](accessibility-repaired.log) passes5/5. The first [parity run](parity.log) passed Overview and exposed the null-area test issue; [next run](parity-repaired.log) passed Overview/planning but timed out at ABC; [diagnostic](native-diagnostic.log) and [final strengthened suite](parity-final.log) pass their actual scopes. Failed evidence is retained rather than replaced.

## Reproduce and evidence safety

From `frontend/`, with current local services running:

```powershell
node node_modules/@playwright/test/cli.js test e2e/system-first-live.spec.ts --workers=1 --trace=off --output=../outputs/live_dashboard_acceptance_20261102/new-parity
node node_modules/@playwright/test/cli.js test e2e/step3-accessibility-live.spec.ts --workers=1 --trace=off --output=../outputs/live_dashboard_acceptance_20261102/new-accessibility
node node_modules/@playwright/test/cli.js test e2e/step3-visual-acceptance.spec.ts --workers=1 --trace=off --output=../outputs/live_dashboard_acceptance_20261102/new-visual
node node_modules/typescript/bin/tsc --noEmit
npm run lint
```

Use new output destinations. Tests use the existing configured login helper, whose credentials must not be copied into evidence or memory. Screenshots contain local analytical views and must follow existing business-data access restrictions; do not publish the packet remotely. No auth storage-state or trace files are saved.

Initial sandbox process/127.0.0.1 probes did not reveal existing services. The gateway then responded on port5000, and attempted task starts hit existing bindings/Next dev lock. Those duplicate task processes exited; [ownership receipt](owned-process-status.json) confirms neither remains running. Existing localhost3000/5000 services were used and left running. No existing process was stopped, Next build run or environment setting changed. Local Next development verification is not a production-build deployment check.

## Review and remaining owners

Root self-review inspected the scoped diffs, actual numerical assertions, selected desktop Overview/mobile Forecast/Overview forecast-card captures, unavailable states and source identity. Only selected images were visually inspected in detail; automated geometry/accessibility checks cover the full matrix.

Final hash rechecks detected concurrent edits to `backend/src/server.ts`, `backend/src/deliveryAreaReview.ts` and `frontend/services/api/delivery-area-panel.ts`: delivery-area review/STL work changed during/after this task's source checkpoints. Root did not make or revert it. The manifest preserves checked hashes and separately records observed drift; it does not silently rebind earlier browser passes to a newer tree. The two repaired UI files matched their recorded hashes. The newer area/STL work and any further edits require their owning worker's tests and integrated verification after they settle. This report closes only the named tested functionality; full latest-tree acceptance remains open.

Client/adviser owns actual study/business acceptance using the checklist. QA/release owner retains broader production-role, deployment/recovery, device and human assistive-technology checks outside this local scope. Operations still needs verified stock/cost/supplier/lead-time/expiry inputs before operational procurement. Data operator retains26September2027 preservation review. No future forecast, baseline, scenario or technical pass grants publication approval.

Applied skills: QA/testing for observable criteria and retained failures; analytics for eligible populations, independent confusion/pack arithmetic, nulls and matched windows; frontend/UI/coding for two minimal repairs; security for credential-free evidence and browser-contained failure injection; technology-stack/architecture for gateway-only Gold and no concurrent build; documentation for source-bound handoff. Existing operating model/execution contract and current memory/canonical contracts were read. No supporting agent was launched for this task.
