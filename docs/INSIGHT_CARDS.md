# Business answer cards — 30 November 2026

Each analytics page answers one business question in plain language at the top of the page. Overview → **Business Answers** shows all seven cards together. The cards summarize evidence the dashboard already serves. They add no new measures and approve nothing.

- Gateway: `GET /api/insights` in [backend/src/insightCards.ts](../backend/src/insightCards.ts) (see [API.md](API.md#business-answer-cards--30-november-2026))
- Renderer: [frontend/services/api/insight-cards-panel.ts](../frontend/services/api/insight-cards-panel.ts)
- Tests: [backend/tests/insight-cards.test.ts](../backend/tests/insight-cards.test.ts), [frontend/e2e/insight-cards.spec.ts](../frontend/e2e/insight-cards.spec.ts)

## Card catalog

Every value is read live through the cached reader named below. Each reader already reconciles to Gold and fails closed. A failed reader, or a missing or non-finite value, turns only that card into the unavailable state ("Live data unavailable — no substitute figures shown.").

| # | Card | Page (container) | Layer | Business question | Live reader (route) | Evidence | Confidence |
|---|---|---|---|---|---|---|---|
| 01 | `overview-performance` | Overview → Business Answers | Descriptive | How is the business doing overall? | `readMarginDrivers` (`/api/sales/margin-drivers`), `readSalesStreams` (`/api/sales/sales-streams`) | Observed | 4 · exact count |
| 02 | `diagnostics-drivers` | Sales Analysis (`#page-revenue`) | Diagnostic | Why did sales and margin change? | margin drivers, sales streams, `readDescriptiveExtensions` | Derived | 4 · exact count |
| 03 | `areas-coverage` | Sales by Area (`#page-territory`) | Descriptive | Where are sales coming from? | `readAreaClassification` (`/api/sales/area-classification`) | Observed | 4 · exact count |
| 04 | `products-watchlist` | Product Sales (`#page-products`) | Predictive | Which products should we watch next month? | `readMedicineWatchlist` (`/api/sales/medicine-watchlist`) | Forecast, tested on past data | by hit rate |
| 05 | `forecast-outlook` | Sales Forecasts (`#page-forecast`) | Predictive | What workload and sales should we expect next quarter? | `readReceiptForecast`, `readQuarterlyRange`, optional `readCategoryForecasts` | Forecast | by average miss |
| 06 | `seasonal-readiness` | Seasonal & Health (`#page-seasonal-outlook`) | Descriptive | Is there a seasonal or health surge to prepare for? | `readSurgePreparedness` (`/api/sales/surge-preparedness`) | Observed (preparedness) | 3 |
| 07 | `planning-stock` | Inventory Planning (`#page-inventory`) | Prescriptive | What stock level should we plan for? | `readPrescriptivePolicy` at 14 days (main) + 7 and 30 days (`POLICY.leadDays`) | Scenario, tested on past data | 2 |

### What each card says

| Card | Stats | Answer and meaning templates (values filled live) | Fixed caveats |
|---|---|---|---|
| 01 | Net sales with recorded / calendar months; gross margin with its margin-data base | "{net} net sales across {n} recorded months ({period}); gross margin {m} on {base} of sales with margin data." Meaning: routine vs large-order split for its **own window** (from Jan 2020, or the selected year), plus the large-order count for the latest year | Margin base; months with no recorded sales |
| 02 | Same-month net-sales change; margin change; order count and average size | "Net sales were up/down {x}% in {target} versus {base} for the same months ({window}); gross margin moved {pts}." Meaning: product-mix part and price/cost part, which add up to the total (back-to-back years only) | Recording caveat when either year is 2024 or 2025 (decision 029) or margin coverage shifts by more than 5 points |
| 03 | Province-known share **of itemized sales**; largest province | "The province is known for {x}% of itemized sales ({period}) …" | Buyer labels are channels, not customers |
| 04 | Watchlist hits vs the "sold last month" rule | "Over {window}, the {k}-product watchlist picked items that sold the next month {hits} of {slots} times …" | Tested on past data |
| 05 | Routine deliveries with range; routine-sales peso range | "Expect about {n} routine deliveries in {quarter} (likely {low}–{high}) and routine sales between {p10} and {p90}." Meaning: plan against the range, not the midpoint; plus the costliest category to get wrong in monthly pesos (when category forecasts reproduce) | Large orders excluded; not a procurement quantity |
| 06 | Readiness months; typical peak vs other-month ratio | "Disease and rain peak in {months}. In tests, sales showed no reliable rise in those months …" | Decision 017; coverage note from the surge reader |
| 07 | Order-up-to stock (sales value); demand covered on past months | "Hold about {stock} of stock at sales value …" with the lead-time what-if toggle (7 / 14 / 30 days, default 14) and months-covered meter against the 95% service target; meaning adds how stock moves across the supported lead-time range | Planning scenario, not a purchase order; tested on past data; assumed lead time (to be confirmed with the client) |

## Wording rules (validation review, 30 November 2026)

The gateway enforces these in `validateCard`. A card that breaks a rule is replaced by the unavailable state and the reason is logged.

1. **Period on every number.** The routine/large split names its own window and is never shown unlabeled under the full total.
2. **Denominator on every percentage.** Margin always reads "on {base} with margin data". A margin percentage without a denominator is blocked.
3. **Coverage changes flagged.** Comparisons that touch 2024 or 2025, or where margin coverage shifts by more than 5 points, carry "Partly reflects more complete recording, not only real growth." Order count and size are shown beside the headline change.
4. **Population explicit.** Province coverage says "of itemized sales".
5. **Recorded months explicit.** "{n} of {m} recorded months". Months with no records are never counted as zero.
6. **No null result as proof.** Banned: "does not drive", "no season", "don't stock up", "proves", "guarantee". Use "showed no reliable rise / link in our tests".
7. **Decompositions show every part.** Mix and rate are both shown and add up to the total change.
8. **Counts, not vague words.** "a small number of" is banned; the live count is shown.
9. **Narrow passes labeled.** `isNarrowPass` marks a result within 15% of its threshold. Where a card cites such a result, the phrase must say "passed narrowly".
10. **Retrospective results tagged.** Watchlist and stock-policy cards carry "Tested on past data". Scenario cards carry "Planning scenario, not a purchase order."

Other blocked content: method jargon in the card body (WAPE, Brier, STL, CRISP-DM; these may appear only under Details), "company net income", and escaped peso signs.

## Decision lines and traffic lights

Every card opens with one bold decision line and a light: green = on track, amber = needs attention, red = act now. The gateway sets the light from a fixed rule, never a judgement call, and the rule text is sent with the card. The validator blocks a card with no decision. Overview → Business Answers also shows a **Top 3 decisions now** strip: red first, then amber, then green, with a link to each page.

| Card | Light rule | Decision line |
|---|---|---|
| 01 | Amber if the latest year's gross margin fell more than 2 points | Keep routine stock for the routine share; prepare cash and supplier credit for large orders (live count) |
| 02 | Red if margin fell more than 5 points, amber if more than 1 | Review low-margin product families (mix-led fall) or supplier costs and discounts (price/cost-led fall) |
| 03 | Amber if more than 10% of itemized sales has no known province | Protect the largest province's deliveries first |
| 04 | Green if the watchlist beat the "sold last month" rule on past data | Review these product families before ordering |
| 05 | Green if the receipts forecast missed by 12% or less in its test | Staff and schedule for the expected deliveries, with room up to the high end (and hold a cash buffer instead of a forecast when the costliest category is not forecastable) |
| 06 | Amber if this month or next is a readiness month | Check supplier contacts, cash and delivery capacity; not a reason to add stock |
| 07 | Green if past product-months were fully covered ≥ 95%; amber within 10 points; red otherwise | Plan around the stock level, then confirm the ordering cost with the client (lead time and shelf life supplied 2 Dec) before any order |

Charts: card 02 shows a margin bridge (start margin → product mix → price/cost → end margin), card 05 shows the category peso-miss matrix (`miss-matrix`, split at the 50% decision-066 gate and the live median monthly peso miss, excluding rollups; falls back to the four-quarter routine-delivery history if category forecasts fail or fewer than 3 finite points remain), card 06 shows a 12-month strip with the readiness months highlighted, and card 07 shows a client-side lead-time what-if toggle (`lead-time-compare`) across the supported `POLICY.leadDays` values (7, 14 and 30 days, defaulting to 14 days and staying capped at confidence 2; failed lead times are omitted and the visual falls back to `target-meter` if fewer than 2 rows remain).

## Model explanations (how to defend each number)

Every card carries a `model` block, and the validator blocks a card without one. A "How to read it" line is always visible. "How this answer was made ▸" opens three parts: **How it works**, **Why this method** and **Evidence to defend it**. Where the evidence cites results (watchlist hits, forecast miss, replay coverage, the reconciled total), the values are filled live from the same reader as the card.

| Card | Method named on the card | Core defence |
|---|---|---|
| 01 | Exact accounting — no prediction | Exact sum of Gold lines; routine + large = total to the centavo |
| 02 | Same-month comparison and margin bridge | Accounting identity: mix + price/cost = total change; part-years never compared with full years |
| 03 | Delivery-area mapping | Reconciles to Gold each year; unknown places never guessed |
| 04 | Six-month activity watchlist (replay test) | Beat "sold last month" slot for slot, using only data available at each month |
| 05 | Average of recent periods (simple baseline) | Pre-registered; tested on quarters it never saw; no tested challenger beat it (receipt-forecast evidence text) |
| 06 | Recorded disease and rain calendar | Pre-registered tests; negative result reported (decision 017) |
| 07 | Order-up-to stock policy (scenario) | Month-by-month replay; assumptions stated; sales pesos, not purchase quantities |

## Confidence dots

| Dots | Rule |
|---|---|
| 4 | Exact accounting from recorded sales |
| 3 | Forecast average miss ≤ 12%, past-data hit rate ≥ 90%, or the recorded preparedness calendar |
| 2 | Forecast average miss ≤ 25%, hit rate ≥ 70%, or any scenario (scenarios never exceed 2) |
| 1 | Anything weaker; forecast cards then advise "use the range" |

## Filters

- `year` (topbar single year, 2017 onward) scopes cards 01 and 03.
- `baseYear` and `targetYear` (Y/Y selects) scope card 02. The default is the latest year against the year before.
- Cards 04–07 use their registered, fixed windows and say so in their scope line.

## Differences from the v8 design plan

The plan quoted a few figures from dated study packets that the gateway does not serve live. Following the rule against hardcoded figures, the cards show the closest live measure instead:

- **Card 07** shows the live replay of the served stock policy (demand covered, product-months fully covered against the 95% target), not the study packet's 87.0% / ₱12.58M / 7.8% reference or the 69.7% reserve result.
- **Card 06** shows the live peak-month versus other-month ratio from the surge reader, not the study counts "0 of 64" and "0 of 19". The card wording follows rule 6.
- **Card 01** derives the large-order count from the live sales-stream split for the latest recorded year.

## Status

Candidate presentation of existing evidence. It is not client-approved, and it does not authorize forecasts or procurement. Live Databricks values and client readability (Adrian's review) are not yet checked; see [CURRENT_STATE.md](CURRENT_STATE.md).
