# Deployment

## Common transport repair and remaining rollback gates — 31 October 2026

[Runtime continuation](../outputs/final_qa_runtime_20261031/README.md) extends
owned abort/recovery from Planning/regional research to six common runtime request
families, including initial financial dashboard loading. Loopback HTTP and hook
models verify that stale/aborted initial loads cannot mark a shell ready and a
replacement success/failure resolves it. These are source-level local tests;
independent panel/ledger/weather/dated-review transport, browser networking,
warehouse job cancellation and deployed parity are not inferred.

Earlier isolated current/prior/reapply snapshots predate these repairs. Full
final-source frontend/hosted rollback still needs approved origin/target,
identified current/prior artifacts, operator access and recovery, with source/
model/publication parity checked before and after. Only Admin exists. Browser
inventory now refuses local use even after the user reported enabling it; further
native verification cannot proceed. Existing migration dev services remain up;
no concurrent Next build, service restart, account/CORS change, deployment or
publication occurred. Prior scratch-cleanup rejection was not retried.

## Request-lifetime repair does not close release rollback — 31 October 2026

[Continued QA](../outputs/final_qa_continuation_20261031/README.md) now proves
owned Planning/regional transport cancellation in real local HTTP tests and
native departure/remount without stale scenario state. The main source generation
is invalidated on teardown; all request families and Databricks SQL-job cancellation
are not inferred. Actual current source-bound downloads remain unchanged.

Earlier isolated current/prior/reapply snapshots predate these final changes.
Final-source, source-backed frontend rollback and hosted deployment/source/model/
publication parity still require an approved origin/target, identified prior and
current artifacts, operator access and recovery. No account/CORS change or
production host was created to manufacture coverage. Original dev services remain
untouched; no production build/deployment/push occurred. Prior automatic scratch
cleanup rejection was not retried, and those local scratch files remain.

## Frontend rollback continuation and limits — 31 October 2026

[Final-QA packet](../outputs/final_qa_20261031/README.md) identifies current dirty
frontend snapshots and prior HEAD11d05eb7ad001cbc0a4849bc99dae99b30034110.
Separate-cache Next dev starts current → prior → reapply on loopback3101; the
existing Admin session restores, but the gateway rejects the unapproved origin.
Actual probe returns200 for localhost:3000 and403 CORS_ORIGIN_DENIED for3101.
All three frontend phases show explicit analytical unavailability. No allowlist,
account, source/model/policy pointer or approval was changed.

The repaired hook's isolated lifecycle checks cover charts/global exports/styles/
listeners, disposal and late source responses; the prior hook reproduces a chart
leak. Original-origin Admin navigation/downloads are separate evidence. Full
source-backed frontend rollback, pending-network cancellation and deployment/
source/model/publication parity remain unverified. No approved staging target,
current/prior hosted release IDs, operator access or recovery procedure was found
or supplied. Release operator supplies that environment before QA can complete
hosted rehearsal; no production deployment or source switch was created.

Only owned isolated dev processes were stopped. Automatic approval review
rejected scratch/cache/dependency-link/public-config cleanup as blocked by policy;
ignored local scratch remains. No Next production build ran while dev was active.

Final pointer recheck exposed a761–1024px script/CSS drawer mismatch. The script
now matches CSS at1024px, hides closed-drawer focus targets and returns toggle
focus. Native pointer recovery at824px/770px, nine breakpoint regressions and
all27 expected keyboard routes pass after repair. Earlier isolated rollback
snapshots predate this final navigation patch; final-source rollback remains open.

## Local isolated code rollback rehearsal — 31 October 2026

[QA rehearsal](../outputs/wp13_integrated_qa_20261031/README.md) exercises actual
Express gateway baseline, regional-route upgrade, rollback and reapply in a
secret-free temporary copy. Existing protected company research behavior persists;
regional route absence/presence and exact restored server hashes pass for Admin
and viewer fixtures, with no real external calls. The running checkout, Gold
candidate/source/mapping/model pointers and identities are unchanged. This is
local gateway code evidence only: no frontend native rollback, hosted image
rollback, data restoration or production release acceptance is claimed.

## Current position

MedShield supports local Node.js and Docker demonstrations. No production host is approved or configured. AWS is optional and should not delay data acceptance or analytics completion.

## Local Docker deployment

`docker-compose.yml` starts two application containers:

| Service | Port | Purpose |
|---|---:|---|
| `frontend` | 3000 | Next.js dashboard |
| `backend` | 5000 | TypeScript gateway |

Python analytics and product services are not part of the runtime compose stack.
Set `DATABRICKS_DESCRIPTIVE_FACT_VERSION` in the Compose environment to the
candidate verified in [Current state](CURRENT_STATE.md). Compose requires this
explicit pin. Changing the local backend's `.env` does not update a remote host
or Compose's root environment; restart the affected gateway after configuring it.

For the 2026 source batch also forward `DATABRICKS_DESCRIPTIVE_SCHEMA`,
`DATABRICKS_DESCRIPTIVE_DATASET_ID`, `DATABRICKS_DESCRIPTIVE_POLICY_VERSION` and
the independent `DATABRICKS_RESEARCH_FACT_VERSION`. Compose declares these keys;
an isolated profile requires the explicit version/dataset/v8 policy and its
complete publication audit. The [local activation record](../outputs/app_2026_activation_20261024/README.md)
does not deploy containers or update a remote environment. Keep model binding
and rollback separate from descriptive source activation.

```powershell
docker compose build
docker compose up
```

Open `http://localhost:3000`; check the gateway at `http://localhost:5000/api/health`. Valid Supabase/Databricks configuration and a running SQL warehouse are still required for production-style authenticated analytics.

## Release gates

Before deployment:

1. Gold data acceptance and named approvals are complete.
2. Backend/frontend builds and required tests pass.
3. The live Databricks contract and fail-closed behavior pass.
4. Secrets and owners are configured in the target environment.
5. HTTPS, allowed origins, monitoring, backup, rollback, and cost ownership are defined.
6. Candidate/model/scenario limitations remain visible.

## Cloud options

Choose a host only after requirements are clear. A managed frontend plus container backend, a container platform, or a VM can all run the current two-service application. Databricks and Supabase remain managed external dependencies.

## Backup and restore

Follow [the backup/restore runbook](BACKUP_RESTORE.md) for the separate Supabase,
Databricks, application and secure-configuration recovery inventory. The dated
local synthetic rehearsal passes; managed-platform/full-live restore acceptance
and agreed RPO/RTO remain required release evidence.

## Rollback

Retain the prior application image/commit and do not mutate Bronze evidence during an application rollback. If a data release fails, point stable views back to the last accepted publication or leave the dashboard unavailable until the candidate is corrected.

See [SETUP.md](SETUP.md), [SERVICE_MANAGEMENT.md](SERVICE_MANAGEMENT.md), and [DEPLOYMENT_AND_CICD_GUIDE.md](DEPLOYMENT_AND_CICD_GUIDE.md).
