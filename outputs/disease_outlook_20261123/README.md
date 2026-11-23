# Disease & Weather Medicine Outlook — Step 2 protocol map v0.1 (SOURCE-CHECKED, NOT CLINICALLY REVIEWED, 23 November 2026)

Decision 033. Built by [build_protocol_map.py](build_protocol_map.py) → [protocol_map_v0_1.csv](protocol_map_v0_1.csv)
(SHA-256 `cb47062178a9…`; v0 kept for history). **No clinical reviewer is available**, so each dose was checked against web
copies of the cited guidelines instead; the `verification` column says CONFIRMED, PARTLY, NOT CONFIRMED or ASSUMPTION.

**v0 → v0.1 corrections:** typhoid ceftriaxone 2–3 g once daily × 14 days = 28–42 one-gram vials (v0 had 14–28, from PSMID
2017); leptospirosis penicillin G 1.5 MU every 6–8 h (21–28 vials) and its share raised, since it is the 2010 CPG first-line
drug; leptospirosis ceftriaxone lowered (not in the 2010 CPG main table); dengue citation updated to WHO 2025 arboviral
guidelines, which replace the 2012 handbook; typhoid source is the PSMID 2017 adult typhoid CPG. Durations for
leptospirosis and fluid/ORS amounts remain assumptions.

The remaining text below describes v0's design and still applies. Shares and units are analyst-drafted (AI-assisted) assumption ranges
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

## Step 3: outlook for October 2026 (built 23 November 2026)

[build_outlook.py](build_outlook.py) (tests: `python -m unittest outputs/disease_outlook_20261123/test_build_outlook.py`, 4/4 pass)
writes `outlook_cases.csv`, `outlook_need.csv` (province × medicine), `outlook_need_territory.csv` and `outlook_payload.json`.
No new model search: dengue uses the Stage 1 no-weather model refit to September 2026; leptospirosis and typhoid use the
October typical-season scenario (min / mean / max of earlier Octobers).

| Disease (7 provinces) | Basis | Expected reported cases, Oct 2026 (low / mid / high) |
|---|---|---|
| Dengue | case forecast, no weather | 493 / 1,194 / 2,035 |
| Leptospirosis | risk-calendar scenario | 4 / 46 / 137 |
| Typhoid | risk-calendar scenario | 5 / 86 / 215 |

Mid territory need, for example: paracetamol 500 mg ≈ 19,000 tablets (all three diseases), isotonic fluids ≈ 3,300 litres,
ORS ≈ 2,100 sachets, ceftriaxone 1 g ≈ 1,100 vials, penicillin G ≈ 640 vials. **Low–high ranges are very wide** (e.g.
paracetamol for dengue 4,700–48,800 tablets) because low and high bounds of cases, share treated and units per case are
multiplied together; mid is the planning figure, the range shows how uncertain it is.

Limits: reported cases only (true burden is higher); protocol not clinically reviewed; covers 7 provinces with DOH data;
need is for the whole territory, not MedShield's share. Never a sales forecast; authorizes no purchase.
