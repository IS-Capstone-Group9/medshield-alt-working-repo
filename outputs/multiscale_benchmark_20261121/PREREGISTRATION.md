# Pre-registration: multi-scale benchmark of all model families (21 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, recorded before the first execution:

`6b856a0048b2957422597d8b55598b3a4e70f79ca88878734b6fd9ada6959438`

Before freezing, every model was smoke-tested on a synthetic seasonal series (all returned finite forecasts) and the
irregular-demand methods were checked by hand (Croston 1.667, SBA 1.583 on a 0-0-5 pattern). No study result was viewed.
Libraries: statsmodels 0.15.0, prophet 1.5.0, scikit-learn 1.9.1, xgboost 3.4.1, lightgbm 4.7.0. One execution per scale;
failures reported as failures.
