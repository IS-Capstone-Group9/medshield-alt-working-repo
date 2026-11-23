# Pre-registration: model redirect study (23 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, recorded before the first execution:

`091bcda997ac41489a30bcd8d022add76458074f41b90a7e165bf81e28b5d578`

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
