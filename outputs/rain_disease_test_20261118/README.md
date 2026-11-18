# Rain → disease test — results (18 November 2026)

Rules: docstring of [run.py](run.py), SHA-256 `88d305c166a5…`, committed in [PREREGISTRATION.md](PREREGISTRATION.md) before the
single execution. Inputs: [input_manifest.json](input_manifest.json). DII uses the decision-020 mapping (7 territories).
Offline and retrospective. Governed by decision 017: this makes rainfall a **planning early warning**, not a sales forecast input.

## Summary

**Passed, and confirmed two ways.** Rainfall severity comes before higher dengue and leptospirosis in the same territory
1–2 months later. The link holds within each year (not a multi-year trend), holds for rain that is unusual for the time of
year (so RSI adds information beyond the calendar), and is stronger with observed PAGASA station rainfall.

The smallest attainable p-value with 5,000 permutations is 0.0002; Holm-adjusted values are shown.

## Primary: RSI vs disease, within territory and year (2021–2025, 7 territories) — PASS

| Disease | Rain leads by | ρ | Holm p | Pairs |
|---|---|---|---|---|
| Dengue | 1 month | +0.248 | 0.0008 | 420 |
| Dengue | 2 months | +0.042 | 0.2062 | 420 |
| Leptospirosis | 1 month | +0.459 | 0.0008 | 420 |
| Leptospirosis | 2 months | +0.238 | 0.0008 | 420 |

## Stricter: rain unusual for the time of year vs disease unusual for the time of year — PASS

| Disease | Rain leads by | ρ | Holm p | Pairs |
|---|---|---|---|---|
| Dengue | 1 month | +0.198 | 0.0008 | 420 |
| Dengue | 2 months | +0.134 | 0.0072 | 420 |
| Leptospirosis | 1 month | +0.256 | 0.0008 | 420 |
| Leptospirosis | 2 months | +0.124 | 0.0072 | 420 |

## Confirmation: observed PAGASA station rainfall (2018–2024, 4 territories) — PASS

| Disease | Rain leads by | ρ | Holm p | Pairs |
|---|---|---|---|---|
| Dengue | 1 month | +0.374 | 0.0008 | 335 |
| Dengue | 2 months | +0.316 | 0.0008 | 335 |
| Leptospirosis | 1 month | +0.469 | 0.0008 | 335 |
| Leptospirosis | 2 months | +0.311 | 0.0008 | 335 |

Typhoid fever (descriptive): ρ +0.11, +0.05, −0.09 at lags 0, 1, 2; no lagged rain link.

## What this means
- **Leptospirosis** follows heavy rain most closely (ρ ≈ +0.46 one month later), consistent with flood exposure.
  **Dengue** follows within about a month (ρ ≈ +0.25 with RSI, +0.37 with station rain).
- Combined with earlier results: rain → disease is real, but disease → MedShield sales was not supported (decision 017),
  because most sales follow hospital and government budget and tender cycles. So rainfall is useful as a **one-to-two-month
  early warning for disease-related planning** (stock checks for analgesics, IV fluids, antibiotics in affected territories),
  not as a sales forecast input.
- Limits: association, not proof of cause; RSI is a NASA proxy; DOH cases are reported cases; 7 territories.
