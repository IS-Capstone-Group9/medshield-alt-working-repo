# Pre-registration: model redirect study (23 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, recorded before the first execution:

`073aa1e04109b12c1f4c49012f53d77bc826764a2ab9854eb43a0b7f2c12d032` (second freeze)

**First execution (rules `091bcda9…`, commit `ae7b69e`) stopped at its self-check**
before scoring any new target. Its pesos input came from `monthly_counts.csv`, which differs from the benchmark's input
by at most 4e-9 PHP (summation order). That moved the optimized models (SES, HOLT_DAMPED, HW_DAMPED, COMBO, RF) by up to
0.28 WAPE points. Rebuilding pesos exactly as the benchmark did reproduces all 23 stored results (difference 0). That is
the only change in this second freeze. No receipts, lines or quarterly result was viewed.

All 23 model families of the multi-scale benchmark (imported unchanged, same settings and win rule) on four routine
targets: receipts per month, lines per month and pesos per month (all 23 models), and receipts per quarter (12 models).
Each model is assigned to the target where it does best relative to the reference. It "earns" that target only by
passing the win rule there. Self-check: the pesos target must reproduce the benchmark's stored results for all 23 models,
or the run stops. One execution; `run.py` refuses to run if `results.json` exists.

Synthetic checks only, before freezing:
- Period lists: 24 development and 33 test months; 8 and 11 quarters.
- Prophet date labels.
- MEAN6 on 1..12 gives 9.5.
- Theta on a constant series returns the constant.

No study result was viewed.

Disclosed limit: the test window was used by earlier rounds, so results are retrospective.
