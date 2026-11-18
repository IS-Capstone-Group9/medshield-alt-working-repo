# Second-chance forecast study A and B — results (18 November 2026)

Rules: docstring of [run.py](run.py), SHA-256 `1ff17d094245…`, committed in [PREREGISTRATION.md](PREREGISTRATION.md) before the
single execution. Input: pinned itemized Gold v0, 2017-01 to 2026-09 ([input_manifest.json](input_manifest.json)), total ₱638,015,351.53.
104 recorded months; missing (kept missing, never zero): 2017-05, 2017-06, 2017-07, 2017-08, 2017-09, 2017-10, 2017-11, 2017-12, 2018-01, 2018-02, 2019-10, 2019-11, 2019-12.
Offline and retrospective; the test months (2024-01 to 2026-09) were inspected in earlier work.

## Why this was run
Seasonal naive, SARIMA, Ridge and HistGBDT lost earlier on company total sales from 2020 only. This study gave them what
they had not had: **2017–2019 history** (missing months handled as missing) and a **units target per product**.

## Summary
**No model passed in either test.** The 6-month mean remains the reference.

## A. Company routine sales (PHP), lead 1

| Model | Development WAPE | Test WAPE | Test bias | Result |
|---|---|---|---|---|
| 6-month mean (reference) | 46.8% | 32.7% | -20.0% | reference |
| Seasonal naive | 51.2% | 57.4% | -25.0% | failed |
| SARIMA (0,1,1)(0,1,1,12) | 3157497364196.3% | 35.9% | -6.3% | failed |
| Ridge | 60.7% | 42.0% | -5.6% | failed |
| HistGBDT | 54.0% | 45.3% | -15.9% | failed |

With more history, SARIMA came closest (35.9% vs 32.7%) but was not better, and the extra years did not help the machine-learning models.
The older years describe a different business (typical order ₱3,150 in 2017 vs ₱15,260 in 2026), so they add little signal.

## B. Units per product, lead 1 (10 products selected on 2020–2023 data)

| Model | Development WAPE | Test WAPE | Test bias | Result |
|---|---|---|---|---|
| 6-month mean (reference) | 89.1% | 136.0% | +1.5% | reference |
| Seasonal naive | 123.5% | 3773.3% | +3658.1% | failed |
| SARIMA (0,1,1)(0,1,1,12) | 142.9% | 1989.8% | +1911.2% | failed |
| Ridge | 109.0% | 5251.3% | +5198.2% | failed |
| HistGBDT | 87.9% | 1616.2% | +1515.7% | failed |

The test errors are extreme because **7 of the 10 products sold zero units under those exact names in 2024–2026**
(for example BUPIRIGHT AMPULE: 7,173 units in 2020–2023, none after). The products most likely continue under other names,
so every model predicted sales for labels that had stopped being used. Units per product cannot be forecast reliably until
the **product master** links old and new names; the per-name series are broken, not the models.

## What this means
- Adding years and units did not rescue these models. The earlier conclusion stands, now on a fairer test: a simple
  6-month mean is the best available reference for MedShield's monthly sales.
- The main limits are business structure (big tenders, changing customers and products) and naming, not model choice.
- Next legitimate chances: units per product after the product master (re-run B with merged names), and the split forecast
  with tender records. Both need client data first.

Nothing here changes the dashboard forecast or authorizes a purchase.
