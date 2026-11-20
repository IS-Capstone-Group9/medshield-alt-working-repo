# Forecast alternatives executed — 1 November 2026

**Category forecasts were tested; no challenger qualifies for replacement. Planning scenarios were generated. Verified advance order/contract timing is unavailable in the inspected inputs, so no timing-feature model was fitted.**

Accountable Data Analyst, with sequential QA and Technical Writer self-review. [Pre-fit plan](PLAN.md), [input readiness](input-readiness.json), [registration](study/registration.json), [full results](study/results.json), [metrics CSV](study/metrics.csv), [frozen choice](study/selection.json), [scenario CSV](study/scenarios.csv), [separate verification](verification.json), [actual command record](execution.json).

## What was tested

Three fixed one-calendar-month PHP recipes aggregate category forecasts: trailing-six median, trailing-twelve median, and per-category choice among last-value/seasonal-naive/mean3/mean6 based on twelve completed inner targets. All use only history through the outer issue origin. The original 19 development, seven retrospective audit and four inspected extension cases remain unchanged, training starts January2020, signed corrections remain included and contracts excluded. All categories, including unclassified, remain represented.

Category series require 24 contiguous observed eligible months at each origin. Incomplete categories enter a company-minus-admitted-categories residual, never an invented zero. Four categories qualify at each evaluated origin; the residual preserves the remaining financial population. The sum of category/residual mean6 forecasts is an exact linear control against direct company mean6 within PHP1e-5 absolute/1e-12 relative tolerance.

| Recipe | Development WAPE | Development normalized bias | Later audit WAPE | Inspected extension WAPE |
|---|---:|---:|---:|---:|
| Retained company mean6 | 71.66% | +2.83% | 58.23% | 56.53% |
| Category median6 | 66.97% | −21.39% | 64.81% | 56.85% |
| Category median12 | 60.44% | −21.85% | 66.83% | 62.33% |
| Category adaptive12 | 93.30% | +25.56% | 57.60% | 55.44% |

The lowest development WAPE improves by11.22 percentage points, but the signed normalized bias is−21.85%: material underprediction. Its later audit and extension errors are worse. The fixed guard requires at least5% development MAE gain against the strongest of four complete baselines AND absolute normalized bias≤5%. No challenger passes; mean6 remains selected. Neither requested WAPE<10%/<5% target is reached. Audit improvements for adaptive12 cannot override its failed development result. These later windows were already inspected, not untouched confirmation.

## Source and timing-input findings

The read-only live extractor failed before a category capture with Databricks HTTP400 `BAD_REQUEST`: the warehouse could not process the request. This is an observed source-access failure; its precise provider cause is unresolved. It is not assumed to be a permission or configuration issue, and no warehouse setting was changed.

Explicit offline research continued under the pre-fit source amendment. The existing reviewed original-layer parser reconstructed itemized candidate rows from the original local CSVs and accepted category package. All81 months, January2020–September2026, reconcile exactly to retained original Gold capture amounts, record counts and net-eligible counts:243 source controls, zero mismatches. Only385 monthly/category aggregates and safe readiness metadata were exported; raw sales records were not copied into this packet. Source/parser/acceptance hashes are retained. This does not attest a fresh warehouse read, historical source vintage, complete-company coverage, verified quantities or model eligibility.

The current category mapping is applied retrospectively. Historical catalog availability remains unverified, so even a better research score would require further review before operational use. Original itemized eligibility and independent publication gates are unchanged.

The inspected CSV/parser/retained capture schemas supply recorded delivery dates, not a verified history of confirmed orders, pre-issued contract schedules or their availability timestamps. Delivery dates are outcomes and cannot be used as advance information for the month being predicted. No timing feature was fabricated. No NDA-restricted contract itemization was requested. This finding is scoped to inspected project inputs; it is not a claim that such records cannot exist elsewhere.

For a legitimate timing-feature study, the source/model owners would need permitted anonymous event IDs, when each event became known, planned delivery period, status/cancellation/revision history and documented linkage to the exact forecast population. A financial order amount needs compatible accounting semantics; it must not be added on top of recorded sales or treated as verified medicine units. Backfilled present-day knowledge cannot enter historical origins. This is an input contract, not a new request for restricted data.

## Planning scenarios delivered

[Download31 scenario rows](study/scenarios.csv). Thirty rows are historical illustrations on the evaluation origins. One additional row illustrates what the last available September2026 history would imply for October2026 using retained company mean6:

| Scenario | Amount | Explicit assumption |
|---|---:|---|
| Low | ₱13,893,562.43 | Base less25% |
| Base | ₱18,524,749.91 | Six-month recorded itemized mean |
| High | ₱23,155,937.39 | Base plus25% |

**These are conditional illustrations, not an issued October forecast or a current November forecast.** The±25% width is an explicit planning assumption, not an estimated probability band, accepted business tolerance or evidence of improved forecast accuracy. Each export row carries `Scenario`, null probability coverage and false operational/procurement flags. No scenario supplies order quantities, safety stock, supplier constraints, inventory position, expiry outcomes or procurement authorization.

For another assumed base, the reusable pure helper is `services.analytics_service.predictive.category_alternatives.scenarios(base_php)`. For example, a base of₱1,000,000 produces₱750,000/₱1,000,000/₱1,250,000. Negative signed bases retain ordered low/base/high values. A usable current issue still needs the existing verified source snapshot and forward-issue protocol; this packet does not backdate one.

## Actual verification and reproduction

Nine new focused tests pass before fitting;12 new/existing metric tests pass after execution. The first CLI registration attempt exposed relative-versus-absolute path handling and failed before registration/fitting. Path normalization was fixed before the successful registration; no result-guided recipe tuning occurred. The failed attempts are retained in the command record.

240 complete predictions across24 model/stage groups, including90 challenger forecasts,120 matched baseline points and30 linear-control points, have zero failures. The separate stdlib/Decimal verifier imports no project model code and passes29,199 source/hash/cohort/inner-cutoff/group/history/prediction/metric/selection/scenario/CSV checks. This is separate numerical self-review by the same accountable agent, not an independent human acceptance. Backend script TypeScript checking passes.

From the migration repository root:

```powershell
python -X utf8 -m unittest services.tests.test_category_alternatives services.tests.test_report_forecast_metrics -v
python -X utf8 outputs/forecast_alternatives_20261101/verify.py
```

From `backend/`: `npm run typecheck:scripts`. The verifier preserves its first dated receipt and prints a fresh result on later checks. Registration/execute commands in [execution.json](execution.json) have already run; use a new empty output directory for reproduction. Completed or partial studies refuse overwrite, and registered source/code/environment drift rejects execution. The reconstruction script similarly refuses to overwrite its source artifacts.

No application build/browser test was needed: no runtime, API, dashboard, model pointer, source table, authentication setting, publication, paper or original-objective score changed. Next/gateway processes were inspected using CIM because `manage_task` was unavailable; they were left running. Existing unrelated working-tree edits were preserved.

## Next action and ownership

Analyst/model owner retains mean6 and the unmet10%/5% target. Advance-information modeling is dependent on permitted verified issue-time event history; do not repeat another blind sweep of these failed recipes. Source/data operator resolves the HTTP400 and verifies source custody before a fresh capture/current forward issue. Operations owner can review scenario assumptions for sensitivity planning only, using verified inventory/supplier/lead-time/expiry inputs before any operational decision. No acceptance gate is closed by these research or scenario outputs.

Applied skills: `.skills/analytics-frameworks.md` for same-population targets/as-of evaluation/claims; `database-standards.md` for exact source/category conservation; `coding-standards.md`, `testing-standards.md` and `technology-stack.md` for isolated Python/TypeScript implementation, failure probes and runtime separation; `documentation-standards.md` for canonical source/evidence links. Sequential Database/Security review applied `security-standards.md` to aggregate-only output, existing server-only credentials, sanitized provider errors and zero new trust/auth boundaries. No subagents or external human reviewer participated.
