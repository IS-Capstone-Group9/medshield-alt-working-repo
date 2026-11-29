# Non-medical items removed from the analytical warehouse

30 November 2026 · Gold v1 · decisions 061 and 063

Items whose catalog category is non-medical are removed from the analytical warehouse: the product dimension,
business-category mart, equivalent-product groups and the analysis view `vw_itemized_core_medical_v1` no longer contain
them. Many are company purchases (TVs, tents, air conditioners, meals, printed shirts) rather than pharma sales. They are
kept only in the audit table `excluded_non_medical_products_v1`, so totals still reconcile to Gold v1, and Gold itself is
not modified. Full list: [excluded_non_medical_items.csv](excluded_non_medical_items.csv).

**Removed: 896 product names, ₱33.85M (5.3% of eligible net sales). Kept: 4,797 names, ₱604.17M (94.7%).**

| Subcategory | Items | Net sales | Examples |
|---|---|---|---|
| Other non-medical | 425 | ₱18.63M | modular tents, Samsung 50" TV, JBL speakers, shoes, jackets (₱0.55M), split-type air conditioners |
| Food & groceries | 51 | ₱4.48M | rice (₱1.52M), bread and biscuits, meals, coffee |
| Office & printing | 189 | ₱3.88M | printed raincoats and T-shirts, paper towels, printer ink |
| Furniture, appliances & machinery | 52 | ₱3.50M | wall fans, air coolers, filing cabinets, plastic chairs, computer sets |
| Clothing & linen | 14 | ₱1.22M | T-shirts, polo shirts, pillow cases and bedding |
| Signage & fixtures | 77 | ₱0.80M | tarpaulins, alarm lights, directional signs, LED bulbs |
| Cleaning & household | 67 | ₱0.70M | garbage bags, bleach, mops, hand soap |
| Personal care | 19 | ₱0.62M | toothbrushes, toothpaste |
| Services & fees | 2 | ₱0.01M | load card, assistance fee |

## Medical items kept despite a non-medical category

18 names (₱4.84M) carry the October catalog's non-medical category but are medical, so they stay in
([proposed_category_corrections.csv](proposed_category_corrections.csv); warehouse list
`ref_scope_medical_overrides_v1`): MAXXIVIT PLUS vitamins (₱1.40M), APCELAC supplements (₱0.51M), ECG and ultrasound
thermal paper (₱1.34M), LYSOL and other disinfectants (₱1.16M), water-sample vessels, medical-grade HEPA purifiers and
blood-pressure devices. Their Gold category is corrected in the next classification release.

## Still showing non-medical items

The two views the dashboard gateway reads (`vw_itemized_area_classified_v2`, `vw_itemized_generic_v2`) and the gateway's
own Gold copy keep every line, because the gateway checks them against Gold's full totals. The dashboard therefore still
includes non-medical items until the gateway is switched to the medical scope (a backend change, not done here).
