# Pre-registration — previously untested predictive models (20 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, committed **before the first execution on real data**:

`429a0fccae07f8ec3e74025587db5117a98b040ec39cc452a63b2b0479d1da30`

Environment: Python 3.13.3, torch 2.15.0+cpu, lightgbm 4.7.0, chronos-forecasting 2.3.2, timesfm 3.0.2, numpy 2.5.5. A `--smoke` mode was run beforehand on random numbers only, to check the code runs; it computes no result on real data.

Selection on 2022–2023 only; one test on 2024–2026 against mean_6. Other candidates' test results are exploratory.
