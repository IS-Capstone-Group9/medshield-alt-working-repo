# PD0 measurement and bounded PD2 experiment — 6 November 2026

Accountable Orchestrator; Data Analyst/QA responsibilities performed sequentially, self-review. Request: continue after gateway closeout by reconciling the forecast target and registering supported experiments. **Retrospective development only: all outcomes were previously inspected. No fitted estimator, source/pin change, dashboard/gateway change, model activation or approval. No commit/push/deployment.**

## Outcome

Built and tested a reusable offline point/total-horizon measurement contract, reconstructed 18 itemized reference cells, reproduced company lead-1 mean_6 WAPE **49.6729356% on 57 cases**, and ran one pre-registered fixed growth recipe on four stable-total cells. **None passed the registered win rule. References stay unchanged.**

The [target decision packet](TARGET_DECISION.md) is ready for D1/D2/D3 owners. It distinguishes current itemized PHP research from unreviewed all-recorded sensitivity and physical-unit demand. The all-recorded packet contains aggregate scores only, so fresh monthly-case/horizon scoring on that target is explicitly not verified. No pipeline/parser rerun or raw-record reconstruction was used to manufacture the missing series.

## Registration and implementation

[PREREGISTRATION.md](PREREGISTRATION.md) was written before implementation/evaluation. After code/input preparation and 20 passing tests, [registration.json](registration.json) froze the protocol, inputs, retained source/control artifacts and implementation hashes before scoring; [freeze.log](freeze.log) records the digest:

`94a32168a6bf0dbbbbd5c7b19788246e56aa9a7ec78fab39f7869812c81c319b`

The sidecar [registration.sha256](registration.sha256) and run guard reject a changed manifest, incomplete file set, changed input/implementation or an existing attempt/results file. The [attempt receipt](attempt.json) records one completed attempt and its result hash. No later recipe adjustment was made.

`services/analytics_service/rolling_accuracy.py` gained additive helpers for strict contiguous calendars, point-versus-total targets, same-case metrics, forecast value added, fixed growth and overlap-aware bootstrap comparisons. Existing study functions/recipes were retained. `services/tests/test_measurement_contract.py` covers numerical examples, malformed/missing calendars, negative/zero observations, no future leakage, unavailable denominators, absent predictions, duplicate cases, hash tampering and repeat-attempt refusal. Old historical result artifacts were not rewritten or reissued under new source hashes.

[inputs.json](inputs.json) uses only retained area/month aggregates: company/BATANGAS 81 months, QUEZON 76, each longest eligible contiguous run ending 2026-09. Company sums eligible area totals once; duplicate area/months are rejected. Existing absence/coverage rules are preserved, not tuned after outcomes. Source identity and artifact digests are retained; no transaction records or credentials are saved.

## The single new recipe and result

For horizon h, B = the last h-month total and A = the immediately preceding h-month total. Reference = B. Challenger = B × [1 + 0.5 × (B/A − 1)] for A > 0; otherwise B, with fallback counted. No clipping, alternative shrinkage or selection sweep. Zero/negative observations remain in the cases.

| Target | n | Reference WAPE | Challenger WAPE | Challenger normalized bias | 95% paired difference interval (pp) | Registered rule |
|---|---:|---:|---:|---:|---|---|
| BATANGAS 6-month total | 52 | 20.22% | 25.56% | +5.53% | +1.00 to +12.11 | Fail |
| BATANGAS 12-month total | 46 | 22.32% | 18.10% | +6.97% | −12.78 to +7.13 | Fail |
| QUEZON 6-month total | 47 | 19.89% | 22.06% | −3.64% | −0.14 to +5.83 | Fail |
| QUEZON 12-month total | 41 | 18.68% | 22.38% | −1.00% | −0.87 to +10.67 | Fail |

Difference = challenger minus reference WAPE; negative is better. FVA uses the opposite sign. BATANGAS 12-month point error is lower, but its interval crosses zero, bias exceeds 5%, and its later-period difference reverses to **+5.71 pp**. It cannot qualify. The other three cells have higher overall WAPE. No cell reaches 15% WAPE, and no operational or future-accuracy improvement is claimed.

The rule required upper interval bound below zero, absolute normalized bias ≤5%, and lower point WAPE in both endpoint groups (through 2024-12 / from 2025-01). Bootstrap: 4,000 draws, block length equal to horizon, seed 20261106. Totals overlap; these four exploratory comparisons support no family-wide inference. Full metrics, FVA, group counts, fallbacks and case windows are in [results.json](results.json) and [cases.json](cases.json).

[experiment_ledger.json](experiment_ledger.json) starts the running ledger for the new improvement programme: **one new recipe, four evaluated cells, zero estimator fits, zero qualifying cells**. Historical studies are linked separately; a complete historical trial count is not invented. Prior failed robustness/ABC/interval candidates were not rerun.

## Verification and commands

From the repository root, use `PYTHONPATH=.` (PowerShell: `$env:PYTHONPATH=(Get-Location).Path`). Commands were run in order:

```text
python -X utf8 -m unittest services.tests.test_measurement_contract services.tests.test_rolling_accuracy
python -X utf8 outputs/improvement_step4_20261106/prepare_inputs.py
python -X utf8 outputs/improvement_step4_20261106/run.py freeze
python -X utf8 outputs/improvement_step4_20261106/run.py run
python -X utf8 outputs/improvement_step4_20261106/verify.py
python -X utf8 outputs/improvement_step4_20261106/run.py check
```

`prepare_inputs`, `freeze`, `run` and verification outputs use exclusive creation; a second execution refuses existing artifacts. Reproduction must use a separately named controlled copy/registration, preserving the original attempt and recipe rather than deleting evidence to rerun it.

| Criterion | Result | Evidence |
|---|---|---|
| New measurement and existing rolling-helper tests | PASS, 21/21 | tests-final.log |
| Origin-safety mutation and data/calendar failure probes | PASS | Unit tests; no future values can change origin predictions |
| Registration before scoring; final freeze integrity | PASS | freeze.log, registration.json/sha256, final-freeze-check.log (exit 0) |
| Company mean_6 and four old horizon controls match | PASS | Runner stops before PD2 on mismatch; results/independent checks |
| All 18 PD0 reference cells independently reconstructed | PASS | Decimal verifier, verification.json |
| Every registered PD2 case/prediction/metric retained | PASS | cases.json and verification.json |
| Separate bootstrap and verdict recomputation | PASS | Decimal loss arithmetic plus manually interpolated order statistics; shared seeded RNG only |
| Independent recomputation | PASS, 1,336/1,336 | independent-check.log and verification.json |
| Qualifying PD2 result | FAIL, 0/4 | All negative results retained; stop rule followed |
| Fresh all-recorded case/horizon scoring | NOT VERIFIED | Controlled monthly sensitivity input absent; imported scores labelled inherited |
| Complete historical candidate inventory | NOT VERIFIED | Ledger complete for this new programme only; old study receipts linked |
| PD3/base-series/external/Prospective branches | NOT VERIFIED / deferred | Separate registration, source/threshold/lag or calendar gates remain |
| Adviser/business/source/model approval | NOT VERIFIED | No attributable new decision recorded |
| Dashboard, gateway, source/pin changes or live tests | Not applicable to this offline change | No network/service/pipeline/model-publication operation performed |

Verifier tolerances: 0.000001 PHP for target-unit values, 1e-10 for fraction-scale metrics (1e-8 in percentage values). The verifier rebuilds windows/predictions and scores with Decimal, separately computes bootstrap arithmetic and order-statistic interpolation, and validates frozen hashes. It does not call the implementation under test. This is independent code recomputation by the same agent, not an independent human review.

Twenty tests passed before the actual freeze/run. A final additional synthetic fixture proves that the evaluator can accept a clear win across both periods; 21 tests then passed. Only tests changed after evaluation: frozen implementation, inputs, recipe and real-data results remain unchanged, and no experiment was rerun.

## Handoff

PD0's itemized measurement and control work is delivered; complete all-recorded per-case measurement remains open. The bounded PD2 attempt is complete with a negative result and must not be tuned on these inspected outcomes. Next technical work is a separately registered PD3 volatility-calibration method under its unchanged coverage guard. Base-series work waits for D3; an all-recorded target requires D2 and controlled monthly inputs; prospective work waits for verified November history and the registered December issue window. D1 remains with Adrian/adviser. No message was sent to those owners.

Updated canonical Current State and the proposed experiment register without changing original objective scores or adviser status. [identity.json](identity.json) records the revision/dirty tree; the freeze manifest binds experiment code and input identity. Applied/reused repository Orchestrator/Data Analyst, product-management, analytics, business-analysis, database, coding/stack, security and testing guidance for same-case metrics, no target substitution, leak-free features and honest stop/approval boundaries. Memory is recorded separately.
