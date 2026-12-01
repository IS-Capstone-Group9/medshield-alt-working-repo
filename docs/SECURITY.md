# Security

## Dependency remediation — 19 November 2026

The [QA remediation packet](../outputs/qa_remediation_20261119_dab64545/README.md) records the compatible lockfile updates: gateway `body-parser` 1.20.8 → 1.20.9 and frontend TypeScript ESLint 8.71.2 → 8.73.0 with nested `minimatch` 11.0.9. Both full `npm audit --json` receipts report zero vulnerabilities, with no audit suppression, dependency overrides or forced major-version change. The earlier high-severity `picomatch` advisory was withdrawn upstream on 18 November; that change is not a local package security fix. The retained advisory receipt distinguishes it from the installed parser/minimatch fixes.

The local gateway was reloaded through its existing dev watcher without changing source bytes; a new child process passes health and anonymous-denial probes. Isolated real-gateway tests cover gzip/deflate auth denial, invalid streams and trailing bytes without losing health. These local checks do not constitute hosted rollout, every possible vulnerability assessment, fresh signed-in Gold/real-role verification or publication approval. The dated 18 November failed audits remain historical evidence.

## Fresh dependency QA — 18 November 2026

The [local system QA packet](../outputs/system_qa_20261118_b3b8e8ee/README.md) supersedes older clean-audit claims for the currently installed dependency trees. Full `npm audit --json` reports one high-severity production gateway dependency (`body-parser` 1.20.8, [GHSA-27r3-jxmh-p828](https://github.com/advisories/GHSA-27r3-jxmh-p828), affected below 1.20.9), and 15 frontend development-only package entries (9 high/6 moderate; overlapping lint/glob chains). Global `express.json()` precedes authenticated routes. No exploit was sent, no package was changed, and no absence-of-all-vulnerabilities claim follows from the audit.

Backend/Security owns a compatible parser update and body/error/auth regressions; Frontend/DevOps owns compatible development-tool remediation without blindly accepting forced major-version suggestions. Current local anonymous denials and isolated fixture role checks pass, but live signed-in/non-Admin/cloud acceptance was not repeated.

## Explicit Auth recovery and HTTP repair — 17 October 2026

The [T08 implementation and evidence](../outputs/auth_http_remediation_20261017/README.md)
adds an administrator-only recovery CLI with read-only default, exact account/email
preflight, out-of-band ownership attestation, opaque proof reference and stable
operation ID. Fresh temporary credentials enter only through stdin. Remote intent
audit precedes identity writes; conflicts, invalid roles and stale conditional
updates fail closed. Forced reset is set in both stores; completion requires
readback and remote audit. Explicit same-operation resume handles uncertain
cross-service commits without deleting users or rotating passwords again.
Ordinary migration cannot use email matching to bypass this recovered-ownership
path after a completed migration's Auth deletion. [Runbook](SUPABASE_AUTH_MIGRATION.md).

Current isolated and configured checks pass with no existing-account/data changes.
Protected query checks follow authentication/reset denial; blocked CORS returns
generic 403 JSON and missing analytical configuration returns 503 with no fallback.
Operator attestation is not automated identity proof; password replacement is not
proof that every pre-existing access token was revoked. Existing backup/advisor,
tooling, release, model and business acceptance limits remain separate.

## Live operational audit and privilege verification — 17 October 2026

The [live evidence](../outputs/supabase_live_migration_20261017/README.md)
supersedes the earlier deployment gate: the matched PostgreSQL17.6 database has
the missing audit table/checkpoint and service-only atomic append RPC, retired
analytical browser/PUBLIC grants,21 private invoker views and explicit server
USAGE/SELECT. Current affected effective checks show zero privilege failures;
exactly43 historical public-layout expectations have explicit retired-baseline
dispositions rather than a blanket waiver. Existing own-profile access survives.

Actual Auth/PostgREST/gateway verification passes39 checks: linked login,
anonymous/authenticated denials, direct audit-insert denial for all API roles,
UTF-8 hash consistency, replay rejection/idempotence, concurrent serialization
and committed remote readback. Four synthetic verification events remain; the
gateway returns Supabase storage with nondegraded reads. Hash/checkpoint agreement
does not prevent privileged history rewrite. Full role-matrix/recovery/load tests
are outside this rollout; public future defaults remain inventoried and unapproved.

The security advisor still reports the pre-existing
[disabled leaked-password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).
Performance also retains a pre-existing
[duplicate weather index](https://supabase.com/docs/guides/database/database-linter?lint=0009_duplicate_index).
RLS-without-policy INFO rows are intentional for service-only relations; adding
browser policies to silence them would violate the boundary. A private schema/ACL
snapshot was retained; full independent backup/restore remains unverified.

## Legacy analytical permissions — 16 October 2026

[Migration017](../supabase/migrations/017_retire_legacy_analytical_browser_access.sql)
closes the declared older/custom-grant browser paths for obsolete Supabase
analytics, including column ACLs and owner-based public views. It preserves
identity self-profile and service-only cache/audit operations. The guarded 011
revocations also allow clean bootstrap without optional legacy functions.
The [T06 native evidence](../outputs/database_remediation_20261016/README.md)
passes fresh/upgrade permission and audit regressions; no remote migration was
applied. Connected endpoint denial/404 is not proof of deployed effective ACLs.
Owner-run [read-only verification](../supabase/verification/legacy_analytical_access.sql),
custom dependency/role/default-grant review and actual PostgREST audit readback
remain deployment gates. Global defaults and unrelated public objects are
intentionally unchanged.

## Dependency remediation — 16 October 2026

The [version-bound T05 record](../outputs/dependency_remediation_20261016/README.md)
retains current full/production audit receipts, primary advisories, package
decisions and actual auth/source/export regressions. Both package production
audits and the backend full audit report zero vulnerabilities. Frontend full
audit still reports one unpatched braces advisory through five development
lint-chain entries. Upstream ESLint10 peer constraints also retain EOL ESLint9.
These findings are recorded without audit suppression or peer bypass; the full
tooling gate remains open. This evidence does not certify Docker deployment,
every possible vulnerability, all roles or wider release acceptance.

MedShield should be treated as a SaaS-style decision-support system. Even during capstone/demo use, sales, product, inventory, and regional planning data should not be exposed through anonymous backend routes.

## Current Controls

Optional controlled intake (1 November 2026): Admin/Analyst routes under
`/api/sales/ingestions` validate bounded UTF-8 CSV, audit intent before remote
writes, preserve private immutable source evidence, and enforce owner/Admin
readback. Reports require candidate/source identity and SHA256/byte checks;
provider details are sanitized. Server-only configuration defaults disabled.
Private volume/Job/schema ACLs and real role/cloud recovery still require
deployment evidence. This is single-organization access, not a new tenant-isolation
control; candidates cannot publish or replace a serving period. See
[controlled intake](CONTROLLED_SALES_INTAKE.md).

Read-only correction review additionally requires two same-owner candidate
manifests, matching reference/policy, verified source bytes and reconciled report
totals. Output contains aggregate controls and hashes only. The route has a4KiB
JSON limit and10 reviews/15min; it does not write a provider, release approval or
persisted attestation. Source completeness remains an explicitly unverified
operator assertion. Browser downloads reject unknown/raw fields and mismatched
financial/monthly controls. Real cloud/role acceptance remains separate.

The offline `backend/scripts/verify-intake-correction.ts` command bounds saved JSON
reads and validates nested fields,exact proposal controls and canonical SHA256.
It does not load credentials,call providers,write acceptance or change its input.
Pass is explicitly local integrity only;self-consistent rehashing cannot establish
authentic source identity/completeness or approval. Retain fresh authenticated
source/run/Delta and actual decision evidence separately. See the
[handoff instructions](CONTROLLED_SALES_INTAKE.md#verify-a-saved-correction-handoff).

Authenticated correction revalidation accepts at most2MiB saved-review JSON and
10 requests/15min. It verifies integrity before reading private provider evidence,
then recalculates using both current candidates and compares the plan hash.
Owner/Admin access and same-source-account rules remain mandatory. Saved data
never supplies a failed-source fallback; reads explicitly use no-store. No provider,
release or acceptance write occurs. A matching response verifies only candidate
source/controls during that request; completeness and serving-release/approval
flags stay false. Browser state/receipt/downloads clear when inputs/source fail
or change. The receipt is editable and is not a signed durable attestation.

| Area | Control |
|---|---|
| Login | Frontend uses Supabase Auth email/password when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are configured. The gateway requires Supabase Auth by default and fails startup if its URL/key are incomplete. Local demo auth requires explicit `USE_SUPABASE=false` outside production. |
| Session | Supabase Auth manages the browser session for the production path. The gateway validates tokens through its selected authentication mode only; Supabase mode never accepts local-session tokens. |
| Route protection | The Next.js proxy redirects unauthenticated users away from protected app routes when Supabase Auth is configured. |
| Reload behavior | Supabase sessions are restored through the Supabase client. Local fallback mode restores the gateway token through `/api/auth/me`. |
| Logout | Supabase logout clears the Supabase browser session. Local fallback mode calls `/api/auth/logout` and clears browser token storage. |
| Dashboard APIs | Analytics and model endpoints require `Authorization: Bearer <token>` and the gateway validates Supabase Auth tokens before serving data. |
| Identity outages | Token/account GETs have bounded retries and five-second attempt timeouts. Exhaustion returns `503 AUTHENTICATION_UNAVAILABLE`, without accepting local tokens, stale roles or fallback analytical data. Invalid sessions are denied immediately. Password and other writes are not replayed. See [API](API.md#authentication). |
| Dashboard audit | The dashboard records local browser audit entries for navigation, theme changes, filters, uploads, help, dataset refreshes, and logout. |
| Gateway audit | Audit writes acknowledge success after the Supabase atomic append RPC commits or a local file append is flushed. Exhausted persistence returns `503 AUDIT_PERSISTENCE_FAILED`. Privileged audit reads merge remote and local fallback records. |
| Password storage | Local fallback accounts use salted scrypt password hashes. |
| External data | DOH, PAGASA, and weather API keys must stay server-side or in ETL jobs, never in frontend code. |
| Sales ingestion | Direct dashboard uploads are disabled: authenticated `POST /api/sales/upload` returns `409 DATABRICKS_INGESTION_REQUIRED`. Files enter the controlled Databricks pipeline, with source preservation, validation, candidate review and release gates. See [API](API.md) and the [pipeline guide](../databricks_updated/README.md). |
| Databricks access | Host, SQL warehouse ID, and token are used only by the TypeScript backend. |
| Supabase server operations | `SUPABASE_SECRET_KEY` or the legacy service-role key is used only by the backend for identity/audit/administrative paths. |

## Local Development

Use `USE_SUPABASE=false` when Supabase credentials are not configured. To test Supabase Auth locally, configure the public Next.js variables and server-side Supabase variables with the same `medshield` project, then set `USE_SUPABASE=true`.

Default local admin account:

| Field | Value |
|---|---|
| Username | `admin` |
| Email | `admin@medshield.local` |
| Password | `medshield2025` |

Local demo accounts and sessions cannot be provisioned, issued, or verified when `NODE_ENV=production` or Supabase authentication mode is selected. Production must set `NODE_ENV=production`, keep Supabase enabled, and configure `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Missing configuration fails startup, including when `USE_SUPABASE=true`; disabling Supabase in production also fails startup. The server secret remains necessary for account migration and privileged audit operations.

## Durable audit contract

Apply [016_durable_audit_chain.sql](../supabase/migrations/016_durable_audit_chain.sql) after migration 015 through the normal reviewed migration process. The migration adds the gateway's audit columns and `medshield_identity.append_audit_log(uuid, text)`. The gateway invokes that RPC with a backend-only server key. Its durable checkpoint row is locked inside the database transaction so sequential and concurrent gateway processes share the same predecessor; an event UUID makes a repeated RPC submission idempotent. Only `service_role` can execute the RPC or select audit rows. Direct API-role inserts, updates, and deletes are revoked. Existing events remain readable as legacy evidence and are not retroactively described as verified chain entries.

Each new entry stores its exact UTF-8 JSON payload and the SHA-256 digest of `previous_hash + ':' + hash_payload`, including username, action, detail, IP address, user agent, timestamp, and event UUID. [PostgreSQL's binary hashing functions](https://www.postgresql.org/docs/16/functions-binarystring.html) compute the same bytes as the gateway. Hash chaining supports integrity verification; a privileged operator can rewrite a chain and its checkpoint. Accordingly, `tamper_evident` is false. Independent retained checkpoints and an immutable external sink are required before making a stronger tamper-evidence claim.

During a remote audit failure, `backend/data/local_audit_logs.jsonl` is an explicit audit-only fallback. The gateway creates its parent directory, serializes writes to the same path within one gateway process, validates the current local chain before appending, and flushes the file before success. The fallback requires a persistent writable disk and a single gateway process per log file; deployments with multiple gateway processes must give each process its own persistent fallback volume/path. The local chain is separate from `remote-v1` and is retained across gateway restarts. A malformed store or exhausted remote/local writes fails visibly.

`POST /api/audit` returns `storage` and `event_id` on durable success. `GET /api/audit` keeps its array contract, tags each record with `storage_source`, merges recent local and remote records, and deduplicates a remote event whose response was lost and also reached fallback. When the remote read fails and local records are returned, `X-MedShield-Audit-Read-Degraded: true` identifies the partial view. A failed local read returns `503` rather than concealing fallback evidence. Remote failure with no available local events also returns `503`. Local files are retained; this change does not automatically replay them to Supabase or remove them.

Gateway unit tests cover selected authentication mode, production configuration denial, concurrent local audit writes, restart continuity, payload corruption, exhausted persistence, fallback visibility, and lost-receipt deduplication. The migration still needs execution against a disposable or reviewed Supabase-compatible PostgreSQL instance to verify SQL execution, role denial, distributed concurrency, and PostgREST readback. Docker was unavailable during the local 5 October 2026 remediation checks; no migration was applied to the live project.

## Client reference data and acceptance evidence

Sales by Area serves aggregated warehouse evidence. The dashboard package excludes the client reference directory. Run `npm run check:public-assets` after building the frontend.

The gateway prefixes client telemetry action types and signs survey events over the event ID, username, timestamp, and validated response. Admin/manager summaries validate the signature and response schema. Historical responses without a signature verifiable under the dedicated key remain in the audit store and are excluded from the score. Configure `MEDSHIELD_SURVEY_SIGNING_KEY` with at least 32 bytes of independently generated secret material and keep it stable across gateway instances and redeployments. Survey submission and summary return `503` without the dedicated key.

## Detailed sales access and authenticator verification

- Viewers can use aggregate analytics. Managers, analysts and administrators can read the itemized routes. Summary requests without a text search remain aggregate. Searching the ledger, including by delivery receipt, requires a records role.
- Managers and administrators can export the financial ledger and itemized preview CSV after verifying an authenticator in **Settings → Account**. Supabase sessions also need verified MFA to read audit logs and survey summaries or start an administrator yearly sync. The gateway requires `aal2` from the validated Supabase bearer token. Allowed roles with a password-only session receive `403 MFA_REQUIRED`. Explicit local demo authentication uses its local role checks.
- Both sales export routes commit a server-side `SALES_RECORDS_EXPORT` audit event before releasing a CSV. The event identifies the requester and output filename. Failed persistence returns `503 AUDIT_PERSISTENCE_FAILED` without sending the file.
- Before external access, enroll named privileged users, establish recovery ownership, and verify allowed and denied actions with staging accounts. Account provisioning and role changes use the operator workflows and should run from MFA-protected provider accounts. The forced initial password change remains available for onboarding.
- The production frontend sends a report-only Content Security Policy. Inspect policy violations in the browser during the hosted rehearsal. The runtime still compiles its dashboard script in the browser. Migrate that code and the inline handlers and verify framework-generated scripts before enforcing the policy.

## Production Requirements

Before real SaaS deployment:

1. Enforce Supabase row-level security by tenant, role, and organization.
2. Persist uploads to private storage and staging tables, not public frontend files.
3. Validate file type, size, row counts, required columns, and malformed values on upload.
4. Persist audit logs server-side for login, logout, upload, model run, and recommendation publish events.
5. Keep external API keys in environment variables or secret storage only.
6. Allowlist weather provider hosts, record provenance, and retain last-known-good data on provider failure.
7. Rotate any Supabase service-role key that has been pasted into chat, screenshots, issue trackers, or shared terminals.
