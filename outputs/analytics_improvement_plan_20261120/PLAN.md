# Analytics and system improvement plan — 20 November 2026

Role: Data Analyst (accountable), BI Specialist (supporting). Builds on the
[6 November four-layer plan](../analytical_improvement_plan_20261106/README.md) and everything since. Proposals only;
each item names its owner and gate. Nothing here changes mean_6 (decision 017) or authorizes procurement.

**Status, 20 November 2026 (later the same day):** S1–S3 are applied, together with the readings part of P2 and X1
(decision 024). The catalog v2 apostrophe defect found along the way is fixed. G1 is partly covered by the parallel
`decomposition_20261120` study. G3 is dropped: the paper already reports level-shift detection (§4.10, exploratory:
shift significant, timing unstable). S4 is deferred because no new month is expected (October sales unavailable). All
other items are still proposals. Evidence: `docs/CURRENT_STATE.md`.

## 1. What the evidence says (why the plan looks like this)

| Finding | Evidence |
|---|---|
| Sales-only forecasting is exhausted. 36 register entries plus Prophet, Theta, SARIMA/SARIMAX, Ridge, growth-adjusted, bottom-up and units-per-generic all fail to beat mean_6 under the standard guards. | `all_models_20261118`, `historical_model_closeout_20261119_7a5ab6d6`, `growth_adjusted_mean6_20261120` |
| The error comes from structure, not model choice: 2.6% of documents (≥ ₱500k) carry 44.6% of net; 2025–26 growth makes every trailing average lag (2025→2026 test: mean_6 37.0% WAPE, bias −24.5%); itemized share of stated sales drops to ~48% in 2024–25. | `analytical_improvement_plan_20261106`, `forecast_2025_to_2026_20261120` |
| Label churn broke earlier classes. Moving up a level helps: label A-X value kept 52% → family 82%. | `models_1_to_5_20261111`, `family_rerun_20261111` |
| **New today:** ingredient-level demand patterns are stable (79% of value keeps its pattern vs 59% for labels) and split forecast trust into two tiers (smooth ~50% WAPE; others 88–119%). Which ingredients are A is not stable (56%). ~54% of medicine value is A-class and led by large orders. | [ingredient_segments_20261120](../ingredient_segments_20261120/README.md) |
| What already works: quarterly 80% ranges (8/11 covered), government large-order **size** range (78% coverage), late-reorder flag (42% vs 7% lapse, active areas), family 95% safety stock (96% service, buffer ~2.3×), new-product early signal (≥3 of first 6 months: 52% vs 19% survive). | `forecast_alternatives_20261119`, `new_prediction_targets_20261117`, `family_rerun_20261111`, `product_survival_20261115` |

**So the plan does not add more forecast models.** The gains left are: a better unit of analysis (ingredient), splitting
the problem (routine vs large orders), showing uncertainty honestly (ranges, trust tiers), and new information (order
pipeline, coded customer ID, stock).

## 2. Recommendations by branch

Priority: **P1** = do now with current data; **P2** = do now, needs a small pre-registered test; **P3** = needs new data.

### Descriptive — what happened

| # | Recommendation | Pri | Owner | Gate / done when |
|---|---|---|---|---|
| D1 | Make **active ingredient** (catalog v2) the default product grain on Products and ABC views; always show the excluded share (non-medicine + unresolved, ~26–28%). Route `GET /api/sales/active-ingredients` already exists. | P1 | Frontend + BI | Card values reconcile to warehouse view; excluded share visible |
| D2 | **Comparable-scope switch** on every year-over-year view: itemized-only vs all recorded (itemized + contract + no-product rows). 2023–26 YoY on itemized scope compares unlike populations. | P1 | Backend + BI | Both scopes reconcile to stated workbook totals (residual ₱0.00 already shown) |
| D3 | **Routine vs large-order split** shown by default on trends, with a document-size Pareto (share of net from docs ≥ ₱500k). | P1 | BI + Frontend | Split sums to total each month |
| D4 | **Units only where units are proven**: show pieces for the 143 unit-approved standard products (12.3% of value); label everything else "PHP only". | P1 | BI | No unit shown for a product outside the approved list |

### Diagnostic — why it happened

| # | Recommendation | Pri | Owner | Gate |
|---|---|---|---|---|
| G1 | **Price–volume–mix bridge at scale.** WP3 PVM covered one product (BUPIRIGHT). Re-run it for the 143 approved standard products (price spread falls 4.85× → 1.16× after conversion, so volume and price effects are now separable). | P2 | Data Analyst | Effects reconcile to signed net change at ₱0.01 |
| G2 | **Change attribution with five terms**: routine, large orders, new ingredients (first sale in window), lost ingredients, scope/recording change. Extends the existing Sales Diagnostics explanation. | P1 | Data Analyst → Backend | Terms sum exactly to total change |
| G3 | **Level-shift monitor** on routine monthly sales (e.g. CUSUM on mean_6 residuals): flags when the reference is lagging a structural change, as in 2025Q3 and 2026Q3. A warning label, not a forecast input. Pre-register the threshold on 2020–23 and report false alarms on 2024–26. | P2 | Data Analyst | Flags before ≥ 2 of the 3 missed quarters with ≤ 1 false alarm/year (to fix before running) |
| G4 | Keep disease/weather as context only (decision 017). The tests are done; no further correlation studies. | — | — | — |

### Predictive — what will happen

| # | Recommendation | Pri | Owner | Gate |
|---|---|---|---|---|
| P1 | **Quarterly 80% range as the headline forecast**, monthly mean_6 point as detail. It is the only forecast form that passed its own rule. | P1 | BI + Frontend | Range, coverage (8/11) and width shown together |
| P2 | **Forecast trust tiers from the ingredient pattern**: point forecast shown only for smooth ingredients (~50% WAPE); erratic/intermittent/lumpy show a range or "readiness" instead. Representation change; no accuracy claim. | P1 | BI + Frontend | Tier comes from `ingredient_segments.csv`, refreshed per period |
| P3 | **Large orders as a readiness range, not a forecast**: government size range (passed) per period; hospital/other show history only (chance models failed). | P1 | BI | Range labelled candidate |
| P4 | **One pre-registered unit challenger on the 143 approved products** (units-per-generic failed at 82.8% WAPE before the strength conversion existed). Same windows, mean_6 in units as reference. | P2 | Data Analyst | Standard win rule; one execution |
| P5 | **Stop sales-only tournaments.** The only forecast test worth registering next is order-aware (dated order log / tender pipeline; template exists and is empty). | P3 | Source steward → Data Analyst | Real dated orders for ≥ 12 months |

### Prescriptive — what to do

| # | Recommendation | Pri | Owner | Gate |
|---|---|---|---|---|
| X1 | **Segment → policy matrix** (ingredient ABC × pattern × large-order led): A smooth/erratic routine → reorder point + family safety stock (95% service met, buffer ~2.3×); A lumpy/intermittent large-order led → readiness reserve sized from the size range; B/C intermittent/lumpy → order on demand; new products → watch-list until ≥ 3 of first 6 months sold. Scenario only. | P1 | Data Analyst + BI | Each policy names its inputs; missing stock/lead-time shown as "assumption" (decision 019) |
| X2 | **Late-reorder follow-up list** (P4 flag, active areas only) as an action list with its caveat. | P1 | BI + Frontend | List excludes long-dormant areas |
| X3 | Feed segment and trust tier into the existing AHP/MCDA priority so ranking uses stable ingredient attributes, not label history. | P2 | Data Analyst | Sensitivity re-run (WP10 method) |
| X4 | Operational replenishment stays blocked until stock on hand, lead time and supplier data exist. | P3 | Client | — |

## 3. System changes

| # | Change | Layer | Owner |
|---|---|---|---|
| S1 | Warehouse table `reference_ingredient_segment_v1` (ingredient, period window, ABC, pattern, large-order share, rules SHA, catalog version) + view; load from `ingredient_segments.csv` with a receipt, as done for catalog v2. | Databricks | Database Engineer |
| S2 | Gateway route `GET /api/sales/ingredient-segments` (fail closed; candidate label; catalog/rules version in payload) + `node:test` file. | Backend | Backend Engineer |
| S3 | Products card "Demand segments" + trust-tier badge on forecast views; handlers registered in `DASHBOARD_GLOBAL_HANDLERS`. | Frontend | Frontend Engineer |
| S4 | Per-period refresh job in `databricks_updated_2/jobs/` that recomputes segments and the level-shift monitor when a new month lands (ABC is not stable, so it must be refreshed). | Databricks | Database Engineer |
| S5 | Data requests to the client, smallest first: (a) coded, anonymous customer ID per DR (no names); (b) dated order log going forward; (c) stock on hand for the top 30 ingredients. | Client | Adrian |

## 4. Suggested order

1. D1, D3, P1, P2, P3, X1 + S1–S3: presentation of results that already exist (about one working session per layer).
2. G2 and X2: small calculation additions.
3. G1, G3, P4: three pre-registered studies, one execution each.
4. S4, S5: refresh automation and data requests.

## 5. What this plan will not claim

No accuracy improvement is promised; the forecast items change how uncertainty is shown, not the error. Segments are
candidate planning attributes, not approved stock rules. Units are valid only for the 143 approved products.
Disease/weather stay planning context.
