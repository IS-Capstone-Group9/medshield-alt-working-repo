# PD0 and bounded PD2 registration — 6 November 2026

Written before the new comparison is executed. Accountable Orchestrator/Data Analyst, sequential self-review. All 2020–2026 outcomes were previously inspected: **retrospective development only**, no untouched-test claim, model activation, source correction, business decision or adviser amendment.

## Scope and identity

Offline only. Use the retained area-month capture in outputs/local_data_model_validation_20261105/source-area.json. Sum each eligible area/month once for company; keep BATANGAS and QUEZON separately. Follow the original study's longest contiguous observed run ending 2026-09 (minimum 60 months). No zero filling, hard-month removal, source/pin replacement, Gold rebuild, fit or network access.

PD0 freshly reconstructs mean_6 point-target controls at leads 1, 3 and 6, and trailing_sum total-target controls at horizons 3, 6 and 12. Previously reported all-recorded sensitivity figures are imported from signal_profile_gaps.json as **inherited arithmetic sensitivity**, not recomputed or relabelled approved company sales. No controlled monthly all-recorded input is retained in that packet: new per-case/horizon scoring on that target remains blocked until supplied and reconciled. Reconcile fresh company lead-1 mean_6 against the earlier 49.67% result and four PD2 trailing-total controls against horizon_results.json. Any discrepancy beyond metric tolerance stops the run.

PD2 tests only BATANGAS and QUEZON totals at h = 6 and 12 (four cells). Base-sales targets wait for D3 and a controlled split; no base threshold is chosen here. The itemized target remains the technical working default while D2 is pending. Its records/units/coverage remain candidates, not complete company demand.

## One fixed PD2 challenger

For each origin, let B be the sum of the last h observed months and A the immediately preceding h-month sum. Reference = B. Challenger = B × [1 + 0.5 × (B/A − 1)] when A > 0; otherwise challenger = B, with the fallback counted and reported. No clipping, alternate window, threshold sweep or later correction. Negative and zero observations/predictions are retained. Exactly one new recipe, four evaluations; no fitted estimator.

Use at least 24 months at origin (or 2h if larger), every eligible origin and the full next h-month actual total. Calendar windows must be contiguous, unique and finite; invalid inputs stop instead of being repaired. Every candidate/reference pair has identical origins, target endpoints and actuals. Changing post-origin values cannot alter a prediction.

## Metrics and win/stop rule

MAE/RMSE and signed mean bias in PHP; WAPE and normalized bias as percentages, denominator sum of absolute actual totals. FVA = reference WAPE − challenger WAPE in percentage points; relative FVA = 100 × (1 − challenger absolute-error sum / reference absolute-error sum), unavailable for a perfect reference. Zero absolute-actual denominator leaves percentage metrics and win unavailable.

Per cell, report paired WAPE difference (challenger minus reference), a 95% moving-block bootstrap interval with block length h, 4,000 draws and NumPy seed 20261106, and differences in two fixed endpoint groups: through 2024-12 versus from 2025-01. Win requires interval upper bound < 0, challenger absolute normalized bias ≤ 5%, and negative point difference in both groups. Require at least 2h cases for the bootstrap and at least one case in each group; otherwise no win. Overlapping totals and four exploratory comparisons prevent any family-wide or future-accuracy claim.

Any zero-denominator bootstrap resample makes the interval unavailable; no redraw or dropped sample. Stop after this one registered recipe regardless of result. Report every cell and fallback count; no tuning or replacement recipe on these outcomes. Do not repeat prior median/winsor/combination, ABC-rank or failed interval studies. No prospective or approved-accuracy improvement claim even if a retrospective rule passes.

## Freeze, attempt ledger and verification

After code/input preparation and before scoring, write an immutable registration manifest binding this document, input files and implementation hashes. Evaluation refuses changed/missing hashes and refuses to overwrite an existing results.json. The run ledger reports one new recipe, four evaluations and zero fitted models; historical study receipts are linked separately, with no invented complete historical trial total.

Unit tests cover hand-solvable totals, unsupported/missing data, nonpositive anchors, perfect-reference FVA, identical-candidate non-win and future mutation. A separate verifier recomputes case windows/predictions and metrics with Decimal and separately reconstructs the seeded bootstrap differences. Tolerances: PHP values 0.000001; fraction-scale metrics 1e-10 (percentage values 1e-8). Input/implementation/registration hash failure, source-control mismatch or failed checks keeps execution open, never approved.

PD3 volatility scaling is a subsequent registration, not a run or candidate attempt here. Its original calibration guard remains unchanged. Prospective work waits for controlled November history and the registered December issue window.
