# Pre-Registered PhilGEPS Public Tender Signal Study — 29 November 2026

- **Registration SHA-256:** `c834193fb2ef79bbf0d69e2a2b95b536de82f9d16fee1cff422b28dd16973377`
- **PhilGEPS source SHA-256:** `7d42153ddf5207cc61d31afbbc7a912220b9fc75b6fe2298c9199ed3ca994d0c` (`outputs/regional_open_data_20261128/philgeps_monthly_province_summary.csv`)
- **Gold control:** `₱638015351.53` (itemized eligible net, contracts excluded per Decision 026)
- **Privacy controls:** Aggregate public awards only; zero buyer matching, zero supplier names (Decisions 026 & 036).

## Verdict: **FAIL (0 of 12 passed)**

No lagged PhilGEPS aggregate award signal passed Holm-corrected within-year rank correlation (0 of 12). Aggregate public awards remain descriptive regional market context (Decision 040), not a leading indicator for MedShield Government large orders.

## Primary Results (Complete PhilGEPS Award Months: 2022-01 to 2025-09)

| Geography | Signal measure | Lag (mo) | Pairs | Non-zero target mo | Within-year rho | Raw rho | Perm p | Holm p | Pass |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| 7_provinces | `unique_awards` | 1 | 45 | 19 | -0.1422 | -0.1738 | 0.3642 | 1.0000 | No |
| 7_provinces | `unique_awards` | 2 | 45 | 19 | -0.3142 | -0.2868 | 0.0417 | 0.5004 | No |
| 7_provinces | `unique_awards` | 3 | 45 | 19 | +0.1992 | +0.1429 | 0.2123 | 1.0000 | No |
| 7_provinces | `contract_amount_php` | 1 | 45 | 19 | +0.1696 | +0.0885 | 0.2791 | 1.0000 | No |
| 7_provinces | `contract_amount_php` | 2 | 45 | 19 | -0.2606 | -0.3006 | 0.0933 | 1.0000 | No |
| 7_provinces | `contract_amount_php` | 3 | 45 | 19 | -0.0377 | -0.0981 | 0.8159 | 1.0000 | No |
| Quezon | `unique_awards` | 1 | 45 | 19 | -0.0986 | -0.1995 | 0.5336 | 1.0000 | No |
| Quezon | `unique_awards` | 2 | 45 | 19 | +0.0562 | -0.0304 | 0.7221 | 1.0000 | No |
| Quezon | `unique_awards` | 3 | 45 | 19 | +0.1667 | +0.0982 | 0.3073 | 1.0000 | No |
| Quezon | `contract_amount_php` | 1 | 45 | 19 | +0.0012 | -0.0857 | 0.9979 | 1.0000 | No |
| Quezon | `contract_amount_php` | 2 | 45 | 19 | -0.1559 | -0.1422 | 0.3251 | 1.0000 | No |
| Quezon | `contract_amount_php` | 3 | 45 | 19 | +0.0619 | -0.0567 | 0.7040 | 1.0000 | No |

## Boundaries
- Retrospective offline study; does not change `mean_6`, `mean_2`, or Decision 017.
- Even if a signal passes, it qualifies only as planning context, never a sales forecast input without a separate prospective test (Decision 038).
