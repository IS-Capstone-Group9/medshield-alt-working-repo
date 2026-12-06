# Supabase cleanup — 4 December 2026 (decision 074)

Goal: Supabase holds only identity, linked roles, the audit chain and planning decisions (`medshield_identity`).
Databricks Gold is the only analytical source. Decision: [074](../../docs/DECISIONS.md).

## Status

| Step | State |
|---|---|
| Retire the last writers (gateway yearly sync, offline Python writer) | Done locally, tested |
| Archive migration and read-only check written | Done, parsed with the PostgreSQL 18 grammar |
| Exposed schemas narrowed to `public, graphql_public, medshield_identity` | Done live (Management API) |
| Planning-decision migration `20261117020000` applied live | Done live |
| Archive migration `20261204120000` applied live | Done live |

Applied on 4 December 2026 through the Supabase Management API with Adrian's personal access token (stored only in the
gitignored `backend/.env`). The previous PostgREST setting is in [postgrest_config_before.json](postgrest_config_before.json).

## What was found (live, read-only, 4 December 2026)

[inventory_before_20261204.tsv](inventory_before_20261204.tsv) lists what the service role sees through the REST API:
57 relations and `refresh_sales_aggregates` in `medshield_common` (7), `medshield_etl` (3), `medshield_sales` (19),
`medshield_external` (7) and `medshield_analytics` (21), plus `public.sync_databricks_yearly_sales_candidate`. It
records row counts and column counts only, with no row contents. The `table`/`view` column reflects whether
PostgREST allows writes, not the true relation kind. The largest relation is `medshield_common.dim_date` (192 rows). The
yearly candidate copy (`medshield_sales.databricks_yearly_sales_candidate`) holds 9 rows.

Nothing reads these objects:

- The gateway, frontend and Databricks Jobs contain no read of any of the five schemas (code search).
- The only writer was `POST /api/integrations/databricks/sync/yearly` (no frontend caller), plus the offline Flask
  pipeline in `services/data_pipeline.py`, which is not in Docker Compose and is never called by the gateway.
- `planning_decisions` and `record_planning_decision` are missing in the live project; `append_audit_log(p_event_id,
  p_payload)`, which the planning migration calls, is present.

## Code changes

- `backend/src/server.ts`: the yearly sync route returns `410 YEARLY_SYNC_RETIRED` for administrators (401/403 for
  others) and writes nothing; its rate limiter and imports are removed.
- Removed `backend/src/databricksYearlySync.ts`, `backend/src/supabaseWarehouse.ts` and the unused
  `syncDatabricksYearlyCandidate` in `frontend/services/api/integrations.service.ts`.
- `services/data_pipeline.py`: `warehouse_write_enabled()` returns `False` (decision 074).
- `backend/tests/role-matrix.test.ts`: admin now expects 410 with no audit or external call.
- `supabase/tests/test_migrations.py` and `test_backup_restore.py`: apply the archive migration (twice, for
  idempotence) and check that legacy schemas are gone, rows are kept, the manifest count matches, public legacy views
  and routines are archived, and no API role can read the archive.

## The migration

`supabase/migrations/20261204120000_archive_legacy_analytical_schemas.sql`, one transaction:

1. Writes `medshield_archive.archive_manifest` with each relation's exact row count and each routine signature.
2. Moves the old `public.vw_*` views and two public routines into `medshield_archive` with a `public__` prefix.
3. Renames each legacy schema to `medshield_archive_<name>`. Rows, indexes, sequences, policies and grants are unchanged.
4. Stops and rolls back if a view, foreign key or routine outside the archive still depends on an archived object.
5. Revokes every privilege of `anon`, `authenticated` and `service_role` on the archive schemas, and labels them.

Restore: `alter schema medshield_archive_<name> rename to medshield_<name>;`, then re-grant as needed.

## Run order (Supabase SQL editor)

1. Run `supabase/verification/legacy_analytical_retirement_check.sql` and keep the output. The `blocker_*` rows
   must be empty.
2. In Project Settings → API → Exposed schemas, remove `medshield_common`, `medshield_etl`, `medshield_sales`,
   `medshield_external` and `medshield_analytics`. Keep `public`, `graphql_public` and `medshield_identity`.
3. Run `supabase/migrations/20261117020000_planning_decisions.sql`.
4. Run `supabase/migrations/20261204120000_archive_legacy_analytical_schemas.sql`.
5. Run the check again: `legacy_object`, `legacy_schema` and `manifest_mismatch` must be empty, `api_access` must show
   0 for every role, and `planning_decisions` must say `present`.

## Live result

| Check | Before ([check_before_20261204.tsv](check_before_20261204.tsv)) | After ([check_after_20261204.tsv](check_after_20261204.tsv)) |
|---|---|---|
| Legacy schemas / relations / routines | 5 / 57 / 1 (+2 in `public`) | 0 / 0 / 0 |
| Blocker rows (views, foreign keys, routines depending on them) | 0 | 0 |
| Archive schemas | — | 6 (`medshield_archive` + 5 renamed), 57 relations, 2 routines, 478 rows |
| Manifest count ≠ live count | — | 0 |
| anon / authenticated / service_role access to archive | — | 0 schemas, 0 relations each |
| `planning_decisions`, `record_planning_decision` | MISSING | present; `service_role` may execute, `anon`/`authenticated` may not |

- Query log (`pg_stat_statements`, since 3 August 2026): no `anon` or `authenticated` query ever touched the five schemas;
  `service_role` statements were one-off audit probes and plain row reads, not a recurring application reader.
- Planning save, run as `service_role` inside a transaction that was rolled back: the decision row and a
  `PLANNING_DECISION_RECORDED` audit entry were written (audit 11 → 12 inside); after rollback, 11 audit rows and 0
  decisions remain.
- REST: the old schemas (and the archive) return `PGRST106` (not exposed); `medshield_identity.accounts` and
  `planning_decisions` return 200; the old yearly RPC returns 404; the local gateway `/api/health` returns 200.

Not yet done: a planning decision saved by a signed-in user through the dashboard.

## Local verification

| Check | Result |
|---|---|
| Backend `npx tsc --noEmit` | clean |
| Backend `node --import tsx --test tests/*.test.ts` | 843 / 843 pass |
| `python -m unittest services.tests.test_data_pipeline` | 18 OK |
| Frontend `tsc` (outside generated `.next/types`) and `eslint` on the changed file | clean |
| Migration, check and planning SQL parsed with libpg_query (PostgreSQL 18 grammar), PL/pgSQL block and 14 dynamic statement shapes | parse |
| Native PostgreSQL fixture harness (`supabase/tests/`) | not run (no local PostgreSQL); the live apply above is the real run |
