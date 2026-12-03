# Implementation prompt: "Why the gap" chart below Predicted vs. actual

Copy everything below the line into a new Claude Code or Codex session started at the repository root.

---

## Task

Add a **"Why the forecast missed"** chart directly below the **Predicted vs. actual** chart on the Monthly forecast accuracy panel. It splits each tested month's peso miss into three causes, so a panelist can see why error can go high. It also gets a stable anchor link that can be shared when someone asks.

Read `AGENTS.md`, `CLAUDE.md`, `docs/API.md`, `docs/TESTING.md` and the evidence packet `outputs/gap_drivers_20261203/README.md` (formulas in its `run.py` docstring) before editing. Pick the frontend + gateway role from `.agents/`. Plan first, then implement.

## Where it goes

- Markup: `frontend/services/api/forecast-validation-runtime.ts`. Insert a new `<section id="forecastGapDriversCard" class="forecast-accuracy-chart-panel" hidden>` **immediately after** the closing `</section>` of `#forecastAccuracyChartCard` (around line 134–147) and **before** `<div class="forecast-details-group">`.
- Rendering: next to the existing Predicted vs. actual render block (around lines 645–707). Destroy and reset the new canvas and text ids in the same cleanup arrays at lines 302–306.
- Anchor: the section's `id="forecastGapDriversCard"` is the direct link (`…#forecastGapDriversCard`). If the page opens with that hash, scroll to the card after it renders and focus its heading. Add a small "Copy link" button in the card header. If it uses an inline `onclick`, list the handler in `DASHBOARD_GLOBAL_HANDLERS` in `frontend/services/api/dashboard-engine.ts` and bridge it to `window` (CLAUDE.md rule 2). Prefer `addEventListener` if the runtime allows it.

## What the chart shows

Stacked bar per tested month, using the **same months, scope and forecast as the Predicted vs. actual chart above it** (same buyer scope, product scope, target and display window):

| Segment | Formula (per month t; F = forecast the panel used for that month) | Label |
|---|---|---|
| Order count | (R_t − F(R)) × F(V) | "More / fewer orders" |
| Value per order | R_t × (V_t − F(V)) − (F(P) − F(R)·F(V)) | "Bigger / smaller orders" |
| Large orders | L_t − F(L) | "Large orders (₱500k+)" |

Here R = routine receipts (documents under ₱500,000 in the month), P = routine net pesos, V = P / R, and L = total net − P. The three segments must **sum exactly** to the month's miss shown in the chart above. Assert this in code and in tests, with a tolerance of ₱1.

Below the bars, show one plain sentence built from the data, for example: "Across these months, large orders explain 47% of the miss, bigger orders 36%, more orders 18%." Shares use absolute movement, as in `run.py` `summary()`.

Under that, show a fixed footnote:
"Over all 33 tested months (2024-01 to 2026-09), large orders caused about 62% of the peso miss and order count about 12%. That is why receipts are forecast as a number and pesos are planned as ranges. Explanation only; not a forecast or purchase instruction." Build these numbers live from the 33-month rolling lead-1 view, not hard-coded. If that query fails, hide the footnote.

Colours and markup: reuse the panel's existing palette and `forecast-accuracy-*` classes. Write `₱`, `−` and `–` as real characters (rule 3). Signed values use the same "− = too low, + = too high" convention as the panel.

## Data: gateway only, no fallbacks

- Add `GET /api/sales/forecast-gap-drivers` in `backend/src/` (new module, for example `forecastGapDrivers.ts`, registered in `server.ts` with `requireAuth`). Query parameters mirror the forecast panel's scope (buyer scope, product scope, window). Reject unsupported scopes with an explicit 400.
- Compute live from Databricks using the same itemized source and document-level ₱500,000 split as `backend/src/receiptForecast.ts` (lines ~88–95: `originalItemizedFactSql`, `is_net_sales_eligible`, `doc_net < 500000`). Return per month: receipts, routine net, large net, total, the forecast components, and the three segments. Also return the 33-month rolling summary.
- The forecast components must match the forecast the Predicted vs. actual chart uses for each month. Reuse that code path, or verify equality against it in a test.
- **Rule 7:** if Databricks or a Gold object fails, return an explicit error. The card then shows an "unavailable" state with no chart. Never read `outputs/gap_drivers_20261203/results.json`, bundled JSON, mock data or Supabase for values.
- Secrets stay in the gateway (rule 8). Use the existing query queue and cache settings.
- Scopes where the split isn't meaningful (for example a single product, or a unit target): return `{available:false, reason}` and hide the card with a one-line note.

## Confidentiality

- Show no product, customer or contract names in this chart. It's three causes only. Product-level price/volume/mix (section C of the packet) stays offline.
- Don't add text suggesting causes such as contracts, accounts, tenders won or campaigns. Those can't be confirmed under the NDA.

## Tests (must pass; report failures faithfully)

1. Backend `backend/tests/forecastGapDrivers.test.ts`:
   - Segments sum to the miss.
   - Jensen term correct on a synthetic series.
   - 400 on bad scope; explicit 503-style error when Databricks fails; no fallback.
   - Parity: with All buyers, all products, recorded net sales and the 3-month window, Jul–Sep 2026 gives a total miss of ₱30.62M with shares 18% / 36% / 47%. The rolling 33-month view gives 11.9% / 26.2% / 61.9%. These match `outputs/gap_drivers_20261203/results.json`, which is used only as a test oracle, never at runtime.
2. Run `node --import tsx --test tests/*.test.ts` from `backend/`.
3. Frontend: `npm run lint`. Don't run `npm run build` while `next dev` is running (rule 1); check first.
4. Playwright: extend the forecast panel spec to check that:
   - the card sits directly below `#forecastAccuracyChartCard`
   - it renders
   - `#forecastGapDriversCard` in the URL scrolls to it
   - an API failure shows the unavailable state
5. `node e2e/dashboard-script-bindings.cjs` from the repo root if any helper is referenced from generated script (rule 4).

## Docs

- `docs/API.md`: the new endpoint, its parameters, its errors, and that it's explanation only.
- `docs/CURRENT_STATE.md`: one dated line with the test counts.
- Link the packet from the card's "Evidence" text: `outputs/gap_drivers_20261203/README.md`.

## Constraints

- The working tree has unrelated uncommitted changes (including `docs/CURRENT_STATE.md` from another session). Preserve them, and stage only your files.
- Don't change forecasts, thresholds, decision 032 wording or the existing chart.
- Don't commit unless asked.
- Finish with: files changed, test results, a screenshot of the panel with the new card, and the anchor URL.
