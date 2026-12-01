# Phase 3: Pre-Registered Private-Channel Sales-Link Test (1 December 2026)

- **Study ID:** `private_channel_protocol_sales_link_20261201`
- **Registration SHA-256 (locked before execution):** `1a17c6c46d9e348a209d16fca88dacdef3c8ab7e865fca8bb7379a787fe9625a` ([registration.json](registration.json))
- **Runner SHA-256 (locked before execution):** `deac0e17404dd1e6413b8a291a79396278a8dbd508f8ce4487dc8fe86afe12e6` ([run.py](run.py))
- **Gold control total asserted:** `₱638,015,351.53` (itemized eligible net, Decision 026)
- **Catalog v2 SHA-256:** `ba155928a1b281dc1135d8d5cdda78363694259e91493002a9117a45431a807d`
- **DOH cases SHA-256:** `589825384b2a63998c25c27d87dbe8db62132bcb4b0aa2e5da179d91aa8f260c`
- **Reproduce & verify:** `python -X utf8 outputs/disease_weather_program_20261201/sales_link_test/verify.py`

---

## Verdict: **FAIL (0 of 6 passed)**

> **Pre-registered result paragraph (written before execution):**  
> In the pre-registered private-channel test isolating routine orders from private and office/drugstore accounts (`private_accounts` + `house_accounts`) on directly indicated outpatient generics from `protocol_map_v0_1`, 0 of 6 disease-product-lag pairs passed the pre-registered rules (minimum sample, positive within-year rank correlation, Holm-adjusted p < 0.05, and both-halves consistency). Even after removing Government and Hospital institutional channels and restricting to directly indicated outpatient generics, MedShield's monthly distributor sales ledger shows no statistically reliable disease-driven demand signal. This adds a channel-isolated negative result to the evidence base, leaves Decision 017 and `mean_6` unchanged, and reinforces the two-track DSS architecture.

---

## Results Table (100 Recorded Months, 2018-01 to 2026-09)

Private/office routine pool (`private_accounts` + `house_accounts`, DRs `< ₱500,000`): **21,888 rows**, **₱120,333,142.19**.

| Disease → Directly Indicated Generics | Lag | Paired Mo | Pos Sales Mo | Private Routine Sales | Within-Year ρ | Perm p (1-sided) | Holm p (m=6) | 2018–21 ρ | 2022–26 ρ | Cal-Month Anomaly ρ (secondary) | Status |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Dengue → `paracetamol`, `oral rehydration salts` | 0 | 100 | 72 | ₱774,884.00 | −0.1146 | 0.8554 | 1.0000 | +0.0552 | −0.2319 | +0.2116 | **FAIL** |
| Dengue → `paracetamol`, `oral rehydration salts` | 1 | 100 | 72 | ₱774,884.00 | −0.1094 | 0.8401 | 1.0000 | +0.0364 | −0.2100 | +0.2048 | **FAIL** |
| Leptospirosis → `doxycycline` | 0 | 100 | 1 | ₱225.00 | — | — | — | — | — | — | **INSUFFICIENT_SAMPLE** |
| Leptospirosis → `doxycycline` | 1 | 100 | 1 | ₱225.00 | — | — | — | — | — | — | **INSUFFICIENT_SAMPLE** |
| Typhoid Fever → `azithromycin`, `cefixime` | 0 | 100 | 38 | ₱284,133.16 | −0.0684 | 0.7404 | 1.0000 | −0.3364 | +0.1537 | +0.0233 | **FAIL** |
| Typhoid Fever → `azithromycin`, `cefixime` | 1 | 100 | 38 | ₱284,133.16 | +0.0994 | 0.1801 | 1.0000 | −0.1030 | +0.2686 | +0.0562 | **FAIL** |

---

## Plain-Language Interpretation & Boundaries

1. **Why this was the fairest remaining sales test:** Earlier tests mixed hospital and government routine orders with private orders and aggregated to broad categories. Here we removed Government, Hospital, Hospital Pharmacy, and PPE/Supplies lines completely, kept only routine orders (`< ₱500k`) from `private_accounts` and `house_accounts` (office drugstores/clinics/walk-ins), and matched exact outpatient oral/OTC-like generics from `protocol_map_v0_1.csv`.
2. **What we found:** Even in the private/retail-like channel, directly indicated outpatient generics are a tiny fraction of sales (`₱774.9k` paracetamol/ORS, `₱284.1k` azithromycin/cefixime, and just `₱225` / 1 month for doxycycline across 8.75 years) and show **no positive within-year co-movement** with DOH case surges (0/6 passed).
3. **Consequence:** Stop testing disease → sales on this ledger. **Decision 017** (`mean_6` reference forecast, sales-only Track 1) and **Decision 033** (Track 2 seasonal preparedness validated against territory disease data and peer-reviewed literature) stand unchanged. No purchase is authorized.
