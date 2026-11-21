# System assessment — warehouse, errors, UI (6 November 2026)

Accountable: Orchestrator (Data Analyst for errors, Frontend/QA for UI), single agent, self-review. Method: authenticated read-only session on a local copy of the gateway and `next dev` (both started and stopped by me; ports 3000/5000 confirmed free), Playwright desktop captures of all 10 navigation pages, direct gateway timing, offline error studies. **No code, schema, model, warehouse write or approval changed.** The only code added this session is the offline study code under `services/analytics_service/`.

## 1. Can errors reach below 10–15%? Not with this data (observed)

| Test | Result |
|---|---|
| Month-level company sales, rolling studies, 75 candidate comparisons | Reference WAPE 25–67%; no candidate beat the baselines ([README](../model_accuracy_run_20261106/README.md)) |
| ABC classes: smoothed rank policies | Gain not consistent across years; A recall 20–52% |
| **Coarser targets** (3/6/12-month totals, [pre-registered](../model_accuracy_run_20261106/PREREGISTRATION_HORIZON.md), [results](../model_accuracy_run_20261106/horizon_results.json)) | Company 3-month total WAPE **33%** (6-month 42%, 12-month 52%); BATANGAS 20–22%, QUEZON 19–28%, HOSPITAL 48–60%. **0 of 12 series/horizon cells** reach WAPE ≤15% with bias within ±5% |

Aggregation cuts company error from about 50% to about 33%, which is real but not enough. Honest options for the 10–15% goal: (a) state it as a target for stable series only (BATANGAS/QUEZON 6–12-month totals are closest at about 19–22%), (b) change the claim to "beats baseline with a stated range", or (c) obtain the missing explanatory data (dated orders/tenders, November snapshot, 2017–2019 gaps). Anything else would be tuning to inspected outcomes. The adviser needs to confirm which wording stands (G1 still unrecorded).

## 2. Warehouse and gateway findings (observed)

1. **Retired route still called.** `/api/sales/predictive-research` returns `503 PREDICTIVE_RESEARCH_UNAVAILABLE` ("superseded contract allocations") instantly, by design, but the Forecast tab requests it on every load, producing a console 503 each time. The panel handles it and has tests, so this is a product decision: retire the panel/request, or re-evaluate that research on corrected sales.
2. **Forecast tab is slow.** Its data routes take 2–13 s each when called one at a time (about 37 s total: predictive 0.4 s, external-regression 3.8, forecast-validation 2.2, unit-baseline 7.4, current-source 10.2, regional-php 12.8). In the browser the same tab did not finish in 90 s and six requests came back 503 (`DATABRICKS_ABORTED`: the gateway aborts a Databricks call when it sees the caller disconnect, `backend/src/requestContext.ts:40`). Concurrent loading was *slower* than sequential, which suggests contention or queueing in the gateway/warehouse (**hypothesis, not proven**; not instrumented). Navigating from Overview to Forecast aborting in-flight Overview requests is a plausible trigger, also unproven.
3. **Data limits unchanged:** 10 months with zero records in 2017–2019, 3,343 unreviewed records and 77 withheld lines (source steward), identity `needs_review` for every product row.

## 3. UI findings (observed from screenshots and automated DOM checks, desktop 1440×900)

Automated checks on all 10 pages ([data](ui-automated-checks.json)): 0 buttons without an accessible name, 0 click targets under 24 px, no horizontal overflow; one console error (the 503 above). Charts present on Overview (7), Diagnostics (2), Product (5), Forecast (1), Planning (1). Strengths: plain-language page titles and questions, grouped filters, a scope/interpretation disclosure on each chart, and a forecast chart with axis units, legend, WAPE and bias stated ([screens](screens/)).

Improve (ranked; all proposals, none applied):
1. **Misleading loading state.** Forecast first paint says "Forecast evidence unavailable" and "Loading current-source research…", with greyed export buttons and an empty Model dropdown, for up to 60–90 s. Users will read "unavailable" as a failure. Show "Loading (can take up to a minute)" with a progress cue; reserve "unavailable" for real failures.
2. **Overview predictive chart is hard to read.** Forecast points are tiny clustered markers at the far right; three near-identical legend icons; crowded x labels. The headline "Last observed value: 32.85% historical WAPE across 3 scored observations" leans on 3 points and uses jargon. Suggested: "Past forecasts missed by about a third (3 months checked)", larger markers or a shaded forecast zone, one legend entry per series.
3. **Prescriptive coverage chart:** one stacked bar with a 0–150 axis and the label "Selected months". A text tile "107 of 117 months observed" with a thin bar would say it faster.
4. **Jargon:** "Exclude Contracts", "WAPE", "Last observed value", "Approval pending" appear without a plain definition near the number. Add one-line tooltips or a glossary link.
5. **Phone layout not assessed:** my script could not open the phone navigation (it needs the menu button), so phone results are **not verified**. Existing specs cover 390 px for several panels.

## 4. Verification and limits
- Pre-registrations were written before every study; 16 unit tests pass; independent recomputations 18/18 (rolling) and 16/16 (ABC). The horizon study has no independent recomputation yet and makes no significance claims (overlapping origins).
- Not run: the repository's full Playwright, backend and frontend suites; CI; phone-width visual review; Databricks warehouse-side query profiling.
- Credentials were supplied by the user in chat for this session, used only through environment variables, and are not stored in any file. Consider changing that password.

## 5. Next actions
| Owner | Action |
|---|---|
| Adrian/product | Decide: retire or re-evaluate the `predictive-research` panel; choose the error-target wording with the adviser |
| Frontend | Fix the loading wording (item 1) and the Overview predictive chart (item 2), then run the existing chart and overview specs |
| Backend/QA | Instrument per-route warehouse/queue time under concurrent Forecast load to confirm or reject the contention hypothesis |
| Source steward / data operator | Review withheld/unreviewed lines; supply the November snapshot (first issue 1–3 Dec 2026) |
