# Available-data sales-model improvements — 18 November 2026

**Some historical errors decreased, but no replacement passed the full acceptance rule.** Four sales-only families, nine frozen settings and513 candidate forecast cases were evaluated, plus57 mean_6 controls. All predictions are available. The target is the same company routine itemized net PHP at calendar lead1. Development uses24 targets2022–2023; assessment uses33 previously inspected targets January2024–September2026. No orders, disease/weather features or new data were required or fabricated.

The development-selected local-scale Ridge (alpha100) achieved **31.7942% assessment WAPE**, compared with **32.6732% mean_6**:0.8790 percentage points lower (2.6903% relative). The earlier reported larger-feature/all-history Ridge on this target was **41.9798%**, so this is a real retrospective improvement to the Ridge recipe. The new model uses three normalized lag features, origin-local scaling and at most36 completed training rows, with alpha chosen on development only. Training history and feature definitions changed; this is not a reproduction of the older Ridge.

The development-selected recent-weighted mean reached **32.5446%**, exponential smoothing **32.7971%**, and residual-corrected mean **35.8556%**. The overall method selected by development WAPE was the recent-weighted mean, **not** Ridge. All nine settings and their metrics remain in `results.json`; do not switch the overall choice using assessment scores. Origin-local bias correction reduced underprediction but increased WAPE, illustrating why an automatic uplift is not enough.

**Why mean_6 remains the operational reference:** all four family-selected settings fail the same full numerical guard. For Ridge, bias remains **−15.1562%**, the90% paired absolute-error-difference interval spans **−₱202,460.96 to +₱102,325.98 per month**, and the first half's absolute error is₱42,068.02 worse while the second half improves. Weighted averaging also fails paired/bias/both-halves guards. These are exploratory results on already-seen history, not prospective confirmation or business/model acceptance. Genuine peaks remain scored. Historical source entry vintages are still unverified.

## Method and evidence

- `PROTOCOL.md`, `registration.json`: hypotheses, exact nine-setting grid, development-only selection, numerical guard and source/code/environment identities frozen before this run. No settings added after scoring. Registration does not turn previously inspected outcomes into untouched data.
- `models.py`, `run.py`: recent weights1–6; SES alpha0.2/0.5/0.8; capped trailing6/12 completed residual correction; normalized Ridge alpha1/10/100. All candidates require24 contiguous origin-known observations; missing months reset the run instead of becoming zero. No baseline substitution on failures.
- `selection.json`: written before any assessment forecasts were generated. One configuration per family and the overall development choice are retained.
- `results.json`, `predictions.csv`: all570 development/assessment/configuration cases, original targets and references, full origin-local histories/parameter traces, complete metrics and selected-family guards. SHA-256 seals are in the verification/guard receipts.
- `comparison.png`: source-bound figure generated from saved results without fitting.
- `sales-adaptation-review.html`: inline comparison of the four development-selected family settings, all nine settings and selectable33-month errors. Desktop/mobile local browser checks pass:5 selected/reference rows,10 full settings,33 monthly rows, actual selector value updates, no page errors or outer mobile overflow. Both screenshots visually reviewed; narrow tables retain horizontal scrolling.

Source is the retained `outputs/theta_challenger_20261118/capture.json`: dataset e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10, fact0, original candidate policy,107 source-month controls and117 calendar months with104 recorded observations. Its capture was freshly checked in the earlier Theta turn; **this run reused it**, without a new warehouse request. Original CSV cells independently reconcile monthly sums/line coverage. History still ends September2026 and provides **zero new accepted months**.

## Verification and next step

Ten focused tests passed before fitting: signed/constant and currency scaling, genuine zero vs unsupported zero-scale Ridge, missing calendar reset, target/future mutation, cap arithmetic, origin-local bounded Ridge training, development choice, unavailable-fit/denominator behavior and run-once refusal. Independent `verify.py` passes **33,556 assertions** over source/calendar/coverage, Decimal forecast/metric reconstruction, augmented least-squares Ridge coefficients, paired bootstrap, selection, all CSV values and unchanged frozen/prior files. This is a separate numerical calculation by the implementer, not an independent human review. The actual second-run refusal is tested separately and preserves all result bytes.

Commands from repository root:

```powershell
python -B -X utf8 -m unittest discover -s outputs/sales_only_improvement_20261118_2f24b69e -p test_models.py -v
python -B -X utf8 outputs/sales_only_improvement_20261118_2f24b69e/verify.py
python -B -X utf8 outputs/sales_only_improvement_20261118_2f24b69e/check_guard.py
```

Do not rerun the sealed runner to refit into this directory. The registered R1 seasonal ETS/R4 blend and all prior results are unchanged; this experiment does not replace their frozen new-month queues. Model owner should retain these settings for any separately governed future comparison and wait for actual untouched accepted outcomes. No model activation, dashboard/API change, warehouse write, source correction, new objective credit, manuscript acceptance or procurement authority.

Accountable Data Analyst applied/reused worker/execution, analytics, database, business-analysis, coding/testing/technology and source/forecast contracts. No delegated agent or separate reviewer. Active user services and unrelated dirty changes preserved; no shared frontend build. The legacy Canvas SDK was present but no MedShield-managed canvas workspace was provisioned in the local inventory; results are delivered through the available inline comparison and source-bound figure instead of claiming a working legacy canvas. The originally catalogued visualize version disappeared during the turn; the installed bundled visualize skill was located and read before authoring the comparison.
