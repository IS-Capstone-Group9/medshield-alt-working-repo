# Reviewed itemized classification candidate

This migration applies the reviewed catalog from [Decisions 050 and 052](../../../docs/DECISIONS.md#050-dashboard-product-categories-follow-the-reviewed-catalog)
to the exact itemized population in the frozen `original_fd95b9e3abab028c8e41` Gold v0 snapshot.
It reuses frozen assessed Silver v0 and the verified `reference_generic_v2` Delta version 272 instead of
repackaging the October approval contract for a different source. The 5,717 label/category pairs are
bound to the reviewed CSV by mapping SHA-256 `376bbbf1b147e4b2a0a2749947c32a25e4614ac76a766be3dd8690329466d965`.

## Run on Databricks

Import `classify_itemized_20261129.py` as a Python source notebook at
`/Workspace/medshield/medshield_project/original_source_20261129/classify_itemized_20261129`.
On Python Serverless, run it first with the `layer` widget set to `silver`, then with `layer=gold`.
For a Jobs run, use the same notebook in two tasks with `base_parameters.layer` set to `silver` and `gold` and a
dependency from Gold to Silver. The run needs read access to the three pinned source tables and create access in the
existing original Silver and Gold schemas.

Silver classifies only source records in the frozen itemized scope. It checksum-validates assessed evidence and
rejects missing, duplicate, or conflicting mappings. Its one row per source record carries the assessed evidence hash
and category mapping hash. Gold reads those rows and changes `product_category` while preserving the frozen schema
and every other field. In particular, Gold's legacy `category_status` and `category_evidence` columns retain their
October provenance. Use the classified Silver and its catalog pin for the reviewed category provenance. Generic, ATC,
therapeutic group, and business category continue to live in the catalog reference.

- Silver candidate is `workspace.medshield_original_silver_20261026.original_fd95b9e3abab028c8e41_catalog_376bbbf1b147e4b2_classified`.
- Gold candidate is `workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_catalog_376bbbf1b147e4b2_itemized_v1`.

Both writes are create-only. A repeat run verifies existing Delta v0 data and fails on drift. Gold requires exact
readback, field-by-field parity outside `product_category`, 40,171 records, 39,286 technically eligible records,
₱638,015,351.53 eligible net sales, and the Decision 050 category totals. Preserve both task outputs before proposing
publication. If the pinned source version is unavailable, recover the reviewed snapshot before rerunning.

## Live candidate result — 29 November 2026, Asia/Manila

Both tasks succeeded in [Databricks run 352264592325790](https://dbc-470e400f-fa68.cloud.databricks.com/?o=7474649033877016#job/310239379053027/run/352264592325790).
The exported notebook source matched local SHA-256 `9d573bcc13b90ae4a1234181a421d3f9c7d87aec8158382a270f5770a25728d1`
against repository base `4397747`. Silver classified 40,171 records across 5,693 labels. Gold readback returned
`PASS_CANDIDATE`, with 3,606 changed category values and exact parity for all 34 other columns. Eligible net sales
were ₱593,895,194.32 Medical, ₱38,687,749.10 Non-Medical and ₱5,432,408.11 Unclassified.
Independent SQL Warehouse readback compared the 35-column schema and joined Delta v0 snapshots by source record ID.
It found zero missing records, zero differences in the 34 other columns, and zero category mismatches against
the pinned catalog.

## Serving gate

The candidate is scoped to this historical dataset. To serve it, Engineering needs the release owner's approval,
a candidate receipt and gateway binding compatible with the source validation contract, and verification of the
dependent references, marts, planning outputs, release manifest, API readers and dashboard. The existing warehouse
refresh and serving steps are in the [warehouse reload runbook](../../../docs/WAREHOUSE_RELOAD_RUNBOOK.md).
