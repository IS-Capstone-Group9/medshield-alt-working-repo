# Pre-registration: transformation round 2 (21 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, recorded before the first execution:

`600cf3da8519c627fb8e2171cf3da7e5d9ac36b2802e55f04b55c44167fb5c98`

Before freezing, the transformations were checked on synthetic series only: Box-Cox returns a constant series unchanged
for each base model and lambda; STL adds back a pure seasonal pattern exactly (108.66 expected and returned); OLS
reconciliation leaves coherent forecasts unchanged and pulls an incoherent total between the parts (8.25 for 9 vs 6); a
non-finite forecast falls back to MEAN6 and is counted. No study result was viewed. Libraries: statsmodels 0.15.0, numpy.
One execution; failures reported as failures.
