# Pre-registration — Prophet and Prophet with external regressors (18 November 2026)

Rules are the docstring of [run.py](run.py). Current SHA-256, recorded here and committed **before the scored execution**:

`a9eb450c6d2ff549ef15fd2124a67b0bc60e42441685de04b62d3467d4258f49`

## Amendment (environment only)
The first registration (SHA-256 `2473ca090bab050a738d14c41512996b1903f72c4c8140660110affae21e6583`, commit 84feeaf) named prophet 1.1.6. Its only execution stopped while
constructing the first Prophet model ("'Prophet' object has no attribute 'stan_backend'"): prophet 1.1.6 has no working
compiled backend for Python 3.13. No model was fitted and no prediction or score was produced. The docstring was changed
only in the version string (1.1.6 → 1.5.0); every model setting, regressor, period and rule is unchanged.

Environment: prophet 1.5.0 in `.venv-predictive` (recreated 18 Nov 2026; synthetic smoke fit only). Inputs are committed files of earlier studies.

- PRO: Prophet with yearly seasonality. PRX: the same plus Quezon rainfall, dengue DII, leptospirosis DII and ONI, each
  lagged one month (known at forecast time). Targets: company total and routine net sales, lead 1, test 2024-01 to 2026-09.
- Standard win rule against the 6-month mean.
