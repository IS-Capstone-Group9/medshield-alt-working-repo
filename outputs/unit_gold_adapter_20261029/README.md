# Controlled Gold-to-writer adapter — 29 October 2026

`services/analytics_service/unit_gold_extraction.py` now provides a SELECT-only,
Spark-compatible extraction entry point for the [offline issue writer](../unit_issue_writer_20261029/README.md).
It produces source-linked monthly inputs and a receipt; **no live warehouse
extraction or business-data forecast was executed this turn**. Twenty combined
adapter/writer test methods pass using synthetic query responses.

Accountable Database Engineer, with analytics and sequential QA/documentation
self-review; no delegation. Applied database grain/lineage/reconciliation skills,
analytics signed-unit/calendar contracts and coding/testing/technology/documentation
guidance. Existing running services and unrelated changes were preserved.

## What the adapter verifies

Four fixed SELECT statements read current/predecessor Gold receipts and the full
confirmed product/channel histories, each at Delta version 0. Identifiers and
versions are validated before SQL construction. Receipt reads use the actual
repository format: base64-encoded zlib payloads with bounded decompression and
SHA256 verification. The original predecessor receipt must match the pinned
registered hash; the successor requires a different dataset/table, the same
eligibility policy and accepted product master, and a matching receipt batch.

Every scoped row must match receipt dataset/policy, the exact confirmed labels,
HOSPITAL channel and itemized-sale kind, with a unique source ID, source file/row
lineage, valid delivery date, finite signed quantity and source-quality status.
The query intentionally retains invalid/null-date rows so validation can reject
them. Issue/target-month rows are rejected rather than silently consumed. A row
limit of 10,001 detects and rejects populations exceeding the 10,000-row bound.

Historical scoped rows through September 2026 must reproduce all 50 predecessor
rows exactly except the successor dataset ID. Changed quantities, source file
hashes/row positions, removed/extra historical records or master changes require
a separately reviewed successor contract; this conservative adapter does not
silently accept source restatements. Repeated business observations with distinct
source IDs remain separate. This is **scoped append-only reconciliation**, not
full-company source completeness or financial eligibility approval.

The last 12 calendar months ending immediately before the issue month must each
contain actual source rows. Quantities are summed with Decimal precision 50;
signed adjustments and observed net-zero totals remain intact. Source record
counts, unreviewed counts and quality statuses travel with the values. Missing
months are unavailable. This adapter does not create zero attestations for empty
months. Its inputs are checked against the writer contract before returning.

## Execution boundary and artifacts

`extract(execute, ...)` requires a SELECT callback returning row dictionaries.
`extract_from_spark(spark, ...)` supplies that callback using `spark.sql()` and
`toLocalIterator()`. It reads within the registered issue month using the actual
clock, checks the deadline again after reading, and writes a new local evidence
folder only after complete validation. It neither issues nor scores predictions.

The bundle contains `snapshot.json`, `receipt.json`, `reconciliation.json`,
`queries.json`, `source_rows.json` and `gold_receipts.json`. The receipt binds the
exact snapshot bytes and reconciliation hash. Query text, selected rows and
receipt payloads are retained for review; protect these local business artifacts
with the same access controls as the source. No credentials are stored.
An existing destination is rejected; temporary files are private and cleaned on
failure. Folder publication uses the Windows rename behavior available in the
current workspace. Cross-platform concurrent destination-creation behavior has
not been certified; use the supported Windows filesystem for this entry point.

These checks are performed on query responses. A caller can substitute a callback;
therefore retained hashes are **not cryptographic proof of Databricks execution**,
human non-exposure or reporting completeness. Use the live Spark entry point with
normal workspace access and retain query-audit evidence for an actual run. Source
or query failures propagate; there is no local/seed fallback. Immutable Delta0
successor pairs are supported; mutating a table under an old creation receipt is
rejected. The package does not grant global SKU/unit/model or operating approval.

## Usage when eligible later inputs exist

Run from the existing repository Python package environment with a live Spark
session, after publishing and verifying a new controlled Gold candidate:

```python
from services.analytics_service.unit_gold_extraction import extract_from_spark

bundle = extract_from_spark(
    spark,
    source_table=verified_new_itemized_table,
    receipt_table=verified_new_gold_receipt_table,
    issue_month='2026-11',
    destination=new_local_research_bundle_directory,
)
```

Names above are caller-provided verified paths, not existing promised tables.
This is a library entry point, not a Databricks notebook upload package. Import
the repository package in the existing compute environment; no pip installation
or new dependencies are required. The live wrapper was not executed here.
After extraction, separately validate/review the retained evidence and use the
writer CLI on `snapshot.json` and `receipt.json` within the same issue window.
Do not upload these modules as a single dashboard cell or run on old September
inputs to fabricate an October update.

## Actual verification and next action

[Final test output](test-output.txt) covers eight adapter and twelve writer tests:
compressed receipt/hash/schema/policy/master checks; pinned SELECTs; synthetic
Spark conversion and bundle output; signed monthly aggregation; preserved repeats;
writer compatibility; missing/duplicate/changed/future rows; invalid quantities;
source failure/injection/limits; bundle overwrite refusal; existing writer timing,
tampering and concurrent-file controls. Initial fixture assumptions about receipt
fields were corrected to the actual stored payload contract before the final pass.
[Separate rational check](independent-check.json) reconstructs monthly quantities,
record controls and all eight predictions directly from the synthetic row inputs.
This proves tested arithmetic/integration, not live Spark compatibility or future
accuracy. Prior registered/writer evidence packets remain unchanged.

**Next source-dependent action:** verify and publish eligible October history via
the existing controlled pipeline, then run the adapter against that new immutable
Gold candidate during November and review its evidence before research issuance.
Current retained source still ends September; October availability is unconfirmed.
No future task, monitor or automatic run is scheduled. While waiting for data,
continue the existing client walkthrough and supported system/manuscript review.
Original SO3 remains 2/8 (25%); operational approval and error limits stay separate.
