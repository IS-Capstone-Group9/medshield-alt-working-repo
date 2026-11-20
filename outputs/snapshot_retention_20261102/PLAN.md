# Pinned-snapshot retention repair

2 November 2026, Asia/Manila. Backend Engineer accountable; database/security/QA responsibilities performed sequentially. Reuse current operating/execution, backend/database/security/coding/testing/stack guidance and canonical runtime boundaries.

1. Inspect history/properties and version-0 availability of explicitly bound original receipt, itemized and contract tables; no raw record capture.
2. Prepare a constrained maintenance script, exact SQL and rollback metadata. Reject data/schema changes, incomplete histories and unexpected identities.
3. If preflight permits, extend both log and deleted-file retention to 365 days using metadata-only `SET TBLPROPERTIES`; never drop pins, rewrite data, restore or vacuum. Re-read properties/history. Stop if original data is unavailable.
4. Re-run existing gateway source validation and financial controls using the same version-0 binding. Check dependent current readers to identify any additional pinned tables requiring the same constrained maintenance.
5. Save receipts, run focused tests/types, update canonical runbook/current state and project memory. No manuscript/model/publication change.

Acceptance: (A1) exact failing table/window identified; (A2) metadata-only repair retains version 0 and source identity; (A3) original receipts/key/count/financial controls pass live; (A4) repeat maintenance is idempotent and rejects unexpected histories/tables; (A5) commands, effects, limits and next retention review are recorded. Retention is bounded, not an archival backup. Calendar review before the earliest pinned snapshot reaches 335 days is required. Existing deleted files cannot be recreated by changing retention.

Inspection decision: receipt and contract version 0 were readable and remain their latest versions. Only the itemized table has later metadata versions and the failing historical read. Therefore the applied scope is that single itemized table; receipt and contract properties/history are not modified. Preflight controls validate the unchanged current relation solely for maintenance readiness; dashboard runtime continues using version 0 throughout.

Initial process inspection returned no visible Node/Python process; no shared service will be started/stopped or application build run. Preserve existing dirty source files. Scope is new maintenance script/tests, maintenance SQL/runbook, current-state note and this evidence folder. No runtime reader edits are planned.
