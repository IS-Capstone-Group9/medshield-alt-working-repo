# Quezon disease → sales test — results (18 November 2026)

Rules: docstring of [run.py](run.py), SHA-256 `d6911bc505b9…`, committed in [PREREGISTRATION.md](PREREGISTRATION.md) before the single
execution. Sales: decision-021 classified view (Quezon ₱512.6M of ₱638.0M eligible itemized net, 2017–2026); DII as in the
rain test; 100 months used (2018-01 to 2026-09, recorded months only).

## Why
Earlier disease/weather → sales tests used company totals or the 18.1% of sales with a confirmed territory label. With
GOVERNMENT and HOSPITAL placed in Quezon (decision 021), Quezon carries 80% of sales and has its own disease data, so this
was the fairest test available.

## Result: FAILED. Decision 017 stands, now on territory-matched data.

### Primary: Quezon routine sales of the matching products (big orders excluded)
| Disease → products | Lag (months) | ρ | Holm p |
|---|---|---|---|
| Dengue → analgesic antipyretic + critical care | 0 | +0.097 | 0.7271 |
| Dengue → analgesic antipyretic + critical care | 1 | +0.099 | 0.7271 |
| Leptospirosis → antibacterial | 0 | -0.069 | 1.0000 |
| Leptospirosis → antibacterial | 1 | -0.291 | 1.0000 |

### Secondary: all Quezon sales of the matching products (with big orders)
| Disease → products | Lag (months) | ρ | Holm p |
|---|---|---|---|
| Dengue → analgesic antipyretic + critical care | 0 | +0.058 | 1.0000 |
| Dengue → analgesic antipyretic + critical care | 1 | +0.071 | 1.0000 |
| Leptospirosis → antibacterial | 0 | +0.006 | 1.0000 |
| Leptospirosis → antibacterial | 1 | -0.370 | 1.0000 |

## What this means
- Within each year, months with more dengue or leptospirosis in Quezon were **not** followed by higher Quezon sales of the
  medicines that treat them. Leptospirosis was followed by slightly lower antibacterial sales one month later.
- Combined with the rain → disease result: rainfall precedes disease in Quezon, but disease does not move MedShield's sales.
  The likely reason remains the buyer mix: district hospitals, the IPHO and hospitals order on budget and tender cycles.
- Descriptive only (not tested): Quezon rainfall vs routine pain/fever + critical-care sales ρ +0.17 to +0.22 at lags 0–2.
  Routine sales of those products are small (₱7.9M over the period); this is not evidence and is not used.
- Disease and weather keep their planning role (risk calendar, early warning, buffer scenario), not a forecast role.
