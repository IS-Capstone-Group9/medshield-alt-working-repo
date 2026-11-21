# HTTP connection recovery — 5 November 2026

The repeated-read ECONNRESET is resolved in the tested local scope. A large-response synthetic control reproduced the idle-close race without Databricks: three baseline trials failed, while three matched trials using the compiled fix passed. The gateway now advertises five seconds of keep-alive and waits ten idle seconds before closing. All 150 gateway tests and ten authenticated catalog reads across five two-client rounds passed. Every catalog contained the same 40,171 ordered rows as the prior evidence; anonymous access returned 401.

Cold client reads took about 81–82 seconds and warm reads 1.5–3.5 seconds in this run. This is two clients using one test identity, not sustained target-load or production-proxy acceptance. The earlier 43 browser passes precede this listener change and are not a fresh browser rerun. No hosted deployment, analytical/model change, client acceptance or operational pilot is established.

Backend/QA owns agreed-load and cold-latency verification, followed by deployment-environment/release checks. Source/catalog owner retains coverage, identity and unit/pack evidence gates; client/operations retains actual review and pilot inputs.

Changed runtime paths: `backend/src/httpServer.ts`, `backend/src/server.ts` startup listener; regression: `backend/tests/httpServer.test.ts`. Header/request and Databricks query/queue budgets are unchanged. The HTTP test proves the same socket remains usable after the advertised idle boundary and explicit Connection: close is respected. No retries or analytical fallback were added to make the live test pass.

Evidence: `verification.json`, `identity.json`, `plan.json`, `live.json`, `final-gateway-tests.log`, `matched-trials.json`, original `synthetic-baseline.json`, all matched synthetic trial JSON/logs and `cleanup.json`. The baseline trace records a socket timeout during the next client round and ECONNRESET; the revised factory is the actual compiled production helper. Initial exploratory manual-buffer evidence is retained separately as `synthetic-buffered.json`. Earlier failed live probes remain in `outputs/fresh_full_qa_20261105/`.

Commands actually run: fresh gateway compilation with `node backend/node_modules/typescript/bin/tsc -p backend/tsconfig.json --outDir outputs/connection_recovery_20261105/backend/dist`; focused HTTP tests with `node --import tsx --test tests/httpServer.test.ts` from backend; the 150-test named gateway suite retained in `final-gateway-tests.log`; `node outputs/connection_recovery_20261105/live.cjs`; `python -X utf8 outputs/connection_recovery_20261105/compare.py`; `python -X utf8 outputs/connection_recovery_20261105/verify.py`. Investigative fixed-name receipts must be archived before any repeat. Identity snapshot timing is explicitly recorded as after launch, with no runtime changes after compilation and final source/artifact hashes matched.

[Node 22.14 HTTP timing reference](https://nodejs.org/download/release/v22.14.0/docs/api/http.html#serverkeepalivetimeout) documents idle-close behavior. The cause and fix evidence here comes from local traces and matched tests.

Accountable Backend Engineer, self-review. Applied backend, testing, coding, technology-stack and security guidance for connection lifecycle, real-socket boundary checks, auth preservation and sanitized evidence. No supporting agent launched; unrelated working-tree changes preserved.

Final self-review made the idle-boundary regression own its TCP socket directly, so a client agent cannot retire it early and mask the server behavior. The final named gateway suite passed 150 tests; the earlier suite log is retained separately.
