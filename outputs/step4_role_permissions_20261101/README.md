# Step 4 role permissions — 1 November 2026

**Result: Admin scope verified; complete real-role acceptance remains open.**
Adrian confirms only one legitimately provisioned Admin account exists. No role
was changed, and no user was provisioned, disabled or unlinked to manufacture
coverage. Review mode is agent self-review, not independent reviewer acceptance.

## Ownership, plan and acceptance

Primary: QA Engineer. Scope: permission tests, verification receipts, canonical
status and project memory. Apply `.skills/testing-standards.md` for boundary
coverage and fixture/live separation; `.skills/security-standards.md` for least
privilege, safe negative requests and secret-free receipts; frontend guidance
for UI permission states. Reuse computer-use guidance for the supported browser.
Coding/technology-stack guidance informs the small test additions.

Plan: inspect running tasks and current changes; establish expected route
permissions; exercise existing Admin and safe denied requests; strengthen isolated
expiry coverage; review results and preserve open acceptance gates.
No schema, source/model, publication, provider, production deployment or business
acceptance change is in scope. Normal authorized login creates temporary sessions;
tokens and credentials are neither printed nor persisted in these receipts.

## Actual execution

| Acceptance check | Result | Actual evidence |
|---|---|---|
| Existing Admin authenticates normally and gateway resolves Admin | PASS | `live-api.json`: login and `/api/auth/me` 200; refreshable session returned; no server-key impersonation |
| Admin permitted gateway reads | PASS | Audit, Databricks status, external status and financial dashboard all 200; bodies discarded |
| Direct browser upload stays disabled for Admin | PASS | POST empty body returns 409 `DATABRICKS_INGESTION_REQUIRED`; no file uploaded |
| Incomplete Planning is rejected | PASS | Empty solve returns 400 `INVALID_DATABRICKS_QUERY`; no invented operating facts |
| Anonymous/invalid token cannot enter protected gateway paths | PASS | Nine routes × two actors return 401, including current ingestion configuration/template paths |
| Anonymous frontend entry redirects to login | PASS, HTTP layer | `/` and `/itemized-preview` return login redirects without cookies; not a signed-out browser walkthrough |
| Existing Admin UI entry to nine dashboard pages | PASS, bounded scope | `live-ui.json`: each expected page becomes active, Admin remains shown, source ready, no visible permission-denied alert; not all panel/filter/export workflows |
| Admin-eligible options and provider control | PASS, visibility/state only | Three financial scopes visible; NASA POWER selection enables refresh; no refresh executed, PAGASA restored |
| Direct upload unavailable in Data Source UI | PASS | `admin-data-source.png`; source page explains controlled pipeline and direct-upload restriction |
| Role/session enforcement using synthetic identity dependencies | PASS, isolated | 38 Node tests, no failures/skips; `fixture-role-matrix.json` retains actual Express HTTP observations separately |
| Expired-session behavior | PASS, isolated only | Provider `JWT expired` 401 is rejected by gateway without downstream side effects; ordinary/remembered local development sessions fail exactly at expiry under a test-process clock |
| Actual expired Supabase session in UI/API | NOT VERIFIED | No actually expired legitimate session exercised; invalid tokens and simulated provider expiry are not equivalent evidence |
| Real Manager/Viewer permissions, forbidden UI/API actions | NOT VERIFIED | Those legitimately provisioned accounts do not exist; synthetic matrix cannot close this gate |
| Real unlinked/inactive/reset identity and direct RLS | NOT VERIFIED | No such safe test identity supplied; the only Admin was not altered |

Final live receipt contains **28 passing observations**. The synthetic matrix
also exercises analyst and metadata-admin claims without elevating linked roles,
unlinked/inactive/reset states, identity outages/recovery and privilege denials.
Its allowed source503 and validation400 are boundary-entry evidence, not successful
business operation, refresh or data retrieval. No real audit write, provider
refresh, ingestion submission, reset, logout or source/model pointer switch ran.

## Reproduction and identity

From repository root (normal existing gateway/frontend must already be available):

```powershell
node outputs/step4_role_permissions_20261101/verify-live.cjs
```

The script uses the repository's existing E2E account convention or the existing
`MEDSHIELD_E2E_USERNAME`/`MEDSHIELD_E2E_PASSWORD` environment overrides. Do not put
credentials in shell arguments or evidence. It emits only sanitized receipts.

From `backend/`:

```powershell
$env:MEDSHIELD_ROLE_MATRIX_RECEIPT = '../outputs/step4_role_permissions_20261101/fixture-role-matrix.json'
node --import tsx --test --test-concurrency=1 tests/role-matrix.test.ts tests/supabase-identity.test.ts tests/auth-configuration.test.ts tests/step4-session-expiry.test.ts
```

`source-identity.json` records HEAD, dirty paths and SHA-256 file identities captured
after checks. `permission-tests.patch` preserves the tracked test changes; the
new expiry test and live runner remain beside/in the repository. Existing dirty
ingestion/frontend/docs work is preserved. These are local working-tree checks,
not deployed-release or hosted-CI certification.

## Failed attempts and limits

- Initial port inspection did not reveal listeners. Duplicate `npm run dev`
  attempts reported backend EADDRINUSE and an existing Next dev server. The
  additional backend watcher was stopped; duplicate frontend exited. Existing
  project services were left running and successful HTTP probes established access.
  No production build ran.
- First Weather navigation timed out after eight successful routes. A fresh AX
  observation and direct observed-control retry reached Weather successfully.
- Scoped permission-test whitespace checks pass. Repository-wide `git diff --check`
  reports existing CRLF/trailing-whitespace changes in concurrent server/docs/UI
  edits; these were not silently reformatted as part of permission QA.
- No screen-reader claim, full Step 3 closure, role provisioning, hosted recovery,
  objective-score increase, deployment or business approval is inferred.

## Remaining owner actions

1. Identity owner: legitimately provision separate least-privilege Manager/Viewer
   and safe unlinked/session test identities if full multi-role acceptance is
   required. Do not demote the only Admin. QA then exercises real UI and API
   allowed/denied actions and actual session lifecycle.
2. Reviewer: if the supported use case is deliberately Admin-only, explicitly
   decide whether to defer the other-role gate. Deferral is not a pass and does
   not remove existing backend protections.
3. Release/data operator and QA: Step 5 still requires its approved isolated
   recovery target, release bindings and restore procedure. Step 6 may consolidate
   evidence but cannot close missing Step 4/5 acceptance.
