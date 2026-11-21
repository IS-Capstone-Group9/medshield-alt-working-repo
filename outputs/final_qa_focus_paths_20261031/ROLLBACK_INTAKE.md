# Existing staging rollback intake —31 October 2026

Adrian initially confirmed that staging details could be supplied, then asked QA to check directly. Read-only discovery is now recorded: both configured MedShield GitHub repositories return no deployments/environments/releases; neither checkout has named hosting linkage; accessible Vercel MedShield-name and Git-link checks found no matching project. This does not prove no staging exists elsewhere. Exact target/artifacts/operator/recovery references remain unidentified. This document prepares review, not a deployment or rollback authorization.

## Required existing references

| Field | Supplied value |
|---|---|
| Approved frontend origin and gateway origin | Pending |
| Environment / service / tenant or workspace identifier | Pending |
| Current deployed release ID and immutable artifact/digest | Pending |
| Prior supported release ID and immutable artifact/digest | Pending |
| Checked source identity including local dirty changes, if applicable | Pending |
| Operator / who performs switch and reapply | Pending |
| Existing deployment/rollback/recovery runbook | Pending |
| Approved execution scope/window and recovery trigger | Pending |
| Read-only verification access method (no secrets here) | Pending |
| Existing source/data/model/publication identities expected unchanged | Pending |

## Concrete evidence sequence for review

1. Before any mutation, identify actual target/current/prior artifacts and operator-provided switch/reapply commands. Check origins against existing policy; do not broaden CORS. Capture read-only deployment identity, source/data/model/publication identity and current explicit unavailable states if any.
2. Review planned commands, exact target, recovery trigger and who executes them. Local development checks or the statement that staging exists do not authorize switching a host.
3. Within separately authorized scope, operator switches the application artifact only. Do not alter Gold/model/publication pointers, roles or operating records. Capture actual deployment identity after rollback; a startup/mount alone is insufficient.
4. Verify authenticated allowed/denied behavior with existing identities, matching analytics/source/model/publication pins, main source success/failure, pending replacement/departure, panel disposal/remount, cleared scenario inputs/acknowledgment/exports and unaffected panels. Browser fetch abort is not warehouse-job cancellation.
5. Operator reapplies the identified current artifact and repeats the same checks. On any defined recovery trigger, follow the supplied runbook; retain failed attempts and actual final target identity. No rollback/reapply PASS until these receipts exist.

## Per-phase receipt

Phase (before/rollback/reapply/recovery):
Actual timestamp / operator / origin / deployment ID / artifact digest / source identity:
Dataset/policy/Gold version / model release / publication identity:
Expected behavior / actual behavior / exact command or native steps / evidence path:
Pending request/disposal/export/unaffected-panel check results:
Recovery trigger/action and final health/identity:
Result PASS / FAIL / NOT VERIFIED; residual limitations:

No credentials, tokens, raw business records or invented release IDs belong here. Existing localhost3101 denial is historical evidence and does not identify this staging target. Prior local hook failure is not a passing hosted rollback.
