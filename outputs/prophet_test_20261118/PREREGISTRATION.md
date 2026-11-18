# Pre-registration — Prophet and Prophet with external regressors (18 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, recorded here and committed **before the first execution**:

`2473ca090bab050a738d14c41512996b1903f72c4c8140660110affae21e6583`

Environment: prophet 1.1.6 in `.venv-predictive` (recreated 18 Nov 2026). Inputs are committed files of earlier studies.

- PRO: Prophet with yearly seasonality. PRX: the same plus Quezon rainfall, dengue DII, leptospirosis DII and ONI, each
  lagged one month (known at forecast time). Targets: company total and routine net sales, lead 1, test 2024-01 to 2026-09.
- Standard win rule against the 6-month mean.
