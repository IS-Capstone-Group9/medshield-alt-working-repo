# Quezon September sales and drivers

Adrian confirmed September as the 2026 collection month. This report compares **September 2025 with September 2026** for the recorded QUEZON label, all buyers, on original itemized Databricks Gold v0. The 2026 source flags all 48 September lines as unreviewed. The figures describe the recorded eligible sales in that slice.

## September comparison

- **Net sales fell from ₱309,424.00 to ₱212,303.09**, a decrease of **₱97,120.91 (31.39%)**. The eligible counts were 54 and 48 lines.
- **Paired gross margin moved from 63.37% to 59.77%**, down 3.59 percentage points using unrounded values. Supported gross profit was ₱190,241.08 and ₱126,902.47. The paired revenue bases were ₱300,224.00 and ₱212,303.09 on 53 and 48 lines.
- **Recorded product labels need review.** The two months share zero exact labels across 66 labels. For example, KZIDINE 35MG carried ₱76,050 in the base month and KZIDINE carried ₱44,775 in the target month. Source and catalog owners can check whether these labels refer to comparable product presentations before interpreting a product-level change.
- **Delivery contributions reconcile to the change.** The 70 hashed reference-day groups sum to the same decrease. The largest September 2026 group was ₱51,344 on September 10. The largest September 2025 group was ₱84,400 on September 13.

The pinned warehouse also contains 535 Quezon lines dated January–August 2026, totaling ₱3,964,571.12 and flagged as unreviewed. These rows are excluded from the corrected comparison. The source steward owns the collection and provenance reconciliation for those records before broader 2026 reporting or forward-model use.

## Evidence and checks

- [September sales and paired margin](monthly.csv) · [Product label contributions](product-drivers.csv) · [Delivery contributions](delivery-drivers.csv)
- [Exact summary](report.json) · [Fresh aggregate Gold capture](capture.json) · [Verification](verification.json)
- [Superseded warehouse comparison](../quezon_analytics_20261110/README.md)

The three fresh Gold queries use the exact September delivery-date boundaries. Both month controls reconcile to the same-source area receipt. The product and delivery breakdowns each conserve the two month totals and the signed difference. Missing label sides remain blank in the product export. Exact recorded labels and hashed delivery references retain their source meaning.

Recheck from the repository root:

```powershell
python -B -X utf8 -m outputs.quezon_september_20261110.build --verify
```

The [capture runner](capture.ts) uses the existing Databricks reader from the backend directory. The [execution plan](PLAN.md) records the checks. Data Analyst applied the data-quality and metric-diagnostics workflows, matched-period and paired-margin contracts, pinned-source lineage, focused testing, and visualization verification. This was same-agent self-review with separate reconciliation.
