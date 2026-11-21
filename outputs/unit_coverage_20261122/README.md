# Billing-unit coverage assessment — 22 November 2026

Descriptive and offline ([coverage.py](coverage.py)); changes no catalog value. Signed itemized net sales, pinned Gold
v0, ₱638.0M. Scope (Adrian): generic names are already researched, unit prices come from the sales data, and non-drug
items are reported separately.

## Coverage

| Population | Value | Billing unit determined |
|---|---|---|
| Non-drug items (separate, not a gap) | ₱161.6M (25.3% of itemized) | not applicable |
| Drug items | ₱476.4M | **60.5%** |
| Top 50 generics | ₱371.5M | 58.9% |
| A-class labels (top 80% of drug value, 308 labels) | ₱381.4M | 61.4% |

By year: 47.6–59.8% (2017–2023 and 2025), 64.6% in 2024, 78.6% in 2026.

The gap is not concentrated in small products: the important products are covered at the same rate as the rest.

## Why 39.5% of drug value is undetermined

| Reason | Share of drug value | Label-years |
|---|---|---|
| Price ratio not near a piece or a pack size | **36.2%** | 1,780 |
| Strength unknown, so price group mixes strengths | 3.4% | 193 |
| No unit price (no positive quantity) | −0.1% (returns) | 60 |

Price ratios of the ambiguous cases, by share of their value: below 0.8: 15.7%; 1.25–2: 26.1%; **2–4: 42.3%**; 4–8: 7.1%;
8 and above: 8.7%.

**Reading:** 84% of the ambiguous value has a ratio under 4. Since the smallest pack is 5, this is between one piece and
a pack, which fits price spread between brands, suppliers and years better than packaging. The one client-confirmed
case supports this. BUPIRIGHT is one ampoule per box, yet BUPIRIGHT AMPULE 2022 sits at ratio 1.76 and is undetermined.
The reference single-piece price is near the cheapest labels in each generic-strength group, so a premium brand sold
per piece reads as an ambiguous 1.5–4×.

## What could be recovered

- 16.8% of drug value is in label-years whose own label has a determined unit in another year.
- 4.7% is in ambiguous ratios within 25% of a pack size.
- The ratio-under-4 cases above (about 30% of drug value) are candidates for "per piece".

Any rule change is a separate step. It should be checked against BUPIRIGHT and proposed before the catalog changes.

Outputs: [coverage.json](coverage.json), [undetermined_drug_label_years.csv](undetermined_drug_label_years.csv).
