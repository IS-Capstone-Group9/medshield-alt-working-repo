# External-feature and surge evaluator — fixture method evidence

The executable offline workflow now supplies sales-only / +DII / +RSI / combined
ridge ablations on identical complete origin cases. Demand surge labels use
origin-history p90. Logistic and histogram GBDT classifiers compare against
seasonal-month frequency; thresholds are selected exclusively on validation,
then frozen for the rolling audit. Metrics include precision, recall, F1,
trapezoidal PR-AUC and Brier; absent support remains unavailable.

`final/` is an actual CLI execution on **explicit synthetic fixtures**, not a
company clinical/territory study. Origin-local lagged external indices preserve
provider, modeled availability and unverified historical vintages. Missing
external cases are excluded identically and reported; a complete-case study
does not establish unbiased real-population performance. The tests independently
check hand metrics, future mutation, validation/audit isolation and required
review-evidence rejection. Input/code hashes are in the result.

Actual D1/D3/D4 reviewed cohorts and source publication/vintage evidence are
still needed for the real data evaluation. No fixture score enters the dashboard,
manuscript company findings, model promotion or procurement decisions. Use
`python -m services.analytics_service.jobs.run_external_surge_evaluation --help`
for the explicit-input CLI. Existing default retrospective regression remains
unchanged.

`python -X utf8 outputs/wp5_external_dii_rsi_ablation_20261030/verify.py` independently
recomputes confusion/Brier measures, checks complete-case provenance and binds
the actual input/code. `method/` retains the earlier pre-provenance-CSV attempt;
use `final/` for the checked output contract.
