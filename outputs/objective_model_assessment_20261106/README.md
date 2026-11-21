# Objective completion and model assessment — 6 November 2026

Accountable role: Data Analyst (Business Analyst supporting for objective traceability). Single-agent, sequential, self-review; no sub-agents were launched because the work was read-mostly and the evidence lives in a few linked records. Analysis only: no source, model, runtime, schema, score or approval was changed.

**Read this first.** The old and new percentages use different rubrics and denominators. They measure *requirement coverage* (old) and *bounded delivery credit* (new). Neither is forecast accuracy, formal acceptance, or measured business benefit, and the two must not be compared as if they were one scale.

## 1. Completion rates

### Old (original) objectives — 33 equally weighted clauses, rubric 1 / 0.5 / 0

Source: [30 Oct assessment](../objective_progress_20261030/assessment.json), recomputed independently by [recompute.py](recompute.py) → [recomputed.json](recomputed.json).

| Original specific objective | Points | Completion |
|---|---:|---:|
| SO1 — sales baseline (2021–2025, territory YoY, STL, Sales Diagnostic) | 3.0 / 5 | **60.0%** |
| SO2 — product/account/area priorities, 80/20, XGBoost ABC | 3.0 / 7 | **42.9%** |
| SO3 — territory demand, Prophet, DII/RSI, urgency model | 2.0 / 8 | **25.0%** |
| SO4 — EOQ/ROP, LP allocation, MCDA, expiry ≤5% | 3.0 / 8 | **37.5%** |
| SO5 — five modules, CSV intake, Signal-2 alerts, recommender | 1.5 / 5 | **30.0%** |
| **Main (general) objective proxy — all 33 clauses** | **12.5 / 33** | **37.9%** |

Clause status: 1 demonstrated, 23 partial, 9 not demonstrated. No original objective is fully demonstrated or formally accepted. The nine zero clauses are client-account identification (O2.02), weighted urgency scoring (O3.03), DII and RSI regressors (O3.05/O3.06), XGBoost urgency model (O3.07), expiry-loss reduction and ≤5% wastage (O4.02/O4.03), PAGASA Signal-2 alerts (O5.04) and collaborative filtering (O5.05).

| Four analytics (old) | Clauses | Points | Completion |
|---|---:|---:|---:|
| Descriptive | 11 | 5.5 | **50.0%** |
| Diagnostic | 4 | 2.0 | **50.0%** |
| Predictive | 9 | 2.5 | **27.8%** |
| Prescriptive | 8 | 3.0 | **37.5%** |

These layers share clauses (for example O1.03–O1.05 appear in both descriptive and diagnostic). Do not sum or average them.

### New (proposed) objectives — 25 equally weighted deliverables, 1 / 0.5 / 0

Source: [2 Nov scorecard](../so5_acceptance_20261102/updated-proposed-scorecard.json), recomputed by the same script.

| Proposed specific objective | Credit | Completion |
|---|---:|---:|
| SO1 sales analysis | 5 / 5 | 100% |
| SO2 product/area commercial review | 5 / 5 | 100% |
| SO3 forecast evaluation | 5 / 5 | 100% |
| SO4 scenario procurement planning | 5 / 5 | 100% |
| SO5 integrated dashboard | 5 / 5 | 100% |
| **Main objective proxy — all 25 deliverables** | **25 / 25** | **100%** |

| Four analytics (new) | Deliverables | Credit | Delivery completion |
|---|---:|---:|---:|
| Descriptive | 8 (SO1.1–1.5, SO2.1–2.3) | 8 | 100% |
| Diagnostic | 4 (SO1.2, SO1.4, SO1.5, SO2.2) | 4 | 100% |
| Predictive | 7 (SO2.4, SO2.5, SO3.1–3.5) | 7 | 100% |
| Prescriptive | 5 (SO4.1–4.5) | 5 | 100% |

The layer-to-deliverable mapping is **my assumption**, built from the [evidence matrix](../../docs/ANALYTICS_EVIDENCE_MATRIX.md) layer table and the old diagnostic mapping (matched comparison, STL, Sales Diagnostic). The matrix assigns layers to objectives, not to individual deliverables. Different mapping choices change the denominators but not the 100% result, because every deliverable earned full credit.

### What 100% does and does not mean

- 100% is bounded delivery credit: the named implementation or evaluation exists and had evidence on its dated scope.
- **Not recorded:** adviser approval of the new wording. The [amendment memo](../../docs/ADVISER_AMENDMENT_MEMO_20261030.md) still reads "Decision: not recorded", so gate G1 is open and the original 37.9% remains the formal reference.
- Not established: source/identity completeness (G2), stronger model evidence (G4), verified inventory inputs and measured expiry/turnover outcomes (G5), client understanding (G6), manuscript alignment (G7).
- The gap between old 37.9% and new 100% comes mostly from scope narrowing (for example, assumed-input planning replacing measured expiry reduction), not from the old clauses being met. The old clauses O4.02/O4.03/O5.04/O5.05 etc. remain 0.

## 2. Model assessment

Evidence: [551-row score table](../model_error_comparison_20261105/model-metrics.csv) and [validated 5 Nov packet](../local_data_model_validation_20261105/README.md). I recomputed the summaries below from the CSV rather than from the READMEs.

| Model family | What the evidence shows | Verdict |
|---|---|---|
| **Company PHP forecasts** (mean/seasonal baselines, ETS, SARIMA, ridge, HistGBDT, new seasonal candidates) | Across all scored rows, WAPE ranges 33.0%–96.5% (median 60.5%); no row reaches 10%. The new lead-1 seasonal candidate cut audit WAPE to 44.2% but carried −40.8% normalized bias (per the 5 Nov packet), meaning systematic underforecasting; a lower WAPE alone does not clear it. | Weak. Usable as a transparent benchmark, not as a planning input. Original 10%/5% error targets are unmet. |
| **CALABARZON PHP forecasts** | Best WAPE 7.3% (mean_6, lead 3, 7-case audit); median 23.8%; only 5 of 135 scored rows are ≤10%, all in small windows. Extension windows rise to 52%–63%. | Better than company level but unstable across windows. |
| **Model selection stability** | The model picked best on development was still best in only **1 of 12** later audit/extension comparisons (2 windows × 6 series/leads). Non-baseline models win 12 of 18 stage/lead cells, but with different models each time. | No model has shown a durable edge. Windows hold 19/7/4 cases and were already inspected, so this is noise-prone. |
| **Prophet** (named in original O3.04) | **Corrected 6 Nov (later in the day).** In this 5 Nov offline packet 162 of 551 rows are unavailable (`No module named 'prophet'`), and all 81 Prophet groups in the current 30 Oct served tournament are `no_common_observations`. Prophet **was** scored in the earlier 24 Oct financial research run: nine configurations, standard 2025 MAPE 63.72%–64.47% against 84.82% for the selected last-value baseline; no challenger qualified under the frozen development rule ([CURRENT_STATE](../../docs/CURRENT_STATE.md), section "Descriptive receipt and new-source financial research evaluated — 24 October 2026"). | Scored once (24 Oct), absent from the current tournament and this packet. The runs differ in target, window and metric (MAPE vs WAPE), so no like-for-like Prophet comparison exists in the current evidence. My earlier "Prophet unscored" wording was incomplete. |
| **ABC classifiers** (prior-year, class memory, balanced logistic, XGBoost depth 2/3) | Accuracy 57%–68% against a majority-class baseline of 53%–67%. Macro-F1 0.37–0.54. 2025: XGB depth 2 accuracy 63.6% beats prior-year 60.7% but detects 6/19 A-class labels against 8/19. Partial-2026 XGB equals prior-year exactly. | No classifier justifies replacing prior-year persistence. Accuracy hides weak A-class recall. |
| **BUPIRIGHT ampoule baselines** | Seasonal naive has the lowest MAE: 13.17 (lead 1, 6 cases), 9.75 (lead 3, 4 cases). The new candidate is worse at both leads. | Simple baseline wins, but 4–6 cases support only an inspected comparison. |
| **STL and EOQ/ROP/weighted allocation** | Judged on decomposition, feasibility and arithmetic, not forecast accuracy. Quezon seasonal strength is 0; Batangas 0.074. Planning results use entered, synthetic-labelled inputs. | Technically sound methods; not accuracy results and not measured inventory outcomes. |

**Overall evaluation.** The model portfolio is well documented, honestly reported and reproducible, and it contains a good set of baselines. It does not demonstrate a model strong enough to activate. Simple baselines (mean_6, seasonal naive, prior-year ABC) remain hard to beat, the winner changes by window, the evaluation windows are tiny and already inspected, and external-variable models (DII/RSI, Signal-2) have no real-data evidence. The accurate summary is "baselines established, improvement not shown".

## 3. Verification

| Check | Result | Basis |
|---|---|---|
| Old arithmetic: 33 clauses, 12.5/33, per-SO and per-layer totals | **Pass** | [recompute.py](recompute.py) read the 33 clause scores and reproduced every figure above |
| New arithmetic: 25 deliverables, per-SO and per-layer totals | **Pass** | Same script from the 2 Nov scorecard (assumed layer mapping, see above) |
| Model summaries (rankings, bias, Prophet gaps, ABC, stability) | **Pass** (recomputed) | Script and ad hoc recomputation from the retained CSV |
| 5 Nov evidence matrix verifier | **Pass** — 424 checks, 25 criteria, 133 links | `verify_matrix.py --out <scratchpad>`; the receipt was written outside the repository |
| Retained original verifier (`objective_progress_20261030/verify.py`) | **Fail** at source-hash binding | Three bound files changed after 30 Oct: `backend/src/weightedPlanning.ts`, `frontend/services/api/prescriptive-planning-runtime.ts`, `databricks_updated_2/README.md`. It fails before writing, so the retained `verification.json` was not overwritten. The clause scores themselves are unaffected, but their evidence binding is stale. |
| Model verifier rerun (17,509 and 29,876 retained check counts) | **Not run** | The verifier uses exclusive-create output inside its own folder. These counts are inherited 5 Nov evidence, not fresh. |
| Live gateway reads, model fits, browser/UI checks, backend tests | **Not run** | Out of scope for an analysis-only request; no running tasks were started or stopped |

## 4. Remaining issues, owners, next actions

1. **Original assessment evidence binding is stale** (three drifted files). Orchestrator/QA re-checks whether the O4 weighted-allocation clauses (O4.06–O4.08) changed in substance and re-binds the hashes, without raising scores by inference.
2. **Proposed-scope acceptance (G1)** is unrecorded. Research team and adviser record an attributable decision, clause by clause. Until then report 37.9% as the formal figure and 100% only as proposed-scope delivery credit.
3. **Prophet evidence is historical only.** Cite the 24 Oct run with its own target/window/metric. Do not present it as part of the current tournament. A like-for-like Prophet comparison needs the model owner to restore the dependency in the served environment and register the run before scoring; do not rerun on already-inspected windows to choose a model.
4. **Accuracy.** Model owner pre-registers development-only experiments with new, correctly timed observations; already inspected windows cannot be relabelled as untouched tests. Source operator supplies controlled snapshots (G2/G4).
5. **Wastage and external-variable objectives** (O4.02/O4.03, O3.05–O3.07, O5.04/O5.05) stay at 0 until verified inventory outcomes, real joined external data and a verified official-alert connector exist, or the adviser narrows scope.

## 5. Skills applied

[analytics-frameworks.md](../../.skills/analytics-frameworks.md) (primary): same-population metric contract, forecast comparison against same-holdout baselines, accuracy-versus-recall distinction for classifiers, separation of observed/forecast/scenario evidence, no causal or operational claims. [business-analysis-frameworks.md](../../.skills/business-analysis-frameworks.md): not read in this turn; I relied on the register's existing definitions and did not define new decision targets. Reused: the execution contract's evidence-identity and claim-trace rules.

Checked state: git `2292400` on `medshield/update_04` with uncommitted edits to `docs/ANALYTICAL_COMPLETION_STEPS.md`, `docs/CURRENT_STATE.md`, `docs/TESTING.md` (not mine, untouched); dataset identity `e87cae21…ff10`, Delta version 0 as recorded in the 5 Nov receipts (inherited, not re-read live). Run on 2026-11-06, Asia/Manila.

## 6. Follow-up: error and accuracy uncertainty (same day)

[uncertainty.py](uncertainty.py) → [uncertainty.json](uncertainty.json). Seeded (20261106), 4,000 case bootstraps, read-only on the retained [cases.json](../model_error_comparison_20261105/cases.json). Hand-checked: Wilson 6/11 = 28.0–78.7%; exact McNemar for 3 vs 7 discordant pairs p = 0.344. Pooling the three inspected windows (30 cases per series/lead) is **descriptive only**. The bootstrap treats months as independent, so intervals are, if anything, too narrow.

| Series, lead | Reference WAPE [95% CI] | Cases within 10% / over 50% error | Development-selected model vs seasonal naive (WAPE diff, pp) |
|---|---|---|---|
| Company PHP, 1 mo | mean_6 64.1 [51.9, 79.7] | 6 / 20 of 30 | −7.9 [−38.2, +17.7] |
| Company PHP, 3 mo | mean_3 51.2 [39.2, 65.1] | 3 / 14 | −22.7 [−52.2, +0.6] |
| Company PHP, 6 mo | ets_none 64.5 [51.9, 81.0] | 1 / 19 | −6.2 [−23.6, +8.0] |
| CALABARZON, 1 mo | hist_gbdt 20.3 [14.8, 26.5] | 11 / 2 | −2.4 [−9.4, +5.0] |
| CALABARZON, 3 mo | mean_6 24.7 [15.0, 36.2] | 11 / 4 | −3.2 [−8.9, +2.2] |
| CALABARZON, 6 mo | sarima_ar_seasonal 26.5 [16.9, 37.2] | 9 / 4 | −6.5 [−16.2, +1.7] |

- **Every interval for "selected model beats seasonal naive" includes zero.** The point estimates favour the selected models, but the data cannot separate them from a seasonal-naive forecast. The closest case is company lead 3 (97% of bootstrap draws below zero, interval touching +0.6).
- **Absolute accuracy is the clearer finding.** Company forecasts miss by more than 50% in roughly half to two-thirds of cases and land within 10% in 1–6 of 30. CALABARZON lands within 10% in about a third of cases.
- **ABC:** accuracy intervals overlap the majority-class baseline in every stage (2025: model 52.4–68.4% vs majority 59.3%). A-class recall intervals are wide (2026: 4/25, 6.4–34.7%). XGBoost depth 2 vs prior-year in 2025: 7 cases only XGBoost got right, 3 only prior-year, exact p = 0.344, so the 63.6% vs 60.7% difference is not distinguishable from chance.
- **Ampoules:** n = 6 and 4, MAE gaps of 1–3 ampoules against worst-case errors of 20–30. No method ranking is supportable.

## 7. SO1 follow-up: missing months and weak STL (same day, exploratory)

[stl_sensitivity.py](stl_sensitivity.py) → [stl_sensitivity.json](stl_sensitivity.json). Read-only on the retained [area-month capture](../local_data_model_validation_20261105/source-area.json). The company series is the sum of all labels per month (conserves to ₱638,015,351.53 exactly; ineligible-net rows are skipped, never zero-filled). These are **unregistered exploratory sensitivities**; they do not replace the frozen area STL result and must not be used to pick the variant with the highest strength.

- **Missing months have zero source records**, not ineligible records. 2017-09, 2017-11 and 2017-12 are counted as observed but hold 1, 9 and 9 records against a post-2020 median of 289, so May–Dec 2017 is effectively absent. Other gaps: 2018-01/02 and 2019-10/12. All precede 2020. Whether these are export boundaries or true no-sales months is **unverified**.
- **The company series is gap-free from 2020-01 to 2026-09 (81 months).** Company STL is unaffected by the gaps.
- **Company seasonal strength by variant:** 0.19 (project protocol: period 12, window 13, robust), 0.14 (window 7), 0.31 (log, robust), 0.43 (raw, non-robust). The rise without robustness means spikes, not repeating seasons, supply much of the "seasonal" variance.
- **Independent seasonality checks (six full years 2020–2025):** Kruskal–Wallis across months p = 0.31; mean between-year Spearman correlation of month profiles −0.01. The month pattern does not repeat, so weak seasonality is probably a real property of this ledger.
- Limits: six years is short; no multiplicity adjustment across variants; no external events used.

## 8. Implemented fixes and what remains (same day)

Delivered (additive, offline, no metric or approval change): [seasonality_diagnostics.py](../../services/analytics_service/seasonality_diagnostics.py), [8 tests](../../services/tests/test_seasonality_diagnostics.py), [runner](run_seasonality_diagnostics.py) and [results](seasonality_diagnostics.json), plus a [docs section](../../docs/DIAGNOSTIC_ANALYTICS.md). Verdicts on the real ledger: company 2020-01–2026-09, Quezon, Batangas and Cavite Province all `no_stable_seasonal_pattern`. The module reproduces the frozen area STL strengths exactly (Quezon 0.0, Batangas 0.073692, Cavite Province 0.298518), an independent cross-check. Cavite Province rests on three full years, so treat it as tentative.

Thin-month finding: 18 YoY pairs touch a flagged month, but the matcher already drops missing months; only 2017→2018 for September, November and December include a thin base month. 2026 vs 2025 is unaffected.

**Not done, needs a decision or input:** (1) excluding thin months from dashboard YoY (changes approved matched-period semantics; needs threshold sign-off and plumbing record counts through gateway/API/UI); (2) what the 10 gap months are (source steward); (3) buyer-sector/product-group seasonality split (untested hypothesis).

## 9. Decisions taken (delegated to the analyst, same day)

1. **Thin months: disclose, do not exclude.** Recorded in [DESCRIPTIVE_ANALYTICS_LOGIC.md](../../docs/DESCRIPTIVE_ANALYTICS_LOGIC.md#known-source-limitation-absent-and-thin-20172019-months--6-november-2026). Reason: only three historical pairs are affected, none in the 2026-vs-2025 study; exclusion changes approved definitions and needs plumbing across gateway/API/UI. Reversible: the audit helper already lists the pairs.
2. **No gateway/UI code change.** The decision removes the need; no TypeScript tests were required or run.
3. **Buyer-sector seasonality split: not run.** No sector-by-month data is retained locally. Obtaining it needs a controlled live gateway read or re-deriving eligibility from raw CSVs without a reconciliation target. Specified follow-up: the data operator exports sector-by-month net for 2020-01–2026-09 through the existing authenticated sector route, and the analyst runs `seasonality_evidence` on each sector series (pre-declared rule, no variant picking).

## 10. All five next decisions executed (same day)

1. **Evidence re-binding:** [rebinding-20261106.json](rebinding-20261106.json) (new file; the 30 Oct verifier output was not overwritten). Three files drifted: `weightedPlanning.ts` (added optional shared purchase-capacity argument, default behavior unchanged), `prescriptive-planning-runtime.ts` (capacity inputs, accessibility, unavailable-territory handling) and a Databricks README (docs only). The 24 targeted backend tests pass on current code (24/24). The frontend change is not covered by them. No score raised: the new capacity feature is not mapped to an original clause by inference. Formal figure stays 12.5/33 = 37.9%. The original `verify.py` still fails at its hash check until the bound hashes are re-issued by its owner.
2. **Adviser request:** [draft](ADVISER_DECISION_REQUEST_DRAFT.md), not sent.
3. **Prophet:** corrected above. Scored in the 24 Oct run, absent from the current tournament; no like-for-like comparison exists.
4. **Input requests:** [drafts](INPUT_REQUESTS_DRAFT.md), not sent.
5. **New model experiments on inspected windows:** deliberately not run; resume with new correctly timed observations.

## 11. Frontend coverage gap closed at the static level (same day)

Run from the repository on 2026-11-06 with no dev server running: backend `npx tsc --noEmit -p tsconfig.json` and frontend `npx tsc --noEmit` printed no errors; frontend `npm run lint` printed no findings. This covers types and lint for the drifted `prescriptive-planning-runtime.ts` only. It is not a behavioral or browser test of the shared-capacity UI, which remains unverified in this packet.

## 12. QA of the shared-capacity planning UI (same day)

Accountable QA Engineer, self-review. Checked tree: git `2292400` plus uncommitted changes; no dev server running. Expected results were fixed before running: with the hand-solved fixture (A: demand 4, pack 2; B: demand 3, pack 1) uncapped purchase is 7 units; a cap of 3 must hold purchases at 3 or fewer with used + remaining = cap; blank cap sends no capacity fields; zero cap means no purchases; a result that does not match the entered cap is refused; editing the cap clears the result and the acknowledgment.

| Check | Result | How |
|---|---|---|
| New native-Chromium spec, 6 cases (blank cap; binding cap with CSV; zero cap; mismatched-result refusal; invalid caps and stale clearing; labelled scroll regions, keyboard focus, 390px width) | **Pass, 6/6** | `cd frontend && npx playwright test e2e/planning-shared-capacity.spec.ts`; real markup and script, real gateway solver in a tsx child process, gateway not contacted |
| Existing planning Playwright spec | **Pass, 1/1** | `e2e/prescriptive-planning.spec.ts` |
| Existing capacity contract script | **Pass, 33 cases** (isolated DOM, not a browser) | `node --import ./backend/node_modules/tsx/dist/loader.mjs frontend/e2e/planning-capacity-contracts.cjs <scratchpad dir>`; output kept outside retained evidence |
| Backend capacity and planning tests | **Pass, 55/55** | purchaseCapacity, datedCapacity, planningScenario, planningGateway, weightedPlanning, inventoryPolicyScenario, datedPlanReview, datedPlanSelection |
| Frontend type check | **Pass** | `npx tsc --noEmit`; backend and lint passed earlier |

Test-harness problems found and fixed, none in the product: the backend is CommonJS and the frontend ESM (solver now runs in a child process); Windows needs a `file://` URL for `--import`; the CSV export has a BOM and quoted cells; any input edit clears the acknowledgment by design (now asserted), so the spec acknowledges just before solving.

Not verified: the live authenticated gateway and Gold data path, other browsers, real inventory inputs, and client understanding. The cap is an assumed planning input; no purchase is approved. I did not run a mutation test on the spec; the mismatch case and the hand-solved 7-unit uncapped contrast are the negative controls. New files: `frontend/e2e/planning-shared-capacity.spec.ts` and `frontend/e2e/support/solve-planning.cjs` (uncommitted).
