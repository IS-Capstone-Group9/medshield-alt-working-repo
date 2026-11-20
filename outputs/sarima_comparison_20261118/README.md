# SARIMA analytical comparison — 18 November 2026

Delivered in **Forecast → Past accuracy → Models tested → SARIMA → View comparison**, or **Forecast → Research → SARIMA routine-sales comparison**. Reload the dashboard to pick up the new runtime.

The view contains one actual/SARIMA/mean_6 chart, WAPE and bias, fit coverage, development/assessment windows, largest misses, exact monthly values, fit warnings and a source-bearing CSV. It uses a checked Databricks candidate through the authenticated gateway. No Python runs during requests; repository files cannot substitute for unavailable warehouse evidence.

## Result and interpretation

On the **same 33 one-month-ahead routine itemized net-sales PHP cases, January 2024–September 2026**, the safer SARIMA specification has **38.3353% WAPE**, **₱1,424,840.27 MAE**, **₱2,053,519.14 RMSE**, and **−14.7346% normalized bias**. mean_6 has **32.6732% WAPE** and **₱1,214,393.29 MAE**. SARIMA wins in **11/33** individual months, but loses overall by **5.6621 percentage points** of WAPE. Its paired absolute-error-difference 90% moving-block-bootstrap interval is **₱32,396.68 to ₱482,632.51 per month**, above zero; it also fails the bias and both-halves criteria. mean_6 remains the reference.

All **57/57** safer fits (24 development plus 33 assessment) converged and produced finite results; **24** fits retain starting-parameter warnings (**23 development, one assessment**). No missing fit was replaced with a reference prediction. Missing source months stay missing. Development WAPE is 53.2432% versus 46.8337% for mean_6.

This is useful predictive **evaluation output**, not a successful replacement forecast. Already inspected months make it exploratory/retrospective. A diagnostic pass would still not establish future accuracy, physical medicine demand, business acceptance or procurement approval.

## Why the earlier result needed a reliability check

The original study's unconstrained/unscaled adapter suppressed warnings and did not reject nonconvergence. Replaying it reproduced both the earlier **35.9296% assessment WAPE** and **3,157,497,364,196.319% development WAPE**. The peak absolute development prediction was **₱1.0183 × 10¹⁸**, although that fit reported convergence. The finding is numerical instability in those observed fits; convergence flags alone are insufficient. The earlier artifacts remain unchanged.

The single fixed safer specification uses the same SARIMA orders `(0,1,1)(0,1,1,12)`, origin-local scale, invertibility/stationarity constraints, L-BFGS/200 iterations, and explicit finite/convergence rejection. It is a changed diagnostic specification, not a like-for-like claim that the old 35.9% improved to 38.3%. No hyperparameter search, clipping, weather/disease regressors or activation occurred. [Protocol](PROTOCOL.md) and [registration](registration.json) were written before fitting. Installed statsmodels 0.14.6 behavior was checked against its [model](https://www.statsmodels.org/v0.14.6/generated/statsmodels.tsa.statespace.sarimax.SARIMAX.html) and [fit](https://www.statsmodels.org/v0.14.6/generated/statsmodels.tsa.statespace.sarimax.SARIMAX.fit.html) contracts.

## Identity and architecture

- Source: second-chance study A's frozen cells, dataset `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`, fact version 0; CSV SHA-256 `3eb6d0fda374f80791f49c22ae2d02d269259783a57918ab1ff0e5648eb6b589`.
- Calendar: 2017-01–2026-09; fewer than 50 eligible source lines means missing. Routine excludes eligible delivery documents totaling at least ₱500,000 in a month. Fixed all-buyer research scope is independent of dashboard filters.
- [Payload](payload.json) SHA-256 `42eccc649caea3cbcc0a1d4583aa8725bdd172e8755febdcd0842061fbb2839f`; retains per-origin history hashes, numerical diagnostics, predictions, warnings, metrics and provenance. [Predictions CSV](predictions.csv) is the offline calculation companion.
- Immutable candidate: `workspace.medshield_warehouse.reference_sarima_comparison_42eccc649caea3cb_candidate`, Delta version 0. Prepare/apply/readback verification succeeded; [stage receipt](stage-receipt.json), [fresh verification](stage-verification.json).
- `GET /api/sales/sarima-comparison`: auth required, no query parameters, no-store. Reads pinned candidate and current validated Gold monthly routine amounts; rejects table version/hash, source identity, calendar/coverage, reference and score mismatches. Missing/invalid evidence returns 503 with no predictions. No forecast pointer or production activation is changed.
- Checked revision is recorded in payload; existing unrelated working-tree changes and running dev processes were preserved. Final code hashes and checks are in `handoff.json`.

## Actual verification

- `python -X utf8 outputs/sarima_comparison_20261118/verify.py`: PASS, independent Decimal source conservation/reference/metrics, all training hashes, bootstrap and original score reproduction. [Receipt](verification.json).
- `python -X utf8 -m unittest services.tests.test_sarima_comparison -v`: **5 pass**, covering nonconvergence/nonfinite rejection, missing calendar/scale, no reference substitution, incomplete coverage and zero denominators.
- From `backend`: `npx tsx --test tests/sarimaComparison.test.ts tests/http-boundaries.test.ts`: **12 pass**, including actual isolated HTTP authentication/reset/scope/503 boundaries and source/candidate consistency.
- From `frontend`: `npx playwright test e2e/sarima-comparison.spec.ts e2e/capstone-panels.spec.ts --workers=1`: **8 pass**; synthetic transport fixtures for window/export agreement, unavailable gaps, reload clearing/recovery, keyboard navigation and mobile fit.
- Additional affected-workspace regression: `npx playwright test e2e/ui-simplification-structure.spec.ts e2e/forecast-workspace.spec.ts --workers=1`: **12 pass**. `npx tsx --test tests/readiness.test.ts tests/sarimaComparison.test.ts` from `backend`: **8 pass**, including four readiness/register checks in addition to the four already-counted SARIMA checks.
- From `frontend`, configured E2E credentials passed only through process environment: `npx playwright test e2e/sarima-comparison-live.spec.ts --workers=1`: **1 pass** against the running signed-in app and real gateway/Gold candidate; reconciles all 33 exported rows, exact table, scores, model-row navigation and 1440/390px layout. Screenshots visually inspected and retained as `sarima-live-1440.png` and `sarima-live-390.png`. No credentials or tokens retained in this packet.
- Frontend lint, frontend/backend TypeScript and backend script TypeScript checks: PASS.
- `node outputs/sarima_comparison_20261118/isolated_build.cjs`: isolated Next.js production compilation, TypeScript and static generation PASS. [Build log](frontend-build.log). Shared dev cache untouched. The temporary dependency junction caused standalone tracing warnings for files outside the temporary tracing root; this is compile evidence, not a deployment-package verification.

Self-review only. No independent reviewer, business/model/adviser approval, full formatted manuscript regeneration or deployment was performed. Next: user can inspect/export the comparison; model owner retains later untouched-data and promotion gates. Working Chapter 4 text includes the scoped result.

## Reproduction

The completed payload is intentionally write-protected by the runner. Inspect `registration.json` and `PROTOCOL.md`; preserve this run. For a genuinely new authorized experiment use a separate directory and freeze its identity before fitting.

```powershell
python -X utf8 outputs/sarima_comparison_20261118/verify.py
python -X utf8 -m unittest services.tests.test_sarima_comparison -v
```

Candidate staging, run from `backend`, follows `npx tsx scripts/stage-sarima-comparison.ts --prepare`, `--apply`, then `--verify`. Apply creates only the named new candidate and refuses to overwrite an existing version; reruns verify its contents. Dashboard readers never access this local output directory.
