# WP3 fresh Gold anomaly ledgers — 30 October 2026

Five retrospective CALABARZON residual flags from the separately verified
[component analysis](../wp3_diagnostic_drivers_20261030/README.md) now have fresh,
read-only original Gold Delta-0 drilldowns. All **863 source rows** reconcile
against the current reviewed regional counts and signed eligible-net controls.
Source record/workbook/hash/row, exact recorded area/DR, quality flags, policy,
mapping and SQL hashes are retained. No warehouse writes or approvals occurred.

| Flagged month | Records | Eligible signed net PHP | Negative-row net PHP |
|---|---:|---:|---:|
| 2020-01 | 182 | 899,729.38 | 0.00 |
| 2020-10 | 192 | −77,352.95 | −555,004.10 |
| 2021-10 | 100 | 1,978,818.93 | 0.00 |
| 2023-05 | 149 | 961,123.30 | 0.00 |
| 2026-06 | 240 | 2,019,509.72 | 0.00 |

T3.2 contains conserving monthly controls; T3.2a the top five exact raw-area +
recorded-DR groups ranked by absolute signed group net; T3.2b the complete ledger.
All actual rows are net eligible and have recorded DRs. The tested general method
keeps ineligible values unavailable and isolates missing DRs per source record.
It never merges different areas into a customer. A DR may contain several item
rows; these are grouped ledger entries, not a verified unique customer or delivery
event. Negative ledger net is not classified as a return without source review.

F3.2 shows positive/negative strata and top-five share of **sum of absolute group
net**, a nonnegative denominator. The CSV's separately labeled signed share can
exceed 100% when offsets make the monthly denominator small/negative (October
2020); it is not a conventional concentration percentage. The signed ledger
localizes the anomaly but does not establish its cause or a stockout/disease link.

## Source validation failure and recovery

The first source check failed because the fact's latest version changed from 0
to 2. Read-only `history-diagnosis.json` found only v1 `SET TBLPROPERTIES` and v2
`COMPUTE STATS`; the receipt remained v0. That diagnostic's
`source_guard_relaxed:false` describes its read-only pre-change action.

The gateway now reviews the complete descending history through v0 for up to 25
later commits, allowing only those two metadata operations. Missing/gapped/
duplicate/unknown/data/schema histories still fail. All analytical SELECTs stay
`VERSION AS OF 0`; receipt decompression/hash, keys, full count, eligibility and
signed-net controls remain mandatory. The fresh successful extraction repeats
source validation after the five queries. No latest-data read or fallback was
introduced. A subsequent extractor SQL date-literal error was corrected to an
explicit DATE cast before any capture was written. Initial/final sanitized logs
are retained as text. These failures do not contribute substitute rows.

## Reproduce and review

From `backend/`, `node --import tsx scripts/extract-regional-anomaly-ledgers.ts`
performs only warehouse reads and refuses to replace `source.json`. Use a new
explicit output directory for any later capture. From the root:

```powershell
python -X utf8 -m services.analytics_service.jobs.report_anomaly_ledgers --source outputs/wp3_regional_anomaly_ledgers_20261030/source.json --anomaly-report outputs/wp3_diagnostic_drivers_20261030/results.json --output outputs/new_anomaly_report
python -X utf8 outputs/wp3_regional_anomaly_ledgers_20261030/verify.py
```

The independent verifier checks **1,816 assertions** including raw source/SQL/
code identities, full record preservation, signed strata, ranking, group IDs,
monthly reconciliation and CSV identity. Unit tests cover cross-area DR isolation,
missing DRs, negative rows, ineligible nulls and fail-closed mismatches. Figure
layout was visually inspected. No native dashboard or human acceptance check was
performed; this offline report is not a runtime analytical source.

Next source/sales reviewer examines concentrated DRs and October 2020 signed
entries for documented explanations. Analyst retains reviewed clinical/unit/
availability prerequisites for real external CCF; causal/customer, company-wide
PVM and whole-WP3 acceptance remain open.
