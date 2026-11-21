# Controlled sales intake: implementation milestone

1 November 2026, Asia/Manila. **Local implementation and scoped checks pass; live Databricks intake and full SO5 acceptance remain open.** This delivers a working candidate-submission/review capability, not completion of all five original objectives. Original 12.5/33 coverage is unchanged.

## Ownership, plan and acceptance

Accountable Orchestrator. A Backend/Security/QA worker owned `backend/src/salesIngestion.ts`, `salesIngestionRoutes.ts` and `backend/tests/sales-ingestion.test.ts`. A Database/QA worker owned `databricks_updated_2/medshield_project/controlled_sales_intake.py` and its dedicated test. Primary owned frontend integration, the cross-layer test, documentation and final verification. Existing unfinished intake modules were explicitly assigned for completion; unrelated dirty source/tests/docs were preserved.

Plan: inspect tree/tasks/memory/contracts; define candidate-only service/report contract; complete gateway and notebook independently; integrate accessible dashboard controls; run focused and broader regression checks; inspect deployed readiness; document actual results and remaining owners. Expected example: submit a template CSV, retain its stable candidate ID, read validated counts, and download byte-verified reports without changing dashboard sales. Failure example: changed report bytes or provider interruption must show an error and clear stale report availability, never invent sales or approval.

| Acceptance | Actual verification | Result |
|---|---|---|
| Bounded UTF-8 CSV and file-local reference rules | Actual parser/service tests: quotes/newlines/BOM, invalid encoding/header/binary, extra columns/size/100,000 limit | PASS locally |
| Safe retry and preserved source identity | Real service with isolated provider: same bytes/account/policy across renamed retries, lost provider response, immutable conflict, incomplete submission | PASS locally |
| Auth/ownership, audit-before-write, sanitized provider failures | Actual HTTP router/service tests plus existing gateway role matrix; anonymous running-gateway intake request401 | PASS within tested scope; real missing-role/cloud permissions unverified |
| Independent candidate data and conserved signed money | Real Python assessment; valid/rejected/unknown-category/multi-year/negative/zero/missing-value cases; fake Spark orchestration/full-envelope readback | PASS offline; real Spark/Delta unverified |
| Reports are tied to candidate and exact bytes | Python-produced report/CSVs consumed through actual TypeScript reader; altered bytes fail; service bounds metadata/report sizes | PASS across offline Python/gateway boundary |
| Client submission/status/download workflow and stale clearing | Five actual compiled-handler Playwright cases with isolated HTTP responses; availability error, invalid file, retry, resume ID, corrupt status, failure, disposal and Viewer hiding | PASS isolated browser |
| Desktop/phone keyboard/layout |1280px/390px fixtures using production styles; lower feedback reachable, no horizontal overflow, focus checks; screenshots visually inspected | PASS within fixture scope; not full signed-in/live/device acceptance |
| Live private volume/Job/source-bound submission/correction/release | Intake disabled,volume/job ID absent. Read-only Jobs list and intended candidate-volume metadata both403 | NOT VERIFIED; operator permission/configuration dependency |

## Delivered behavior and paths

- [Dashboard panel](../../frontend/services/api/sales-intake-panel.ts), [hook](../../frontend/hooks/use-dashboard-runtime.ts), [source copy](../../frontend/services/api/dashboard-markup.ts), [styles](../../frontend/app/overrides.css): Admin/Analyst can explicitly check setup, download template, choose/submit a file, retain/resume candidate ID, check status and download issues/categories. File choice alone sends nothing; no browser persistence of raw records. Uses event listeners with teardown, no new inline/global handler.
- [Gateway service](../../backend/src/salesIngestion.ts) and [router](../../backend/src/salesIngestionRoutes.ts): finish existing server mount; strict parser, server-only config, audited immutable source/job receipts, bounded/sanitized provider responses, owner/Admin status, allowlisted report metadata and exact CSV byte/hash verification. Legacy direct upload remains409. The pre-existing server mount is retained; no unrelated server/auth changes by this turn.
- [Databricks notebook](../../databricks_updated_2/medshield_project/controlled_sales_intake.py): strict candidate assessment, original DR/row lineage, signed decimal conservation, category-reference pin, full-envelope readback and report publication-last. Computes source hash once rather than once per row. File-local row references are not stable business/account/SKU identifiers. Reports remain candidate-only/unpublished.
- Tests: [gateway40 cases](../../backend/tests/sales-ingestion.test.ts), [real offline cross-layer2 cases](../../backend/tests/sales-ingestion-pipeline.test.ts), [notebook15 cases](../../databricks_updated_2/medshield_project/tests/test_controlled_sales_intake.py), [browser5 cases](../../frontend/e2e/sales-intake.spec.ts).
- [Runbook](../../docs/CONTROLLED_SALES_INTAKE.md) and targeted API/database/security/testing/Databricks/current-state/objective-register updates describe the compatible contract, deployment and retained gaps. No source/master/reference, financial eligibility, model selection or paper/manuscript change.

## Commands and fresh evidence

| Working directory and command | Outcome / retained evidence |
|---|---|
| `backend`: `node --import tsx --test --test-concurrency=1 tests/*.test.ts` |496 pass,0fail/skip/cancel; [full log](backend-tests-sequential.txt). Includes40 new gateway tests; started before the separate cross-layer test was added. |
| `backend`: `node --import tsx --test tests/sales-ingestion-pipeline.test.ts` |2pass; [cross-layer log](cross-layer-tests.txt). Executes real Python assessment/artifact functions with synthetic records; cloud transport simulated. |
| repository: `python -X utf8 -m unittest discover -s databricks_updated_2/medshield_project/tests -p test_controlled_sales_intake.py -v` |15pass; [offline pipeline log](pipeline-tests.txt). Fake Spark is not real Delta. |
| `frontend`: `node node_modules/@playwright/test/cli.js test e2e/sales-intake.spec.ts --workers=1` |5pass; [browser log](browser-tests.txt), [desktop](intake-1280.png), [phone](intake-390.png). Isolated browser responses, not a real upload. |
| `backend`: `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json` |PASS; [log](backend-types.txt) |
| `frontend`: `node node_modules/typescript/bin/tsc --noEmit` |PASS; [log](frontend-types.txt) |
| `frontend`: full ESLint plus focused final changed-module lint |PASS; [full log](frontend-lint-full.txt), [focused log](frontend-lint.txt) |
| scoped Git whitespace and local documentation links |PASS; final file identity/verification receipt retained in this packet |

Initial unconstrained full gateway execution did not finish; Windows process initialization failed during overlapping checks. [Incomplete output](backend-tests.txt) is retained, not counted as passed. Serial gateway retry passes496. A frontend type-check process also terminated during that episode; subsequent standalone types pass. No assertion is made about the exact OS failure cause. The broader historical Databricks suite was attempted by the supporting worker; only the completed focused15 cases are counted here.

## Runtime and live dependency

Read-only readiness inspection used the existing server credentials; [receipt](deployment-readiness.json) records both Jobs metadata and intended candidate-volume metadata HTTP403, intake disabled and no configured volume/job ID. No secret is included, no resource was created, no source CSV/job submission occurred, and no permissions/environment were changed.

Final inspection found original development services no longer listening. The primary restarted both with the documented `npm run dev` commands in hidden background processes, preserving their environment. [Startup HTTP receipt](local-startup.json) verifies gateway health200, frontend login200 and anonymous intake401. Gateway startup reports original Gold validation unavailable, so current live analytical data was not certified; its existing unavailable behavior is retained. No production build ran alongside development. Do not infer source/model availability from HTTP health/login.

## Remaining completion and next owner

**Data/release operator:** provide appropriate Jobs/private-volume access (current read-only metadata403), configure the approved isolated volume/schema/notebook Job and pinned reference, then enable the server-only settings under the runbook. **QA/operator:** execute the real candidate/new-period/retry/failure/correction evidence and source/run/Delta readback. A failed terminal idempotent run requires explicit operator recovery; repeating run-now does not create a fresh attempt. Partial immutable artifacts are not overwritten.

Corrected files are separate candidates. Complete-period scope/completeness attestation, before/after reconciliation, overlap handling and approved serving replacement remain separate, unimplemented release steps. This form cannot approve or publish. **Client/CEO/adviser:** retain actual business/academic acceptance. Original account/unit/territory/forecast/external/official-warning/collaborative-filtering/inventory-outcome gaps remain; simulated evidence cannot close them.

Skills applied: repository product management (dependency ordering), business analysis (testable gap), architecture (gateway/Databricks boundary), backend/frontend/database (owned implementation), security (private input and least privilege), analytics (signed/missing/candidate provenance), coding/technology stack (existing patterns), testing (actual expected-result and failure checks), documentation (contract/runbook). Role/skill files were read under `.agents` execution contract; prior same-scope guidance was reused where current. Implementation workers self-reviewed their changes; primary performed integration/self-review. This is not independent human security/business/academic approval.
