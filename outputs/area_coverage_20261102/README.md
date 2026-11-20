# Delivery-area coverage scan — 2 November 2026

Fresh read-only Databricks source validation and 1,032 area-month groups; source identity and controls retained in live-source.json. Exact row equality to the retained source passes. Total records 40,171 and eligible signed net PHP638,015,351.53 reconcile with Decimal. No warehouse writes, source changes or model fitting.

| Area | Observed eligible months | Latest | Longest continuous run | Matched 2025/2026 months |
|---|---:|---|---:|---|
| ALBAY | 25 | 2022-02 | 12 | 0/0 |
| BATANGAS | 104 | 2026-09 | 81 | 12/9 |
| CAM NORTE | 58 | 2023-09 | 19 | 0/0 |
| CAM SUR | 54 | 2023-02 | 19 | 0/0 |
| CAVITE | 60 | 2023-02 | 35 | 0/0 |
| LAGUNA | 40 | 2023-10 | 19 | 0/0 |
| LOWER CAVITE | 48 | 2023-08 | 26 | 0/0 |
| MARINDUQUE | 79 | 2025-10 | 19 | 8/0 |
| QUEZON | 103 | 2026-09 | 76 | 12/9 |

Quezon (76 months, June 2020–September 2026) and Batangas (81 months, January 2020–September 2026) meet the existing 36-month history threshold for an area-level STL evaluation. No area-level fit was run. Both support nine matched months in 2026 versus 2025.

CAVITE + LOWER CAVITE can also be rolled up under their existing shared Cavite province mapping: 65 observed eligible months and a 38-month continuous segment, January 2020–February 2023. This supports a historical province-level STL evaluation, subject to explicit scope; retain the source-label detail and do not count the rollup again in totals. No 2026 Cavite observations.

Other confirmed areas support available-period descriptive analysis and matched-year comparisons only where observations overlap. Latest observations do not prove actual deliveries ceased. Missing months are unavailable, not zero.

BICOL, MINDORO, EAST and EASTERN are unconfirmed labels; retain separately pending delivery-meaning review. BICOL is not province-level and MINDORO does not establish an individual province. GOVERNMENT, HOSPITAL, ADMIN, PHARMA, SUPPLIES, EQUIPMENT, SUPPLIES AND EQUIPMENT, PERSONAL and LOSSES are nongeographic or accounting/source buckets. They can be reported separately but not silently assigned to a delivery area.

Execution limitation: initial inline TypeScript quoting failed before access; file-based capture failed under default network restrictions and succeeded with approved network access. Populated credentials were never printed. Existing unrelated work preserved.

Applied Data Analyst role, analytics-frameworks.md and database-standards.md: distinguish financial coverage, mapping identity, contiguous history and model evaluation. Scope is original itemized candidate, contracts excluded; no financial/model/business publication approval.
