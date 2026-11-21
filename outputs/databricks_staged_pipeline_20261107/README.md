# Databricks staged upload pipeline — evidence, 7 November 2026

**Scope:** offline preparation and tests, then a first live provisioning and one synthetic end-to-end run later the same day (see *Live run* below). The earlier HTTP 403 came from the previous SQL-only token; a new token resolved it.

**Checked revision:** branch `medshield/update_05` at `36aa42b` plus the uncommitted diff listed below. `docs/CURRENT_STATE.md` also carries an earlier uncommitted edit that is not part of this work and was not touched.

## Changed paths

New: `databricks_updated_2/medshield_project/{warehouse_pipeline,warehouse_runners,intake_stage_bronze,intake_stage_silver,intake_stage_gold,intake_promote}.py`, `tests/test_warehouse_pipeline.py`, `tests/test_warehouse_runners.py`, `databricks_updated_2/jobs/*.job.json` (templates).
Edited: `controlled_sales_intake.py` (extracted `valid_parameters`, `load_submission`, `envelope_fields`, `merge_layer`; behavior unchanged), `backend/src/salesIngestion.ts` (stage evidence, evidence-missing state), `backend/tests/sales-ingestion.test.ts`, `frontend/services/api/sales-intake-panel.ts` (stage rows), `.env.example`, `docs/{API,DATABASE,DECISIONS,CONTROLLED_SALES_INTAKE}.md`, `databricks_updated_2/README.md`.

## Acceptance results

| # | Criterion | Result | Evidence |
|---|---|---|---|
| A1 | Both CSV layouts normalize to one Silver schema; zero stays zero, blank stays missing, returns stay signed | **Pass (offline)** | `test_warehouse_pipeline`: hand-computed fixtures (net 50 − 10 + 0 = 40.00; template 100 + 100 − 30 + 0 = 170.00) |
| A2 | Bronze/Silver/Gold are separate Job tasks with immutable, hash-chained receipts | **Pass (offline, fake Spark)** / **not verified live** | `test_warehouse_runners`, Job template dependency test |
| A3 | Gateway status returns `stages[]` from verified receipts only; tampered or out-of-order evidence fails closed | **Pass (fixtures)** | `sales-ingestion.test.ts` (51 tests incl. 8 rejection cases) |
| A4 | Identical bytes resolve to the same candidate and tables | **Pass (offline)** | stage rerun test: tables unchanged; gateway retry tests existing |
| A5 | Promotion replaces only declared months; pre − removed + added = post | **Pass (offline)** | `ReplaceMonthsTests`, two-upload runner test (100 → 40, other months unchanged) |
| A6 | Promotion is gated on READY_FOR_APPROVAL, exact plan hash, current base; replay idempotent | **Pass (offline)** for the Databricks side; **not delivered** for Admin-only gateway route | runner tests; no gateway promote route exists |
| A7 | New versioned release, never overwrites; pointer last | **Pass (offline)** | fake Spark raises on any overwrite; pointer written last |
| A8 | Failures show unavailable, no substitute data | **Pass (fixtures)** | existing no-fallback tests unchanged; new fail-closed cases |
| A9 | Warehouse model documented (grain, keys, dimensions) | **Pass (documented)** | `docs/DATABASE.md`; not created in Databricks |

## Commands and results (final tree)

| Check | Result |
|---|---|
| `python -X utf8 -m unittest discover -s databricks_updated_2/medshield_project/tests` | **255 OK** (215 baseline + 40 new) |
| `render_csv_assessment.py`, `render_selfcontained_assessment.py`, `render_readme.py`, `render_original_layers.py` with `--check` | all match |
| `node --import tsx --test --test-concurrency=1` for sales-ingestion, sales-ingestion-pipeline, intake-correction, correction-review-integrity, role-matrix (from `backend/`) | **134 pass, 0 fail** |
| `tsc --noEmit` in `backend/` and `frontend/`; ESLint on the changed panel | clean |
| `docker compose --env-file .env.example config --quiet` | exit 0 |

One test expectation was wrong on the first run (my arithmetic, 170 not 70) and was corrected; the code was right. The replay test found a real defect (a retry of a completed promotion was rejected as "base not current") and the runner was fixed.

## Not verified / not done

- **Not run live:** client export layouts, invalid-file and denied-role cases, a second promotion replacing one month, refusal of a wrong plan hash or non-current base, a failed-run recovery.
- **Playwright** `sales-intake.spec.ts` was not run, and it has no assertion for the stage rows.
- **Gateway accepts only the eight-column template.** Client export layouts work in the Databricks stages but cannot be submitted from the dashboard until the gateway parser and record-count rule change.
- **No gateway/UI promote control;** promotion is an operator Job run (`mode=plan`, then `mode=apply`).
- **The dashboard does not read the release schema,** so promotion changes no dashboard value. Existing 2017–2026 history is not seeded into the release.
- Only modern layouts are accepted for new uploads. Exact repeated lines in a client export are held for review, which can block promotion until the source is clarified.
- Plan-hash approval is an operator action; creating a release grants no business, financial, SKU/unit or model approval.
- Review mode: **self-review**; no independent reviewer.

## Live run — 7 November 2026 (workspace `dbc-470e400f-fa68`, serverless compute)

Executed with a new personal access token held only in the git-ignored `backend/.env` as `DATABRICKS_INGESTION_TOKEN` (the token was also pasted into chat, so rotate it). Authenticated as the workspace admin account; Jobs list and Unity Catalog reads returned 200.

| Step | Result |
|---|---|
| Created `workspace.medshield_intake` and managed volume `raw` | HTTP 200 each (new objects only) |
| Uploaded pinned `accepted_product_master.csv` (overwrite=false) | HTTP 204; remote size 5,731,617 = local. Direct readback hashing failed from this machine (download cut off even in 1 MiB ranges), so the hash was verified **inside Databricks**: the Gold stage rejects any reference whose SHA256 differs from `470afb59…f74c`, and it passed |
| Installed files `controlled_sales_intake.py`, `warehouse_pipeline.py`, `warehouse_runners.py`, `original_source_20261026/silver_parser_20261026.py`; notebooks `intake_stage_{bronze,silver,gold}`, `intake_promote` | object types verified FILE / NOTEBOOK; nothing overwritten. A same-name file could not coexist with the existing Silver notebook, hence the `silver_parser_20261026.py` name |
| Created Jobs `medshield-upload-pipeline` (id 487013522149255) and `medshield-promote-release` (id 46234348141857), queueing on, serverless | HTTP 200 |
| Synthetic template CSV (4 rows: 2 normal, 1 signed return, 1 observed zero; DR numbers `SYNTH-000x`) through the real gateway `submit`/`status`/`report` code | run id 722632446778614, candidate `1230252a…b2c6b`; stages bronze 47 s, silver 62 s, gold 106 s; **READY_FOR_APPROVAL**, received 4, accepted 4, rejected 0, category review 0, **net 180.00 = hand-computed 150 + 60 − 30 + 0**; identical retry (renamed file) returned the same candidate and run; `issues` and `classifications` reports digest-verified; `candidate_only:true`, `published:false` |

Left behind in the workspace by design: the synthetic candidate rows in `workspace.medshield_intake.wh_*` (insert-only, immutable) and the two Jobs. Nothing in serving schemas, `medshield_gold` or the original chain was touched. `DATABRICKS_INGESTION_ENABLED` remains `false` in `.env`, so the dashboard still has no upload control.

## Live promotion — 7 November 2026

Token rotated first: the account now holds one token (`medshield gateway 2`) in `backend/.env`; the earlier token pasted into chat was revoked and Databricks enforced it after about seven minutes (HTTP 200 for 407 s, then 403).

| Step | Result |
|---|---|
| Created schema `workspace.medshield_warehouse` | new object |
| Promote Job `mode=plan` (run 596083691504325, 45 s) | before 0 / 0.00; removed 0 / 0.00; **added 4 / 180.00**; after 4 / 180.00; plan hash `b100d31c…bf0c`; `warehouse_release_created:false`, `business_approval:false`, `release_authorized:false`; no tables written |
| Plan matched the hand-computed expectation (empty base, +4 records, 150 + 60 − 30 + 0) | apply was gated on this and proceeded |
| Promote Job `mode=apply` with the same hash (run 244319853820238, 58 s) | release `acc946d4d553ada8`, previous none |
| Independent SQL readback of the release | fact 4 rows / 180.00 net, all in 2026-10; dimensions 4 dates, 3 areas, 1 product; mart (2026-10, medicine) 4 / 180.00; flags `candidate_only=true`, `forecast_eligible=false`, `financial_release_approved=false`; pointer row `acc946d4…` previous `NONE`, 4 records, `business_approval=false`, `dashboard_serving_changed=false` |

The release is synthetic test data in a schema the dashboard gateway does not read; no serving or original Gold object changed. This establishes one live plan/apply cycle. It does not establish a replacement of an existing month, refusal cases, concurrent runs, or any business, financial, SKU/unit or model approval.
