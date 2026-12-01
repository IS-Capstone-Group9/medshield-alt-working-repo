# Product scope and business categories

30 November 2026 · Gold v1 · decision 064 (supersedes the removal in decision 063)

The corporation sells non-medical goods as well as medicines and medical supplies, so every product stays in the
analytical warehouse with a proper business category. Analyses that need only medical products use
`vw_itemized_core_medical_v1`; company totals use everything. Categories come from the catalog's `corrected_category` and
business taxonomy v2 ([build.py](../business_taxonomy_20261130/build.py)); 219 labels were corrected after an item-by-item
review of the 929 non-medical and 250 unclassified labels
([category_corrections.csv](../business_taxonomy_20261130/category_corrections.csv)).

## Sales by scope and business category (eligible net sales, January 2017 – September 2026)

| Scope | Business category | Share |
|---|---|---|
| Medical (94.6%) | Medicines (Rx & OTC) | 59.27% |
| | Vaccines & biologics | 10.91% |
| | Medical & surgical supplies | 10.90% |
| | Vitamins & minerals | 5.81% |
| | Medical equipment & devices | 2.32% |
| | IV fluids & electrolytes | 2.25% |
| | Antiseptics & disinfectants | 1.78% |
| | Laboratory & diagnostic supplies | 0.75% |
| | Patient care & hygiene | 0.30% |
| | Supplements & nutrition | 0.26% |
| | Equipment repairs & services | 0.03% |
| Non-medical (5.0%) | Furniture, appliances & IT | 1.51% |
| | Food & beverages | 0.97% |
| | Office & printing supplies | 0.71% |
| | Clothing & merchandise | 0.47% |
| | Construction & hardware | 0.29% |
| | Household & cleaning | 0.25% |
| | Other non-medical goods (modular tent, CO₂ refill) | 0.22% |
| | Signage & fixtures | 0.21% |
| | Pest & vector control | 0.14% |
| | Personal care & toiletries | 0.13% |
| | Events, gifts & awards | 0.08% |
| | Services & fees, vehicle parts | 0.02% |
| Unclassified (0.4%) | 63 labels still unknown (brand names to look up) | 0.40% |
| Not a product (0.01%) | numeric codes in the product column | 0.01% |

## Corrections found in the review

- **Non-medical → medical (41):** vitamins (MAXXIVIT, SANOMAX-FA iron + folic acid), supplements (APCELAC, ANMUM MATERNA),
  ECG and ultrasound paper, X-ray envelopes, the COLIKAT water test, disinfectants (LYSOL, HYPOSOL), cautery pencils,
  Ansell surgical gloves, baby wipes, HEPA purifiers, BP devices and a reflex hammer.
- **Unclassified → medical (98):** medicines by name (SCILIN insulin, ONDEX, QUETINOL, SPIRODED, topical analgesics such as
  ALVICA and white flower), TETOX tetanus toxoid, calcium gluconate, vitamin and supplement brands, hydrogen peroxide and
  povidone-iodine antiseptics, and medical supplies.
- **Unclassified → non-medical (80):** toiletries, office items, hardware, vehicle parts, and room or office names
  ordered as signs (for example "METERS ER LAB", "CHIEF OF HOSPITAL").

The legacy `reporting_category` still equals Gold v1's stored October category so the gateway's checks keep passing; the
warehouse marts read `corrected_category`. Gold's stored category is updated in the next classification release.

## Still showing the October categories

The dashboard gateway reads Gold v1's stored category, so the dashboard's Medical / Non-Medical split shows the October
categories until the gateway reads the corrected categories (a backend change, not done here).
