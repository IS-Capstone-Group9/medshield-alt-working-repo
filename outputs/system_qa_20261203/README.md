# MedShield system QA — 3 December 2026

Business-analyst and software-developer QA of branch `medshield/update_18` at `94f2b90` (clean working tree). Read-only: no source code was changed. Checks ran on the local machine with the dev servers running (frontend :3000, gateway :5000), so `next build` was not run.

## Verdict

The gateway, Python analytics and security baseline are in good shape: every backend and Python test passes, and production dependencies have no known vulnerabilities. Fix four things before the defense or any release:

1. A **type error** from today's commit will fail `next build` and the CI frontend job.
2. The new **disclosure-hiding module** hides a working control (the Area Prioritization buyer metric). It also hides provenance and evidence-gate content that rule 10 says must stay visible.
3. **One Playwright spec stops the whole e2e suite** from starting.
4. The **SO5 SUS ≥ 68 target is marked Met**, but no SUS was collected.

## What passed

| Check | Result |
|---|---|
| Backend `npx tsc --noEmit` | Clean |
| Backend `node --import tsx --test tests/*.test.ts` | **833 / 833 pass**; the 3 failures reported on 1–2 Dec (`http-boundaries`, `regionalCodeRollback`) no longer occur |
| `scripts/restore_test_fixtures.py` | PASS (73 files unchanged) |
| Python `services/tests` (Python 3.13) | **710 / 710 OK** |
| Python `databricks_updated/medshield_project/tests` | **171 / 171 OK** |
| `test_descriptive_stl` | 3 / 3 OK |
| Frontend `npm run lint` | Clean |
| `e2e/dashboard-script-bindings.cjs` | PASS |
| `docker compose --env-file .env.example config --quiet` | Clean |
| `npm audit --omit=dev` (backend and frontend) | 0 vulnerabilities |
| Live gateway, no token | `/api/health` ok with `dashboard_fallback:false`; `/api/insights`, `/api/sales/*` and `/api/sales/forecast-gap-drivers` return 401; `POST /api/sales/upload` returns 401; frontend redirects to `/login` |
| Security headers | HSTS, `X-Frame-Options: DENY` and `nosniff` present; CORS does not echo a foreign `Origin` |
| Focused Playwright (forecast validation, receipt accuracy, margin bridge v4, insight cards) | 30 / 33 pass; the 3 failures are stale tests (see D9) |

`forecastGapDrivers.ts` code review: input scope is validated (400 on unknown keys or values), it fails closed with 503 and no substitute data, product keys are hashed and never returned, each month's three parts are checked to sum to the miss, and the forecast is checked against `recent_mean_6`. The one inline `onclick` (`exportForecastValidationCSV`) is registered in `DASHBOARD_GLOBAL_HANDLERS`.

## Findings — fix first (P1)

| # | Area | Finding | Evidence | Fix |
|---|---|---|---|---|
| D1 | Build / CI | `'gap-drivers'` is not in the `DashboardRequestFamily` union. `npx tsc --noEmit` fails (TS2345 ×3), so `next build` and the CI frontend job will fail. Runtime is unaffected. | [dashboard-interactions.ts:24](../../frontend/services/api/dashboard-interactions.ts), lines 123, 125, 145 | Add `'gap-drivers'` to the union. |
| D2 | Function | `dashboard-disclosure-cleanup.ts` hides every `<details>` whose summary starts with "Details". `#acWhereDetails` (summary "Details") holds the moved `#acBuyerMetric` control, so users can no longer change the Area Prioritization metric. 3 e2e tests time out waiting for it. | [area-classification-panel.ts:31,37](../../frontend/services/api/area-classification-panel.ts); [dashboard-disclosure-cleanup.ts:11-31](../../frontend/services/api/dashboard-disclosure-cleanup.ts) | Hide only an explicit list of ids, not summary-text prefixes. Never hide a `<details>` that contains a form control. |
| D3 | Governance (rule 10) | The same module hides provenance and gate content: the SARIMA gate status, metrics and largest misses (`#sarimaDetails`); the Area review source status, allocation and confirmed-coverage share (`#confirmedAreaReviewDetails`); the Peso plan method (`#ppMethod`); and the Business Answers "How this answer was made" model block. [INSIGHT_CARDS.md](../../docs/INSIGHT_CARDS.md) still says that block opens, and the validator requires every card to carry one. | Same module; [sarima-comparison-panel.ts:60](../../frontend/services/api/sarima-comparison-panel.ts), [area-priority-panel.ts:36](../../frontend/services/api/area-priority-panel.ts), [insight-cards-panel.ts:873](../../frontend/services/api/insight-cards-panel.ts) | Keep provenance, gate and method disclosures collapsed but reachable. If any stay hidden, record a decision and update INSIGHT_CARDS.md. |
| D4 | Test tooling | `npx playwright test` aborts before running any test, because `tournament-opening.spec.ts` reads a missing file when the module loads (`outputs/current_integration_20261105/final/source-tournament.json`). | [tournament-opening.spec.ts:9](../../frontend/e2e/tournament-opening.spec.ts) | Restore the file, or move the read into the test and `test.skip` when the file is absent. |
| B1 | Objective evaluation | SO5 "Client acceptance (SUS + usefulness), target SUS ≥ 68" is marked **Met**, but the same row says no SUS score was collected. A panel will challenge this. | [OBJECTIVE_EVALUATION_TABLE.md:81](../../docs/OBJECTIVE_EVALUATION_TABLE.md) | Restate as "Acceptance met (verbal); SUS target not measured". Either run a 10-item SUS with the client this week or declare SUS a limitation. |

## Findings — business analysis (P2)

| # | Finding | Evidence | Recommended action |
|---|---|---|---|
| B2 | Client acceptance is verbal only; the written record is still "to be added". | [CURRENT_STATE.md](../../docs/CURRENT_STATE.md) (3 Dec), [OBJECTIVE_EVALUATION_TABLE.md:30](../../docs/OBJECTIVE_EVALUATION_TABLE.md) | Get a signed or emailed acceptance and record it as a decision. |
| B3 | Ordering cost is inconsistent. The researcher's estimate of ₱1,000/order was approved on 2 Dec, but A2 `base_values` is still `[1500]` and the Assumptions Register still says ₱1,500/order. | [config/planning_assumptions.json](../../config/planning_assumptions.json) A2; [ASSUMPTIONS_REGISTER.md:16](../../docs/ASSUMPTIONS_REGISTER.md) | Choose one base value, then update the register, config and any paper text together. |
| B4 | The Business Rules Approval Checklist still shows 8 of 12 rules as Pending (since 2 Sep). Later decisions settled several of them: contracts removed (026), disease and weather use (017/067), Gold v2 product scope (064–066), inventory outputs as scenarios (068). | [BUSINESS_RULES_APPROVAL_CHECKLIST.md:15-22](../../docs/BUSINESS_RULES_APPROVAL_CHECKLIST.md) | Mark each one Approved or Superseded, with the decision number. |
| B5 | Decision 072 (retained predictive model set) is still a draft awaiting approval. | [DECISIONS.md:1011](../../docs/DECISIONS.md) | Approve, amend or reject before the defense. |
| B6 | User-facing text still says "itemized", against the 3 Dec wording rule. Examples: `#salesDatasetBadge` "Databricks Gold · Itemized"; the area coverage line "75.00% of itemized sales"; "Itemized sales forecast research · Unpublished"; "Fixed itemized study"; "Itemized sales · … · Candidate mapping". | `dashboard-enhancements.ts`, `area-priority-panel.ts`, `current-research-panel.ts`, `decomposition-panel.ts`, `active-ingredient-panel.ts` | Change the labels to "sales data". Keep internal identifiers. |
| B7 | Text refers to data after September 2026, which decision 070 rules out. The current-research window selector offers "Oct 2026–Sep 2027 future candidate", which can never fill. The Growth inflation header falls back to "Oct 2026" when the latest month is missing, which shows a month with no data. | [current-research-panel.ts:55](../../frontend/services/api/current-research-panel.ts); [growth-inflation-context.ts:64](../../frontend/services/api/growth-inflation-context.ts) | Remove or relabel the option ("not available — no data after Sep 2026"). Make the fallback "Unavailable". |
| B8 | The test count is stale: "782 gateway tests" in the objective table; today's run gives 833. | [OBJECTIVE_EVALUATION_TABLE.md:30,80](../../docs/OBJECTIVE_EVALUATION_TABLE.md) | Update when the paper is next revised. |

## Findings — engineering (P3)

| # | Finding | Evidence | Recommended action |
|---|---|---|---|
| D5 | The gap-driver live SQL has never been checked against its evidence output. The unit parity test feeds `results.json` its own inputs. In SQL, lines with a null `dr_number` count in the total but not as routine, so they land in "Large orders". | [forecastGapDrivers.ts:520-551](../../backend/src/forecastGapDrivers.ts) | Do one signed-in readback for Jul–Sep 2026 (expect a ₱30.62M miss, split 18% / 36% / 47%) and count null-DR rows. |
| D6 | The price/volume/mix query error is swallowed with `catch {}` and never logged. | [forecastGapDrivers.ts:628](../../backend/src/forecastGapDrivers.ts) | Log the error. The section already shows unavailable. |
| D7 | Free-text `product` is part of the cache key. A signed-in user can evict the shared 256-entry read cache, which forces fresh Databricks reads. | [server.ts:1187](../../backend/src/server.ts); [readCache.ts:8](../../backend/src/readCache.ts) | Use a fixed key (or skip the cache) when `product` is set, since that path makes no query. |
| D8 | The gateway sends `X-Powered-By: Express`. | Live response header | `app.disable('x-powered-by')`. |
| D9 | Stale tests hide real signal. Examples: insight-cards (lead-time copy, forecast card now inside Past accuracy, matrix moved); area-readability (`#areaAdvancedSettings` removed); analytical-truth-labels (badge text); the forecast-validation test title says "pie chart" but asserts there is none. | e2e run below | Update the tests in the same commit as UI changes. |
| D10 | `request-cancellation-contracts.cjs` still fails at the api-client abort check (pre-existing, reported 2 Dec). | Local run | Fix or retire. |
| D11 | analytics-output-hub reports 10 hubs where 9 were expected after reinstall, and the performance spec's phase snapshots differ between two runs of the same source. Not yet triaged: this could be a new hub (stale test) or a leak. | e2e run below | Triage. |

## Full Playwright run

`npx playwright test` with all specs except `tournament-opening.spec.ts` (D4), 4 workers, against `next dev` with no sign-in: **416 passed, 208 failed, 21 skipped** (17.2 min). No earlier full-suite baseline is recorded, so this run is the baseline. The failures fall into these groups:

| Cause | Failures | Kind |
|---|---|---|
| Live specs need `MEDSHIELD_E2E_USERNAME` / `MEDSHIELD_E2E_PASSWORD` | 77 | Environment (expected without sign-in) |
| Isolated-module loaders in `diagnostic-drilldown` and `sales-data-view` don't know `./dashboard-disclosure-cleanup` (added today) | 24 | Test harness, from `94f2b90` |
| Isolated loader in `dashboard-filter-placement` lacks the `SEASONAL_OUTLOOK_NAV_ITEM` import; the app imports it correctly | 13 | Test harness, older |
| Tabs renamed or split after decision 067 ("Disease & weather", "Seasonal context", "Territory baseline") | 15 | Stale tests |
| Waiting on a `<details>` or card the new disclosure module hides (`#acWhereDetails`, `#sarimaDetails`, `#seasonalDetails`, `#so1SupportingDetails`, `#stlResidualDetail`, `#salesMonthlyValues`, `#planPanelDetails`, `#productConcentrationDetails`, `#ppReview`, …) | ≈15 | D2/D3: decide intent, then fix code or tests |
| Missing evidence files (`outputs/workflow_completion_20261025/gateway-current-research.json`) and a Python subprocess that fails under the test environment | 4 | Environment / fixtures |
| Copy, layout and class changes (`#mgmtSummaryGrid`, sales growth header, badge text, CSS values) and D11 | ≈60 | Mostly stale, not triaged one by one |

The working e2e safety net is therefore the 416 passing tests. Until the harness and stale groups are fixed, a real regression can hide among the ~130 known failures.

**D12 — the suite writes into committed evidence.** This run overwrote four tracked screenshots (`outputs/correction_source_recheck_20261101/intake-{1280,390}.png`, `outputs/historical_model_closeout_20261119_7a5ab6d6/review-{desktop,mobile}.png`). They were restored from git. Point those specs at `testInfo.outputPath()` so a routine test run can't alter dated evidence.

## Not verified

- Signed-in flows against live Databricks (`*-live.spec.ts` need `MEDSHIELD_E2E_USERNAME` / `MEDSHIELD_E2E_PASSWORD`).
- `next build` (the dev server was running). D1 is expected to fail it.
- Live values on the new "Why the forecast missed" card.
- Screen-reader and hosted-deployment checks (already open in SO5).
