# Protocol map v1: clinical review pack (G04)

27 November 2026 · **awaiting clinical review** · prepared for a qualified clinical reviewer

This pack extends Medicine Outlook protocol v0.1 (dengue, leptospirosis, typhoid; 12 rows) with candidate groups from the disease-preparedness specification: influenza-like illness / SARI, water-borne diarrhoea, and animal bite. It adds 19 candidate rows. The candidate generics are a **proposal for review, not a clinical recommendation**.

## What the reviewer receives

[protocol_v1_review_pack.csv](protocol_v1_review_pack.csv), one row per disease group and generic:

| Filled from MedShield data (facts only) | Left blank for the reviewer |
|---|---|
| Whether the generic is in catalog v2 (exact name); its labels, strengths, forms and ATC codes | Indication wording |
| MedShield's own sales pattern (ABC class, demand pattern) and preparation reading | Dose and unit |
| For v0.1 rows, the existing source and verification text | Units per case (low / mid / high) |
| | Share of cases treated (low / mid / high) |
| | Guideline edition and section |
| | Whether the exact presentation (strength, form, pack) is appropriate |
| | Decision (adopt / revise / reject) and reviewer name and date |

The script writes **no dose, share or quantity** (`clinical_fields_filled_by_script: 0` in [summary.json](summary.json)).

## Findings for the reviewer

- 15 of 19 candidates are in catalog v2 by exact generic name.
- Not found by exact name: dextromethorphan, lagundi, equine rabies immunoglobulin, and human rabies immunoglobulin. The immunoglobulins may be catalogued under another name, so please confirm before treating them as absent.
- Animal-bite products such as rabies vaccine and tetanus antitoxin are led by large orders in MedShield's sales. Prepare them as tender readiness, not routine stock.
- DOH data holds human rabies cases, not animal bites. Animal-bite need can only be a calendar scenario (March–May) until animal-bite data exists.
- Only dengue has a working case model. ILI/SARI, diarrhoea and animal-bite rows would use calendar scenarios.

## After review

1. Only reviewer-signed rows move into a versioned protocol v1 and a new hash-bound warehouse candidate (decision 033 process).
2. Unreviewed or rejected rows stay out. Medicine Outlook keeps showing "not clinically reviewed" until then.
3. The reviewer's ambiguous-presentation notes become explicit "unavailable" rows rather than guessed matches.

To reproduce, run `python -B -X utf8 outputs/protocol_v1_review_pack_20261127/build.py` from the repo root. Input hashes are in `summary.json`.
