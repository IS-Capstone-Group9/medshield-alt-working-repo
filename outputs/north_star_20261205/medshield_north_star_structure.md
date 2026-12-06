# MedShield DSS — Detailed Business Questions & Business Answers North Star

**Date:** 5 December 2026 (`Asia/Manila`)  
**Status:** Complete, detailed, evidence-bounded North Star reference mapped 1:1 to MedShield's **7 live Business Answer Cards** (`GET /api/insights`, [INSIGHT_CARDS.md](../../docs/INSIGHT_CARDS.md)), **SO1–SO5** ([OBJECTIVE_EVALUATION_TABLE.md](../../docs/OBJECTIVE_EVALUATION_TABLE.md)), and **Decisions 001–074** ([DECISIONS.md](../../docs/DECISIONS.md)). Preserves the original proposal diagram ([references/NStar.md](../../references/NStar.md)) as historical provenance.  
**Visual artifacts:** [medshield_north_star_structure.svg](medshield_north_star_structure.svg) (`2400×1504` editable vector) · [medshield_north_star_structure.png](medshield_north_star_structure.png) (`4800×3008` @ 2× DPR PNG)

---

## 1. Root North Star Question & Reconciled Baseline

> **1. How can MedShield improve demand visibility, manage routine vs. large-order risk, and guide advisory stock planning under its real data limits?**

- **Reconciled Gold v2 Scope (`catalog_ece3e324e4fadfef`, Decisions 026, 055, 064–065):**
  - **Period:** Jan 2017 – Sep 2026 (`107` observed of `117` calendar months; `10` missing months never zero-filled; final actual Sep 2026 per Decision 070).
  - **Sales & Margin:** `40,171` itemized lines, `₱638,015,351.53` eligible net sales (contracts excluded at every layer, Decision 026), `59.03%` gross margin (`₱334.67M` profit on `₱566.95M` margin-eligible sales = `91.6%` of records; Total TP confirmed as landed cost, 2 Dec 2026).
  - **Taxonomy & Geography:** Medical `₱603.46M` (`94.6%`, `4,673` labels), Non-medical `₱31.93M` (`948`), Unclassified `₱2.57M` (`63`), Not a product `₱0.06M` (`9`); `93.6%` province-known (`97.3%` medicine, `99.2%` in 2026; `93.99%` region-known, Decision 056).
- **Hard Guardrails:** Modeled in pesos & receipts (`4,504` unresolved billed units; no stock-on-hand, batch/expiry, or PO ledgers per Decision 019); no customer IDs (Decision 036); strict Two-Track boundary (weather & disease never enter sales forecasts per Decisions 017 & 067); fail-closed Databricks Gold v2 gateway with Supabase Auth/MFA/Audit only (Decisions 073–074); advisory only — human approval required before any purchase order.

---

## Live Business Answer Card Crosswalk (`GET /api/insights`)

| Card | Dashboard Page | Layer | Business Question | North Star Node(s) | Decision Line & Confidence |
|---|---|---|---|---|---|
| **01** | Overview → Business Answers | Descriptive | *How is the business doing overall?* | **A1, A2** | Keep routine stock for the `55.4%` routine share; prepare cash & supplier credit for large orders (`231` docs) · **Confidence 4/4** |
| **02** | Sales Analysis | Diagnostic | *Why did sales and margin change?* | **B1, B2** | Review low-margin families (mix-led `−17.1` pts) or tender pricing/brand swaps (`−4.2` pts) · **Confidence 4/4** |
| **03** | Sales by Area | Descriptive | *Where are sales coming from?* | **A3** | Protect Quezon (`85.7%` of province-known) deliveries first; `93.6%` province-known · **Confidence 4/4** |
| **04** | Product Sales | Predictive | *Which products should we watch next month?* | **C3** | Review the 6-month watchlist (`301/320 = 94%` hits vs. `229/320`) before ordering · **Confidence by hit rate** |
| **05** | Sales Forecasts | Predictive | *What workload and sales should we expect next quarter?* | **C1, C2** | Staff for `278–378` routine deliveries (`9.99%` WAPE); budget against `₱15.61M–₱36.83M` 80% range; hold cash buffers for 10 irregular categories · **Confidence by miss** |
| **06** | Seasonal & Health | Track 2 Preparedness | *Is there a seasonal or health surge to prepare for?* | **T1** | Check supplier contacts, cash & delivery capacity in `Jul–Nov` readiness months — not a reason to adjust sales forecasts · **Confidence 3/4** |
| **07** | Inventory Planning | Prescriptive | *What stock level should we plan for?* | **D1, D2** | Plan around `SINGLE` policy across `7 / 14 / 30`-day lead toggle (`+₱1.7M–₱3.0M/yr`, `53/54` robust); confirm order cost before any order · **Confidence 2/4 (scenario cap)** |

---

## Branch 1 · Descriptive (`SO1 & SO2` — *What happened?*)

### A1 · Overall Business Performance (`Card 01 · Overview`)
- **Q:** How is MedShield doing overall across 2017–Sep 2026?
- **A:** **₱638,015,351.53** eligible net sales across **40,171 lines** and **107 of 117** observed calendar months (Jan 2017 – Sep 2026; contracts excluded per Decision 026). Gross margin is **59.03%** (`₱334.67M` profit on `₱566.95M` = `91.6%` of sales carrying acquisition cost).
- **Method & Route:** Exact Gold v2 accounting (`GET /api/insights`, `/api/sales/margin-drivers`, Confidence 4/4).
- **Guardrail:** Missing months are never zero-filled; approved unpriced delivery estimates (`₱2.93M`, Decision 062) stay isolated in `vw_itemized_generic_adjusted_v1`.

### A2 · Routine Trade vs. Large Institutional Orders (`Card 01 · Sales Streams`)
- **Q:** How much revenue comes from steady routine distribution versus large institutional deliveries?
- **A:** For 2020–Sep 2026 at the **≥₱500k** receipt cut: **55.4% routine** (`₱284.52M`) vs. **44.6% large orders** (`₱229.12M` across **231 documents**; `74` in Jan–Sep 2026). Delivery counts are steady (**CV 0.27** vs. **0.84** for pesos); median receipt rose `1.9×` (`₱8,000 → ₱15,260`) while mean rose `3.6×` (`₱38.4k → ₱137.3k`).
- **Sensitivity & Calendar Check:** Large share is `64.1%` at `₱250k` and `21.6%` at `₱1M`; complete-years 2020–2025 calendar `p ≥ 0.12` at every cut (`outputs/so1_robustness_20261201/`).
- **Decision Line:** Hold routine stock for the `55.4%` steady base; manage large orders with cash & supplier credit.

### A3 · Where Sales Come From (`Card 03 · Sales by Area`)
- **Q:** Which provinces, regions, and buyer sectors drive MedShield's revenue?
- **A:** Province is known for **93.6%** of itemized sales (`97.3%` medicine, `99.2%` in 2026; `93.99%` region-known). Regional share: **CALABARZON 94.5%** (**Quezon 85.7%**, Batangas `5.0%`, Laguna `2.5%`, Cavite `1.3%`), **Bicol 3.5%** (Camarines Norte `2.0%`, Camarines Sur `1.2%`, Albay `0.3%`), **Mindoro/MIMAROPA 2.0%** (Marinduque). `60/40` Area Score backtest: **Spearman 0.841** (`27/30` top-5 hits, driven by sales scale).
- **Method & Limits:** Confirmed areas (Decision 056) and area-derived buyer sectors (`Government / Private / Internal`); `6.4%` unresolved (mostly supply/equipment); buyer labels are channels, not customer IDs (Decision 036).

### A4 · Product Taxonomy, ABC–XYZ & Warehouse Data Quality (`Product Sales · Data Sources`)
- **Q:** How are products classified, which items drive 80% of value, and how clean is the warehouse?
- **A:** Gold v2 taxonomy (Decisions 064–065): Medical **₱603.46M** (`4,673` labels, `94.6%`), Non-medical **₱31.93M** (`948`), Unclassified `₱2.57M` (`63`), Not a product `₱0.06M` (`9`). Pareto: `627/5,595` positive labels (`11.2%`) generate `80%` of sales. **Family ABC–XYZ** A-X retains **82%** value next year (vs. `52%` raw labels, `60%` random). `291` equivalent groups (`509` labels, `₱113.66M`, Decision 058).
- **Quality Gates:** `release_manifest_v1` + **15 automated DQ checks** (`7` pass, `3` accepted warn, `5` info) + `3` follow-up tables (`dq_unpriced_receipts_v1`, `dq_uom_inconsistent_products_v1`, `dq_brand_lookup_v1`, Decisions 053–059). Generic coverage `76.4%`; `805` labels await client lookup.

---

## Branch 2 · Diagnostic (`SO1 & SO3` — *Why did it happen?*)

### B1 · Matched-Period YoY Growth Drivers (`Card 02 · Sales Analysis`)
- **Q:** Why did Jan–Sep 2026 sales rise `+117.4%` (`+₱75.7M`) vs. Jan–Sep 2025?
- **A:** Matched Jan–Sep sales increased `₱64.5M → ₱140.2M` (`+₱75.7M`, exact `₱0.00` diff across 23 Gold v2 categories), driven by **large orders (`+₱51.0M`)** and **new product families (`+₱36.2M`)**, while continuing routine products added `+₱0.7M`. CALABARZON PSA `06.1.1` Medicines CPI deflator is **1.18×** (`+23.6%`, Jan 2021–Oct 2026).
- **Mandatory Caveat (Card 02 Rule 3):** `2025` itemization is partial (`~48%` of stated sales), so part of the recorded rise reflects more complete itemization rather than pure organic growth.

### B2 · Gross Margin Bridge & Client-Confirmed Price Drivers (`Card 02 · Growth & Margin`)
- **Q:** Why did gross margin decline from `70.7%` (2019) to `49.4%` (2025)?
- **A:** Exact accounting identity: **−17.1 pts product-family mix** + **−4.2 pts same-family price/cost** (`= −21.3 pts`). Recorded unit costs barely changed, so same-family drops came from **lower selling prices** — government tender discounts (`ZINACARE` `−80%` price for `9×` volume; `SPEEDA`) and cheaper replacement brands (`ENDOPROST`, `HAIXONE`, `ENHAMOX` at `~49%` vs. `60–81%`).
- **Client Confirmation (2 Dec 2026, Decision 070):** Client confirmed `Total TP` = full landed cost and confirmed all five brand explanations verbally. `SPEEDA` 2019 box-vs-vial recording means true 2019 margin was **~65.7%** (`~−16 pts` fall estimate; warehouse figures unchanged).

### B3 · Sales Seasonality Audit (`Sales Analysis · STL & Permutation`)
- **Q:** Do validated company, area, or category sales follow repeatable calendar seasons?
- **A:** **No detectable sales seasonality** — STL seasonal strength is weak on **total (0.31)** and **routine-only (0.21**, calendar `p = 0.28 / 0.64`), **0 of 19** routine categories passed Holm-corrected permutation (`p < 0.05`), and Quezon STL = **0.00**. Mindoro (`19` mo) and Bicol (`31` mo) are below the `36`-month STL threshold.
- **Business Cause (Decision 068) & Wording Rule 6:** Client confirmed buying is **contract-driven**, so contract award and delivery timing mask underlying calendar seasons. Reports *"no detectable seasonality"* (never *"proves no season"*).

### B4 · Forecast-Miss Drivers & External-Link Audit (`Sales Forecasts · Gap Drivers`)
- **Q:** Why do monthly peso forecasts miss, and do outbreaks or public tenders predict MedShield sales?
- **A:** **Forecast misses** (`GET /api/sales/forecast-gap-drivers`, aggregate only) concentrate in `231` lumpy institutional orders (**20.7% irreducible error floor** even with perfect large-order knowledge) plus growth lag (`−8%` to `−22%` bias). **All external→sales tests failed:** disease→sales **0/64** broad & **0/6** private/house routine generics (Holm `1.00`), DII/RSI non-significant, PhilGEPS tender-lag **0/12**; dengue→public tenders narrowly failed (`Holm p = 0.053` at lag 2).
- **Next Error Lever:** Dated tender/PO pipeline logging (`docs/FORECAST_DATA_REQUIREMENTS.md`), not more complex models.

---

## Branch 3 · Predictive (`SO2 & SO3` — *Two-Track: Sales Forecasts vs. Seasonal Preparedness*)

### C1 · Routine Delivery Workload & Peso Range Outlook (`Card 05 · Sales Forecasts`)
- **Q:** What routine delivery workload and budget range should MedShield plan for next quarter?
- **A:** **Headline (`mean_2`, Decisions 031–032):** Quarterly routine deliveries hit **9.99% WAPE** (`2024Q1–2026Q3`, bias `−3.7%`, `81.8%` 80%-range; Q4 2026 **328.5**, range **278–378**). Approved segments (Decision 035): **Private 9.7%**, **Quezon 15.6%**, **Batangas 18.8%**. Monthly receipts (`mean_6`): **14.0% WAPE**. Routine monthly pesos (`mean_6`): **32.7% WAPE**; Q4 2026 80% band **₱15.61M–₱36.83M** (`72.7%` coverage).
- **Category Gate (Decision 066) & Day-20:** Only **4 of 14** Gold v2 series pass `≤50%` WAPE (Company `₱7.45M`, Medical `₱6.30M`, Medicines `₱3.34M`, Supplements `₱15.1k`); **10** irregular categories (`62–184%` WAPE) use cash buffers. **Day-20 mid-month estimate:** **28.8%** vs. `41.8%` WAPE (`−2.3%` bias).

### C2 · Challenger Tournament & Live-Style Replay (`Sales Forecasts · Past Accuracy & Research`)
- **Q:** Did statistical or ML challengers beat simple baselines, and how do frozen forecasts perform?
- **A:** **0 of 23 challenger families** (`Prophet`, `SARIMA`, `ARIMA`, `ETS`, `Ridge`, `HistGBDT`, `XGBoost`, `Theta`, `Croston/SBA/TSB`, blends) beat `mean_6` (**49.7% total monthly WAPE**, `57` months; retired to comparison evidence, Decision 072 draft). **3 Dec Frozen-Origin Live-Style Replay** (frozen Sep 2025 → scored Oct 2025–Sep 2026): **G1–G3 PASS** — quarterly receipts **12.5%** (`3/4`), monthly receipts **13.9%** (`10/12`), routine-peso range **10/12** (`33.7%` point), beating naive on every target (frozen-origin replay, not blind).
- **Retrospective Limit (Decision 070):** Client cannot supply Oct 2026+ data; `29` hash-locked frozen targets (`outputs/frozen_forecasts_20261127/`) stay `PENDING` with `scripts/score_frozen_forecasts.py` ready.

### C3 · Next-Month Product Watchlist & Large-Order Risk (`Card 04 · Product Sales`)
- **Q:** Which medicine families should we watch next month, and how likely is a `≥₱500k` order?
- **A:** **6-Month Activity Watchlist (10 slots):** **301/320 (94%)** picks sold next month vs. **229/320 (72%)** for last-month (`1,182` eligible sellers, `25.5%` caught). **P5 next-month probability rule** (6-mo sale share, not XGBoost): **AUC 0.87**, Brier **0.142** vs. `0.244` (`3,448` cases). **P4 late-reorder flag:** `88%` vs. `7%` lapse. **XGBoost ABC classifier rejected:** `0.43` macro-F1 vs. `0.54` prior-year baseline.
- **Large-Order Risk & Guardrail:** Occurrence classifier **Brier 0.216** (`<0.25`, narrow pass); Government large-order range **78.8%** empirical coverage (`70–90%` bar). Watchlist is a commercial review list, never a purchase quantity.

### T1 · TRACK 2: Seasonal Health & Regional Market Context (`Card 06 · Seasonal & Health`)
> **Strict Track Boundary (Decisions 017 & 067):** Weather, disease, and public-tender context **never** enter or adjust Track 1 sales forecasts.
- **Q:** Is there a seasonal health surge to prepare for, and what is the regional public-health market context?
- **A:** **16-Province Calendar** (DOH, PAGASA, NASA POWER): rainfall & `+0.5 °C` heat precede territory disease peaks (**Jul–Nov** readiness window; weather→disease `ρ = +0.46`; **NB GLM** dengue outlook **27.5%** vs. `47.2%`; `0/8` auto-alerts usable → calendar reminders). **17-Source PH/SEA Literature Benchmark** in Gold (`reference_disease_literature_benchmarks_v1_candidate`): **5 Consistent, 5 Partly Consistent, 0 Inconsistent**.
- **Medicine Outlook & Regional Market:** `protocol_map_v0_1` Medicine Outlook (**labelled planning aid** — not clinical advice per Decision 071) + **PhilGEPS** (`₱37.48B` strict human-medical across `16` provinces), **PSA 2024 Census** (`26.24M`), **HDX/DOH facilities** (Decision 040). **Decision Line:** Check supplier contacts, cash, and delivery capacity.

---

## Branch 4 · Prescriptive & Governance (`SO4 & SO5` — *What should we review & do?*)

### D1 · Critical-Ratio Service Targets & Client Profile (`Inventory Planning`)
- **Q:** What service-level targets are economically justified for MedShield's routine medicines?
- **A:** Pre-registered **Newsvendor critical-ratio targets** (3 Dec 2026, balancing `59.03%` margin vs. capital `6–15%`, expiry risk & swept lost-sale share `25–100%`): **95%** for smooth, erratic & lumpy (`77.5%` routine pesos), **90%** for intermittent (`20.5%`), and **order on demand** for rare items (`2.0%`).
- **Client Verbal Inputs (2 Dec 2026, Decision 068):** Lead time `7–30` days, shelf life `24–36` months, storage `₱50k/mo`, actual expiry `₱0.5M–₱1.0M/yr`, contract-driven buying (prescriptions cover routine non-contract replenishment in pesos only).

### D2 · Advisory Stock Policy & FEFO Net Value (`Card 07 · Inventory Planning`)
- **Q:** What stock level and replenishment policy maximize net peso value while controlling expiry?
- **A:** In **FEFO replay** (`278` catalog v2 ingredients, `7–30d` lead × `24–36m` shelf, Gold unit-cost reference `reference_prescriptive_unit_cost_v1` per Decision 073): **`SINGLE`** (`mean_6` + error-quantile order-up-to) wins all 6 client settings (**53/54 robust**), earning **+₱1.7M–₱3.0M/yr** over lean `SEGMENT` and `+₱0.5M–₱1.0M` over 2-mo cover. **Simulated expiry:** **1.5–3.7%** (`₱0.27M–₱0.81M/yr` at cost), matching client's `₱0.5M–₱1.0M/yr` and under `≤5%`.
- **Served Cohort & UI:** `45`-family `v2` replay passed T1 (**93.9%** vs. `91.6%` service) and T2 (**32.8%** less stock than uniform). Card 07 offers a client-side `7 / 14 / 30`-day lead toggle (Confidence capped at `2/4`).

### D3 · Automatic Baseline Plan, EOQ Sweep & Reserve Limit (`Inventory Planning · Stock Review`)
- **Q:** How can planners review stock posture without stock-on-hand or pack ledgers, and what about large orders?
- **A:** Zero-input **Automatic Baseline Plan** (routine workload + A-class `v2` stock target + separate Gov't reserve) + **Gold v2 Category Posture** (`Routine core`, `Tender reserve`, `Order on demand`, `Keep separate`). **Offline EOQ sweep:** `₱500–₱5,000` order cost (approved base `₱1,000` → median `1.2–1.4` orders/yr, `₱0.68M–₱0.76M` cost).
- **Honest Limits:** `90th`-percentile large-order readiness reserve hit **23/33 months (69.7%) — missed 70% rule**, so kept strictly as a cash/credit readiness range. Manual Scenario Planner & Growth Scenario removed from UI (Decisions 041 & 069).

### D4 · Governed DSS Delivery, Security & Open Gates (`SO5 · All 10 Pages`)
- **Q:** How does MedShield keep every displayed insight verified, secure, fail-closed, and human-approved?
- **A:** **10-page Next.js DSS** + **7 Business Answer cards** (`GET /api/insights`, `10` automated wording rules + traffic-light decisions). **Databricks Unity Catalog Gold v2** (`01_sales_intake → 02_warehouse_build → 03_warehouse_refresh`, Decision 073) is the sole analytical source; Express gateway fails closed (`503`, zero fallback). **Supabase** owns Auth, RBAC, MFA (`aal2`), Audit & Planning Decisions only (`5` legacy analytical schemas archived, Decision 074).
- **Verification & Open Gates:** `843/843` backend tests, `315` Databricks Python tests, `710/710` analytics Python tests, `7/7` WCAG 2.1 AA across all 10 pages, and verbal client acceptance (3 Dec). Open release gates: written client acceptance & SUS, hosted staging deploy, manual NVDA screen-reader pass, and staged new-month upload rehearsal.

---

## Crosswalk: Original `references/NStar.md` → Current Detailed North Star (Dec 2026)

| Old `NStar.md` Node | Original Method | Current Node (Dec 2026) | Change & Governing Decision |
|---|---|---|---|
| `2A` Grouping | Area + industry encoding | **`A3, A4`** (Descriptive) | Gold v2 taxonomy (`catalog_ece3e324e4fadfef`), confirmed areas (`93.6%`), area-derived sectors (Dec. 056, 064–065) |
| `3A` Seasonality | STL decomposition | **`B3`** (Diagnostic) | STL + Holm category permutation → weak/no sales seasonality (`0.31 / 0.21 / 0/19`; contract-driven buying, Dec. 068) |
| `4A–6A` Contribution, YoY, Territory | 80/20, trend, geo ranking | **`A1–A4, B1, B2`** | Added `≥₱500k` routine/large split, exact matched YoY (`+₱75.7M`), margin bridge, PSA CPI (`1.18×`), Family ABC–XYZ (`82%`) |
| `7A` Institutional Clients | Customer concentration | **Disclosed Limit (`A3`)** | No customer IDs in exports; DR lookup confidential (Dec. 036 → Chapter 5 recommendation) |
| `2B–3B` Demand & Accuracy | Prophet baseline (units, MAPE) | **`C1, C2, B4`** | Pesos & receipts (`mean_2` `9.99%`, `mean_6` `32.7%` routine / `49.7%` total, `80%` bands, Day-20); `0/23` challengers passed (Dec. 072) |
| `4B–5B` Disease & Rainfall Demand | Prophet + DOH (DLI) & PAGASA (RSI) | **`T1`** (Track 2) & **`B4`** | Disease/weather→sales failed (`0/64`, `0/6`, DII/RSI non-sig); strictly separated into Track 2 Preparedness (Dec. 017, 033, 067) |
| `6B–7B` Urgency & Future ABC | XGBoost urgency & ABC | **`C3`** (Predictive) | XGBoost ABC rejected (`0.43` vs `0.54` baseline); replaced by P5 (`AUC 0.87`), 6-mo watchlist (`94%`), and P4 lapse (`88%`) |
| `2C–3C` Reorder Qty & Trigger | EOQ, LP, ROP + safety stock (units) | **`D1, D2, D3`** | Pesos FEFO `SINGLE` (`+₱1.7M–₱3.0M/yr`, `53/54`), Newsvendor (`95%`/`90%`/OOD), Automatic Baseline Plan, offline EOQ; manual planner removed (Dec. 069) |
| `4C–5C` Disease & Typhoon Alerts | `> μ + 2σ` alert & typhoon tree | **`T1`** (Track 2) | Auto-alerts failed (`0/8`); replaced by 16-province calendar & Medicine Outlook planning aid (Dec. 071) |
| `6C–8C` MCDA, Collab Filtering, Stop-Buy | LP/MCDA, cosine, XGBoost dead-stock | **`D3`** (Prescriptive) | Missing stock/unit ledgers; replaced by Gold v2 category posture & honest large-order reserve scenario (`69.7%`) |
| *(Implicit)* Governed Delivery | Five-module DSS | **`D4`** (`SO5`) | 10-page Next.js DSS, 7 Business Answer cards, Databricks Gold v2 sole analytical source (Dec. 073), Supabase Auth/MFA/Audit only (Dec. 074) |
