# Pre-registration (DRAFT, awaiting approval): seasonal timing of infection-medicine sales (23 November 2026)

**Status: draft. Not executed. Not committed.** On approval, commit this file and `run.py` together, before the first
run. The rules are the docstring of [run.py](run.py). SHA-256:

`0ca823c7b8cea52abfaae9f93b145a8b3b97156d29413a41734f14c68ae652c2`

`run.py` refuses to run if the docstring hash differs. Any wording change means a new hash and a new registration.

## Question (plain language)
In the Philippines, April–May is hot and dry, the rains start in June, and retail demand for antibiotics, fever/pain
medicines and antiprotozoals climbs from June and peaks around July–October (dengue, leptospirosis, diarrhoeal disease,
rainy-season respiratory infections). Disease cases do not come before MedShield's sales month to month (0 of 64 category
pairs; Quezon test failed). This test asks about **timing** instead:

- **H1, pre-season (Apr–Jun):** do hospitals and programmes buy infection medicines *ahead* of the season?
- **H2, in-season (Jul–Oct):** do MedShield's sales follow the retail peak?

## Design (summary of the registered rules)
- **Primary, two tests (H1, H2), Holm-corrected:** infection-related categories (antibacterial, antiviral, antiprotozoal,
  respiratory, fever and pain), total sales including large orders, 2020-01 to 2026-09. Statistic: average within-year gap
  between the window and the other months (log scale). Null: shuffle months within each year (5,000 draws).
- **Each hypothesis passes only if all three hold:** (a) corrected p < 0.05 and higher in the window; (b) higher in both
  2020–2022 and 2023–2026; (c) higher than for chronic-disease medicines (the control), corrected p < 0.05. If (a) passes
  but (c) does not, the result is a company-wide budget-calendar pattern, not disease-season buying.
- **Secondary (Holm over both windows):** routine-only infection sales; each infection category and critical care.
- **Descriptive only:** does a change in sales lead changes in disease cases by 1–3 months?

## Disclosure and prior evidence (stated before running)
- H1 was written before any of the new exploratory charts were made.
- **H2 was added afterwards**, on domain grounds (the Philippine rainy-season retail pattern), after the analyst had seen
  [the exploratory rainy-vs-dry charts](../weather_disease_descriptive_20261123/README.md): antibiotics 0.82× and
  respiratory 0.74× in rainy vs dry months. Those charts point *against* H2, so the prior look cannot bias H2 toward a pass.
- `category_disease_test_20261115` T2 found no category with reliable seasonality in routine sales. A fail on both is a
  plausible outcome and would strengthen the budget-cycle explanation.

## Governance
Decision 017 applies. A pass supports **when to prepare** only. It never makes disease or weather a forecast input and
authorizes no purchase. The category mapping is an AI-inferred candidate (v0.1, H/M confidence only).
