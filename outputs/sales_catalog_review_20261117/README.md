# MedShield product names and sale units

The review covers the ten original sales exports from January 2017 through September 2026. The product workbook contains 5,717 normalized labels, including 24 found only in withheld rows. It retains the exact recorded spellings. The [generic evidence](generic_evidence_labels.csv) contains 6,178 exact spellings and identifies an ingredient or research lead for 2,272 of them, corresponding to 1,989 normalized labels. The [unit evidence](unit_evidence_labels.csv) covers every normalized label. Use the Products sheet to filter by generic evidence, unit evidence or the November meeting list.

## Sales history covered

The original parser rebuilt 40,171 itemized lines from 62,065 physical source lines. The 39,286 eligible itemized lines reconcile to ₱638,015,351.53 in signed recorded net sales. The 352 contract summaries were tracked as separate financial records. The original itemized data has sales in 107 of 117 months. The [source reconciliation](source_coverage.json) lists missing months, source dispositions, per-year totals, checksums and separate financial controls. All 32 saved September warehouse field comparisons passed against the reconstructed local data. That comparison uses the earlier warehouse capture.

## Generic names

The results carry forward the previous meeting research and compare the full label list with Philippine FDA records, available manufacturer and catalog evidence, recorded ingredient text and a secondary index of public Filipino drug registrations. Six additional PH FDA primary records were checked and retained. An exact brand and compatible strength are supported by Philippine FDA evidence for 152 recorded spellings. Another 65 spellings have brand-level FDA evidence. The secondary registry produced 1,249 compatible brand and strength leads and 534 brand-level leads. The [coverage and input hashes](generic_coverage.json) distinguish these from local catalog entries, strength or form differences, ingredient conflicts, non-drug entries and missing matches.

CEPROTRON remains unresolved. The exact 750 mg CEFZIME injectable remains unresolved because the available exact brand record identifies a 500 mg oral product. The overseas SYVIR evidence remains a candidate for the Philippine records. Packaging from the registry describes the reference product presentation.

## Historical units and pack evidence

- **Existing scoped evidence.** The BUPIRIGHT HOSPITAL confirmation covers 50 lines across two source labels, at one ampoule in a box of one. The prior TRIVASC 35MG MR box example and price-supported QUEZON series cover 165 historical rows from January 2021 to June 2023. The number of tablets per box remains unknown.
- **Explicit packaging in nine titles.** Examples include DENTAL SHEET 100/PACK and STERILE SURGICAL GLOVES 50 PAIRS/BOX SIZE 7.5 HEXACARE. The number in the title describes the package. The recorded quantity field still needs a historical unit reference.
- **Within-sales comparison.** There were 37,907 positive selling-price lines where recorded quantity multiplied by source selling price agreed with reported gross sales to within ₱0.02. Acquisition price was separately consistent for 35,781 of those lines. The ratio screen used exact label, delivery year, recorded area and quantity band, with chronological groups of distinct documents. A late group reproduced one twofold price ratio, for LACTAMOX 125MG/31.25MG/5ML in 2018 at ₱95 and ₱190. Neither a stated package count nor the acquisition prices corroborated a two-pack interpretation. [Unit validation](unit_validation.json)
- **2026 MedShield price-list comparison.** 101 exact labels passed the brand and presentation screen. The comparison used 84 qualifying 2026 price observations. Of those, 54 across 18 labels had more than one container per catalog pack. None met the rule for a repeated match to either the catalog single-item price or the full-pack price. The rule required agreement within 10% for at least 80% of the qualifying prices, with at least three matching observations spanning two months. A box containing one container has the same printed box and container price. [Comparison detail](price_list_evidence.csv) · [Catalog extract receipt](price_list_coverage.json)

The review establishes zero additional historical billed units. A delivery record or invoice with the unit of measure and matching presentation would resolve the cases where prices and titles leave the unit open.

## Reproduction and validation

Run the [source reconciliation](sales_scope.py), [catalog join](catalog_review.py), [within-sales price and unit review](unit_review.py), [catalog price comparison](price_list_review.py), and [workbook data preparation](prepare_workbook.py) in order from the repository root using `python -B -X utf8`. The joins use the frozen public catalog capture and original data checksums. The workbook is generated from the combined evidence using the bundled spreadsheet runtime. Both workbook tables, the overview formulas, and the source- and product-level reconciliations were checked against the generated evidence.
