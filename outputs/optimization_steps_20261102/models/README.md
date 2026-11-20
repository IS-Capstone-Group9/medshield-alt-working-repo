# Step 5 — offline evaluation optimization

2 November 2026, Asia/Manila. Data Analyst with QA responsibilities; Orchestrator
owns integration. **A new offline unit-evaluation wrapper is measurably faster
on the fixed workload, with exactly unchanged predictions, metrics and choices.**
This is engineering performance, not improved forecast accuracy. No dashboard,
warehouse, model activation or historical study was changed.

The original evaluator calculates the whole five-method forecast vector once
for each method. `evaluate_units_once` in the new
`services/analytics_service/model_evaluation_profile.py` calculates that vector
once per origin/lead and reuses it locally. The registered 18-month source needs
**10 calls instead of 50** for the same 50 predictions, 10 metric groups and eight
paired comparisons. There is no persistent or cross-source cache. Existing model
files remain read-only; future offline callers can explicitly use the new wrapper.

## Measured result

[Protocol](profile/protocol.json) and its [hash](profile/protocol-hash.json)
were written before profiling. Three warmups preceded 21 paired repeats, each
timing 50 complete evaluations. Pair order alternated. Automatic GC was disabled
equally during timings and restored afterward; quantiles use the nearest-rank
rule. Digest comparison is outside the timed batch. Five separate tracemalloc
measurements assess Python-traced peak allocations, not process RSS.

| Per complete evaluation | Original | Reuse once per origin |
|---|---:|---:|
| Wall p50 | 3.739772 ms | 2.698308 ms |
| Wall p95 | 4.586094 ms | 2.921558 ms |
| CPU p50 | 3.750000 ms | 2.812500 ms |
| CPU p95 | 4.375000 ms | 2.812500 ms |
| Traced allocation peak, median | 40,199 bytes | 41,191 bytes |

Observed wall p50 is **27.85% lower (1.386×)** and p95 **36.30% lower (1.570×)**.
Local reuse trades about 992 extra median traced bytes for less repeated
calculation. This is one warmed local, single-process workload under the captured
environment. It does not establish production/gateway latency, model-fitting
speed, another model family's speed, process-memory savings or universal gains.
[Raw samples and result](profile/results.json) retain every repeat and memory peak.

## Exact parity and independent verification

- **18 focused tests pass**, zero skips: nine new profile tests plus the current
  nine unit-evidence tests. [Final log](tests-final.txt) includes hand results,
  50→10 call counts, exact signed/fractional/zero parity, future mutation
  invariance, input immutability, source/state isolation, missingness, unsupported
  ABC classes, timing bounds, real dependency hash drift and partial overwrite
  denial. Earlier test logs remain dated intermediate checks.
- Exact full canonical JSON equality holds against the original unit evaluator
  and saved unit contract: all prediction/metric decimal strings, ordering,
  comparisons, selection, limitations and false approval flags. No rounding or
  tolerance is used to obtain the speed claim.
- [Fresh prior-study audit](profile/prior-evidence-check.json): **612 checks pass**
  over all three studies' registered source/code/artifact/verifier bindings,
  separate company point-metric and all 75 ABC score-row recomputations, and full
  unit parity. Its inherited detailed checks (6,671 company, 30,764 ABC, 400 unit)
  are explicitly not represented as rerun here. Metric tolerance is PHP0.000001 /
  1e-10 percentage units for company evidence and 1e-12 for ABC metrics.
- [Separate standalone profile verifier](verify_profile.py): **194 checks pass**
  over source/code/protocol/result identities, raw repeat populations, alternating
  order, saved quantiles, speed ratios, memory summaries, exact retained unit
  output digest and claim boundaries. [Receipt](verification.json) is create-only.
  This verifies recorded arithmetic; it does not independently observe wall time.
- The initial new ABC checker failed on an empty cohort. That checker was repaired
  and specifically tested before profiling/registration; the
  [retained first-attempt note](precheck-attempt-1.md) preserves its failure and
  recovery. No old model/source/evidence was edited to make it pass.

Existing accuracy findings stay unchanged: the
[company interval candidate](../../client_model_evidence_20261102/company/README.md)
fails its frozen development guard and establishes no point gain;
[ABC transition research](../../client_model_evidence_20261102/abc/README.md)
does not improve persistence class predictions; the
[unit median comparison](../../client_model_evidence_20261102/unit/README.md)
improves against mean6 on small inspected cohorts but does not beat seasonal naïve.
Faster evaluation does not fix those limitations.

## Deferred dependencies under current user steering

These items are deliberately deferred until engineering is finished. No client
question, source fabrication, weak substitute or implied approval is required
to complete the independent engineering work above.

| Deferred input/decision | Next owner and action after engineering | Boundary preserved now |
|---|---|---|
| Real dated order/revision information | Source/business owner supplies permitted anonymous known/captured-time evidence; model owner validates as-of linkage before a separate study | Prior sales surges do not reveal advance orders; no guessed timing feature |
| Controlled October successor history and issue custody | Data operator/model owner handles the existing forward design and records any missed issue window honestly | No backdated issue, invented month or prospective score |
| Additional reviewed product identity/unit history | Source/data owner supplies controlled, compatible history and labels under existing contracts | Source-label ABC is not SKU identity; PHP is not physical demand |
| Current stock, supplier, lead time, cost and expiry evidence | Operations/source owner verifies inputs before any operational replenishment decision | Entered scenarios remain assumptions; no procurement activation |
| Decision-specific acceptable error and actual client/adviser acceptance | Named decision/review owner assesses the engineered evidence when that deferred stage resumes | Technical tests do not confer business, academic or model approval |

## Reproduce and handoff

From repository root, use a new absent destination for each registered profile:

```powershell
python -X utf8 -m unittest services.tests.test_model_evaluation_profile services.tests.test_unit_accuracy_evidence -v
python -X utf8 -m services.analytics_service.jobs.profile_model_evaluation --mode register --output <new-profile-directory>
python -X utf8 -m services.analytics_service.jobs.profile_model_evaluation --mode execute --output <same-profile-directory>
```

The retained [plan](PLAN.md), [registration output](register.txt),
[execution output](execute.txt) and source-bound protocol identify this run. The
standalone verifier is bound to this retained profile and exclusively creates its
receipt; do not overwrite it or aim it at a new run without a separate verifier.

Applied/reused Data Analyst and QA guidance plus analytics, database, business
analysis, coding, testing and technology-stack skills: source/grain provenance,
same-case exact parity, zero/missingness, signed arithmetic, focused failure tests
and offline runtime boundaries. Review is worker self-review with separate
count/Fraction and timing-summary recomputation; root performs integration review.
No new dependencies, remote calls, service changes, canonical/memory edits or
publication. Root owns documentation/memory and next integration checks.

Primary source clarification from the prior company uncertainty study: the
[Barber/Pananjady PMLR page](https://proceedings.mlr.press/v313/barber26a.html)
was initially discovered through a primary search result; it was directly opened
and verified in this turn. Its title/authors/ALT2026 publication and abstract
support the temporal-dependence/exchangeability limitation. No paper guarantee
is claimed for the repository's empirical interval recipe; frozen evidence is
unchanged.
