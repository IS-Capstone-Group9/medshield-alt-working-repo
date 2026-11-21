# Quezon recorded sales and drivers

> **Superseded for reporting on 10 November 2026.** September is the confirmed 2026 collection month. Use the [September-only report](../quezon_september_20261110/README.md) for the current comparison. The earlier warehouse analysis is retained below for source reconciliation.

January–September 2025 versus the same nine months in 2026. The report uses the confirmed recorded QUEZON label, all buyers, and eligible original itemized net sales in PHP. Contract summaries are separate. The 2026 source flag marks all 583 included lines as unreviewed.

## Sales report

- **Net sales increased by ₱1,307,094.00 (+45.55%)**, from ₱2,869,780.21 to ₱4,176,874.21. All nine months had eligible records in both years. All 352 base-period and 583 target-period lines in this slice were eligible for net sales.
- **Supported gross profit rose from ₱1,874,045.63 to ₱2,179,143.97.** Gross margin on eligible paired revenue fell from **65.51% to 61.04%**. The paired subset changed from 351/352 to 554/583 lines and from 99.68% to 85.47% of net sales. Use the paired coverage when interpreting the change.

## Signed contributions

- **Month.** June rose by ₱1,734,590.72. The other eight matched months fell by ₱427,496.72 combined (−15.99%). July and January contributed the largest decreases at ₱168,329.40 and ₱165,405.35.
- **Recorded product label.** Positive changes totaled ₱3,295,974.21 and negative changes offset ₱1,988,880.21. SPEEDA was the largest positive contributor (+₱205,000), and GITOR-40 40MG the largest negative contributor (−₱280,000). These are exact recorded labels. Missing sides retain blank sales values and their source counts.
- **Delivery.** Nine reference groups recorded on June 9, 2026 total **₱1,569,460.32**, or **81.32% of June net sales**. They account for all 29 target-period lines outside paired-margin eligibility. The source steward and sales owner should review this batch for delivery-date support, related orders, and whether the business is recurring. A document group is defined by recorded delivery date and reference within this slice.

Read each contribution breakdown independently. Each reconciles to the same ₱1,307,094.00 increase. The June concentration supports a focused record review. Recurrence, market coverage and disease or weather explanations require additional evidence.

## Data and verification

- [Matched monthly report](monthly.csv) includes sales, gross profit, margin basis, paired margin, coverage and signed change.
- [Recorded product contributions](product-drivers.csv) and [delivery contributions](delivery-drivers.csv) include all 351 product-label comparisons and 525 reference-day groups. Delivery references use hashed keys. The recorded date and hash let a source owner reproduce a lookup with the same pinned query.
- [Exact totals](report.json), [aggregate Gold capture](capture.json), [plan](PLAN.md), and [verification receipt](verification.json) retain scope, query and evidence identity.

From the repository root:

```powershell
Push-Location backend
& './node_modules/.bin/tsx.cmd' '../outputs/quezon_analytics_20261110/capture.ts'
Pop-Location
python -B -X utf8 outputs/quezon_analytics_20261110/build.py
python -B -X utf8 outputs/quezon_analytics_20261110/build.py --verify
```

Capture and build create new evidence files. For the existing packet, run only the final verification command. A fresh capture uses a separate dated directory. The fresh area reader and direct SQL independently agree on all 18 month controls. The monthly CSV also matched the retained, same-source November 2 evidence. The chart and table were checked against the CSVs and exercised in headless Chromium. The capture script passed a scoped TypeScript check. Review mode is self-review with separate calculations.

## Forecast and planning handoff

Adrian owns the controlled November-close snapshot for the December 1–3 forecast window. The preflight and sealed draft hashes passed. A supplied snapshot and the dated order archive remain open. The first one-month target is January 2027. [Forecast draft and protocol](../model_scorecard_20261107/prospective-addenda.json)

Operations can use BUPIRIGHT 4 mL HOSPITAL as the starting point for checking billed-unit evidence. It is a separate ampoule pilot. A prescriptive case still needs verified usable stock, incoming orders, pack size, costs, supplier lead time, and lot expiries. [Unit scope](../../docs/PREDICTIVE_OPERATIONS.md#confirmed-bupiright-recorded-unit-baseline-candidate--27-october-2026) · [Planning evidence](../system_first_20261102/planning/README.md)

Data Analyst applied the matched-period and paired-margin rules, lineage and security checks, and focused verification. The supporting scripts use the existing server-side Databricks reader and offline Python. [Analytics](../../.skills/analytics-frameworks.md) · [Business analysis](../../.skills/business-analysis-frameworks.md) · [Database](../../.skills/database-standards.md) · [Security](../../.skills/security-standards.md) · [Coding](../../.skills/coding-standards.md) · [Testing](../../.skills/testing-standards.md) · [Stack](../../.skills/technology-stack.md) · [Documentation](../../.skills/documentation-standards.md)
