# Step 5 scoped recovery rehearsal — 1 November 2026

**Local engineering checks pass; full operational recovery acceptance remains open.**

Primary role: DevOps Engineer, with sequential QA self-review. Applied skills:
`.skills/devops-standards.md`, `.skills/service-management-frameworks.md`,
`.skills/testing-standards.md`; reused security/frontend guidance for safe isolated
probes and unavailable-state checks. No independent reviewer participated.

Plan and acceptance: preserve existing services/dirty source; rehearse exact code
rollback/reapply in secret-free scratch; check cancellation and stale-state removal;
record identity, actual results and unperformed operational gates. Scope is tests,
evidence and status documentation, with no production/source/model/schema changes.

| Check | Result | Evidence and limit |
|---|---|---|
| Gateway baseline → upgrade → rollback → reapply | PASS, isolated | One Node test starts four actual Express scratch processes; eight Admin/Viewer synthetic observations; exact baseline/current server hashes restored; existing protected route and anonymous denials preserved; zero external writes. `gateway-rollback.json` and `.tap`. Baseline reverses one additive regional route, not a previous hosted release. |
| Browser 503 source failure → retry | PASS, local browser-only injection | Existing authorized Admin login and real local frontend/gateway; intercept financial dashboard request, clear charts/results/exports, remove override, reload and recover. `browser-tests.log`, browser-results receipts/screenshots. No warehouse outage. |
| Browser network failure → retry | PASS, local browser-only injection | Same bounded flow, network abort override; recovered after override removed. Two browser tests pass in total. No hosted outage/restore. |
| Request cancellation and replacement recovery | PASS, isolated loopback | Eleven checks cover real Node HTTP abort, replacement shortlist, input invalidation, reset, rejected stale solve and unrelated-panel preservation. `request-cancellation.json`. Not browser/warehouse job cancellation. |
| Installer failure/disposal/late-response recovery | PASS, modeled | Thirteen compiled installer configurations reject ignored-abort late responses and permit recovery; isolated DOM/Chart/deferred transport. `panel-lifetimes.json`. |
| Unavailable Planning scope | PASS, modeled | Four cases retain requested unavailable scope and disabled solve/export, without silently selecting All. `planning-scope.json`. |
| Source version pinning | PASS, isolated | One Node test pins concurrent requests/detail reads to a single synthetic fact version. `source-pin.tap`. Not live before/after source-release reconciliation. |
| Approved hosted artifact rollback/reapply | NOT VERIFIED | Target, current/prior artifacts, operator window and runbook remain unidentified in existing rollback intake. |
| Controlled correction/retry, actual source/data rollback | NOT VERIFIED | No approved disposable data target; no Gold/model/publication pointer changed. |
| Required managed backup/restore and version readback | NOT VERIFIED | No approved target, backup binding or restore procedure supplied. Local code restoration is not a managed database restore. |

## Reproduction

From `backend/`, set `MEDSHIELD_ROLLBACK_RECEIPT` to this packet's absolute
`gateway-rollback.json` path, then run:

```powershell
node --import tsx --test tests/regionalCodeRollback.test.ts
node --import tsx --test tests/descriptive-release.test.ts
```

From repository root:

```powershell
node frontend/e2e/request-cancellation-contracts.cjs outputs/step5_recovery_20261101/request-cancellation.json
node frontend/e2e/panel-request-lifetimes.cjs outputs/step5_recovery_20261101/panel-lifetimes.json
node frontend/e2e/planning-scope-recovery.cjs
```

From `frontend/` with the existing local services available:

```powershell
npx playwright test e2e/step3-accessibility-live.spec.ts --grep 'source (503|network)' --workers=1 --output=../outputs/step5_recovery_20261101/browser-results
```

Checked working-tree hashes and HEAD are in `source-identity.json`. No code fixes
were needed. Existing local services remain available; no restart, concurrent Next
build, deployment, role/account change, provider refresh or cloud write occurred.
Browser receipts do not compare live release identities before/after recovery;
therefore identical live dataset/model/publication version is not newly certified.
Do not infer it from successful reloading or the isolated source-pin test.

## Next action and owner

Release/data operator supplies the approved isolated frontend/gateway/data target,
current/prior artifact digests, backup/source/model identities, switch/reapply and
restore commands, execution scope and recovery trigger. Use the existing
`outputs/final_qa_focus_paths_20261031/ROLLBACK_INTAKE.md` rather than inventing IDs.
QA then captures before/failure/recovery/rollback/reapply/restore identity and
behavior. Step 6 can consolidate these findings; reviewer acceptance and missing
Step 3/4/5 gates remain open. No objective-score or business/publication approval
change is implied.
