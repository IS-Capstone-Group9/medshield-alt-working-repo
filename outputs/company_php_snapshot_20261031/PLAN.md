# Source-bound forward snapshot preparation — 31 October 2026
Accountable: Data Analyst, sequential QA/documentation self-review.

1. Add an offline query planner and export/receipt adapter without changing the registered forecast implementation.
2. Use pinned Delta versions, explicit itemized/technical eligibility, exact signed decimals, monthly and whole-window controls; retain quality/provenance labels.
3. Bind requested source identity, SQL and exact exported bytes to an operator receipt. Reject incomplete/changed history and pending verification. Never create operator approval automatically.
4. Test hand totals, controls, identity/hash mismatches and an isolated synthetic writer/scorer roundtrip. Record that no new warehouse extraction or real forecast was executed.
5. Document executable commands and next source-owner step, update memory.

Reuse current Data Analyst skill reads: analytics frameworks (same-population controls), database (lineage/Delta pins), coding/testing/technology/security (validation, isolated fixtures, no secrets). Read current Databricks guide and affected database/security guidance. Acceptance: deterministic read-only SQL; exact totals with negatives preserved; source/provenance/receipt binding; denial of stale/missing or mixed sources; existing registered files unchanged. No schema/API/dashboard/auth/deployment impact. FINAL QA and paper remain deferred.
