# MedShield improvement — ready-to-use prompt and complete implementation plan (6 November 2026)

Part A is a self-contained prompt to paste into a new session. Part B is the full plan it executes. Both rest on evidence already in the repository: [assessment](README.md), [accuracy plan](../model_accuracy_plan_20261106/PLAN.md), [rolling and horizon studies](../model_accuracy_run_20261106/README.md). Nothing here is approval or an accuracy result.

---

## Part A — The prompt

```text
Use this repository's .agents and .skills to improve the MedShield analytical warehouse, models, analytical outputs, system meaning and UI.

Follow AGENTS.md. Start with .agents/worker-operating-model.md and .agents/execution-contract.md, select ONE accountable primary role (Orchestrator), and read and apply its required skills (.skills/product-management-frameworks.md) plus the skills of each supporting role you use (Data Analyst: analytics-frameworks.md; Frontend: frontend/testing/coding standards; Backend: security and testing standards). Read docs/PROJECT_MEMORY.md and the connected Obsidian notes (INDEX, PROGRESS, TASKS, Pipeline workstream) before editing.

START FROM EXISTING EVIDENCE. Read first: outputs/system_assessment_20261106/README.md, outputs/system_assessment_20261106/PROMPT_AND_IMPLEMENTATION_PLAN.md (this plan), outputs/model_accuracy_run_20261106/README.md, docs/CURRENT_STATE.md, docs/OBJECTIVE_EVIDENCE_REGISTER.md. Do not repeat studies already recorded as failed.

GOAL
1. Make the analytical warehouse and gateway reliable and fast (the Forecast tab currently needs 60-90 s and shows 503s).
2. Improve model accuracy where the data can support it, and report honestly where it cannot. Target: error at or below 10-15% WAPE with bias within 5%. Current evidence: not reachable for company-level sales (month 50-60%, 3-month total 33%); closest are BATANGAS and QUEZON 6-12-month totals at 19-22%.
3. Make analytical outputs and system meaning understandable: plain-language wording, correct chart choice, clear buttons, honest loading/unavailable states.
4. Align every claim with the proposed objectives SO1-SO5 (adviser decision NOT recorded; the original 12.5/33 = 37.9% stays the formal figure).

RULES (non-negotiable)
- Databricks Unity Catalog is the analytical system of record. Access to Databricks and Supabase stays inside the gateway in backend/. Never place credentials in code, files, notes, outputs, NEXT_PUBLIC_* variables or chat. Provide login only through environment variables MEDSHIELD_E2E_USERNAME and MEDSHIELD_E2E_PASSWORD; never store them.
- Read-only against Databricks and Supabase unless I explicitly approve a named write. Never substitute mock, seeded, local-file or Python-snapshot values for a failed analytical source; show an explicit unavailable state.
- databricks_updated_2/ is the only folder for local Databricks changes. Do not upload an enclosing folder; remote paths stay /Workspace/medshield/. Do not replace source pins or rerun Bronze/Silver/Gold to "validate". Retention SQL only through the guarded prepare/apply CLI.
- Pre-register every model experiment (metrics, comparator, win rule, stop rule, hash) BEFORE fitting. Already-inspected outcomes (2020-01 to 2026-09 sales, 2025 ABC labels) are retrospective only. No untouched-test claim. Never tune on outcomes, drop hard months, or use future data as features.
- PASS_CANDIDATE and technical passes grant no business or publication approval. Distinguish observed, derived, proxy, forecast and scenario evidence. PHP revenue is not unit demand.
- UI: follow the MEDSHIELD_MARKUP / MEDSHIELD_SCRIPT sandbox rules (every inline onclick listed in DASHBOARD_GLOBAL_HANDLERS and bridged to window), real UTF-8 characters (₱ ± – —), .nav-item position and indicator rules. Do not run `npm run build` while `next dev` runs.
- Before editing, inspect the working tree and running tasks; preserve unrelated changes (docs/ANALYTICAL_COMPLETION_STEPS.md, CURRENT_STATE.md, TESTING.md already have uncommitted edits by others). Stop any server you start and confirm the ports are free.
- Do not commit, push, merge or deploy unless I ask.

DELIVER, IN THIS ORDER (stop and report if a gate fails)
Phase 0 Baseline and safety -> Phase 1 UI clarity fixes -> Phase 2 Gateway/warehouse speed and reliability -> Phase 3 Model accuracy work that the data supports -> Phase 4 Outputs and meaning (plain language, objective alignment) -> Phase 5 Documentation, memory and final verification. Phase details, owners, files, acceptance criteria and checks are in PROMPT_AND_IMPLEMENTATION_PLAN.md Part B; follow them.

SUB-AGENTS: you may launch workers only for independent tasks (for example Frontend fixes vs Gateway instrumentation). Give each: role, required skill paths, allowed files, dependencies, acceptance checks. You own integration and final verification.

ACCEPTANCE: every criterion reported as pass, fail or not verified, with the exact command or steps and evidence path. Failed or unrun checks keep the task open. Distinguish what was observed, inferred and not verified. Complete the project-memory turn record. Finish with a concise summary: outcome, changed paths, skills applied, verification results, remaining issues with owner and next action.
```

---

## Part B — Complete implementation plan

### B1. Objective, current state, and what is already done

| Area | Current evidence (source) | Status |
|---|---|---|
| Month-level company PHP forecast | WAPE about 50-60% across 57 rolling origins; 75 candidate comparisons, none beat mean_3/mean_6 ([study](../model_accuracy_run_20261106/README.md)) | Done, no improvement |
| Coarser horizons | Company 3/6/12-month totals 33/42/52% WAPE; 0 of 12 cells at 15% with bias within 5% ([horizon](../model_accuracy_run_20261106/horizon_results.json)) | Done, target not met |
| Prediction intervals | 4 methods, none calibrated (best 76.8% mean coverage, 11/15 cells) | Done, not adopted |
| ABC classes | Rank policies: pooled macro-F1 +0.026 for best, fails A-recall and 2025 confirmation | Done, no win |
| Prospective forecast | Needs the November snapshot; first issue 1-3 Dec 2026 | Blocked on data |
| External variables / Prophet | Needs reviewed joins and restored dependency | Blocked on data |
| UI | 10 pages desktop checked; loading wording, Overview forecast chart, jargon need work; phone not checked | Findings only |
| Gateway | `predictive-research` retired 503 called every load; Forecast data 2-13 s per route, slow and 503-prone concurrently | Findings only |

### B2. Roles and ownership
Primary: **Orchestrator** (integration, sequencing, final verification). Supporting: Data Analyst (models, metrics), Frontend Engineer (UI), Backend Engineer (gateway), Database Engineer (warehouse contracts, read-only), QA Engineer (checks), Security Engineer (credentials/trust boundary), Technical Writer (docs/memory). One agent may perform these sequentially; sub-agents only where tasks are independent.

### B3. Phases

**Phase 0 — Baseline and safety (0.5 day)**
- Inspect `git status`, running tasks and ports 3000/5000; record the dirty-file list. Read the memory notes.
- Capture a "before" for later comparison: Forecast-tab per-route timings (direct gateway, one at a time), a Playwright pass of the existing overview/forecast/chart specs, and desktop screenshots.
- Acceptance: baseline numbers saved under a new dated `outputs/` folder with code revision, dirty-tree description, and time/timezone.

**Phase 1 — UI clarity (2-3 days) — Frontend Engineer**
Files: `frontend/services/api/analytics-output-hub.ts`, `forecast-validation-runtime.ts`, `dashboard-interactions.ts`, overview chart runtime, `frontend/lib/medshieldReference.ts` (markup/style), matching `frontend/e2e/*.spec.ts`.
1. Loading vs unavailable: while a source is pending show "Loading (can take up to a minute)" with a progress cue and keep exports visibly disabled with a reason; use "unavailable" only for a real failure. Example: first paint of Forecast shows loading; a 503 shows "Source unavailable: <reason>".
2. Overview predictive chart: larger forecast markers or a shaded forecast zone, one legend entry per series, uncrowded x labels, headline in plain language ("Past forecasts missed by about a third; 3 months checked"). Show the number of cases beside every error figure.
3. Prescriptive coverage: replace the single stacked bar with a coverage tile ("107 of 117 months observed") plus thin bar.
4. Plain-language glossary: one-line tooltips for Exclude Contracts, WAPE, bias, Approval pending, Last observed value; link to a short glossary section.
5. Buttons: consistent labels (verb + object), disabled states with reasons, keyboard focus intact.
6. Phone: open the menu control, then verify every page at 390 px.
- Acceptance: updated specs pass (`overview-analytics-sections`, `graph-clarity`, `chart-initialization-contract`, `dashboard-filter-placement`, `forecast-validation`); new assertions for the loading text and legend; 0 unnamed buttons; no horizontal overflow at 390 and 1440 px; `npx tsc --noEmit` and `npm run lint` clean. Edge case: failed source still shows the explicit unavailable state and no substituted values.

**Phase 2 — Gateway and warehouse reliability (3-5 days) — Backend Engineer, Database Engineer (read-only)**
Files: `backend/src/server.ts`, `requestContext.ts`, source loaders, `backend/src/*.test.*`; no Databricks write.
1. Retired route: with the owner's decision, either stop requesting `/api/sales/predictive-research` from the Forecast tab or keep the unavailable panel but skip the network call; remove the console 503. Keep its existing tests accurate.
2. Instrument per-route timings (queue, warehouse, cache) under concurrent Forecast load (use the existing `GATEWAY_REQUEST_METRICS=1` logging and `Server-Timing`). Confirm or reject the contention hypothesis.
3. Based on that evidence: sequence or prioritise Forecast tab requests (visible panel first), share cached sources across routes, and prevent navigation-triggered aborts from cancelling shared work.
4. Check Databricks warehouse state and query plans read-only (statement duration, queue time); recommend warehouse sizing or caching to the data operator rather than changing it.
- Acceptance: Forecast tab settles within a target agreed with you (propose 20 s on the local gateway) with 0 unexpected 503s over 5 repeated loads; backend tests (purchaseCapacity, planning, analytic sources, request context) pass; numerical fingerprints of the routes unchanged before/after (same totals, same dataset ID and Delta version). Failure checks: cancelled request does not poison a shared source; warehouse outage still returns an explicit error.

**Phase 3 — Model accuracy the data supports (1-2 weeks, then calendar-bound) — Data Analyst**
Done and recorded: rolling-origin, candidates, intervals, ABC rank policy, horizon totals. Remaining, in priority order:
1. **Reset the target wording** with the adviser: report error bands per series and horizon (for example "BATANGAS 6-month totals about 20%") instead of one global 10-15% promise. Record the decision in the adviser amendment memo or the evidence register.
2. **Stable-series work:** pre-register improvements for BATANGAS/QUEZON 6-12-month totals (trend-aware or growth-adjusted baselines, level shifts), compared with trailing_sum on the same cases. Win rule: WAPE gain with block-bootstrap interval excluding 0, bias within ±5%, same sign in both halves.
3. **Volatility-scaled intervals:** pre-register a recalibration (scale by trailing error spread) judged on later origins.
4. **Prospective test:** when the controlled November snapshot arrives, issue the frozen forecast on 1-3 Dec 2026, hash it, score after January 2027 closes. The ampoule pilot follows its registered workflow ([PREDICTIVE_OPERATIONS](../../docs/PREDICTIVE_OPERATIONS.md#offline-prospective-unit-scoring--5-november-2026)).
5. **External variables and Prophet:** only with reviewed joins, vintage dates and publication-lag checks, and a restored Prophet dependency registered before scoring.
6. **Source gaps:** the source steward resolves the 10 empty 2017-2019 months and the 3,343 unreviewed and 77 withheld lines, then re-run affected series.
- Acceptance: every study pre-registered with hash, independent recomputation, unit tests, results reported even when negative, labelled retrospective unless prospective.

**Phase 4 — Outputs, meaning, objective alignment (2 days) — BI Specialist, Business Analyst**
- Rewrite each analytics tab's headline in plain language with the decision it supports, the evidence class (observed, derived, forecast, scenario) and the limit. Show sample size next to every error figure.
- Map each module to SO1-SO5 and to the original clauses it only partly covers; keep the proposed 25/25 delivery credit and the formal 37.9% visibly separate.
- Acceptance: a reviewer can state, for each page, what the number means, what it does not mean, and where the evidence is; wording checks in the existing contract specs.

**Phase 5 — Documentation, memory, verification (1 day) — Technical Writer, QA, Orchestrator**
- Update `docs/CURRENT_STATE.md` (re-read first, preserve others' uncommitted edits), TESTING.md, the objective evidence register, and the Chapter 4/5 evidence plan with dated results including negatives.
- Full verification: frontend `tsc` and lint, targeted Playwright specs, backend tests, offline Python tests, live gateway read of the changed routes. Review the final diff for accidental edits.
- Complete the Obsidian turn record, `TASKS.md`, and workstream notes.
- Acceptance: each criterion marked pass/fail/not verified with evidence path; remaining gates listed.

### B4. Dependencies and order
Phase 0 first. Phases 1 and 2 are independent and can run in parallel (Frontend vs Backend) after Phase 0; Phase 1's loading text depends on the Phase 2 decision about the retired route only for item 1 wording. Phase 3 items 1-3 can run alongside; items 4-6 wait for data. Phases 4 and 5 follow 1-3.

### B5. Risks and mitigations
| Risk | Mitigation |
|---|---|
| 10-15% error not reachable | Reset claim per series with adviser; report ranges; never tune on inspected outcomes |
| UI changes break the runtime sandbox | Keep the DASHBOARD_GLOBAL_HANDLERS bridge; run the binding and chart contract specs |
| Gateway change alters numbers | Compare route fingerprints before/after; keep dataset ID and Delta version fixed |
| Credential leakage | Environment variables only; never in files, notes, prompts or outputs; change the password that was shared in chat |
| Another agent overwrites others' uncommitted edits | Inspect the tree first; edit only assigned files; re-read before writing shared docs |

### B6. Open decisions for Adrian
1. Retire or re-evaluate the `predictive-research` panel.
2. Error-target wording to take to the adviser (per-series bands recommended).
3. Forecast-tab load target (proposed 20 s locally).
4. Whether Phase 2 may touch warehouse sizing or caching (default: read-only recommendations only).
5. Whether to commit and push the new offline code and evidence folders (currently uncommitted).

### B7. Definition of done
All five phases delivered or explicitly blocked with owner and dependency; every acceptance criterion reported as pass, fail or not verified with evidence; no claim of accuracy improvement without a pre-registered, uninspected-outcome result that meets its win rule; no approval implied; memory record complete.
