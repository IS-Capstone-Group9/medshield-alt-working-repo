# Step 1 / Phase 0 baseline — 6 November 2026

Accountable: Orchestrator; QA responsibilities performed sequentially, self-review. Scope: baseline capture only. Application, source pins, models and approvals unchanged.

## Result

Baseline capture PASS: authenticated gateway reads, 37/37 targeted fixture cases, and desktop Overview/Forecast screenshots retained. The single warmed Forecast navigation completed its network requests in **20.530 s**, with eight successful active-route reads and the intentionally retired predictive-research 503. This is a baseline, not a five-load reliability pass, cold-start guarantee or agreed latency target.

## Identity and setup

[identity.json](identity.json) binds the UTC capture timestamp (interpret in Asia/Manila), revision and exact tracked-diff SHA256. Untracked paths are listed but their contents are not hashed. Existing docs/ANALYTICAL_COMPLETION_STEPS.md, CURRENT_STATE.md and TESTING.md edits were preserved. Ports 3000/5000 were free before startup; manage_task was unavailable, so Get-NetTCPConnection and Get-CimInstance Win32_Process supplied runtime inspection. Server processes were started from current TypeScript/Next source, not inherited dist artifacts. No frontend build was run.

## Sequential gateway baseline

Authenticated POST /api/auth/login succeeded (200, reset not required). Supplied login existed only in runner memory/environment; tokens were not retained. Each following GET completed before the next began; timeout was 120 seconds. Read complete response text before stopping each performance.now timer. Record status, Server-Timing, byte count and full-response SHA256; retain source metadata where exposed, not raw analytical rows. Full-response hashes are not numerical fingerprints and do not prove before/after parity.

| Route | HTTP | Seconds |
|---|---:|---:|
| `/api/forecasts?schema_version=2&horizon=12` | 200 | 1.269 |
| `/api/sales/predictive-research` | 503 | 0.370 |
| `/api/sales/external-regression?sector=All&territory=All&metric=revenue` | 200 | 4.488 |
| `/api/sales/forecast-validation?sector=All&product=&metric=revenue` | 200 | 3.269 |
| `/api/sales/unit-baseline-research` | 200 | 7.343 |
| `/api/sales/current-source-research` | 200 | 9.265 |
| `/api/sales/regional-php-research` | 200 | 12.537 |
| `/api/sales/rolling-source-research` | 200 | 17.033 |
| `/api/sales/tournament-research` | 200 | 9.548 |

[route-timings.json](route-timings.json) holds exact requests and source identities. First seven routes were read before the browser visit; rolling/tournament were added afterward because the actual Forecast tab also requested them. These two measurements therefore have a different cache history. No request forcibly cleared caches or restarted the warehouse.

## Browser baseline

Headless native Chromium through installed Playwright; 1440 × 900; no mocks or routes intercepted for the authenticated desktop visit. Open localhost:3000, fill the login form from supplied environment values, click Login, wait for .medshield-root source state ready, screenshot Overview, click [data-dashboard-page="forecast"], screenshot initial state, wait for tracked gateway requests to finish and screenshot the completed request state. Timing starts immediately before Forecast navigation. No storage state, token, login screenshot or live trace saved.

Observed:
- Initial Forecast status at 656 ms: “Forecast evidence unavailable. No example forecasts substituted.” while analytical requests were pending. This reproduces the loading-wording defect.
- Final status: retrospective benchmark evidence, unpublished. Active Forecast routes all returned 200; retired route returned 503.
- Overview and Forecast had no horizontal overflow and zero unnamed buttons in the measured active-page DOM at 1440 px. Browser pageerror list was empty.
- An Overview diagnostics request was aborted and then succeeded on another request; this does not establish the earlier contention/cancellation hypothesis.
- Overview initial ready snapshot has an unavailable predictive card. A later refresh was captured shortly after click, without waiting for the predictive chart to complete. No populated Overview forecast-chart visual acceptance is claimed.

[browser-baseline.json](browser-baseline.json) records navigation timing, request statuses and observed DOM state. [screens/](screens/) contains loading, ready and Forecast captures. Overview-ready and Forecast-after-wait full-page images were visually inspected. Long-page captures show dense research text; readability repairs are outside this step. Browser measurements occurred after serial reads and are warmed. Source readiness does not mean a model is approved.

## Existing test baseline

From frontend/:

```text
node node_modules/@playwright/test/cli.js test e2e/overview-analytics-sections.spec.ts e2e/graph-clarity.spec.ts e2e/chart-initialization-contract.spec.ts e2e/dashboard-filter-placement.spec.ts e2e/forecast-validation.spec.ts --workers=2 --reporter=list --output=<absolute evidence folder>/test-results
```

**37 passed, 0 failed, exit 0, 47.6 s.** These existing specs use isolated fixtures; they are distinct from the authenticated desktop capture. [Full test log](playwright-baseline.log).

## Acceptance and cleanup

| Criterion | Result | Evidence |
|---|---|---|
| Working tree, revision, tasks and ports inspected | PASS | identity.json and process/port checks |
| Sequential authenticated Forecast route timings | PASS | route-timings.json, eight 200 responses, expected retired 503 |
| Existing overview/forecast/chart test baseline | PASS | playwright-baseline.log, 37/37, exit 0 |
| Desktop baseline screenshots | PASS | screens/ and browser-baseline.json; states labelled above |
| Dated evidence tied to code/dirty tree | PASS | identity.json, commands.json |
| Existing user changes preserved | PASS | Final tracked diff matches initial SHA256 |
| Started services stopped and ports free | PASS | cleanup.json and final Get-NetTCPConnection check |
| Five repeat loads, cold latency, phone/live full-dashboard acceptance | NOT VERIFIED | Later phase; not part of this baseline |
| Backend/Python tests, tsc/lint, hosted CI | NOT VERIFIED | Not run; no implementation changed |

Runtime metric logging was enabled using GATEWAY_REQUEST_METRICS=1. [gateway-metrics.json](gateway-metrics.json) retains route/warehouse/queue/cache observations; this turn makes no causal contention finding. Metadata scans found no credential-pattern hits. Browser closed; own service trees stopped; ephemeral login variables and token cleared.

Skills applied: reused current .skills/product-management-frameworks.md (ordered scope), business-analysis-frameworks.md (targets versus observations), testing-standards.md (fixture/live separation), security-standards.md (ephemeral login and sanitized evidence). Read coding-standards.md, technology-stack.md and frontend-standards.md for evidence harness and UI state boundaries. Repository operating model/execution contract and Orchestrator/QA ownership used; no separate reviewer.

Next owner/action: Frontend/QA proceeds to Step 2 / Phase 1 UI clarity when requested. Backend retains retired-panel decision and repeated-load investigation; adviser and source/model owners retain original acceptance/data gates. No accuracy improvement, publication or business acceptance is implied.
