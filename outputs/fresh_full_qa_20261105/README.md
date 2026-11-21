# Fresh local QA — 5 November 2026

Fresh local verification: 43/43 browser cases passed, 0 failed; 148 gateway tests and 11,283 independent reconciliation checks passed. Frontend types, lint and CSV-binding checks passed. Four authenticated Gold source reads returned 200 and anonymous research returned 401. The checked isolated frontend/gateway builds were inherited with source hashes matched; all named test executions and source captures are fresh. Bounded two-client catalog check: FAILED_BOUNDED_LOAD; cold client durations (ms): [78130, 79510]; warm durations (ms): [2038, 3429]. This uses one authenticated test identity. The first attempt failed with a fetch transport error before round 3 completed; this remains an open load-test finding. Diagnostic retry: FAILED_BOUNDED_LOAD.

Status: **NEEDS_REVIEW_BOUNDED_LOAD**.

The 43 cases include live integration and isolated fixture/pure tests; this is not every repository test or sustained multi-user load verification. No new runtime change, hosted deployment, actual client acceptance, model promotion or accuracy improvement is established. Cold-load latency and target-load acceptance remain open.

QA/Backend first diagnoses the bounded-load transport failure (retaining the diagnostic retry), then owns cold-catalog latency measurement and sustained-load testing against agreed targets. Source/catalog owner owns the remaining coverage, product identity and unit/pack evidence checks. Client review and verified pilot operating inputs remain separate gates.

Commands and exact results: `full/execution.json`, `full/browser-core.log` (six core live cases), `full/browser.log` (37 remaining cases), `gateway-tests.log`, `full/independent-verification.json`, `verification.json` and `cleanup.json` and `bounded-load.json`. Current run: `node outputs/fresh_full_qa_20261105/run.cjs full`. It deliberately refuses to overwrite an existing run; use a unique run-directory argument for a retry. Source/compiled-artifact checks use the capacity-recovery receipt; the local gateway environment supplies six admission slots.

Independent numerical oracle: `python -X utf8 outputs/fresh_full_qa_20261105/verify_source.py`, retaining Decimal/Fraction calculations and declared tolerances. Final integrity check: `python -X utf8 outputs/fresh_full_qa_20261105/verify.py`. New retries require updating capture/download paths to the unique directory.

QA Engineer applied testing standards and reused backend, analytics and security guidance for source boundaries, independent numerical calculations and authenticated failure behavior. Self-review; no supporting agent launched. Existing unrelated working-tree edits preserved.

Diagnostic detail: the repeated probe recorded `ECONNRESET` (`read ECONNRESET`). The gateway process had not exited and a fresh health request returned 200 before cleanup. This reproduces a transport failure; connection reuse is a hypothesis, not a proven root cause. See `bounded-load-first.json`, `bounded-load-retry.json`, `bounded-gateway-stderr.log` and the separate retry script. No runtime repair was made in this testing turn.
