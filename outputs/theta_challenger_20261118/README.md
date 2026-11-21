# Non-seasonal Theta challenger and order-aware feasibility — 18 November 2026

**Theta did not lower WAPE. Order-aware regression could not be fitted because no verified issue-time order archive was identified in the checked sources.** mean_6 remains the reference. This is a completed offline experiment, with the order-input limitation explicit; no dashboard, model activation or procurement approval changed.

## Same-case result

Assessment: **33** calendar one-month-ahead routine-itemized PHP targets, January 2024–September 2026. All Theta/reference predictions are available.

- Theta WAPE **33.3752%**, versus mean_6 **32.6732%**: **0.7020 percentage points higher**, or **2.1484% higher relative error**.
- Theta normalized bias **−16.7174%**, versus **−20.0268%**: less underforecasting, but still outside the ±5% guard.
- Theta MAE **₱1,240,483.37**, versus **₱1,214,393.29**; RMSE **₱1,926,751.40**, versus **₱2,024,049.40**. Lower RMSE does not imply lower absolute-error-based WAPE.
- Theta has lower absolute error in **17/33** months. The 90% paired mean absolute-error-difference interval is **−₱155,134.30 to +₱185,914.80 per month**, crossing zero. Half-window differences are **+₱961,142.96** and **−₱100,170.31**, so both-halves improvement fails.
- The exploratory numerical guard is **not met**: bias, paired interval and both-halves checks fail. Full coverage passes. No claim of statistically established inferiority follows from the higher point WAPE alone.

Development: 24 targets in 2022–2023, Theta WAPE **48.6253%** versus **46.8337%** for mean_6. No choices were changed after viewing development or assessment outcomes. All **57/57** fits are available, with **zero** retained fit warnings.

[Comparison chart](comparison.png) · [57-row prediction/error CSV](predictions.csv) · [complete result and fit traces](results.json)

## What was fixed before fitting

[Protocol](PROTOCOL.md), [registration](registration.json) and [digest](registration.sha256) freeze one candidate: statsmodels **0.14.6**, θ=2, no seasonal adjustment/test, OLS drift plus fitted SES (`use_mle=False`), origin-local scaling, no uplift/clipping or search. Exceptions/convergence warnings/nonfinite outputs remain unavailable without baseline substitution.

Theta needs equally spaced data. It uses the latest uninterrupted origin-known calendar run, minimum 24 observations; for this source that starts January 2020. Earlier calendar gaps are not compressed or filled. The target months, lead, actuals and mean_6 reference match the previous routine comparisons, but Theta's training history differs from missing-aware SARIMA's earlier calendar history. The reference remains the last six recorded observations before each target.

The [fresh read-only Gold capture](capture.json) contains 107 aggregate source-month controls, the 117-month calendar, raw decimal values, exact SQL and source identity. Dataset `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`, fact v0; months below 50 eligible lines remain unavailable, and eligible monthly documents ≥₱500,000 are excluded from routine PHP. The captured history hash **2e600040f63cf6149ed5b4bc52f8594fe85e2a080fbb3e04cfb8efee9f18e3a6** matches the earlier seasonal comparison. Actual historical entry/availability vintages remain unverified.

These outcomes were previously inspected. A [frozen declaration](registration.json) retains the same candidate/target/lead for possible confirmation on the first 12 eligible unseen accepted target months after September 2026. Current status: **0/12**, no prospective score. The historical failure does not justify promoting Theta, changing its settings on the assessment window or activating a forecast.

## Order-aware regression: scoped input check

[Feasibility receipt](order-feasibility.json) records repository/source-contract inspection and current warehouse name/schema metadata discovery. The advance-event CSV contains a header and **zero data rows**. The sole matching warehouse table is delivered contract financial history; its schema has delivery dates/amounts, but no verified known-at/available-on, expected-delivery-month or snapshot revision/cancellation evidence. Delivered outcomes cannot be reconstructed backward into advance knowledge.

No regression was fitted, no order amounts were invented and no restricted contract product details were requested. This scoped search does not claim that no archive exists elsewhere. The source steward can provide permissible aggregate amounts, expected delivery months, issue-time availability/revisions, cancellations/reschedules, attributable completeness/linkage and compatible routine-itemized scope. Then a separate fixed order-aware challenger can be compared against mean_6 on identical origins/targets without double counting.

## Actual checks and reproducibility

- `python -X utf8 -m unittest services.tests.test_theta_challenger services.tests.test_tender_snapshots -v`: **8 pass**, including missing-calendar resets, analytic constant/signed/zero values, unavailable fits, reconstructible Theta arithmetic, missing archive and future/unmapped/cancelled event exclusion. [Log](unit-tests.log).
- `python -X utf8 outputs/theta_challenger_20261118/verify.py`: **1,016 assertions pass**. Independent standard-library/Decimal source, calendar/origin/reference, OLS/SES/Theta forecast reconstruction, WAPE/bias/MAE/RMSE, paired bootstrap/guards, prior reference and CSV/sealed hashes. It does not independently re-optimize alpha or verify historical entry vintages. [Receipt](verification.json).
- The actual [run-once guard](guard-check.json) rejects a second execution before fitting and preserves result bytes. Frozen code/protocol/input hashes remain unchanged.
- From `backend`, `npx --no-install tsc --noEmit -p tsconfig.scripts.json` passes. No frontend/runtime change, browser test or application build is required; running user services and unrelated work remain preserved.
- [Comparison PNG](comparison.png) is a source-bound scientific figure generated without fitting and visually reviewed. Exact values are retained in CSV/JSON. Review mode is implementer self-review; no independent reviewer or business/adviser acceptance.

To reproduce checks, run the verifier and focused tests above. Do not rerun `run.py run` into the sealed directory. A new run requires a separately justified frozen attempt; `run.py freeze` does not overwrite an existing registration. Use `PYTHONPATH` set to the repository root for runner invocation. No repository artifact supplies runtime dashboard fallback.

Code/input identities, scoped checks, remaining gates and next owners: [handoff](handoff.json). Working Chapter 4 text is updated; formatted manuscript review remains separate. The gateway's existing immutable 36-entry review is unchanged; this additional Theta result is recorded offline and in the canonical model register.
