# Finding the MedShield companion worksheets

## Which 15 products does the PDF refer to?

### Takeaway

The 14 November client confirmation sheet contains 63 recorded labels grouped into the 15 product families referenced in question 3 of the 15 November brief. A family is a grouped label, so the client can give more than one answer for a family when presentations or billing practices differ. [Meeting brief, pp. 1–2](../../outputs/client_meeting_20261115/MedShield_Client_Meeting_Brief_2026-11-15.pdf) · [Unit study README](../../outputs/unit_inference_20261114/README.md#useful-output)

### Cited Findings

- In worksheet order, with recorded label counts in parentheses: SPEEDA (1), SHARJVAX (3), BUPIRIGHT (1), LACTAMOX (4), MAXIFER (3), JUBI R (1), LOMOH (3), DANOXIME (2), DALAMYCIN (2), ISOLATION GOWN (2), ABHAY TOX (1), OMCARE (2), HYCLENS SKIN CLEANSER (5), MORNEM (2), IV CANNULA (31). [14 November client confirmation sheet](../../outputs/unit_inference_20261114/client_confirmation_sheet.csv)
- All 63 rows contain candidate factors and blank client answer fields. The registered tests did not support conversion from price levels. [Unit study README](../../outputs/unit_inference_20261114/README.md#v2-the-one-allowed-retry-failed-final) · [Client confirmation sheet](../../outputs/unit_inference_20261114/client_confirmation_sheet.csv)
- BUPIRIGHT and BUPIRIGHT 5MG/ML 0.5% IN 8% 4ML were already confirmed for the historical HOSPITAL scope as one ampoule in a box of one. The 12 November request excluded this confirmed scope, and the 14 November sheet kept BUPIRIGHT 5MG/ML 0.5% IN 8% 4ML. [Scoped confirmation](../../outputs/wp4_territorial_research_20261031/source/unit-confirmation.json) · [12 November questions, B1](../../outputs/client_data_request_20261112/REQUEST.md#b-products) · [14 November sheet](../../outputs/unit_inference_20261114/client_confirmation_sheet.csv)

### Inferences

- The separate, dated unit sheet is the companion most closely identified by the PDF's family count and yes/no wording. Its filename is absent from the PDF. [Meeting brief, pp. 1–2](../../outputs/client_meeting_20261115/MedShield_Client_Meeting_Brief_2026-11-15.pdf) · [Unit study README](../../outputs/unit_inference_20261114/README.md#useful-output)

### Gaps

- The brief has three pages and no embedded files, checked through the PDF's attachment index. The workbook does not establish MedShield’s historical sales unit or packs per billing unit for the other presentations. The catalog owner can supply a dated pack label or lot-specific invoice when documenting the practice. [Meeting brief](../../outputs/client_meeting_20261115/MedShield_Client_Meeting_Brief_2026-11-15.pdf) · [Product master review guide](../../docs/PRODUCT_MASTER_REVIEW_GUIDE.md)

## Which products need generic names?

### Takeaway

Question 6 refers to a separate worksheet with the top 100 medicine-family candidates ranked by historical net sales. The 12 November client question draft names the generic worksheet as an attachment. [Meeting brief, pp. 1–2](../../outputs/client_meeting_20261115/MedShield_Client_Meeting_Brief_2026-11-15.pdf) · [12 November draft, item 5 and attachments](../../outputs/paper_draft_20261112/client_questions.md#helpful-if-you-have-more-time) · [Top 100 worksheet](../../outputs/product_family_draft_20261111/generic_worksheet_top100.csv)

### Cited Findings

- All 100 source rows have blank `generic_name`, `fda_registration_ref`, and `reviewer_note` fields. The ranking uses the v1 candidate family mapping, for an itemized source through September 2026. The 100 medicine-family candidates account for approximately 51.5% of original itemized net sales. The worksheet includes any family with at least one medicine-category label. [Worksheet generation](../../outputs/product_family_draft_20261111/validation_sheets.py) · [Worksheet summary](../../outputs/product_family_draft_20261111/validation_sheets_summary.json) · [Family evidence README](../../outputs/product_family_draft_20261111/README.md)
- The 13 overlaps with the unit list are SPEEDA (rank 1), SHARJVAX (2), BUPIRIGHT (4), LACTAMOX (9), MAXIFER (11), JUBI R (16), LOMOH (17), DANOXIME (23), DALAMYCIN (24), ABHAY TOX (28), OMCARE (29), HYCLENS SKIN CLEANSER (32), and MORNEM (34). The two non-drug supplies, ISOLATION GOWN and IV CANNULA, need unit answers only. [Top 100 worksheet](../../outputs/product_family_draft_20261111/generic_worksheet_top100.csv) · [Unit confirmation sheet](../../outputs/unit_inference_20261114/client_confirmation_sheet.csv) · [Family evidence README](../../outputs/product_family_draft_20261111/README.md#automated-first-pass-reviewpy)
- The five narrative brands named on page 2 all occur in the generic worksheet: SPEEDA (rank 1), EVAPROST (3), ZINACARE (7), LACTAMOX (9), EUROXONE (10). Only SPEEDA and LACTAMOX occur in the 15-family unit list. [Meeting brief, p. 2](../../outputs/client_meeting_20261115/MedShield_Client_Meeting_Brief_2026-11-15.pdf) · [Top 100 worksheet](../../outputs/product_family_draft_20261111/generic_worksheet_top100.csv) · [Unit confirmation sheet](../../outputs/unit_inference_20261114/client_confirmation_sheet.csv)

### Inferences

- The companion ranked worksheet defines the scope of question 6. The question about 50 grouped-product equivalences has its own worksheet, `spot_check_50.csv`. Strength, formulation, manufacturer and regulator reference should follow the actual presentation. Several brand families already have formulation splits in the later candidate mapping. [12 November draft, attachments](../../outputs/paper_draft_20261112/client_questions.md) · [Family evidence README](../../outputs/product_family_draft_20261111/README.md#candidate-v11-and-2025-family-abcxyz-apply_v1_1py)

### Gaps

- Brand-family association alone does not establish a match for every historical SKU, especially when a family includes several strengths or release forms. Prefix matches need separate evidence. [Family evidence README](../../outputs/product_family_draft_20261111/README.md) · [Product master review guide](../../docs/PRODUCT_MASTER_REVIEW_GUIDE.md#local-documentary-evidence-found)
- File verification: parsed 63 unit rows, 15 unique families, 100 sequential unique generic worksheet ranks, zero filled generic fields, and 13 shared family names. SHA-256: PDF `90af76219c68ea853c07dcaf8d835918550d9adab924f7268b19d442b87a015e`, unit sheet `da6f48e2d198c20b963076d1639e990f6c87ff93d1d3105b8d35fc2650445855`, generic sheet `e63563b01d4e0ed350e810a87164919e58f05fd212ba20865288ac5db11ed398`.
