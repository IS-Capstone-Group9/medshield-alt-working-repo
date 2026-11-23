# Pre-registration: count-target study (23 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, recorded before the first execution:

`57187143c842e1a514b74e7f47a1d73fa14dd8851e93adb8a6a3662bab04a58b`

Question: with the same method (mean_6), are routine lines or routine delivery receipts more predictable than routine
pesos on the same 33 test months? Two primary hypotheses with a Bonferroni-adjusted 97.5% interval. Count-target
challengers are secondary. One execution; `run.py` refuses to run if `results.json` exists.

Input check before freezing (no scoring): `monthly_counts.csv` reproduces the routine pesos and routine line counts of
`forecast_second_chance_20261118/cells.csv` exactly in all 107 months.

Synthetic checks only, before freezing:
- On 1..12: mean_3 11, mean_6 9.5, mean_12 6.5, naive 12.
- SES on a constant series returns the constant.
- The WAPE and bias formulas, period lists (24 development, 33 test) and bootstrap block lengths checked.

No study result was viewed.

Disclosed limits: the test window was used by earlier rounds, so results are retrospective. A count forecast answers a
different question (activity) from a peso forecast (value). It is not a replacement for peso budgets.
