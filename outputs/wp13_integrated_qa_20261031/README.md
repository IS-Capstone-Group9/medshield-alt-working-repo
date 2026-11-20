# Sales/external role, recovery and rollback QA — 31 October 2026

**Scoped automated QA passed; native/all-role/deployment acceptance remains open.**

Accountable role: QA Engineer. Supporting frontend repair performed sequentially
by the same agent under the user's continuation instruction. Review: self-review;
no separate worker or human acceptance. The work continues the prior regional
PHP integration rather than rerunning its dated numerical study or claiming the
whole sales/external programme complete.

## Acceptance and ordered plan

1. Extend the existing actual-gateway role matrix to the newly integrated regional,
   Decision Board, company/ABC/regional PHP research and dated planning routes.
   Denied sessions must stop before external side effects. Permitted linked roles
   must reach explicit source failure or input validation, without substitute data.
2. Rehearse additive regional route baseline → upgrade → rollback → reapply in a
   secret-free scratch copy. Existing protected routes must retain their behavior;
   current and baseline server bytes must be restored exactly, with zero external
   calls. Running user services, source facts and immutable candidates stay untouched.
3. Check Planning scope, drafts and capacity handlers, then native draft/download/
   responsive behavior where browser access is available. Repair discovered UI
   defects with a portable actual-renderer regression.
4. Record exact checks, limitations, canonical status and project memory. Keep
   technical, native, hosted/cloud rollback, publication and human acceptance separate.

## Delivered change

Native Admin inspection found a reproducible Planning scope inconsistency:
when the requested Quezon territory was absent from refreshed source choices,
`setPlanningData` replaced the dropdown options and then assigned a value that
was no longer present. The selector appeared blank while the summary still
named Quezon. Manually choosing All recovered an available five-product shortlist.

`frontend/services/api/prescriptive-planning-runtime.ts` now adds a selected,
disabled `Quezon — unavailable in current source` option when the requested
territory is no longer offered. It preserves the explicit source scope; it does
not silently switch to All, fabricate products or infer quantity units. The user
can choose All manually. `frontend/e2e/planning-scope-recovery.cjs` executes the
actual compiled renderer with four portable synthetic contract cases: absent
requested scope, all scope, available requested scope and absent scope alongside
other choices. The selected value/disabled label/summary agree; empty results,
calculation/export disabling and acknowledgment clearing remain intact.

Changed test paths:

- `backend/tests/role-matrix.test.ts`: eight research routes and two dated planning
  routes added to denied-session coverage; admin/manager/analyst/viewer and
  metadata-admin-claim viewer reach allowed validation/source-failure boundaries.
- `backend/tests/regionalCodeRollback.test.ts`: actual four-phase Express gateway
  rehearsal in a newly created bounded temporary copy. It removes exactly the
  additive regional route/import, preserving other current source bytes. A local
  node_modules junction is explicitly unlinked before guarded scratch cleanup.
  Network fixture forbids real external access. No live service restart, database
  change, warehouse write, auth/account creation or model-pointer update.
- `frontend/e2e/planning-scope-recovery.cjs`: portable actual-renderer regression.
- `frontend/services/api/prescriptive-planning-runtime.ts`: scope repair above.
- Canonical current-state/status/testing/deployment guidance records scope and gates.

## Actual checks

| Check | Actual result | Evidence |
|---|---|---|
| Actual selected-Supabase-mode middleware matrix with synthetic identity service | Pass; 287 HTTP observations, zero unexpected external calls | `role-matrix-final.json` |
| Four-phase actual gateway code rollback/reapply, Admin and viewer | Pass; eight retained allowed observations; unauthenticated requests denied; exact baseline/current hash pairs | `rollback-final.json` |
| Combined Node test execution | 21 tests passed, zero failed/skipped | `final-role-rollback-tests.txt` |
| Scope regression | Four actual compiled renderer cases pass | `checks.json`, portable script |
| Existing Planning/research separation | Five products / 90 blank inputs, no forecast-prefill, replacement/failure clearing pass | `checks.json` |
| Draft validation and round-trip | Eight valid / 87 rejected cases; weighted and legacy fields, blanks versus zero, stale-source rejection and acknowledgment clearing pass | `final-drafts/` |
| Ordinary capacity actual compiled UI/draft/API/CSV | 33 cases pass | `ordinary-capacity/` |
| Dated capacity actual compiled UI/gateway | 58 cases pass | `dated-capacity/` |
| Frontend TypeScript/lint; backend script TypeScript | Pass | `checks.json` |
| Final repaired native territory state, native draft/download/responsive acceptance | **Not verified** after browser availability changed | `browser-access.json` |
| Hosted rollback, live all-role identity/RLS, cloud/source restoration, client/SUS/adviser approval | **Not performed** | Remaining gates below |

The role fixture includes synthetic audit reads and one synthetic logout write;
its `external=0` forbids unexpected real external calls. New research/planning
cohorts assert no audit/auth writes. A permitted 503 proves authorization reached
the source boundary, not successful live Gold retrieval. A permitted 400 proves
input validation, not a solved procurement plan. Synthetic actors are not actual
client identities or approvals. The four-phase rollback is gateway code only,
not frontend native rollback or a hosted image/data/model rollback.

The first new renderer regression failed because its harness omitted the existing
product-chart-label module. The harness now loads the actual dependency; no
production expectation was weakened. `attempts.json` retains that failed attempt.
The initial native wait for a ready dashboard expired during load; a subsequent
DOM inspection confirmed readiness. The repaired unavailable-scope state had not
finished loading when the user interrupted; final native verification is unclaimed.

## Browser and interruption boundary

Fresh browser access during the first continuation was available. An old tab
handle failed; documented troubleshooting and a fresh tab in the same selected
browser recovered access. Actual Admin navigation reproduced the empty selector,
and manually choosing All loaded five real source-ranked products. No invented
operating input was entered and no order was executed.

The user interrupted the turn. After resuming, actual process inspection showed
only the existing migration gateway/Next dev services, and polling confirmed the
prior frontend type/lint command had completed successfully. A fresh browser
inventory call then returned **Local browser use is disabled in Work settings**.
No native bypass or unchanged retries were attempted. Native draft/download,
final repaired-state, device/accessibility and all-role checks remain open.
Prior regional PHP native/download receipts retain their dates and code scope;
they do not validate this new Planning repair. No screenshot of the repaired
unavailable state or fresh native download is claimed.

## Reproduction

From `backend/` (optional receipt environment variables point to a new destination):

```powershell
npx tsx --test --test-concurrency=1 tests/role-matrix.test.ts tests/regionalCodeRollback.test.ts
npx tsc -p tsconfig.scripts.json
```

From repository root:

```powershell
node frontend/e2e/planning-scope-recovery.cjs
node frontend/e2e/planning-research-boundary.cjs
node frontend/e2e/planning-draft-contracts.cjs outputs/new_qa_drafts
node frontend/e2e/planning-draft-roundtrip.cjs outputs/new_qa_drafts
node --import ./backend/node_modules/tsx/dist/loader.mjs frontend/e2e/planning-capacity-contracts.cjs outputs/new_ordinary_capacity_check
node --import ./backend/node_modules/tsx/dist/loader.mjs frontend/e2e/dated-capacity-contracts.cjs outputs/new_dated_capacity_check
```

The scope and role/rollback tests are portable and require no company output
packet. Existing draft/boundary harnesses depend on retained local company/QA
packets and are not claimed newly CI-portable. Full unrelated missing-fixture CI
failures remain engineering's independent follow-up. No Next build ran while
Next dev was active. No commit, push, deployment or live source switch occurred.
Original workspace, chapter edits and originalItemizedSource test were preserved.

## Applied guidance and remaining owners

Current worker/execution/QA guidance and `.skills/testing-standards.md` informed
risk-based acceptance and repeatable production-handler checks. Security/backend
standards informed denied-session/source-failure and no-external-call fixtures;
DevOps standards and deployment guidance informed isolated byte-bound rollback.
Supporting frontend standards/UI rules informed explicit missing-scope state;
coding/technology/testing skills informed the minimal repair and regression.
Documentation standards informed canonical scope/limitations and memory records.
Current prior reads were reused where applicable; no skill grants publication.

QA next: final native repaired-scope, draft/import/download, keyboard/device,
all-role identity and frontend/hosted controlled rollback checks when access is
available. Engineering can independently package missing test fixtures for
reproducible CI. Source/model owners retain real qualified-history/unit/external
contracts and publication gates. Client/researcher/adviser retain attributable
walkthrough/SUS/academic acceptance. Original objective scores stay unchanged.
