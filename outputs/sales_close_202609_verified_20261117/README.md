# September 2026 recorded-sales close

**Latest technically reconciled month: September 2026.** The local original CSV candidates, live original itemized Gold Delta 0, and live warehouse release `5df98130b9ec13ef` all end on 30 September 2026. No eligible October or November sales appeared in these sources. The matched-month comparison covers itemized recorded sales and excludes contract summaries.

| Measure | September 2025 | September 2026 |
|---|---:|---:|
| Eligible recorded net sales | ₱16,182,279.77 | ₱26,054,378.81 |
| Net-eligible itemized lines | 477 | 619 |
| Margin-eligible lines | 456 | 485 |
| Margin-eligible net sales | ₱14,798,834.37 | ₱21,086,487.31 |
| Supported gross profit | ₱6,873,357.24 | ₱9,924,645.81 |
| Paired gross margin | 46.45% | 47.07% |

Net sales increased **₱9,872,099.04 (+61.01%)** from the same month a year earlier. The margin calculation covers 80.93% of September 2026 eligible net sales. All 619 September 2026 itemized records retain `UNREVIEWED_SOURCE_EXPORT` provenance. The reconciliation closes the reporting totals technically. Source-owner completeness and financial approval are pending.

## Verification and handoff

- [Live aggregate receipt](live.json) stores the read-only Databricks queries and pinned source identity. The warehouse head matched before and after the read. The scan covers September 2025 and every observed month from September 2026 onward.
- [Local verification](verification.json) binds the ten original source checksums, the canonical parser, and the live receipt. The verifier recomputes both months with exact decimal arithmetic and passes 32 live field comparisons. Separate in-memory probes reject a one-cent mismatch and an unexpected October month.
- The first local date check stopped on one parsed date beyond the cutoff. The original parser had already withheld that 2017-source row for invalid transaction identity. The final check retains it as an aggregate exception and bounds the latest period using candidate and itemized delivery dates.
- Reproduce the local check with `python -B -X utf8 outputs/sales_close_202609_verified_20261117/verify.py`. The live capture uses the existing server configuration and writes a new receipt exclusively. Preserve this receipt before capturing another one.

Use September as the latest recorded-sales period. A later close needs a newly supplied export and controlled intake. The registered December forecast issue still requires sales history through November. [Controlled intake](../../docs/CONTROLLED_SALES_INTAKE.md) · [December runbook](../forward_test_december_2026/README.md)
