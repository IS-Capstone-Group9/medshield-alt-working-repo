# Source-bound forward snapshot adapter — 31 October 2026

Delivered an offline read-only SQL planner and receipt-bound export converter for the [registered company-PHP comparison](../company_php_forward_20261031/README.md). Eight new tests and all19 company forward tests pass. Independent verification passes287 checks; the earlier229 checks also pass. Registered forecast code/tests/protocol and15 manuscript files are unchanged.

This improves the reliability of the next accuracy evaluation. No real warehouse extraction, October observation, forecast issue, outcome score or accuracy gain is claimed. The preserved source still ends September2026. FINAL QA and paper editing remain deferred.

## What the adapter checks

The query pins the exact supplied three-part itemized table and Delta version. It selects January2020 through the requested closed history month, excludes contract-summary rows, preserves all itemized records and sums only technically eligible net sales. It does not deduplicate equal transactions, infer quantities, impute missing months or discard negative amounts. A single GROUPING SETS query returns monthly rows and a whole-window control, with positive/negative/net components, source/eligible counts, source-quality labels and identity minima/maxima. Missing date/identity/eligibility flags cause rejection.

The converter requires the exact generated query plan, exact export bytes and a matching operator receipt. It reconciles counts, signed components and source-status unions; rejects mixed identities, absent/duplicate/out-of-order months, stale bounds and changes to the registered January2020–September2026 observations/counts. Monthly source/eligible/unreviewed counts and distinct status labels remain embedded in the issued snapshot bytes. The conservative unreviewed counter means status is null or differs from the literal case-sensitive value `reviewed`; this is not a business-approval decision.

The financial scope remains original itemized net sales in PHP, contracts excluded, not complete company sales or medicine quantity demand. All approval flags remain false. The original forward writer is unchanged, and its existing source/history checks run on converted snapshots.

## Operator runbook

These steps are prepared and locally tested. Cloud SQL syntax/schema compatibility and live receipt truth have not been verified in this turn. No repeat run of historical Bronze/Silver/Gold is requested. Use the controlled successor release when October data actually exists.

1. Obtain its real source identity from the controlled pipeline receipt. Save `identity.json` with exactly `dataset_id` (64hex), `policy_version` (`original_source_layers_v1_candidate_only`), `source_table` (three-part identifier ending `_itemized_candidates`), `delta_version` (nonnegative integer), and `receipt_sha256` (64hex hash of the pipeline receipt). A fresh dataset identity distinct from the historical baseline is required by snapshot validation.
2. Generate the plan from the repository root:

```powershell
$env:PYTHONPATH='services'
python -X utf8 -m analytics_service.company_php_snapshot plan --identity <identity.json> --history-end 2026-10 --out <request.json>
```

3. Execute exactly the `sql` value in the request using an authorized read-only Databricks session, against that pinned Delta version. The helper does not connect to Databricks or store credentials. Save the entire result as `export.json`: a JSON array of row objects with column names unchanged, all monthly rows ordered by month and one `row_kind:control` row with null month. Decimal values must remain exact strings; do not pass them through spreadsheet floating-point conversion. `source_data_status_json` stays a JSON-encoded string, not an array field. Counts may be integers or digit strings. Retain the query execution/custody evidence separately.
4. The responsible operator reconciles the export against the controlled extraction and supplies `operator-receipt.json`. It requires `schema_version:1`, the same `source_identity`, the request `query_sha256`, SHA256 of exact `export.json` bytes as `export_sha256`, timezone-aware `extracted_at` and `verified_at`, and `verification_status:OPERATOR_VERIFIED`. The tool does not create that verification assertion. Pending receipts are rejected; do not change the status solely to pass validation.
5. Convert and then use the registered writer during the November1–3 window:

```powershell
python -X utf8 -m analytics_service.company_php_snapshot build --request <request.json> --export <export.json> --receipt <operator-receipt.json> --out <snapshot.json>
python -X utf8 -m analytics_service.company_php_forward issue --design outputs/company_php_forward_20261031/protocol.json --snapshot <snapshot.json> --out <controlled-issue-directory>
```

All output files are exclusive-create. Keep the request, export, pipeline/operator receipts and snapshot alongside external timestamp/custody evidence; the issue embeds the snapshot bytes. Neither snapshots nor receipt assertions establish independent warehouse verification or trusted creation time. Existing future-scoring and publication limits still apply. A missed frozen issue window must be recorded rather than backdated.

For later outcomes, generate a new request with a successor source identity and the latest required closed target month, obtain a fresh verified export/receipt, and convert it using the same tool. Score using the existing forward scorer with all relevant issue files. Issued histories must remain unchanged, closed missing targets fail and future targets remain pending. Existing protocol/code/runtime drift requires a reviewed new design.

## Verification

```powershell
$env:PYTHONPATH='services'
python -X utf8 -m unittest discover -s services/tests -p 'test_company_php_*.py' -v
python -X utf8 outputs/company_php_snapshot_20261031/verify.py
python -X utf8 outputs/company_php_forward_20261031/verify.py
```

- `tests.txt`:19 passes (8 adapter tests plus11 existing forward tests).
- `verification.json`:287 independent checks,18 protected files unchanged, decimal controls and synthetic issue roundtrip. The fixture uses82 months with net7.625000, positive10.125000 and negative−2.500000; these are fabricated test values, not company results.
- `startup.json`, `PLAN.md`: pre-edit identities, scope and applied repository guidance.
- Prior forward verification:229 checks and202 pre-existing files unchanged.

Self-review found no change needed to the registered recipes. Next owner/action: controlled data/model operator produces a reconciled October extraction and external custody evidence for the first November issue. No existing historical submission is requested again.
