# Data-quality checks v1

29 November 2026 · pinned Gold v0 (40,171 itemized rows) plus `reference_generic_v2` and
`reference_area_classification_v2` · decision 053

`workspace.medshield_warehouse.data_quality_checks_v1` is rebuilt by
[data_quality_checks_20261129.sql](../../databricks_updated_2/medshield_project/data_quality_checks_20261129.sql) through
[run.ts](run.ts) on every load. Each check reports rows, net sales, value share and row share. Status uses the larger of
the two shares, so missing amounts cannot pass as zero pesos. `pass` = within threshold, `warn` = needs review,
`info` = descriptive. The 25 rule codes the Gold build attached to lines are listed too ([results.json](results.json)).

## Results

| Check | Status | Rows | Value share | Row share | What it means |
|---|---|---|---|---|---|
| C01 not eligible for net sales | warn | 885 | 0.003% | 2.20% | Excluded from figures; almost all are C02 |
| C02 missing net sales | warn | 884 | – | 2.20% | 716 are in the 2023 workbook (see below) |
| C03 missing DR number | pass | 6 | 0.006% | 0.01% | |
| C04 negative net sales | info | 432 | 0.25% | 1.08% | Returns and adjustments, kept signed |
| C05 zero net with a quantity | info | 44 | – | 0.11% | Free goods or entry errors |
| C06 dates outside 2017-01 – 2026-09 | pass | 0 | – | – | |
| C07 unit price 10× off the product median | pass | 370 | 0.95% | 0.92% | Mostly unit-of-measure mixes (see below) |
| C08 possible duplicate lines | pass | 3 | 0.004% | 0.01% | |
| C09 labels not in the catalog | pass | 0 | – | – | |
| C10 catalog unclassified | pass | 483 | 0.85% | 1.20% | |
| C11 medicine without a generic | warn | 2,305 | 2.92% | 5.74% | Listed in `brand_lookup_sheet.csv` |
| C12 area labels not in the reference | pass | 0 | – | – | |
| C13 no known region | info | 5,315 | 5.99% | 13.23% | Business lines and adjustments (decisions 022, 051) |
| C14 unreviewed source exports | info | 3,343 | 21.9% | 8.32% | Recent exports not yet matched to an original workbook |
| C15 months under 25% of the trailing median | info | 5 | – | – | 2017-09, 2017-11, 2017-12, 2020-04, 2020-07 |

Contract summary rows are not in the itemized Gold table (every row is `itemized_sale`), so contract lump sums cannot
enter product, medicine or forecast analyses.

## Findings

**2023 lines without a selling price (C02).** The 2023 workbook has 715 lines with a quantity and a transfer price (TP) but
no contract price or net amount. They sit on only 21 delivery receipts, and 265 of them carry negative quantities that
offset positive lines on the same receipt, often the same product under two labels (for example JAGAPLEX SYR −7 and
JAGAPLEX 120ML +7). At transfer price they total ₱19.8M gross but ₱2.35M net, so most are relabeling or transfer
entries, not sales. 55 lines on receipts without any offsetting line (₱0.81M at transfer price) look like real deliveries
whose selling price was not entered. These lines stay excluded; no price is imputed. **Ask the client** whether those 21
receipts are stock transfers and whether the 55 lines have selling prices.

**Unit-of-measure mixes (C07).** 370 priced lines sit more than 10× from their product's median price: 207 too low, 163
too high. Many are exact pack ratios, for example SPINAL NEEDLE G25 at ₱98.59 vs a ₱9,859 median (pieces vs a box of
100), and SPEEDA at ₱50,000 vs ₱1,600 (box vs vial). Peso totals are correct; quantities are not comparable across lines
for these products. Quantity analyses must use the approved billing units (decision 028) and stay a limitation.

**Low months (C15).** April and July 2020 fall in the 2020 COVID-19 quarantine period; the 2017 months come from the low-trust 2017
source (rule code `2017_LOW_TRUST_SOURCE`, 1,978 lines).

## Reproduce

From `backend/`: `npx tsx ../outputs/data_quality_20261129/run.ts`. It runs after the catalog and area steps of the
[reload runbook](../../docs/WAREHOUSE_RELOAD_RUNBOOK.md).
