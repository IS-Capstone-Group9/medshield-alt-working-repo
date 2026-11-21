# Correction candidate source recheck

1 November 2026, Asia/Manila. **Implemented the next logic step: a locally valid correction handoff must also match freshly read candidate source controls.** No objective was amended;no source/model/pin or serving release changed. Full original acceptance remains open.

## Ownership and plan

Orchestrator accountable. Primary owned backend service/route/tests,integration and docs;supporting Frontend/QA worker owned only `frontend/services/api/sales-intake-panel.ts` and `frontend/e2e/sales-intake.spec.ts`. Existing .agents/.skills guidance was read/reused under the execution contract. Tree,running tasks,project memory and affected canonical intake/security/architecture contracts were inspected. Unrelated dirty work preserved.

Plan/acceptance: verify saved review first;make uncached owner-authorized source reads;recompute controls from source rows;reject changed plans without writes;return a bounded point-in-time receipt with explicit false completeness/serving/publication flags;connect accessible UI and separate receipt download;verify drift/failure/ownership/lifecycle cases,regressions and types;document limits and memory. Business outcome: saved totals cannot silently substitute for a current candidate check.

## Delivered logic

1. `POST /api/sales/ingestions/:id/correction-review/revalidate` accepts the complete saved review as authenticated,role-checked JSON,max2MiB,no query parameters,10requests/15min.
2. The local integrity validator checks schema,period/accounting/monthly controls and canonical SHA256 before provider reads. A mismatched requested previous ID or invalid saved hash fails before a provider call.
3. The gateway rereads both manifests,both reports and both source CSVs: six no-store GETs. Existing owner/Admin,same-source-account,policy/reference,rejected-row and source byte/hash/count/net controls apply.
4. It recomputes the proposal from source rows and compares its hash with the saved review. A mismatch returns409 `INGESTION_CORRECTION_CHANGED`;unavailable/denied/invalid evidence stays an error. It never falls back to saved totals or starts a Job/write.
5. A match returns the same plan hash,server `checked_at`,scope `intake_candidate_sources_and_correction_controls`,status `MATCHES_CURRENT_CANDIDATE_CONTROLS` and `source_revalidated:true`. Completeness,serving-release verification,release authorization and publication stay false.
6. Dashboard **Recheck candidate evidence** validates the exact10-field receipt,matching hash/scope/ISO time and every status flag. It exports the receipt separately,leaving original review JSON unchanged. Inputs/source/config/status/preview invalidation and failures clear stale receipt/review/export state. Pending preview/recheck cancellation never cancels an explicit file submission.

Changed source: [service](../../backend/src/salesIngestion.ts), [router](../../backend/src/salesIngestionRoutes.ts), [backend tests](../../backend/tests/intake-correction.test.ts), [dashboard](../../frontend/services/api/sales-intake-panel.ts), [browser tests](../../frontend/e2e/sales-intake.spec.ts). Updated [runbook](../../docs/CONTROLLED_SALES_INTAKE.md), [API](../../docs/API.md), [security](../../docs/SECURITY.md), [current state](../../docs/CURRENT_STATE.md), [testing](../../docs/TESTING.md) and [objective register](../../docs/OBJECTIVE_EVIDENCE_REGISTER.md).

## Verification

| Command/check | Result and evidence |
|---|---|
| backend: `node --import tsx --test --test-concurrency=1 tests/*.test.ts` |558passed,0failed/skipped/cancelled; [full log](backend-regression.txt) |
| backend: `node --import tsx --test tests/intake-correction.test.ts tests/correction-review-integrity.test.ts tests/sales-ingestion.test.ts tests/sales-ingestion-pipeline.test.ts` |102passed; [focused log](backend-focused.txt). Eight new source-check cases;HTTP test also checks new route auth/role/JSON/size/query/success. Final explicit no-store assertion added after full run;product code unchanged. |
| backend source/script TypeScript noEmit |PASS; [source log](backend-types.txt), [scripts log](backend-script-types.txt) |
| frontend: `node node_modules/@playwright/test/cli.js test e2e/sales-intake.spec.ts --workers=1` |13passed; [log](frontend-browser.txt). Includes four new source-check cases and prior nine flow/lifecycle/layout cases. |
| frontend TypeScript and focused panel ESLint |PASS; [types](frontend-types.txt), [lint](frontend-lint.txt) |
| Existing running gateway health and anonymous revalidation POST |200 and401; [HTTP receipt](local-http.json). No authenticated/cloud success follows from this. |
| Screenshot and local links/whitespace self-review |[Loaded source-check receipt](source-check-ready.png), [desktop](intake-1280.png), [phone](intake-390.png);selected isolated states visually inspected. All new captures remain in this packet. |

The key adversarial example invents different but internally consistent totals and recomputes their valid hash. Local integrity passes;fresh service/provider-mock comparison rejects409. Other tests change source bytes/category reference,remove reports,use another account,corrupt hash or mismatch requested path. All provider calls remain GET;invalid local hashes/path make zero additional reads. Browser checks reject malformed/hash-mismatched/approval-bearing receipts,409/400/413 failures and stale responses;downloaded receipt and original review JSON match their separate expected objects.

Provider responses are isolated fixtures. The offline Python/report cross-layer checks are real local functions,not cloud execution. No new real Databricks request,ingestion/publication,role/account/environment/model/source/pin/schema change or manual service restart. The existing gateway watcher reloads changed source. No Next build ran alongside development. Prior cloud403 and missing volume/Job setup remain inherited,not rechecked. No objective score or business/academic approval created.

## Limits and next owner

The receipt covers only the two candidate source files and controls during the request. It does not establish source completeness,all source quality,clinical/unit/account facts,ongoing freshness,actual serving identity or release authority. The previous candidate is not assumed to be the serving release. An editable server-clock receipt is not a signed or independently timestamped attestation. The original completeness assertion remains unverified.

Data/release operator and QA next supply approved private volume/Jobs access/configuration and execute actual source/run/Delta correction/retry/serving-release/rollback checks. Client/adviser/model/operations acceptance remains separate. No repeated request for existing sales or unavailable operating records. Prior feasibility discussion did not authorize objective rewriting;all five original objectives are retained.

Applied/reused skills: product/business analysis for bounded acceptance;architecture/backend/database/security for candidate/provider/role boundaries;analytics for signed/missing/source controls;frontend/UX for status and lifecycle;coding/stack/testing/documentation for implementation,evidence and contracts. Supporting worker self-review and primary integration/self-review;no independent human acceptance.
