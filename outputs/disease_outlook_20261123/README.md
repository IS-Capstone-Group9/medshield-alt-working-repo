# Disease & Weather Medicine Outlook — Step 2 protocol map v0 (DRAFT FOR CLINICAL REVIEW, 23 November 2026)

Decision 033. Built by [build_protocol_map.py](build_protocol_map.py) → [protocol_map_v0.csv](protocol_map_v0.csv)
(SHA-256 `9ed6e69b706e…`). **Not clinically verified.** Shares and units are analyst-drafted (AI-assisted) assumption ranges
from the cited guidelines (decision 019); the reviewer must confirm each citation's edition and section, and the numbers.

## How it is used
Medicine need (units) = expected reported cases × share treated × units per case, computed at low / mid / high.
Expected cases come from Stage 1 ([results](../disease_outlook_stage1_20261123/README.md)):
- **Dengue:** case forecast (27.5% WAPE vs 47.2% best simple rule), described as based on recent cases and season, not weather.
- **Leptospirosis, typhoid:** no adopted forecast; the outlook shows the risk calendar and rain early warning, and need is
  shown only as a "typical season" scenario from the calendar-month average.

## The map (12 rows, 3 diseases)
| Disease | Regimens |
|---|---|
| Dengue | paracetamol (fever), ORS (outpatient hydration), isotonic crystalloid 1 L (admitted) |
| Leptospirosis | doxycycline (mild), penicillin G or ceftriaxone (moderate–severe), paracetamol |
| Typhoid | azithromycin, cefixime, ciprofloxacin (if susceptible), ceftriaxone (severe), paracetamol |

## Catalogue match
All 10 distinct generics appear in MedShield's 2017–2026 sales labels (catalogue v2), including ORS (2 labels).
Caveats: matching is by generic name only, not strength or form (sodium chloride has a single label that may not be a
1 L IV bag; lactated Ringer's is not in the catalogue); "carried" means sold at some point, not currently in stock.

## Review checklist (for Adrian / adviser / a clinician)
1. Confirm each guideline citation (edition, section).
2. Check share-treated ranges against Philippine practice (PIDSR cases are mostly admitted).
3. Check units per case (dose × frequency × days).
4. Confirm product strengths match what MedShield sells.
5. Decide whether to add rabies post-exposure (vaccine, RIG) and diarrhoeal disease (ORS, zinc) in v1.

Proxy/scenario evidence. Never a MedShield sales forecast. Authorizes no purchase.
