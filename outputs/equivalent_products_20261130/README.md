# Equivalent-product groups

30 November 2026 · catalog v2 · Gold v1 (decision 055) · decision 058 · rules in the [build.py](build.py) docstring

Medicine labels with the same generic, strength and dosage form are grouped as equivalent presentations. They can be
different brands, which matters for purchasing, so **every label is kept**; the group is an extra attribute
(`equivalent_group_key`, `equivalent_group_name`, `equivalent_group_size` in `catalog_standardized_v2.csv` and
`reference_generic_v2`). Labels missing any of the three fields get no group: dosage forms are not guessed, because a
plain "500MG" can be a tablet or a vial.

## Result

| | Count |
|---|---|
| Medicine labels in the catalog | 2,870 |
| …with generic, strength and form (eligible) | 509 |
| Groups | 291, all with sales in Gold v1 |
| Groups with two or more labels selling | 102 (320 labels) |
| Net sales of grouped labels | ₱113.66M |

Largest multi-label groups by sales: carboprost 250MCG/ML injection (3 labels, ₱12.75M), cefoxitin 1G injection
(2, ₱8.38M), iron sucrose 20MG/ML injection (4, ₱7.59M), metronidazole 5MG/ML injection (4, ₱5.08M), bupivacaine
5MG/ML injection (2, ₱4.46M), co-amoxiclav 500MG/125MG tablet (2, ₱4.31M).

**Effect on rankings.** 39 labels belong to a group in the medicine top 50; as single labels they rank a median of 256
places lower (up to 2,387). Label rankings understate products whose sales are split across brands.

## Warehouse

The `product_marts` task builds `dim_equivalent_product_v1` (one row per group: labels, sales, first and last sale, top
label) and adds the group to `dim_product_v1`. Job run 232839798915835 passed; group totals equal the sum of their labels.

## Limits

- 2,215 medicine labels have no recorded dosage form, so most medicines are not grouped yet. Filling `dosage_form_from_label`
  in the catalog extends grouping without code changes.
- The form field has errors: salbutamol 1MG/ML is recorded as "injection" for 7 labels, while that strength is a nebule.
  The group is still internally consistent, but the form name should be corrected in the catalog.
- Groups are presentation-level equivalence from catalog text, not a verified SKU master or a substitution rule.
