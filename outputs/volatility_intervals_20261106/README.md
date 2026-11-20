# PD3 volatility-scaled ranges — 6 November 2026

**The one registered retrospective attempt meets the original aggregate coverage guard, narrowly. It does not establish future calibration, better point accuracy or operational readiness.** The pre-2026 sensitivity fails the guard. Point references, runtime, source pins and publication state are unchanged.

Accountable Orchestrator; Data Analyst/QA responsibilities performed sequentially. Same-agent self-review with separate numerical implementation, not an independent human review. Applied repository product-management, analytics, coding, testing and stack skills; reused current business-definition/database/security guidance to preserve populations, provenance and offline/runtime boundaries.

## Result and practical limits

Candidate mean coverage is **75.7081%**, with **12/15 cells** inside 70–90%; unchanged guard is mean 75–85% AND at least 12 cells inside 70–90%. Same-case prior recent-24 conformal comparator: mean **76.1247%**, **11/15** cells in band. This is an aggregate rule pass, not uniform improvement: mean coverage is slightly lower, and company lead 6 covers only **13/24 (54.17%)**. HOSPITAL and three-area lead 6 each cover **11/17 (64.71%)**.

There are **423 case evaluations** across overlapping series/leads, not 423 independent observations. Cell sizes are **17–39**. Mean relative interval width (unweighted cell average of width/forecast) rises from **164.54% to 191.65%**. Mean PHP width, averaged across differently sized cells, is about ₱5.43M vs ₱5.45M and is not a common decision-scale benefit. On pre-2026 targets only, candidate mean coverage is **75.2893%**, but only **11/15** cells are in band: **FAIL**. It cannot rescue or replace the primary result, and shows the pass is not stable under this sensitivity.

| Cell | Candidate hits/n | Candidate coverage | Same-case C coverage | Candidate width/forecast | Same-case C width/forecast |
|---|---:|---:|---:|---:|---:|
| company_L1 | 32/39 | 82.05% | 84.62% | 190.4% | 171.0% |
| company_L3 | 25/33 | 75.76% | 81.82% | 204.7% | 150.2% |
| company_L6 | 13/24 | 54.17% | 66.67% | 186.5% | 208.2% |
| BATANGAS_L1 | 31/39 | 79.49% | 87.18% | 95.6% | 96.4% |
| BATANGAS_L3 | 28/33 | 84.85% | 87.88% | 92.5% | 88.4% |
| BATANGAS_L6 | 17/24 | 70.83% | 75.00% | 85.8% | 92.7% |
| HOSPITAL_L1 | 24/32 | 75.00% | 75.00% | 222.1% | 200.0% |
| HOSPITAL_L3 | 20/26 | 76.92% | 84.62% | 288.8% | 262.1% |
| HOSPITAL_L6 | 11/17 | 64.71% | 70.59% | 384.0% | 382.0% |
| QUEZON_L1 | 29/34 | 85.29% | 79.41% | 132.1% | 96.3% |
| QUEZON_L3 | 24/28 | 85.71% | 78.57% | 146.0% | 99.0% |
| QUEZON_L6 | 16/19 | 84.21% | 89.47% | 135.2% | 103.9% |
| three_area_sum_L1 | 24/32 | 75.00% | 62.50% | 160.5% | 140.4% |
| three_area_sum_L3 | 20/26 | 76.92% | 53.85% | 223.0% | 131.1% |
| three_area_sum_L6 | 11/17 | 64.71% | 64.71% | 327.6% | 246.2% |

These are monthly point targets at calendar leads 1/3/6, not 6-month totals. All actuals were already inspected; 2026 remains source-review-limited. PHP itemized sales excluding contracts is not medicine-unit demand. Negative and zero actuals stay scored. Inherited nonnegative interval floors can miss negative net revenue. Base/all-recorded branches were not manufactured from incomplete inputs.

## Frozen method and identity

[PREREGISTRATION.md](PREREGISTRATION.md) was written before implementation/scoring. At each origin, scale is RMS of the last six matured point-forecast errors, floored at ₱1. A prior absolute error is divided by the scale available at its original issue time. Use the last 24 matured normalized scores, minimum 12, with the fixed finite-sample 80% order statistic. No future target informs its interval. Both methods use the same positive point predictions and paired eligible origins. The existing mean_3/mean_6 references were read from the previous study, never reselected.

[registration.json](registration.json) and its SHA sidecar freeze protocol, runner, separate verifier, module, tests, retained input, old reference results and interval controls before scoring. Actual registration: `85b3953633660770c817503dc7b0793c89d9789cdb01a34a8d08783eface9237`. The tests' printed temporary-fixture hashes are not this registration. [identity.json](identity.json) records revision, dirty-file inventory and timezone. The registration binds exact code/input hashes; unrelated dirty work was preserved.

[attempt.json](attempt.json) records the single start; [completion.json](completion.json) seals result/case digests. [cases.json](cases.json) retains all eligible origin/target predictions, scales, calibration counts and both intervals. [results.json](results.json) retains full-original C controls as well as paired primary/sensitivity results and coverage/width differences. No earlier failed method was searched again: C was reconstructed only as the frozen comparator and reconciliation control. After all 15 C controls matched, one new method was evaluated, once. No post-result edits to frozen code, tests, inputs or protocol.

[experiment_ledger.json](experiment_ledger.json) carries forward the prior immutable ledger snapshot: the new programme now has **2 recipes, 19 cell evaluations, 0 point-estimator fits**. PD2 had 0/4 qualifying cells; PD3 has one aggregate 15-cell guard pass. These are different win units and must not be added as if comparable model wins. A complete historical experiment count is not asserted. No activation, source/business/adviser approval or formal objective-score change follows.

## Verification and acceptance

From repository root, set `PYTHONPATH=.` (PowerShell: `$env:PYTHONPATH=(Get-Location).Path`). Actual commands, in order:

```text
python -X utf8 -m unittest services.tests.test_volatility_intervals services.tests.test_measurement_contract services.tests.test_rolling_accuracy
python -X utf8 outputs/volatility_intervals_20261106/run.py freeze
python -X utf8 outputs/volatility_intervals_20261106/run.py run
python -X utf8 outputs/volatility_intervals_20261106/verify.py
python -X utf8 outputs/volatility_intervals_20261106/run.py check
python -X utf8 outputs/improvement_step4_20261106/run.py check
```

| Criterion | Status | Evidence |
|---|---|---|
| Hand examples, rank, warmup, delayed maturity, future mutation, signed/zero values, invalid inputs | PASS | 29 tests including existing helpers; tests-final.log |
| Manifest tampering and repeated-attempt refusal | PASS | Temporary isolated fixture in the same test suite; actual evidence never overwritten |
| Registration before single real score | PASS | freeze.log, registration.json, attempt.json, completion.json |
| All 15 original C controls reproduce | PASS | Runner stops before candidate scoring on mismatch; verifier also reconciles counts/coverage/width |
| Separate source/window/scale/interval/metric/guard reconstruction | PASS | 5,593 checks; independent-check.log and verification.json |
| Primary fixed coverage guard | PASS, narrowly | results.json, 75.7081%, 12/15 cells |
| Pre-2026 sensitivity guard | FAIL | results.json, 75.2893%, 11/15 cells; no retuning |
| Every cell individually within band | FAIL, 3 outside | Per-cell table; no uniform-calibration claim |
| Prospective/future calibration or point accuracy improvement | NOT VERIFIED | No untouched outcomes; point forecasts unchanged |
| Base-series/all-recorded/physical-unit extension | NOT VERIFIED / deferred | D2/D3, controlled monthly or unit inputs absent |
| Source, warehouse, gateway, UI and model publication changes | Not applicable | Entire work is offline; no service started or remote write |
| Final frozen integrity and original PD0/PD2 integrity | PASS | final-freeze-check.log; prior registration unchanged |
| Paired difference fields and new evidence links | PASS | final-freeze-check.log: 45 differences, 11 links |

Shared Current State uses CRLF. Plain `git diff --check` flags those carriage returns, including inherited lines; `git -c core.whitespace=cr-at-eol diff --check -- docs/CURRENT_STATE.md` passes without rewriting others' text. Owned Python whitespace also passes. No service was started; final ports 3000/5000 are free.

Separate verifier uses Decimal reconstruction and no experiment imports. Endpoint/width tolerance is ₱0.000001; fractional metrics 1e-10. The 29 tests passed before the real freeze; 28 passed in the earlier local test pass. Unit-test fixture manifests are temporary and never score actual inputs. Reproduction must use a distinct controlled registration/copy; the runner refuses an existing attempt/results rather than deleting evidence.

## Handoff

Stop the PD3 search here. Preserve this candidate as retrospective research; do not publish calibrated runtime intervals or use them for replenishment. Next implementable system work is Phase 4 plain-language/evidence-class/objective alignment, followed by documentation and final integration verification. D1 remains Adrian/adviser; D2 Adrian/client/source steward; D3 business owner. November-dependent prospective work retains its calendar/data gate. Original 12.5/33 = 37.9% remains formal; proposed delivery credit and adviser approval remain separate.
