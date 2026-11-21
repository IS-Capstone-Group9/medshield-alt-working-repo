# Monthly sales model evidence — 2 November 2026

**The new uncertainty experiment did not pass its fixed selection rule. Point
accuracy is unchanged. No model was activated.**

For a client: the existing mean-six-month forecast is a historical comparison,
not a dependable medicine order quantity. Sales spikes remain hard to anticipate
from prior sales alone. An 80% empirical interval is a range tested on past cases;
it is not an 80% guarantee for the next month. Show the number of cases, observed
coverage and actual period beside every range.

The target is original-itemized eligible signed net sales in PHP, Contracts
excluded. It is not complete-company sales, physical medicine demand or verified
inventory. Source/table/version/receipt identities are retained in
[results](study/results.json). Existing source vintages and warehouse custody
were not independently checked in this offline study.

## Point-accuracy evidence

Four frozen baselines were independently reproduced on the same 30 one-month
cases: 19 development, seven retrospective audit, four already-inspected extension.
None of these windows is an untouched prospective test. [Complete point metrics](study/point_metrics.csv)
retain MAE, RMSE, signed bias and WAPE for every baseline/window.

| Unchanged mean6 | Cases | WAPE (error) | Normalized signed bias |
|---|---:|---:|---:|
| Development | 19 | 71.66% | +2.83% |
| Retrospective audit | 7 | 58.23% | −37.66% |
| Inspected extension | 4 | 56.53% | −26.35% |

WAPE is total absolute error divided by total absolute actual sales; it is not
accuracy or the percentage error for every month. Negative bias means aggregate
underforecasting. A point prediction of zero is different from unavailable data.

Prior point-model families were already examined; this study does not repeat
their tuning. The [prior occurrence study](../../occurrence_rates_20261101/README.md)
shows why even its development-qualified candidate cannot be described as a
reliable replacement: WAPE improves 71.66→67.11% in development but worsens
58.23→60.17% in audit and 56.53→70.02% in extension. The [grouped experiment](../../grouped_sales_forecast_20261101/README.md)
and [component study](../../component_accuracy_20261031/README.md) likewise do not
establish an acceptable new one-month point model. These are inherited findings,
not fresh executions here. No 10%/5% point-error target has been met.

## One new interval experiment

The [plan](PLAN.md) preceded immutable [registration](study/protocol.json)
and [protocol hash](study/protocol-hash.json). One fixed candidate compares signed
residuals divided by each origin's preceding-six-month absolute financial scale
against a symmetric absolute-error reference. Both use 24 completed one-step
errors and the unchanged mean6 point forecast. No alternative window, rank,
scale, parameter search or subsequent point-model choice was tried.

| Window | Reference coverage | Candidate coverage | Reference interval score, PHP | Candidate interval score, PHP |
|---|---:|---:|---:|---:|
| Development | 84.21% | 63.16% | 14,303,981.50 | 13,968,453.34 |
| Retrospective audit | 71.43% | 85.71% | 16,728,513.46 | 15,164,057.92 |
| Inspected extension | 25.00% | 75.00% | 38,241,787.82 | 32,043,663.36 |

Lower interval score balances narrower ranges against penalties for misses;
coverage is the fraction of actuals inside the inclusive range. Development
score improves only 2.35% while coverage falls; the candidate fails both the
at-least-5% score improvement and coverage-at-least-80%/reference guards. Its
later improvements cannot rescue that failed frozen choice. The [selection](study/selection.json)
retains the reference solely for this offline study. Even the reference misses
nominal coverage in later windows and is not approved for operational use.
The four-case extension is especially small. All widths and scores remain in
[interval metrics](study/interval_metrics.csv), including the very wide extension
candidate ranges (mean width PHP29.51 million).

The candidate is empirical research; no exchangeability or calibrated confidence
claim is made. Temporal dependence can invalidate simple coverage guarantees;
see [Barber and Pananjady, 2026](https://proceedings.mlr.press/v313/barber26a.html).
That reference supports this limitation, not a guarantee for our recipe.

## Actual verification

- [Pre-execution tests](tests-before.txt): nine new hand/boundary tests pass.
- [Final tests](tests-final.txt): 12 tests pass, zero skips, including the existing
  forecast-report regression tests. Tests cover hand arithmetic, interval score,
  completed-target cutoff, future-value invariance, signed currency scaling,
  missing/nonfinite/zero-scale behavior, incomplete cohorts, audit-selection
  rejection and partial/protocol-drift overwrite rejection.
- [Execution](execute.txt): 120 baseline points, 60 interval cases, 30 issue traces,
  zero failures, 12 point groups and six interval groups. Local elapsed computation
  is about 0.072 seconds; this is not a measured speedup or gateway latency result.
- [Independent verification](independent-verification.json): **6,671 checks pass**.
  The standalone [verifier](verify_independent.py) imports no application model or
  metric functions. Fraction arithmetic reconstructs source-based baselines, all
  720 completed calibration rows, quantile ranks, every interval/point metric,
  source/code/test/protocol identities, frozen selection and CSV parity. Money
  tolerance is PHP0.000001; percentage tolerance is 1e-10.

Reproduction from repository root (new absent destination for another execution):

```powershell
python -X utf8 -m unittest services.tests.test_company_accuracy_evidence services.tests.test_report_forecast_metrics -v
python -X utf8 -m services.analytics_service.jobs.run_company_accuracy_evidence --mode register --source outputs/wp4_forecast_tournament_20261030/source.json --reference outputs/wp4_new_tournament_20261030/results.json --output <new-absent-output>
python -X utf8 -m services.analytics_service.jobs.run_company_accuracy_evidence --mode execute --source outputs/wp4_forecast_tournament_20261030/source.json --reference outputs/wp4_new_tournament_20261030/results.json --output <same-registered-output>
```

The retained verifier exclusively creates its receipt; do not overwrite it or
rerun it unchanged against a different study. Current registered code, tests and
input hashes bind this execution. Root owns integrated source/diff evidence.

## Ownership and remaining work

Data Analyst owns the new offline evidence module, job, tests and this packet;
Orchestrator owns integration, canonical guidance and project memory. Review mode
is self-review with separate arithmetic recomputation. No production pointer,
stored original selection, source, warehouse, API, frontend or server changed.

Applied `.skills/analytics-frameworks.md` for same-case metrics/as-of limits,
`database-standards.md` for source/grain identities and missingness,
`business-analysis-frameworks.md` for decision versus measured benefit, and
`coding-standards.md`, `testing-standards.md`, `technology-stack.md` for isolated
offline implementation and focused reproducible verification.

The requested point-accuracy gain remains unresolved. Source/business owner
provides legitimate dated order/revision information for the documented
[surge-to-signal handoff](../../surge_signal_investigation_20261101/README.md).
Data operator supplies a controlled October successor snapshot and custody for
the existing November issue design; model owner records any missed window
honestly and performs a separately declared prospective comparison before future
outcomes. Never backdate an issue, retune on inspected later windows, convert PHP
into medicine units, or activate a candidate merely because software checks pass.
