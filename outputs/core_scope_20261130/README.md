# Items excluded from the core analytical view

30 November 2026 · Gold v1 · decision 061

`vw_itemized_core_medical_v1` leaves out every item whose catalog category is non-medical. They stay in Gold and in
company revenue totals; only product, medicine and planning analysis skip them. Full list:
[excluded_non_medical_items.csv](excluded_non_medical_items.csv) (914 product names, ₱38.69M, 6.06% of eligible net sales).

| Subcategory | Items | Net sales | Examples |
|---|---|---|---|
| Other non-medical | 434 | ₱21.39M | modular tents, Samsung 50" TV, JBL speakers, shoes, jackets (₱0.55M), split-type air conditioners |
| Office & printing | 193 | ₱5.23M | printed raincoats and T-shirts, paper towels, printer ink |
| Food & groceries | 51 | ₱4.48M | rice (₱1.52M), bread and biscuits, meals, coffee |
| Furniture, appliances & machinery | 54 | ₱3.71M | wall fans, air coolers, filing cabinets, plastic chairs, computer sets |
| Clothing & linen | 14 | ₱1.22M | T-shirts, polo shirts, pillow cases and bedding |
| Cleaning & household | 69 | ₱1.21M | garbage bags, bleach, mops, hand soap |
| Signage & fixtures | 78 | ₱0.81M | tarpaulins, alarm lights, directional signs, LED bulbs |
| Personal care | 19 | ₱0.62M | toothbrushes, toothpaste |
| Services & fees | 2 | ₱0.01M | load card, assistance fee |

## Medical items wrongly excluded

18 excluded names (₱4.84M) are medical-related but carry the October catalog's non-medical category:
[proposed_category_corrections.csv](proposed_category_corrections.csv). They include MAXXIVIT PLUS vitamins (₱1.40M),
APCELAC supplements (₱0.51M), ECG and ultrasound thermal paper (₱1.34M), LYSOL and other disinfectants (₱1.16M),
water-sample vessels, medical-grade HEPA purifiers and blood-pressure devices.

Correcting them changes categories, which needs a new classification release (Gold v1 is create-only) and a change of
the gateway's classification setting. Until then they stay excluded, so the core view is understated by about ₱4.84M
(0.76% of sales).
