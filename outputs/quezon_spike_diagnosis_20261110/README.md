# Quezon output audit and spike questions

**Share with caveats.** The chart's figures reconcile as warehouse records. **September is the confirmed 2026 collection month.** January–August is examined here for source review. This audit covers the attached Quezon chart, its monthly table, the signed changes and the product and delivery breakdowns, plus the corrected September view.

## What the checks found

- **All 18 bars in the attachment match the pinned original Gold figures.** Fresh, more detailed reads reconcile both years' monthly sales, supported gross profit, paired revenue and record counts. All nine month pairs reconcile independently through the product and delivery breakdowns. The corrected report still shows September down **₱97,120.91 (31.39%)**.
- **The earlier 2026 dates share the September file.** The 535 January–August Quezon lines and 48 September lines share one source-file hash and the unreviewed flag. The file spans earlier recorded dates. The source steward needs to establish whether those dates belong to the intended collected scope.
- **June is the largest recorded sales spike.** June 9 carries ₱1,569,460.32 across nine references, or 81.32% of June 2026. Its 29 lines outside paired-margin eligibility account for ₱606,996.72 of recorded net sales, so paired margin covers only 68.55% of June's net.
- **August is the largest margin warning.** Net sales fell just ₱8,281.20, but supported gross profit fell ₱65,110.73 and paired margin dropped 21.40 percentage points. Both months have full paired revenue support. Applying the August 2025 margin rate, the smaller revenue basis explains ₱5,485.09 of the profit decline. The remaining ₱59,625.64 is the accounting effect of the lower paired rate. Exact label, discount and acquisition-cost evidence is needed to establish the business cause.

The level screen flags January and July 2025 and January and June 2026 for both net sales and supported gross profit. It flags June 2026's 224 eligible lines as a count spike and July and August 2026 as unusually low paired-margin months. The separate matched-change screens cover every displayed month. Thresholds and calculations are in the [audit data](audit.json).

## Questions for all nine months

1. **January, down ₱165,405.35 (27.23%).** Both January levels are high in their own series. January 31, 2025 alone carries ₱242,169.00 across three references. **Ask Sales and the source steward.** Was that a one-off order batch, and did comparable orders move to another month or label in 2026?
2. **February, up ₱69,883.40 (32.01%).** KZIDINE 35MG and TRIDEN 160MG TAB contribute ₱67,025 and ₱43,200 before offsets. **Ask Sales and Catalog.** Do those records represent repeat orders in comparable presentations, or a few exceptional orders or changed labels?
3. **March, up ₱89,049.19 (44.06%).** CLOVAS 75MG TAB and KZIDINE 35MG contribute ₱42,300 and ₱42,090. The busiest target date, March 2, accounts for 34.20% of recorded net. **Ask Sales.** Did recurring orders drive the gain, or did delivery timing concentrate the month?
4. **April, down ₱81,021.80 (30.97%).** The ZILTEM 25MG and ANEROCIN 300MG CAP label changes account for ₱37,500 and ₱28,000 in decreases. Paired margin rose 4.20 points while supported gross profit fell ₱40,064.87. **Ask Sales and Catalog.** Can the lower label totals be traced to renamed items, rescheduled orders, or fewer fulfilled orders?
5. **May, down ₱66,270.65 (21.05%).** May 24, 2025 accounts for ₱187,582 across eight references, and GITOR-40 40MG is the largest negative label contribution. **Ask Sales and the source steward.** Which orders made up that concentrated date, and are comparable 2026 deliveries recorded under another date or label?
6. **June, up ₱1,734,590.72 (887.57%) in the warehouse.** Nine June 9 references account for most of the target month. **Ask the source steward, Sales and Finance.** Does June 9 reflect actual delivery dates or a batch posting, are the references related, and what cost evidence is available for the 29 net-only lines?
7. **July, down ₱168,329.40 (35.53%), with margin down 15.26 points.** July 19, 2025 carries ₱192,715.90 across eight references. Lower revenue basis and lower paired rate both contribute to the profit decline. **Ask Sales and Finance.** Which prior orders recurred, and do comparable product invoices explain the weaker margin on the target records?
8. **August, down ₱8,281.20 (2.89%), with margin down 21.40 points.** The 2026 RECORMON labels account for ₱40,748.64 of the gap against the base margin rate. Both months have full paired support and zero shared exact product labels. **Ask Finance and Catalog.** Are these comparable packs, and what do the invoice discounts and acquisition costs show?
9. **September, down ₱97,120.91 (31.39%), with margin down 3.59 points.** September 6, 2025 accounts for ₱140,164.40, compared with ₱53,143 on the highest 2026 date, September 10. The two months have zero shared exact product labels. **Ask Sales, Catalog and the source steward.** Can the September delivery batches and labels such as KZIDINE and KZIDINE 35MG be matched to the supporting records and presentations?

These are review questions. The amounts localize changes in the recorded figures. Order recurrence, demand, comparable packs, price or cost changes, and delivery-date meaning require the owners' evidence.

## Evidence and reproducibility

- [All nine audited month pairs](month-audit.csv) · [Full product-month bridge](month-product-drivers.csv) · [Full delivery bridge](month-delivery-drivers.csv)
- [Exact calculations and provenance](audit.json) · [Read-only Gold query and aggregates](capture.json) · [Verification](verification.json)
- [September reporting scope](../quezon_september_20261110/README.md) · [Earlier warehouse output](../quezon_analytics_20261110/README.md)

The paired gross-profit bridge applies the base margin to the change in paired revenue basis, then values the change in margin on the target basis. It explains the accounting difference. Each period's support stays visible, and product labels are kept exactly as recorded.

From the repository root, run `python -B -X utf8 -m outputs.quezon_spike_diagnosis_20261110.build --verify` and `python -B -X utf8 -m outputs.quezon_spike_diagnosis_20261110.verify`. This was same-agent self-review with a separate Fraction calculation. The audit used MedShield's analytics, database, coding, security and testing guidance plus Data's metric-diagnostics, data-quality and validation workflows. [Execution plan](PLAN.md)
