# Pre-registration: decision-grain study (23 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, recorded before the first execution:

`4284a4eddcd32a22bf49c737eac391b38d2212020c0e8a0f62cf078feb7e27d0`

Four grains not tested before, each against its own simple reference:
- A: region × quarter
- B: buyer type × quarter
- C: company rolling 3-month total
- D: medicine ingredient × quarter, top-down share split against each ingredient's own mean

Any challenger in A–C is selected on 2022–2023 only. Test window: 2024Q1–2026Q3 (C: 31 monthly origins). Bonferroni over
four grains (98.75% interval). One execution; `run.py` refuses to run if `results.json` exists.

Input check before freezing (no scoring): `cells_grain.csv` reproduces the routine monthly totals of
`forecast_second_chance_20261118/cells.csv` exactly in all 107 months. Routine share 2020+: CALABARZON 87.4%, Unassigned
8.1%, Bicol 2.5%, MIMAROPA 1.9%; government 39.6%, hospital 31.7%, private 20.6%, other 8.1%.

Synthetic checks only, before freezing:
- On 1..8: NAIVE 8, MEAN2 7.5, MEAN4 6.5, SNAIVE 5.
- SES on a constant series returns the constant.
- Quarter mapping, period lists (27 quarters, 8 development, 11 test) and the zero-difference bootstrap checked.

No study result was viewed.

Disclosed limits:
- The test window was used by earlier rounds, so results are retrospective.
- Coarser grains have lower error partly because aggregation cancels errors. Each result is read as the error at the
  grain where a decision is made, not as a better forecasting method.
- mean_6 stays the company monthly reference (decision 017).
