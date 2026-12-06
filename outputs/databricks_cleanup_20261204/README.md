# Databricks cleanup — 4 December 2026 (decision 073)

Reorganized the Databricks workspace, archived unused warehouse objects, labelled every schema and moved the
prescriptive unit-cost reference from gateway code into Gold. Decision: [073](../../docs/DECISIONS.md).

## 1. Warehouse objects archived and dropped

43 objects nothing uses: 37 tables (old `sales_restart_*` and `external_restart_*` pipeline in `medshield_gold`,
`medshield_audit`, `medshield_bronze`, `medshield_silver`, plus two September yearly marts) and 6 views (old
`vw_dashboard_*` and `vw_external_mapping_availability_candidate`).

How "unused" was decided:

1. No reference in gateway source or config, in the active Job code, or in a view that is itself in use.
2. No data write since late October (Delta history shows only VACUUM and one Catalog Explorer comment).
3. Not on a configured rollback path (`*_source_20261022` stays: `DATABRICKS_DESCRIPTIVE_SCHEMA` points there).
4. Not named by any of 1,272 distinct queries the gateway (`node`, 1,097) or offline Python jobs (175) ran in the last
   30 days ([explain_replay_summary.json](explain_replay_summary.json)). The access log also caught one object the
   code search had missed — `release_5df98130b9ec13ef_gold_itemized_v0`, read 2,465 times by the gateway — so it was
   kept, together with every other active-release table.

Each table was deep-cloned at its exact Delta version into `workspace.medshield_archive.<schema>__<table>`; the row
count of the clone matched the source for all 37. View bodies are stored in `medshield_archive.archive_manifest`.
Only then were the originals dropped (09:31 UTC). [archive_manifest.tsv](archive_manifest.tsv) lists every object.

Checks after the drop:

| Check | Before | After |
|---|---|---|
| `EXPLAIN` of the 1,272 recent queries | 1,243 pass, 29 fail (28 unbound parameters, 1 parse) | same 1,243 pass, same 29 |
| Queries that pass before and fail after | — | **0** |
| Gateway queries in the 24 hours before | 7,183 finished, 0 failed | — |

Restore one object: `CREATE TABLE workspace.<schema>.<table> DEEP CLONE workspace.medshield_archive.<schema>__<table>`.

## 2. Workspace reorganized

`/Workspace/medshield/` now holds only:

| Folder | Contents |
|---|---|
| `01_sales_intake/` | `01_stage_bronze`, `02_stage_silver`, `03_stage_gold`, `04_promote_release` |
| `02_warehouse_build/` | `01_seed_warehouse`, `02_build_marts` |
| `03_warehouse_refresh/` | `01_classify_itemized_v2`, `02_reference_area`, `03_reference_catalog`, `04_product_marts`, `05_dq_followups`, `06_data_quality`, `sql/`, `data/` |
| `lib/` | `warehouse_pipeline.py`, `warehouse_runners.py`, `controlled_sales_intake.py`, `original_source_20261026/silver_parser_20261026.py` |
| `90_source_files/` | `sales_csv/`, `reference_csv/`, `doh/`, `pagasa/` (raw inputs; Jobs read the Unity Catalog volume instead) |
| `99_archive/` | `2026-09_external_restart/`, `2026-09_sales_restart_scripts/`, `2026-09_lakeview_dashboard/`, `2026-10_*`, `2026-11_*` |

- 241 files were moved inside Databricks (`shutil.move` from a temporary serverless notebook) with a size check on
  each; 32 notebooks were exported and re-imported, checked by exporting again, and only then deleted at the old path.
  The old empty folders and the temporary `_ops` tools were removed.
- Only the `/Workspace/...` strings in 10 active notebooks changed (`sys.path` → `lib/`, refresh inputs →
  `03_warehouse_refresh/`). Every other notebook and file is byte-identical.
- The five Jobs keep their IDs; each task points at its new notebook ([job_paths.tsv](job_paths.tsv)).
- A read-only check run on Databricks found all 11 referenced paths, imported the three shared modules from `lib/`,
  resolved the parser from `lib/original_source_20261026/` and loaded its 38 rule sets.
- [move_map.tsv](move_map.tsv) lists all 273 old → new paths.

The local `databricks_updated_2/medshield_project/` now uses the same folders for the deployed files (`git mv`), and the
local notebooks are identical to the deployed ones. Tests, the deploy and preflight scripts, Job templates and
current runbooks were updated.

## 3. Labels

Every MedShield schema has a role comment (LIVE, ROLLBACK, FROZEN LINEAGE, EVIDENCE, archive). Table comments or
properties were deliberately not added: each one creates a new Delta version, and pinned readers (for example the
family mapping check in `baselinePlan.ts`) require version 0. [table_roles.tsv](table_roles.tsv) records each
remaining table's observed use: `read_by_node_30d` (gateway or TypeScript loaders), `read_by_python_30d`,
`job_output`, `rollback_release`, `frozen_lineage`.

`medshield_bronze` has no tables left but keeps the `raw_files` volume (raw batches behind the archived pipeline), so the
schema stays.

## 4. Unit-cost reference served from Gold

`workspace.medshield_warehouse.reference_prescriptive_unit_cost_v1` holds the exact text of
`outputs/prescriptive_unit_cost_reference_20261117/family_unit_cost_reference.json` (one row, Delta version 0;
`sha2(payload_json, 256)` computed in Databricks equals the pinned `49a71278…160fd`). The embedded constants matched it
exactly (65 families, 100 products). With the gateway reading Gold, the live prescriptive policy for 7, 14 and 30 days
is identical to the previous build apart from two new provenance fields (`as_of_period`, `source_table`).

## Verification

| Check | Result |
|---|---|
| Backend `node --import tsx --test tests/*.test.ts` | 843 / 843 pass |
| `databricks_updated_2/medshield_project` Python suite | 315 tests OK (9 skipped) |
| Backend `npx tsc --noEmit` | clean |
| Live readers | prescriptive policy read live from Gold; 45 families, all with unit references |

Not done: a full re-run of the warehouse Jobs (they would rewrite release tables). The read-only check run covers the
moved paths and imports.
