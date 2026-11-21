# Model accuracy improvement — implementation plan (6 November 2026)

Written for: the MedShield capstone team (model owner, data operator, adviser-facing author).
Accountable role: Data Analyst (Orchestrator responsibilities for sequencing). Single agent, sequential, self-review; no sub-agents launched, no code, model, source, score or approval changed. This is a plan, not an accuracy result.

Skills applied: [analytics-frameworks.md](../../.skills/analytics-frameworks.md) (forecast contract: issue-time features, time-ordered validation, same-holdout baselines, freeze choices before untouched test; classifier contract: held-out design, baseline, operating policy chosen first), [product-management-frameworks.md](../../.skills/product-management-frameworks.md) (outcome → candidate work → prioritization → measure). Reused from the 6 Nov assessment: business-analysis skill was not re-read; no new target is defined here beyond existing registered guards.

## 1. Objective and the new objectives it serves

Outcome: forecast and ABC models whose accuracy is **demonstrably** better than the strongest transparent baseline, on outcomes the model owner has not yet seen, and reported with uncertainty.

| Proposed objective (adviser decision **not recorded**, gate G1 open) | Accuracy work that serves it |
|---|---|
| SO2 — baseline vs XGBoost ABC | Phase 3 (ABC) |
| SO3 — forecast evaluation of baseline/statistical/ML models, product-unit pilot, valid external variables | Phases 1, 2, 4, 5 |
| SO4 — scenario planning (EOQ/ROP, allocation) | Phase 6: demand-uncertainty input only; no accuracy claim |
| SO1, SO5 | Not affected except disclosure wording (Phase 7) |

The original objectives and the formal 12.5/33 = 37.9% figure stay in force. Original targets (WAPE ≤10%, |bias| ≤5%) are "illustrative" in [CURRENT_STATE](../../docs/CURRENT_STATE.md); they remain unmet.

## 2. Evidence base (observed, from retained records)

- Company PHP one-month: mean_6 WAPE 71.66% (development), 58.23% (audit), 56.53% (extension). Best case lead 3 reaches 36–45% in small windows. [benchmark](../historical_model_benchmark_20261105/README.md)
- CALABARZON PHP: 7–26% on development/audit, but 58% on the extension window.
- Development winner was best in 1 of 12 later comparisons; every bootstrap interval for "selected beats seasonal naive" includes 0. [uncertainty](../objective_model_assessment_20261106/uncertainty.json)
- ABC: accuracy 57–68% vs majority baseline 53–67%; A recall 4/25 in partial 2026. 41 of 83 development cases share an identical feature vector with mixed labels (ceiling 78.31% for those features). [status](../model_accuracy_status_20261101/README.md)
- Seasonality is weak or absent (company strength 0.19; Kruskal–Wallis p = 0.31); 2017–2019 has near-empty months.
- Evaluation windows hold 19 / 7 / 4 cases and are already inspected. No new window can be created from them.
- No new controlled sales snapshot, order archive or verified label history is supplied; next eligible issue month is 2026-12. [readiness](../so3_one_month_preflight_20261105/readiness.json)

**Inference (not observed):** the dominant limit is the signal in the data and the size of the test set, not the choice among model families. Many recipes (ETS, SARIMA, ridge, HistGBDT, quantile, occurrence/rate, calendar scaling, component bias) have already been tried and rejected.

## 3. Constraints that shape the plan

1. Already-inspected outcomes cannot be a test set; any new recipe is pre-registered before fitting and judged on outcomes that do not yet exist or on a frozen forward protocol.
2. Per [AGENTS.md](../../AGENTS.md): no activation, no bundled/mock substitution, Gold contracts stay the analytical source; `PASS_CANDIDATE` ≠ approval; revenue (PHP) forecasts are not unit demand.
3. Do not edit scoring to manufacture accuracy (no future labels/sales as features, no dropping hard months).
4. Do not run `npm run build` while `next dev` is running. No project task or dev server was running at inspection time (process listing showed no node/python tasks).

## 4. Phases

Each phase lists owner, allowed paths, dependency, and observable acceptance.

### Phase 0 — Freeze the measurement contract (1–2 days) — Data Analyst
- Write one pre-registration record (new file `outputs/model_accuracy_plan_20261106/PREREGISTRATION.md`) fixing: target series/leads, metrics (WAPE, signed bias, MASE vs same-holdout seasonal naive, interval coverage), comparator (mean_6 / mean_3 per fixed table), win rule (paired improvement with bootstrap interval excluding 0 AND |bias| ≤ 5%), minimum case count, stop rule.
- Accept: record exists before any fit; its hash is cited by every later run. Check: file hash in each run's `identity.json`.

### Phase 1 — Widen the testable sample without leakage (3–5 days) — Data Analyst
- Move from 3 inspected windows to **rolling-origin evaluation** over 2020-01–2026-09 for *development only*, with origin-local preprocessing; report distributions, not one winner. Use more series: product-group and delivery-area series (nine areas) so evidence has hundreds of cases.
- Hierarchical reconciliation (bottom-up vs top-down vs simple average) for area → company, tested against the same baselines.
- Allowed: new module under `services/analytics_service/` and `services/tests/`; outputs under a new dated `outputs/` folder.
- Accept: hand-solvable fixture test for origin-safety (a feature built from data after the origin must raise); independent recomputation of WAPE/bias from saved predictions matches to 1e-10.

### Phase 2 — Low-variance forecast improvements (1–2 weeks) — Data Analyst
Candidates chosen because the evidence says simple/robust beats complex:
1. Forecast **combination** of mean_3/mean_6/seasonal naive/ETS (equal weights; no tuned weights).
2. **Shrinkage/robust level** (median, winsorized mean) for spike-driven months.
3. **Lead-specific bias correction** estimated only from past origins (previous work improved some leads but failed bias guard — rerun under the new contract, not as a new claim).
4. Prediction **intervals** (empirical residual quantiles) so a planner sees range instead of a point estimate.
- Accept: each candidate reported against the Phase 0 comparator on the same cases, with CI. A candidate that does not meet the win rule is retained as "rejected", not deleted.

### Phase 3 — ABC classifier (SO2) (1 week) — Data Analyst
- Replace "predict class" with an operating policy chosen first: rank products by predicted revenue share, apply the same 80/20 cumulative cut, and measure A-recall and rank correlation, not only accuracy.
- Add only origin-available features (prior-year class, trailing share, trend, months active, order-count); remove colliding duplicates by adding discriminating features, not labels.
- Accept: macro-F1 gain ≥ 0.02 with no A-recall loss (existing registered guard) on a held-out year, with McNemar/bootstrap interval; otherwise keep prior-year persistence and report.

### Phase 4 — Prospective test (calendar-bound) — Data operator + model owner
- Obtain the controlled October/November sales snapshot and custody evidence; issue the frozen forecast in the 2026-12 window (days 1–3); score when January 2027 closes.
- Product-unit pilot: continue the registered ampoule scoring workflow ([PREDICTIVE_OPERATIONS](../../docs/PREDICTIVE_OPERATIONS.md#offline-prospective-unit-scoring--5-november-2026)).
- Accept: issue file hashed before actuals exist; actuals arrive from a separate controlled snapshot. Until then the plan reports **no** accuracy gain.

### Phase 5 — External variables (SO3 "where valid data are available") — Data Analyst + source owners
- Only with reviewed joins and vintage dates (weather, disease, PAGASA proxy). Test as added features in the Phase 2 harness; prophet dependency restored and registered before scoring, with like-for-like metric/window.
- Accept: lagged availability check (feature date ≤ origin − publication lag); improvement must beat the no-external model with CI. Otherwise state "no demonstrated benefit".

### Phase 6 — Consumers (planning/UI) — Backend/Frontend only if a phase produces a qualifying model
- Planning keeps assumed-input scenarios; add demand-range input from Phase 2 intervals only after owner approval. No candidate becomes the served forecast without the documented activation decision.
- Accept: gateway/API contract tests and an unavailable-state check; no mock fallback.

### Phase 7 — Documentation and paper alignment — Technical Writer
- Update [CURRENT_STATE](../../docs/CURRENT_STATE.md) (it already carries uncommitted edits by someone else; re-read before editing and preserve them), [OBJECTIVE_EVIDENCE_REGISTER](../../docs/OBJECTIVE_EVIDENCE_REGISTER.md), Chapter 4/5 evidence plan with dated results, including negatives.
- Accept: each claim traces objective → definition → implementation → verification → evidence → limitation.

## 5. Acceptance criteria for "accuracy improved"

1. Pre-registration hash precedes fits (Phase 0).
2. Improvement measured on cases not previously inspected (rolling-origin development counts as development only; the claim needs Phase 4 or a frozen untouched year).
3. Paired bootstrap interval for WAPE difference vs comparator excludes 0, and |normalized bias| ≤ 5%.
4. Independent recomputation of metrics agrees within tolerance; failure checks pass (missing vs zero data, partial period, leakage, mismatched dataset version).
5. Results labelled observed / forecast / scenario; no operational or business-approval wording.

If these are not met the honest outcome is "baselines established, improvement not shown", which is also a defensible capstone finding.

## 6. Risks

| Risk | Mitigation |
|---|---|
| Signal too weak for any model to hit ≤10% WAPE | Report error bands and interval coverage; reframe the target with the adviser as "beat baseline with calibrated range" |
| Overfitting through repeated looks | Phase 0 registration; count every candidate tried |
| Prospective data not delivered | Phases 1–3 still produce development evidence; Phase 4 stays blocked and visible |
| Adviser rejects new objectives | Plan serves the original SO3/O2 clauses too; scores unchanged |

## 7. Decisions needed from the user (not blocking Phases 0–3)

1. Confirm that interval/range reporting is an acceptable accuracy deliverable if point WAPE ≤10% proves unreachable (adviser decision).
2. Source operator: supply November snapshot and sector-by-month export.

## 8. Execution status (6 Nov, same day)

Phases 0–2 executed: see [run results](../model_accuracy_run_20261106/README.md) — no candidate met the win rule (0 of 75 comparisons). Phase 3 executed after an authenticated read-only Gold read (no policy won), Phase 4 blocked (no November snapshot), Phase 5 blocked (no reviewed joins/Prophet), Phase 6 not triggered, Phase 7 limited to this record and memory.

## 8a. Original state

Plan only. Verification: not applicable beyond reading cited files; no tests or models run. Next owner/action: model owner approves Phase 0 pre-registration; then Phase 1 starts.
