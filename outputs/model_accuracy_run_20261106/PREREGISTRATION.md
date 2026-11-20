# Pre-registration — rolling-origin accuracy study (6 November 2026)

Written and hashed BEFORE any candidate was fitted or scored in this study. Evidence class: **retrospective, development-grade**. Every outcome month 2020-01–2026-09 has already been inspected by earlier studies, so nothing here is an untouched test and no result may be reported as one.

Source: `outputs/local_data_model_validation_20261105/source-area.json` (dataset e87cae21…ff10, fact version 0; fixed itemized all-buyer PHP scope, contracts excluded). Unit PHP net sales, not medicine units. Months with zero eligible records are missing, never zero-filled.

Series (longest contiguous run ending 2026-09, minimum 60 months): company (sum of all labels), BATANGAS, HOSPITAL, QUEZON. Separate bottom-up target: sum of BATANGAS+HOSPITAL+QUEZON over their common run.

Origins: every month with ≥24 months of history and target ≤ 2026-09. Leads 1, 3, 6. All forecasts use only data at or before the origin.

Comparators (fixed before fitting): mean_3, mean_6, seasonal_naive_12. Reference = the one with lowest all-case WAPE per series/lead; a candidate is compared with this reference.

Candidates (all parameter-free or fixed here; no tuning on outcomes): median_6; winsor_mean_12 (clip trailing 12 to its 10th/90th percentile, mean); combo_equal (mean of mean_3, mean_6, seasonal_naive_12); combo_robust (mean of mean_3, mean_6, median_6); bias_mean_6 (mean_6 divided by 1 + mean past signed relative error over the last up-to-12 origins whose target ≤ current origin, needs ≥6 such origins, otherwise mean_6).

Metrics: WAPE = sum|e|/sum|actual|; normalized bias = sum(pred−actual)/sum|actual| (negative = underforecast). Paired difference = WAPE(candidate) − WAPE(reference) on identical cases.

Uncertainty: moving-block bootstrap, block length 3, 4,000 draws, seed 20261106, 95% percentile interval, pairs resampled together.

WIN RULE (all required): (1) interval of the paired WAPE difference excludes 0 on the negative side; (2) |normalized bias| ≤ 5%; (3) the point difference is negative in both halves (targets ≤ 2024-12 and ≥ 2025-01). Anything else is "not shown". All candidates are reported; none are deleted.

Intervals (empirical): 80% interval from the 10th/90th percentile of past relative errors (actual/forecast − 1) of reference model at same lead, using only origins whose target ≤ current origin, ≥12 such errors. Report coverage and mean width. Nominal 80%; coverage within 70–90% is reported as "adequate", otherwise "miscalibrated".

Bottom-up: compare WAPE of sum of three area forecasts (same model) with direct forecast of the summed series, same cases.

Not run here (reason recorded): ABC rank policy (no product-year financials retained locally; needs controlled Gold read), prospective forecast (no November snapshot), external variables and Prophet (no reviewed joins/dependency).
