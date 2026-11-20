# Version-0 retention recovery — 2 November 2026

**Resolved:** the original itemized Gold version-0 read and all nine checked live gateway readers pass after a metadata-only retention repair. Backend Engineer accountable; database/security/QA/documentation responsibilities performed sequentially. Review mode: self-review, actual live provider checks and focused isolated regressions.

## Cause and exact change

The [read-only inspection](inspection.json) showed:

- Receipt and contract tables had only version 0 and read successfully.
- Itemized version 0 was created on 26 October. Subsequent versions 1 and 2 were `SET TBLPROPERTIES` and `COMPUTE STATS`; no analytical data/schema write occurred.
- The itemized historical read alone failed with `DELTA_UNSUPPORTED_TIME_TRAVEL_BEYOND_DELETED_FILE_RETENTION_DURATION` under the default 168-hour window. Both retention settings were absent as explicit table properties.

The [sealed maintenance plan](maintenance-plan.json) sets **both log and deleted-file retention to 365 days on the itemized table only**. Actual execution added version **3**, operation `SET TBLPROPERTIES`. The application still reads analytical data **VERSION AS OF 0**. It does not switch to latest, change data, reingest, restore, clone, vacuum, reclassify, refit or publish anything. Receipt/contract tables and application runtime files were untouched.

Databricks documents the retention-window restriction and the need to retain both logs and data files. Retention is not a long-term backup; increasing it can increase storage use. [Official table-history guidance](https://docs.databricks.com/aws/en/tables/history#configure-data-retention-for-time-travel-queries).

## Guarded execution and evidence

The [maintenance CLI](../../backend/scripts/repair-original-snapshot-retention.ts) allows only the exact bound itemized table, dataset, version and property SQL. Preparation checks a complete bounded history of metadata-only commits, then validates current receipt/hash/key/financial controls before permitting maintenance. Its temporary unversioned executor is maintenance-only; it is never used by dashboard requests. Application readers continue to fail closed on unavailable/mismatched sources.

`apply` requires the prepared history/properties to match, performs one allowlisted statement, reads properties/history back and runs the normal pinned source validator. A matching retry skips the write and still validates version 0. Source mismatch, incomplete history, altered plan, data/schema write or wrong table/SQL is rejected. Execution is not a transaction across remote DDL and readback: if verification fails after a write, inspect current history and receipts before retrying. The saved before-state is the recovery reference; do not automatically reduce retention, as that would reintroduce the outage. Prior explicit properties were absent. Any rollback requires separately reviewed metadata maintenance and repeat source verification.

From `backend/`:

```powershell
node --import tsx scripts/repair-original-snapshot-retention.ts prepare ../outputs/snapshot_retention_20261102/maintenance-plan.json
node --import tsx scripts/repair-original-snapshot-retention.ts apply ../outputs/snapshot_retention_20261102/maintenance-plan.json
```

Preparation creates its file exclusively; use a fresh path for a new plan. The above plan already exists and was applied. For an idempotent verification, repeat only its `apply` command. [Applied result](apply.log) has `changed:true`; [identical retry](idempotent-retry.log) has `changed:false`, with table version still 3. Separate timestamped verified JSON receipts retain each result. The exact SQL is also retained in the [current Databricks maintenance folder](../../databricks_updated_2/medshield_project/maintenance/original_itemized_snapshot_retention.sql).

## Actual verification

| Acceptance | Observed result |
|---|---|
| A1: isolate failed pin | Only itemized version 0 failed; complete history and properties inspected. |
| A2: preserve identity | Dataset `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`, receipt SHA256 `d69414d3bb72c706bba30f24489074e4677f403277e18c64bb8d2e643b0012dd`, source-key SHA256 `da74cc50c67e22fd33928f5ca3faaebc3e21a6e1b76f7f169829bf6515d8c580` unchanged; analytical source version remains 0. |
| A3: live source controls and consumers | [Live verification](live-verification.json) passes sales status, contract source, combined financial conservation, company tournament, ABC, regional sales, regional forecast, unit research and original STL. Sales covers 40,171 retained rows through 30 September 2026. Normal validators reconcile 39,286 eligible net records and ₱638,015,351.53 eligible net sales to the bound receipt. |
| A4: guarded/idempotent maintenance | Three new plan/history/tamper tests pass; actual retry performs zero additional writes. |
| A5: regression/reproducibility | [28 focused tests](regressions.log) pass, zero failures/skips; [script/source typecheck](types.log) passes. Source/evidence hashes and scoped link/diff checks are recorded separately. |

Commands: root `node --import ./backend/node_modules/tsx/dist/loader.mjs outputs/snapshot_retention_20261102/inspect.cjs` (read-only); root same loader with `verify-live.cjs` (read-only). From backend, `node --import tsx --test tests/snapshot-retention-plan.test.ts tests/itemizedPreview.test.ts tests/originalItemizedSource.test.ts tests/contractReview.test.ts tests/financialScope.test.ts`, then `node node_modules/typescript/bin/tsc -p tsconfig.scripts.json --noEmit`. Existing environment is loaded server-side without emitting credentials or raw source records.

## Follow-up and limits

Data operator owns a retention review by **26 September 2027**, before the 26 October 2026 version-0 commit reaches 335 days. Decide a governed preservation/successor-release policy before the 365-day horizon; it is not extended indefinitely by this metadata commit. No automation was created. New immutable snapshot tables should declare the required log/data retention at creation, with compatible history validation and source contracts. Do not update historical pipeline manifests solely to claim the old tables were originally created with these properties.

This resolves the actual live SQL source outage. It is not a signed-in browser/native-export walkthrough, complete release, source-completeness approval, model activation or business/academic acceptance. Those distinct gates remain. No shared service was started/stopped, application build run, source record captured or paper changed.

Skills applied: backend standards for narrow maintenance/reader reuse; database standards for explicit source/version/history and metadata-only change; security standards for allowlisting, plan integrity and secret-free evidence; coding/testing/technology-stack for focused tests and gateway boundary; documentation standards for current status and reproducible handoff. Current worker operating model and execution contract govern ownership/evidence. Prior dirty changes were preserved; the new CLI, tests, SQL and evidence plus small canonical documentation updates comprise this task.
