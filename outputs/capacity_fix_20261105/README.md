# Databricks capacity recovery — 5 November 2026

The local capacity recovery passed: cold concurrent sectors/ABC/STL returned 200; the complete sectors catalog contained 40,171 rows and took about 128 seconds. Fresh gateway compilation, 148 gateway tests and all three previously failing focused live browser cases passed. Four bounded 2,000-record page readers, overlapping HTTP/background validation sharing and the explicit six-slot local admission profile were used. Queue/statement time budgets remain unchanged.

This is one cold concurrent trial and focused regression evidence, not sustained multi-user or full 43-case release verification. Cold catalog latency remains high. No warehouse resize, hosted deployment, model improvement, client acceptance or operational pilot is established.

Backend/QA next measures cold-load latency and sustained concurrent load using the documented six-slot profile, then runs the source-matched full release suite. Client review and verified pilot inputs remain separate client/operations gates.

Changed runtime files: `backend/src/catalogPages.ts`, `backend/src/databricksDashboard.ts`, `backend/src/originalItemizedSource.ts`. Regression coverage: `backend/tests/catalogPages.test.ts`, `backend/tests/originalItemizedSource.test.ts`. `.env.example` documents the profile; only `DATABRICKS_QUERY_CONCURRENCY=6` was added to the local gateway environment. No credentials are included in this packet.

The generic unset concurrency default remains three. The verified profile explicitly sets six; applying the code without that setting does not reproduce this acceptance. The source fact/version pins, original paging size, complete-record check, authentication and explicit unavailable behavior remain intact.

Earlier attempts are retained: two/three-page scheduling with three slots failed cold capacity or probe duration; 5,000-row pages with three/six slots exceeded the statement deadline. The `paged` browser run was deliberately terminated after cold failures made it unsuitable for acceptance. Its owned services were then cleaned up. Only `recovery-live.json` is the accepted final focused run.

Evidence: `verification.json`, `recovery-live.json`, `recovery-focused-browser.log`, `recovery-gateway-tests.log`, `cleanup.json`, isolated `recovery-backend/dist/`. Build command: `node backend/node_modules/typescript/bin/tsc -p backend/tsconfig.json --outDir outputs/capacity_fix_20261105/recovery-backend/dist` (exit 0). The existing isolated frontend production artifact was inherited and source hashes rechecked; no frontend build or full browser suite is claimed as fresh. Reproduction: `node outputs/capacity_fix_20261105/recovery-live.cjs` with ports 3000/5000 free; archive prior receipts first because this investigative harness writes fixed names. Its test-only environment explicitly uses six slots.

Accountable Backend Engineer, self-review. Applied backend, database, coding, testing, technology-stack and security skills for bounded data access, provenance, failed-load behavior and authenticated sanitized evidence.
