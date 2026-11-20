# Company-PHP forward comparison — 31 October 2026

Implemented and locally registered an offline forward-comparison tool. Eleven focused tests pass. No real prospective issue, outcome score or accuracy improvement is claimed. FINAL QA and paper work remain deferred.

## What is frozen

`protocol.json` binds implementation hashes, Python version, preserved financial-source SHA, six recipes, issue dates and research criteria. Scope is original itemized net sales in PHP, contracts excluded; this is not complete company sales or SKU demand. Existing source, HOSPITAL protocol and dashboard selections are unchanged.

The 12 monthly issue windows run 1–3 November 2026 through 1–3 October 2027, Manila time. An issue must use a newly identified, operator-verified controlled extraction through the preceding month. Calendar leads 1/3/6 from the issue month correspond to source-relative leads 2/4/7. Example: November issue, October history, December/February/May targets. These differ from the earlier historical source-relative 1/3/6 experiments.

Four baselines (last value, seasonal naive, mean3, mean6) and two fixed completed-residual bias recipes (12/24-month windows) are issued together. The writer truncates no missing months into zeros, preserves signed PHP observations and rejects changed retained January2020–September2026 values/counts. No intervals or disease/causal claims are produced.

After all 12 issues mature for a lead, each bias recipe is assessed for at least5% lower MAE than the strongest of the four contemporaneous baselines plus absolute normalized bias <=5%. A zero-error baseline cannot be improved. Earlier incomplete cohorts remain descriptive only. Even a passing research gate does not approve activation.

## Current readiness

`readiness.json` records the actual local check: 31 October2026, issue window closed, no controlled snapshot checked and no issue created. The first November issue needs a controlled October2026 extraction; the preserved source ends September. That extraction is not supplied by this implementation. No assumed October row is written as real evidence. Fixture tests deliberately exercise synthetic later dates/data only.

## Input contract

The snapshot JSON fields are `schema_version:1`, `scope:"original_itemized_sales_contracts_excluded"`, `evidence_kind:"controlled_source"`, `contracts_excluded:true`, `verification_status:"OPERATOR_VERIFIED"`, timezone-aware `extracted_at`/`verified_at`, `source_identity`, and `monthly`.

`source_identity` requires a new64hex `dataset_id`, controlled three-part `source_table` ending `_itemized_candidates`, nonnegative integer `delta_version`, unchanged `policy_version:"original_source_layers_v1_candidate_only"`, and64hex `receipt_sha256`. Preserve the corresponding extraction receipt separately. Each ordered contiguous monthly row has `month:"YYYY-MM"`, signed bounded decimal-string `net_sales_php`, and positive integer `source_records`. Real history starts January2020 and preserves every registered historical observation/count. At least36 months are required; no imputation is permitted. Observed zero revenue is allowed when source records exist.

Extraction and operator verification must precede issuance; an issue requires an extraction in its own issue month. Outcome inputs use the same schema, a successor dataset identity, unchanged issued histories and extraction after scored target months close. A missing closed target fails the whole scoring call. Future targets remain pending. No method-specific case dropping occurs. Metrics are MAE/RMSE/bias and WAPE/normalized bias using sum(abs(actual)) denominators; zero denominators return null percentages with a reason.

## Operation

Run from the migration repository in PowerShell:

```powershell
$env:PYTHONPATH='services'
python -X utf8 -m analytics_service.company_php_forward readiness --design outputs/company_php_forward_20261031/protocol.json
python -X utf8 -m analytics_service.company_php_forward issue --design outputs/company_php_forward_20261031/protocol.json --snapshot <controlled-snapshot.json> --out <issue-directory>
python -X utf8 -m analytics_service.company_php_forward validate --design outputs/company_php_forward_20261031/protocol.json --issues <issue-file.json>
python -X utf8 -m analytics_service.company_php_forward score --design outputs/company_php_forward_20261031/protocol.json --snapshot <closed-outcomes.json> --issues <issue-file.json> --out <score-directory>
python -X utf8 -m unittest discover -s services/tests -p test_company_php_forward.py -v
python -X utf8 outputs/company_php_forward_20261031/verify.py
```

Use all registered issue files for final comparison. Keep one controlled issue directory, restrict modification access, and retain the exact outcome snapshot, receipt and issue files with each score. Issue files are grouped and exclusively created; an existing destination is never replaced. Scores are exclusively created with content-based names. Registration is already done; do not overwrite or re-register this design. Code/runtime/source changes require a reviewed new protocol; this version rejects drift.

## Trust and limits

Receipt hashes and OPERATOR_VERIFIED are operator assertions. The tool does not contact Databricks, independently verify a receipt, prove warehouse quality/publication status, or provide trusted creation-time/pre-target-access attestation. A privileged user can rewrite local evidence or use another directory. Local validation detects consistency errors; controlled extraction/reconciliation and independent timestamp/custody evidence remain owner responsibilities before prospective results can support stronger claims. Readiness checks the clock/design only, not snapshot availability. Synthetic fixtures cannot be issued or scored by the real CLI.

No gateway/UI integration, source/model pointer, business approval, deployment or procurement action is included. Next owner: data/model operator supplies and reconciles a controlled October snapshot for the November window, with receipt and external custody evidence. If the window is missed, record the missed issue; do not backdate or silently relax the frozen12-issue gate.

## Evidence

- `PLAN.md`, `startup.json`: scope, guidance and pre-edit identities.
- `protocol.json`, `readiness.json`: actual local registration/readiness.
- `tests.txt`:11 synthetic/contract tests, including full12-issue and constant-baseline gates.
- `verify.py`, `verification.json`: independent hand calculations and preserved-file checks.
