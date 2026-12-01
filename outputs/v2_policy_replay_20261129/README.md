# Pre-Registered Stock-Policy v2 Cohort Replay (G05 / R6) — 29 November 2026

- **Policy version:** `sales_led_family_policy_v2` (origin `2026-09`, `45` families, first-observation history gates enabled, recorded family TP cost ratios)
- **Registration SHA-256:** `30559aa7dc82adcfcb364bf2250c2bdaf8a03f848603f033d6cbc95b22b080d4`
- **Mapping SHA-256:** `8b96ff67b91346885ab569cbfde78ce02ef66e9c8beb1753dbdf3b2944b9edcf` (`family_mapping_v1_1_payload.json`)
- **Gold control:** `₱638015351.53`

## Key Results

- **T1 Calibration (`PASS`):** At `L = 14` days across `4250` family-months (`2021-12..2026-07`), pooled cycle service is **93.9%** vs **91.6%** target (peso fill rate **75.0%**). Lead-time range: `L = 7d` **94.4%**, `L = 30d` **93.5%**.
- **T2 Prescriptive Value (`PASS`):** At `L = 14` days, `v2` needs **32.8% less stock** than the best uniform months-of-cover rule (`5.68` months of cover) at equal service (first half: **38.7%**, second half: **34.1%**). Across lead times: `7d` **42.4%**, `14d` **32.8%**, `30d` **23.6%**.
- **T3 Simulated FEFO Screen (12-month assumed shelf life):** Simulated fill rate **62.9%**, simulated expiry share **3.4%** of ordered value.

## Boundaries
- Retrospective replay on already-inspected 2020-01..2026-09 months; closes the G05 cohort-mismatch gap for `sales_led_family_policy_v2`, but does not grant procurement approval or replace verified billing units / supplier lead times (Decision 019).
