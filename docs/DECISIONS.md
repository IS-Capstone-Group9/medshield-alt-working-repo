# Architectural Decisions

## 001. Use a TypeScript API gateway

**Decision:** Keep authentication checks, request validation, bounded Databricks queries, caching, NASA POWER refresh orchestration, and response contracts in `backend/`.

**Consequence:** The frontend has one server boundary. Warehouse and provider credentials never enter browser code.

## 002. Use Databricks as the analytical system of record

**Decision:** Serve every dashboard analytical value from Databricks Gold or from a gateway calculation whose inputs came from Databricks Gold.

**Consequence:** Supabase analytical tables, local files, generated outputs, and Python snapshots cannot silently replace a failed warehouse query.

## 003. Keep Supabase for identity and audit

**Decision:** Use Supabase Auth for production sessions and linked application roles. Use Supabase for audit persistence when configured.

**Consequence:** Supabase remains operationally important but is not the source of dashboard KPIs. Local audit fallback is permitted only for audit events.

## 004. Fail closed for analytical data

**Decision:** Return a Databricks error and show an unavailable UI state when a required source cannot be loaded.

**Consequence:** The dashboard does not remain visually populated with stale, mock, seeded, or bundled values during a source outage.

## 005. Publish through candidate gates

**Decision:** Bronze, Silver, Gold, bridge, and API contracts retain dataset IDs, policy versions, quality status, and candidate labels until named approval.

**Consequence:** `PASS_CANDIDATE` proves technical checks only. Business, finance, SKU, geography, external-join, and model approvals remain separate decisions.

## 006. Separate observed, derived, proxy, forecast, and scenario evidence

**Decision:** Preserve visible provenance for contract allocations, buyer/geography mappings, NASA POWER observations, forecast baselines, and planning assumptions.

**Consequence:** The UI and paper can use these outputs without presenting derived evidence as source-recorded fact.

## 007. Keep Python analytics offline until publication

**Decision:** Python jobs under `services/` may prepare and evaluate models, but the dashboard reads only published Databricks contracts.

**Consequence:** Dashboard requests never train models synchronously and do not depend on Flask services.

## 008. Consolidate current local Databricks work in databricks_updated_2

**Decision (26 October 2026, Adrian):** Use `databricks_updated_2/` for current
workspace source, sales/reference files, releases and local checks. Retain
`databricks_updated/` and `databricks/` as historical evidence. Remote
`/Workspace/medshield/` destinations remain unchanged.

**Consequence:** Local preparation tools resolve the new workspace; immutable
historical receipt paths keep their evidence identities. Transfer does not make
historical adjusted 01–03 suitable for restored originals, execute a pipeline,
activate categories or publish contract-inclusive finance. See the
[current run order](../databricks_updated_2/README.md) and
[migration evidence](../outputs/workspace_migration_20261026/README.md).

## 009. Unify financial scope while preserving evidence grain

> **Superseded by [decision 026](#026-contracts-excluded-at-every-layer) (21 November 2026).** The Contracts Only and Include Contracts scopes are removed; itemized is the only scope.

**Decision (27 October 2026, Adrian authorized implementation):** The main financial
dashboard offers Exclude Contracts by default, Contracts Only and Include Contracts
— unreconciled. Use validated immutable Gold partitions and an explicit per-request
scope for eligible financial KPIs, trends, ledger and exports. Keep itemized product,
area, diagnostic contribution, unit and model contracts independent.

**Consequence:** Scope caches and responses cannot mix users/populations; unsupported
contract dimensions fail explicitly. The combined value is a recorded arithmetic
sum with unverified economic additivity. UI authorization does not establish no
overlap or financial release approval. Separate review pages remain optional.
See [actual implementation and evidence](../outputs/unified_sales_scope_20261027/README.md).

## 010. Stage uploads, then promote a versioned warehouse release

**Decision (7 November 2026, Adrian chose these options while planning the Databricks
upload pipeline):** (1) An uploaded CSV is processed Bronze → Silver → Gold, one Job task
per stage, into the isolated `<catalog>.medshield_intake` schema and stays candidate-only.
It reaches the analytical warehouse only through a separate, explicitly approved
promotion that writes a NEW versioned release in `<catalog>.medshield_warehouse`.
(2) Promotion **replaces only the declared months** and keeps every other month; it never
appends two snapshots. (3) The upload accepts the client export layouts used by the
2017–2026 files as well as the eight-column template.

**Consequence:** Existing original/historical Gold objects and the gateway pins are not
overwritten. Promotion needs every product in the approved category reference, the
current base release, the exact plan hash from a read-only `plan` run, and an explicit
acknowledgement of any plan warnings. **Amended 7 November 2026** after a replay showed no real
file could meet the original `READY_FOR_APPROVAL` and zero-rejected rule: held rows, recorded
`unclassified` rows and months shrinking over 20% are now hash-bound warnings, not silent
passes or dead ends. A declared month with existing rows and none in the file is refused. A created release
is not business, financial, SKU/unit or model approval, and the dashboard gateway does not
read the release schema until a separate reviewed integration changes that. Source
completeness of a replaced period remains a data-owner attestation.
See [staged pipeline](CONTROLLED_SALES_INTAKE.md#staged-pipeline-and-versioned-promotion).

## 011. Show primary dashboard evidence first

Keep the question, decision limits and primary output visible on entry.
Use native disclosures for supporting charts and research. Keep evidence
status next to the applicable result and retain access to source exports.
Use the existing gateway data, publication gates and planning acknowledgement.
See [dashboard output contracts](ANALYTICS_TAB_OUTPUTS.md).

## 012. Accept the remaining dashboard reading targets

Accept the measured results of the dashboard simplification without further
trimming. Six pages stay above the per-page 50% word cut, charts start at 789px
on Sales and 696px on Products, and View Sales Data's first KPI starts at 658px.
Further cuts would risk evidence labels or remove controls. The user accepted
this on 7 November 2026. See the
[verification packet](../outputs/ui_simplification_20261107/README.md).

## 011. Original itemized is the official sales fact; the warehouse seed is itemized only

**Decision (7 November 2026, Adrian):** The pinned original itemized Gold table (Delta version 0) is the official
sales fact. The warehouse history seed holds itemized rows only. Contract rows stay in their separate table.

**Consequence:** Release `5df98130b9ec13ef` holds the 39,286 technically eligible rows, ₱638,015,351.53 net. The other 885
rows stay held, not zero-filled. Contract overlap remains unverified, so contract value is not added to this fact. Other
sales fact tables remain in the workspace as history and are not retired or deleted by this decision. This names a technical
source of record; it is not financial release, SKU/unit or model approval, and dashboard reads did not change.
See the [audit](../outputs/warehouse_audit_20261107/README.md).

## 012. RSI from NASA POWER, approved PAGASA stations, and DII from PSA population

**Decision (10 November 2026, Adrian):** RSI is the NASA POWER `rainfall_severity_proxy`, labeled as a proxy (2021–2025).
PAGASA stations approved per territory: Batangas Ambulong, Cavite Sangley Point, Camarines Norte Daet, Quezon Tayabas
(Alabat not used). Camarines Sur, Laguna and Marinduque have no station and rely on NASA POWER. DII is reported DOH cases
per 100,000 people, using PSA census counts (OpenSTAT table 0211A6DAPG0: 2015, 2020, 2024) interpolated to mid-year,
with 2025–2026 extrapolated; each year carries its basis.

**Consequence:** Warehouse table `territory_signal_monthly_v2` (release `5df98130b9ec13ef`) marks approved-station weather
and RSI rows join-ready. DOH disease and DII rows keep their pending territory status. The source audit tables are not
rewritten. This approves inputs for analysis, not a forecast model or business decision.

## 013. Dashboard stays on pinned Gold; the warehouse serves analysis

**Decision (10 November 2026, Adrian):** The dashboard keeps reading pinned original itemized Gold (Delta version 0) through
`originalItemizedFactSql`. The warehouse release serves the marts, year-over-year, seasonality, territory signals, DII and RSI.

**Reason:** The release holds only the 39,286 net-eligible itemized lines. The dashboard also needs the other 885 lines,
separate gross/cost eligibility flags, quality rule codes, and contract rows for the scope switch (decision 009).
Switching now would change counts and gross/cost totals and break that switch. The release reconciles to Gold to the
centavo, so dashboard numbers are the same either way.

**Revisit when:** a full-fidelity release exists (all 40,171 lines with eligibility flags and quality codes, plus a separate
contracts fact) and an adapter shows identical page totals before and after.

## 014. Dashboard reads exact warehouse copies of pinned Gold (supersedes 013)

**Decision (10 November 2026, Adrian):** With `DATABRICKS_ITEMIZED_SOURCE=warehouse` and `DATABRICKS_WAREHOUSE_RELEASE_ID`,
the gateway reads `release_<id>_gold_itemized_v0` and `release_<id>_gold_contracts_v0` instead of the original Gold tables.
These are exact copies of pinned Gold Delta version 0 stored with release `5df98130b9ec13ef`. The default stays `gold`.

**Safeguards:** before serving, the gateway proves each copy equals pinned Gold (row count, distinct keys, eligible net and
row-hash sum) and fails closed with no fallback if not. On 10 November 2026, both copies were identical row for row
(0 differing rows), and 18 dashboard-style aggregates (3 contract scopes x 6 cuts) matched exactly in both modes.
Only the source tables change; every projection, eligibility rule and contract scope is unchanged.

**Limit and guard:** the copies represent the seeded history. The gateway also refuses to serve when the configured release
is not the current release, so a later promotion makes the dashboard unavailable until copies are refreshed, never silently stale.

**Endpoint check (10 November 2026):** two isolated gateways (gold and warehouse, local test sessions) returned identical
responses on 17 of 18 dashboard endpoint calls, including all three contract scopes; the only difference was `so1`
`source.sql_sha256`, a hash of the SQL text, which correctly reflects the new table name. A repeat gold run was identical.
The sector-trend query gained `ORDER BY` because its checksum depended on arbitrary row order.

## 015. Product family mapping v1.1 as a candidate for family ABC–XYZ

**Decision (11 November 2026, Adrian):** approve family mapping v1.1 as a *candidate* (brand-line definition: all strengths,
sizes and forms of one brand or product type) for the Products page ABC–XYZ view. Validation: a pre-registered random-grouping
check passed (81.9% A-X value kept vs 60.2% for size-matched random groupings) and an AI-assisted spot check (v1 46/48,
v1.1 48/48 on the sample). It is **not** expert-validated: catalog owner confirmation and generic names remain open.

**Consequence:** the mapping is stored as one hash-pinned row (`reference_product_family_8b96ff67b9134688_candidate`,
SHA-256 `8b96ff67…edcf`); `GET /api/sales/family-abc-xyz` classifies 2025 Gold sales by family and returns 503 if the row
is missing, changed or a Gold label is unmapped. Handling notes are suggestions; no stock rule, forecast or procurement
approval follows. Gold, the product master and existing models are unchanged.

## 016. DOH territory mapping approved for analysis

**Decision (12 November 2026, Adrian):** the DOH disease rows in `territory_signal_monthly_v2` (release
`5df98130b9ec13ef`) and the derived DII (reported cases per 100,000, PSA mid-year population) are approved for
**analysis use**, matching the scope of decision 012 for weather.

**Consequence:** DII may be used in offline, pre-registered analysis. It does not approve a forecast input, a dashboard
display, or any business decision; the source audit tables are not rewritten. Disease-to-medicine links used in tests are
stated assumptions for adviser confirmation, not clinical findings.

## 017. Disease and weather inform planning; forecasts stay on mean_6

**Decision (17 November 2026, Adrian):** disease (DOH) and weather (PAGASA, NASA POWER) data **inform planning** (when
to prepare and what a seasonal buffer would cost). They **do not drive forecasts**. The 6-month mean (mean_6) remains the
reference forecast.

**Basis:** the link was tested and not supported at brand/family level, therapeutic-category level
(`outputs/category_disease_test_20261115`, 0 of 64 after Holm), territory level (`outputs/signal_analysis_20261110`) and as
surge alerts (`outputs/surge_preparedness_20261117`, 0 usable of 8; the diarrhoeal pass is trend-confounded). Weather was also tested, pre-registered, as a driver of forecast uncertainty (W1) and of delivery disruption (W2); both failed (`outputs/weather_prediction_tests_20261117`). Likely
reason: most demand comes from hospitals and government programmes that order on budget and tender cycles.

**Consequence:** disease and weather feed the risk calendar, the "this month" risk indicator and the planner-chosen buffer
scenario (`GET /api/sales/surge-preparedness`, table `reference_surge_preparedness_d9874878ecca4f49_candidate`). Do not
add them as forecast inputs, adjust forecasts with them, or describe the system as disease- or weather-driven forecasting.
Use "disease- and weather-informed planning". A weather or disease model may replace this only if a new **pre-registered**
challenger beats mean_6 under the standard win rule on held-out months; exploratory or post-hoc results do not qualify.

## 018. Proposed objectives SO1–SO5 locked for completion

**Decision (17 November 2026, Adrian):** the proposed objectives SO1–SO5 in the
[Chapters 1–5 draft](chapters/MedShield_Chapters_1_to_5_Proposed_Objectives_Draft_20261106.md) are locked as the scope the
project will complete and report against. SO3 now also includes "to use disease and weather data to inform seasonal
preparedness", matching decision 017.

**Consequence:** new work must map to SO1–SO5. Results are reported in
[OBJECTIVE_EVALUATION_TABLE.md](OBJECTIVE_EVALUATION_TABLE.md). This is the researcher's decision only. **Adviser approval
is still pending** ([approval memo](ADVISER_OBJECTIVE_APPROVAL_MEMO_20261117.md)), and original-objective clause scores
(12.5/33) are unchanged until the adviser records a decision.

## 019. Client operating inputs unavailable; SO4 runs on recorded data plus cited assumption ranges

**Decision (17 November 2026, Adrian):** the client confirmed it cannot supply billed units, pack sizes, supplier lead
times, minimum orders, or holding and ordering costs (product verification form v3 unanswered).

**Consequence:**
- SO4 uses **recorded** demand, forecast errors and per-family acquisition costs from the sales ledger.
- Lead time (A3), holding cost (A1) and ordering cost (A2) stay **assumption ranges**, now anchored on cited public
  sources in [ASSUMPTIONS_REGISTER.md](ASSUMPTIONS_REGISTER.md). Results are reported across those ranges
  (`outputs/benefit_sensitivity_20261117`: 15–52% less stock than a uniform rule in every setting).
- Quantities stay in **pesos**. Converting to packs needs a unit-of-measure master the company does not keep (catalog
  review: 4,504 labels unresolved, 0 confirmed; the same label sold at ₱1,600–₱9,365 per recorded quantity within one
  year). This becomes a Chapter 5 recommendation, not further project work.
- The client walkthrough focuses on the demo and the usability survey.

## 020. DOH territory mapping approved; DII usable as planning context

**Decision (18 November 2026, Adrian):** the DOH province-to-sales-territory mapping is approved for seven territories:
Batangas, Cavite, Laguna and Quezon (Region IV-A CALABARZON), Camarines Norte and Camarines Sur (Region V Bicol) and
Marinduque (MIMAROPA; both region spellings "MIMAROPA REGION" and "REGION IV-B (MIMAROPA)" merged). Only rows whose
region matches the territory's region count, so two DOH entry errors are excluded (Batangas filed under Region I,
November 2025; Quezon filed under Region V, February 2025). Albay and Oriental/Occidental Mindoro are not mapped yet.
DII (DOH cases per 100,000, PSA population as in decision 012) may be shown for these territories.

**Consequence:** DII is computed from DOH Silver with this mapping (the warehouse release rows keep their recorded
status and are not rewritten). Under decision 017, DII and RSI are planning context only, never sales forecast inputs.

## 021. GOVERNMENT and HOSPITAL sales are Quezon Province; area labels classified

**Decision (18 November 2026, Adrian, from a client interview):** all sales labelled GOVERNMENT and HOSPITAL, in every
year from 2017 to 2026, were delivered in Quezon Province (including Lucena City; not Quezon City). The client list supports
this: the government accounts are Quezon's district and municipal hospitals, the IPHO and LGU Pagbilao, and the hospital
accounts are in Lucena and Candelaria. The 22 itemized area labels are classified by province, region and buyer type in
`workspace.medshield_warehouse.reference_area_classification_v1`, served with pinned Gold v0 rows by
`vw_itemized_area_classified_v1` (`databricks_updated_2/medshield_project/03_warehouse_refresh/sql/area_classification_20261118.sql`). Labels whose
place was not stated (ADMIN, EQUIPMENT, SUPPLIES, SUPPLIES AND EQUIPMENT, PHARMA, EAST, EASTERN, LOSSES, PERSONAL) stay
unresolved; MINDORO and BICOL are region-only. Contract summaries (no area) stay unresolved.

**Consequence:** a province is known for 93.6% of eligible itemized net sales (was 18.1% with confirmed territory labels);
Quezon holds 98.1% of 2026 sales. Gold area labels already standardized the raw spellings (verified against original
Bronze lines: capitalisation was the only variation). The earlier disease/weather-to-sales tests used only the 18.1%, so a
fresh pre-registered test on Quezon sales is legitimate new evidence; decision 017 stands until such a test passes.

## 022. Meanings of the business-line and route area labels; catalog v2

**Decision (19 November 2026, Adrian):** the remaining area labels are classified by meaning in
`reference_area_classification_v2` / `vw_itemized_area_classified_v2`
(`databricks_updated_2/medshield_project/03_warehouse_refresh/sql/area_classification_v2_20261119.sql`). ADMIN = office / house accounts;
EQUIPMENT = PPE and infection-control line (2018–2023); SUPPLIES and SUPPLIES AND EQUIPMENT = medical supplies and equipment
line; PHARMA = hospital pharmacy channel; EAST and EASTERN = eastern Quezon route (province Quezon). The business lines keep
no province (`meaning_confirmed_place_unstated`). v1 is unchanged; the area card reads v2.

The catalog is standardized in a new workbook (`MedShield Sales Catalog Review 2017-2026 v2.xlsx`; original untouched) and in
`reference_generic_v2` / `vw_itemized_generic_v2`: INN, salt, strength, form, WHO ATC (2024), an evidence tier per label
(registry, family sibling, label text, known brand, inferred from label, non-drug, unresolved), and a billed unit
**estimated from price, not verified** (per piece / per pack of N / changed over time / undetermined, with confidence).
Researched rows are user-reviewed candidates, not client-confirmed.

**Consequence:** eligible net sales with a generic rose from 65.1% to 74.0%; 60.4% has an ATC class. The top 200 unresolved
medicine labels (80% of unresolved medicine value) were researched; 45 stay unresolved because no public record was found.
Units per generic remain unfit for forecasting until billed units are confirmed by the client.

## 023. Price-based billing-unit estimates adopted as working estimates

**Decision (20 November 2026, Adrian):** the client is unavailable to confirm box sizes, so the price-based billing-unit
estimates (`billed_unit_v2.py`, standard product labels in `product_unit_breakdown.py`) are adopted as the working unit
basis for analysis. Status per product in `reference_generic_v2.unit_status`: approved for analysis (132 standard
products after 156 label merges, 12.3% of value, strength check passed); working estimate (strength check not passed, or a single period);
undetermined periods carry no pieces. Units remain estimates: they are shown as estimated, never as confirmed, and are
not procurement quantities.

**Consequence:** unit views may use estimated pieces for 60.4% of value. Peso planning remains primary because unit
forecasts err by 67–135%. A client box-size confirmation would replace the estimate for that product.

## 024. Ingredient demand segments as candidate planning attributes

**Decision (20 November 2026, Adrian authorized applying the recommendation):** the pre-registered ingredient segment
study (`outputs/ingredient_segments_20261120`, rules SHA `769d5506aff8…`) is loaded into the warehouse
(`reference_ingredient_segment_v1`, `reference_ingredient_segment_checks_v1`) and shown on Products. Each active ingredient
(catalog v2, medicines) carries its ABC value class, Syntetos–Boylan routine demand pattern and large-order lead for
Oct 2024–Sep 2026, and a fixed planning reading: large orders lead → plan for readiness; smooth → forecast usable;
erratic → larger buffer; intermittent/lumpy → order on demand and review; fewer than two routine months → not classified.

**Why:** the pattern held between periods (79.1% of value; labels 58.6%), unlike earlier label- or group-level classes.
Which ingredients are A did not hold (55.7%), so ABC is shown for the current window only and must be refreshed per period.

**Consequence:** readings are candidate suggestions for planning review, not stock rules, forecasts (decision 017 and
mean_6 unchanged) or purchase instructions. The gateway fails closed unless the table's W2 total equals the live
warehouse total for the same scope. Fixing the catalog v2 loader (apostrophe labels such as `30'S` had been loaded without
the apostrophe and did not join) raised eligible net with a generic from 74.0% to 74.7% and with an ATC class from 60.4%
to 61.0%; figures quoted before 20 November 14:26 use the older values.

## 025. Price-based box sizes accepted for the ten largest unconfirmed products

**Decision (21 November 2026, Adrian):** the price-based billing units (`billed_unit_v2.py`; box of N vs single piece per
label and period) are accepted as the analysis values for the ten largest standard products not approved by the strength
check: rabies vaccine 2.5IU/0.5ML, cefuroxime 750 mg, ceftriaxone 1 g, omeprazole 40 mg, carboprost 250 mcg/mL,
bupivacaine 5 mg/mL, cefoxitin 1 g, tetanus antitoxin, human albumin 20% and co-amoxiclav 500/125 mg. Status in
`reference_generic_v2.unit_status`: "accepted by Adrian (decision 025; not client-verified)". Public prices could check only
rabies vaccine (direction supported: single vials 2026, multi-vial box 2024–2025; size not fixed); for the others PhilGEPS
lists lots, not items (`outputs/philgeps_20261120/box_size_findings.md`).

**Consequence:** unit views treat these products like the strength-approved ones. Peso forecasts (mean_6, quarterly range,
readiness) do not use units and are unchanged. A client confirmation replaces the accepted value for that product.

## 026. Contracts excluded at every layer

**Decision (21 November 2026, Adrian):** the 352 contract lines (₱118.3M) are NDA extra sales with no analytical
output, so they are removed from MedShield entirely, not only from analysis. This supersedes decision 009's scope
switch. Adrian chose option (a) for the remote tables: keep the existing contract tables, but nothing reads or rebuilds them.

- **Databricks:** `gold_candidates` in `databricks_updated_2/medshield_project/original_layers.py` counts contract lines and
  drops them before Gold. Gold publishes only the itemized and financial (= itemized) tables; the receipt records
  `contracts_policy = excluded_nda_decision_026` and `contract_rows_excluded` (a count, no amounts). The decision-026
  notebooks are generated into `original_source_20261122/`, so a new run gets a new batch ID and never overwrites the
  pinned batch. The `original_source_20261026/` notebooks stay byte-identical because frozen studies pin their SHA-256.
- **Existing remote tables (option a):** `original_fd95b9e3abab028c8e41_contract_candidates` and
  `release_<id>_gold_contracts_v0` stay in the workspace as frozen history. They are not dropped, read or rebuilt.
  Warehouse copy verification checks the itemized copy only.
- **Gateway:** `financial_scope` accepts only `itemized`; `contracts` and `combined_unreconciled` return
  410 `CONTRACTS_EXCLUDED`. `/api/sales/contract-review` and its export are removed.
- **Frontend:** the scope dropdown and `/contract-review` page are removed; a fixed label reads
  "Itemized sales — contracts excluded".

**Consequence:** dashboard totals are unchanged, because itemized was already the default. Totals are itemized sales,
not complete company revenue, and the 2024–2025 coverage gap is permanent. The pinned itemized Gold batch, its
hash bindings and the dated evidence packets in `outputs/` are unchanged. The contract-vs-itemized financial scope
review (`financial_scope_review.py`) is retired, and its tests are skipped with a stated reason.

## 027. Models move to decision-support jobs; mean_6 stays the forecast reference

**Decision (22 November 2026, Adrian):** each tested model is assigned the job it does well, instead of competing as a
next-month sales forecast. Accuracy round 4 ([evidence](../outputs/bias_correction_round4_20261122/README.md),
pre-registered `f8f796f`) tested the two remaining corrections. Log mean_6 with smearing reached 31.2% (bias −16.9%),
global XGBoost with a ratio correction 30.1% (−15.2%) and with a Tweedie objective 45.3% (+2.1%), against mean_6 at 32.7%.
All failed the win rule, so under decision 017 mean_6 stays the reference.

| Model | Job (decision 027) | Status of that job |
|---|---|---|
| mean_6 / quarterly 80% range | Planning baseline, shown as a range | Reference (decision 017); range passed (72.7% coverage) |
| Day-20 estimate | Current-month estimate (where this month will close) | Passed; Forecast page |
| XGBoost / gradient boosting | Classification: will a family sell next month; stock-preparation watchlist | P5 passed (AUC 0.87); watchlist offline candidate |
| Large-order chance and ranges | Readiness (cash and stock), never added to the forecast | Narrow passes; Forecast page |
| SARIMA / STL / Prophet / seasonal naive | Description: seasonality, unusual months, risk calendar | Comparison outputs only |
| ABC–XYZ, demand classes | Which products get careful planning vs a simple rule | Family ABC–XYZ passed (decision 015) |
| Safety stock at 95% | Buffer sizing once billing units are verified | Method passed (96.2%); needs units |
| Log mean_6, global XGBoost variants, Theta, Ridge, ensembles | Retired as company forecasts; kept as comparison evidence | Failed rounds 1–4 |

**Consequence:** the dashboard already shows the jobs above (range headline, day-20 card, readiness, risk calendar,
ABC–XYZ). No new forecast is promoted. The stock-preparation watchlist and safety stock stay offline until their own
gates (live review, verified units) pass. The search among sales-only forecasting methods remains closed. Only new
information, such as advance orders or restored 2024–2025 coverage, can reopen it.

## 028. All price-based billing-unit estimates approved for analysis

**Decision (22 November 2026, Adrian):** every remaining price-based billing-unit estimate (catalog v2,
`billed_unit_v2.py`) is approved for analysis, extending decisions 023 and 025. In `catalog_standardized_v2.csv`, 1,813
labels move from "working estimate" (1,264 where the strength check did not pass, 549 with a single period) to "approved
for analysis by Adrian 2026-11-22 (decision 028; price-based estimate; not client-verified)". With the 398
strength-check approvals and 71 decision-025 labels, every label with a determined billing unit is now approved, about
60.4% of value. The 3,435 labels with no determined unit stay blank and carry no pieces. `finalize_catalog.py units`
applies the rule, so refreshes keep it.

**Consequence:** unit views, ingredient-level stock work and the safety-stock method (96.2% service) can use estimated
pieces without the "working estimate" restriction. Units stay labelled as estimates, not client-confirmed, and are not
procurement quantities. Peso planning remains primary, and unit forecasts still err by 67–135%. A client box-size
confirmation replaces the estimate for that product. The warehouse `reference_generic_v2` table changes only after
`load_warehouse.ts` is run.

## 029. No-product lines excluded permanently; units stay a limitation; SO4 stays in pesos

**Decision (22 November 2026, Adrian):**
- The 651 sales lines with no product name (₱32.3M, mostly Government, 2023–2025 files) are excluded permanently from
  itemized analysis, like contracts but for a different reason: no product, so no product-level use. They stay counted in
  the reconciliation to stated totals. Client request 1c is withdrawn, which closes the client request list.
- Billing units remain a stated limitation. They are approved price-based estimates (decision 028) covering 60.5% of
  drug value ([coverage](../outputs/unit_coverage_20261122/README.md)); non-drug items (25.3% of itemized value) are
  separate. The improved unit rule and per-piece safety stock are not pursued.
- SO4 stays in pesos as written (decision 019). The warehouse catalog reload for decision 028 waits for the next catalog
  refresh; the gateway does not read `unit_status`.

**Consequence:** no figure changes, because these lines were already withheld. Government sales in 2023–2025 itemized views
are slightly understated and add to the 2024–2025 coverage gap; this is a paper limitation. A unit-of-measure master
remains a Chapter 5 recommendation.

## 030. Recorded sales approved as the dashboard's sales data; contract wording removed

**Decision (23 November 2026, Adrian):** pinned Gold v0 is approved as the sales data shown on the dashboard: 40,171
recorded sales lines, January 2017 to September 2026, eligible net ₱638,015,351.53, dataset `e87cae21…`, receipt
`d69414d3…`. NDA contract lines (decision 026) and lines without a product (decision 029) are excluded at source.

- The approval is a separate record (`backend/src/salesApproval.ts`) that the gateway attaches only when the pinned
  dataset and receipt match. The Gold rows keep their recorded approval flags, because they are hash-bound evidence.
- It covers recorded sales only. Forecasts, stock rules, billing units and geographic or product mappings keep their own
  status.
- Because contracts no longer exist in the system, "Contracts excluded" and "Itemized sales" wording is removed from the
  dashboard. One scope note stays in Help ("Sales scope"), in CSV provenance columns and in the paper's limitations.
- Databricks: clearly named views `medshield_warehouse.sales_v1`, `sales_area_v1` and `sales_generic_v1` point at the
  pinned objects ([receipt](../outputs/sales_views_20261123/receipt.json): each matches its source at 40,171 rows and
  ₱638,015,351.53; the pinned table's history is unchanged). Physical table names are not changed.

**Consequence:** the Overview, Sales Diagnostics, Products and Data Source pages show "Sales approved" instead of
"Candidate data · Approval pending". Most analysis uses 2020–2026 (2017–2019 are the earlier files). Approval does not
change any number.

## 031. Routine delivery receipts are the recommended activity forecast; pesos stay a range

**Decision (23 November 2026, Adrian):** MedShield forecasts routine order activity (delivery receipts) and plans pesos
as a range.

- **Receipts:** next month = six-month mean (14.0% error, bias −3.7%, 80% range covered 81.8% of 2024–2026 months);
  next quarter = mean of the last two quarters (10.0%, coverage 81.8%). October 2026: 109.5 (83–140); Q4 2026: 328.5
  (278–378) ([study](../outputs/receipt_forecast_20261123/README.md)). Use: workload, staffing, order processing and
  delivery scheduling.
- **No complex model:** all 23 model families were re-run on receipts, lines and pesos; none passed the win rule on
  any target ([model redirect](../outputs/model_redirect_20261123/README.md)). Decision 017's references stay.
- **Pesos:** the registered quarterly range (3 × mean_6, 72.7% coverage) stays. The receipts × value-per-receipt range
  was tested and not adopted (36.4% coverage), because value per receipt kept rising.
- Planning figures only; not approved forecasts or purchase quantities.

**Consequence:** the forecasting procedure (paper §4.13) gains step 2b (receipts) and the paper's main forecasting
finding becomes: choosing the target (receipts) lowers error from about 33% to 14%, while complex models add nothing.

## 032. Headline forecast under 10%: quarterly delivery receipts; reporting rules

**Decision (23 November 2026, Adrian):** the headline forecast is next quarter's routine delivery receipts, the mean of
the last two quarters: 9.99% WAPE on 2024Q1–2026Q3 (shown as 10.0% when rounded), 80% range coverage 81.8%
([model redirect](../outputs/model_redirect_20261123/README.md), [receipt forecast](../outputs/receipt_forecast_20261123/README.md)).
It is the only target under 10% and is chosen because it was the pre-registered reference and no challenger passed the
win rule, not because it scored lowest.

- **Best observed is not the winner:** ARIMA(1,1,1) scored 8.73% on the same quarters but failed the win rule. It is
  reported as the best observed result; mean_2 stays.
- **Pesos are planned as ranges:** the quarterly 80% range, the Government large-order amount range and the 90%
  planning amount ([pipeline and planning study](../outputs/pipeline_value_planning_20261123/README.md)). Peso point
  forecasts stay mean_6 references (49.7% total, 32.7% routine). Under 10% on pesos is out of reach with this data:
  even perfect knowledge of large orders gives 20.7%.
- **Reporting rules:** error is reported as WAPE on the registered target, horizon and test window. Cumulative or
  year-to-date error, dropping months, or picking a model after seeing test scores are not used to report accuracy.
- Retrospective evidence; no purchase is authorized and decision 017 is unchanged.


## 033. Disease & Weather Medicine Outlook targets territory medicine need, not MedShield sales

**Decision (23 November 2026, Adrian):** a new planning feature, the *Disease & Weather Medicine Outlook*, estimates
expected disease cases and the medicine need they imply in MedShield's territory. Its target is **territory need**, not
MedShield's sales: every sales-linked test failed (decision 017; latest, the seasonal timing test
[preseason_procurement_test_20261123](../outputs/preseason_procurement_test_20261123/README.md): Apr–Jun 1.16×, Jul–Oct
0.99×, both fail), while rain → disease passed ([rain_disease_test_20261118](../outputs/rain_disease_test_20261118/README.md)).

- **Chain:** weather (rain, rain severity index, temperature, ENSO) → expected reported cases per province, 1–2 months
  ahead → cases per 100,000 (PSA population) → treatment courses from cited DOH protocols × share treated (cited
  assumption ranges per decision 019, shown low–mid–high) → matched to the catalogue as "carried" or "not carried".
- **First diseases:** dengue, leptospirosis and typhoid (monthly DOH data 2017–2026). Others are added later.
- **Only the case forecast is a model**, and it must be pre-registered and beat "same month last year" and "calendar-month
  mean" on held-out months. If it fails, the outlook uses the existing risk calendar and says so. The medicine-need
  figures are labelled proxy/scenario and are never validated against, or presented as, MedShield sales.
- **Wording:** "expected medicine need in the territory", "disease-informed outlook". Never "sales forecast" or
  "predicted sales". Authorizes no purchase. Decision 017 is unchanged: weather and disease remain outside sales forecasts.
- Fits SO3 (decision 018). Adviser to be informed.

## 034. Adviser approved objectives SO1–SO5

**Decision (23 November 2026, adviser; recorded by Adrian):** the adviser approved SO1–SO5, closing the approval left
pending in decision 018. Adrian confirmed the approved wording is the latest revision (23 November 2026) in
[ANALYTICS_EVIDENCE_MATRIX.md](ANALYTICS_EVIDENCE_MATRIX.md).

**Consequence:** SO1–SO5 are the approved scope for Chapter 4 and the defense, reported in
[OBJECTIVE_EVALUATION_TABLE.md](OBJECTIVE_EVALUATION_TABLE.md). The Disease & Weather Medicine Outlook (decision 033)
reports under SO3. Original-objective clause scores (12.5/33) remain the historical record of the original objectives.

## 035. Segment receipt forecasts approved for planning under a 20% error bar

**Decision (23 November 2026, Adrian):** next-quarter routine delivery receipts for **private accounts**, **Quezon** and
**Batangas** are approved for planning use while their backtest error stays **under 20% WAPE**. Method: mean of the last
two quarters with an 80% range from earlier ratio errors, from the pre-registered
[activity breakdown study](../outputs/activity_breakdown_20261123/README.md) (rules `24cc63e0…`, one run).

| Segment | WAPE 2024Q1–2026Q3 (11 quarters) | 80% coverage | Study rule (≤ 15%) | Q4 2026 |
|---|---|---|---|---|
| Private accounts (buyer type) | 9.7% | 81.8% | Passed | 135.5 (109–158) |
| Quezon (recorded area label) | 15.6% | 81.8% | Failed | 95.5 (81–125) |
| Batangas (recorded area label) | 18.8% | 81.8% | Failed | 40 (28–60) |

- **The 20% bar was set after the results were seen.** The study's verdict is unchanged: only private accounts met its
  pre-registered 15% rule. Quezon and Batangas are approved by business judgement under the later bar, and reports must
  say so. No model was chosen after seeing scores: all three keep the registered simple method. The reporting rules in
  decision 032 still apply.
- Served live by `GET /api/sales/segment-receipt-forecast` (`backend/src/segmentReceiptForecast.ts`). The route recomputes
  from the approved sales view and fails closed if a backtest does not reproduce or reaches 20%. The Forecast page shows
  the three ranges in the "Order activity outlook" card.
- Use: workload, staffing and delivery planning. Receipts count documents, not customers, pesos or units. Not an approved
  forecast or purchase quantity. Government and hospital receipts (56.7%, 27.5%) are not forecast. Decision 017 is unchanged.

## 036. Customer-level analysis is limited by source confidentiality

**Decision (24 November 2026, Adrian):** client identification (O2.02) cannot be evaluated at customer level.
The recorded sales have no customer field, the delivery receipt (DR) to customer link is confidential, and
coded customer IDs are unavailable. DR numbers are document serials.

- Eligible recorded net sales were ₱88,570,398.25 in 2025 versus ₱28,468,701.72 in 2024 (3.1×).
  Government (+₱30.38M) and hospital (+₱29.86M) accounted for the increase, while private accounts were roughly flat.
  Both 2024 and 2025 have partial itemization under decision 026. Recorded 2025 sales were 42% higher than 2023.
  [Annual sales evidence](../outputs/activity_value_20261123/results.json)
- The MS-series serial span rose from about 518 to 758 (+46%), a proxy for issued delivery documents. The
  Government check counted 35 separate delivery blocks across 19 delivery days in 2024 and 101 across 22 days in 2025.
  Recorded net sales per estimated issued document were roughly twice as high. [Driver checks](../outputs/client_inference_20261124/README.md) · [Counts](../outputs/client_inference_20261124/driver_checks.json)
- New clients and increased ordering by existing clients can produce the same recorded pattern. The data establish
  activity and value by buyer type. Attribution to customer acquisition or retention is unresolved.

**Chapter 5 recommendation:** keep a stable coded customer ID with future sales records, including delivery receipts,
with the identifying lookup kept in the company's restricted records.

## 037. Growth Scenario supports SO4 what-if planning

**Decision (24 November 2026, Adrian):** authorize a what-if planning tool under SO4. The planner supplies the
growth percentage, buyer segments and preparation choice. The tool applies the selected segments' share of eligible
net sales over the last four complete quarters to the existing receipt, routine peso and readiness baselines.
The readiness input is the existing next-month Government P90 sales-value proxy for cash or credit exposure.

The tool estimates the carrying and simulated expiry costs of preparing for growth that does not materialize and
the workload and sales-value shortfall if growth arrives above preparation. Cash-first shows extra reserve held.
Staged stock shows the stage's costs and any remaining shortfall at full growth. Cost assumptions use the
recorded 40.97% company acquisition-cost share, 25% annual holding for three months from decision 019 and the
simulated 7.8% expiry from the single policy at a 12-month shelf life.
[Assumptions register](ASSUMPTIONS_REGISTER.md) · [Stock-policy replay](../outputs/so4_segment_policy_20261121/README.md)

Recent Government and hospital sales and last-quarter receipt coverage are context. Scenario values are conditional
on the entered growth assumption and the recorded sales mix. The tool authorizes no purchase.
[Gateway contract](API.md#growth-scenario-so4)

## 038. Sales forecast challenger bias limit is 15%

**Decision (24 November 2026, Adrian):** For future sales forecast challenger studies,
absolute normalized forecast bias on the held-out cases must be **15% or less**.
Both underforecasting and overforecasting count toward the limit.

The standard win rule also requires the pre-registered paired block-bootstrap error
interval to lie entirely below zero and the challenger to improve on the reference
in both halves of the test period. Use the 90% interval unless the protocol specifies
a stricter level. Register the rule before judging held-out results.

Completed studies and frozen protocols retain their original thresholds and verdicts.
The [sales forecast reference](#017-disease-and-weather-inform-planning-forecasts-stay-on-mean_6)
remains mean_6.

## 039. Forecasts start the month after the latest recorded sales

Date: 27 November 2026. September 2026 is the final client sales month, so October 2026 will never have data. Forecast and estimate windows start at the month after the latest recorded sales month (October 2026), not the current calendar month. A gap between recorded sales and the first estimate is not shown as "missing". This supersedes the earlier "current Asia/Manila month" display convention.

## 040. Regional open-data market and inflation context approved as read-only planning context

**Decision (28 November 2026, Adrian):** External public reference marts covering all 16 provinces of Region IV-A (CALABARZON), Region IV-B (MIMAROPA), and Region V (Bicol)—PhilGEPS 2022 Q1–2026 Q3 medical awards (supplier names dropped, procuring entities aggregated/coded; strict human-medical default + broad UNSPSC 42/51 option), PSA 2024 Census population, PSA monthly Medicines CPI (`06.1.1`, Jan 2021–Oct 2026), and HDX/DOH health facility counts—are loaded into `workspace.medshield_warehouse.reference_regional_*_v1_candidate` and served read-only via `GET /api/external/regional-market-context` under **Sales by Area**.

**Consequence:** All outputs remain strictly labelled `external_public_proxy` / `candidate_planning_context`—never MedShield sales, forecast inputs, or purchase quantities. Decisions 017, 019, 026, 032, 036, and 038 are unchanged; the route fails closed (`503`) with no local-file fallback on Databricks outage or row-count/hash mismatch. Evidence: `outputs/regional_open_data_20261128/manifest.json`.

## 041. Growth Scenario removed (supersedes 037)

**Decision (29 November 2026, Adrian):** the Growth Scenario what-if tool is removed from the dashboard and the gateway.
`POST /api/planning/growth-scenario`, `backend/src/growthScenario.ts`, the Inventory Planning "Growth scenario" tab and
their tests are deleted.

**Why:** it depended entirely on a planner-typed growth percentage, so it was not prescription driven by the predictive
models, and it weakened the analytics funnel. Prescriptive effort moves to outputs that use the served forecasts
(family stock policy, readiness range, and the proposed automatic baseline plan).

**Consequence:** SO4 is reported through the stock-policy replay, the readiness range and the planning scenario
builder. The verification packet `outputs/growth_scenario_20261124/` stays as history. Earlier figures that quote the
Growth Scenario describe a removed feature.


## 042. Seasonal plan becomes a readiness checklist; logic-audit fixes

**Decision (29 November 2026, Adrian):** the Seasonal plan no longer offers +20/40/60% extra stock in disease-peak
months, because pre-registered tests found sales do not rise in disease seasons (Jul–Oct 0.99×;
`outputs/preseason_procurement_test_20261123`; 0 of 64 disease–category pairs). It shows a readiness checklist and,
per linked category, usual routine sales in its peak months beside its other months of the same years
(`peak_vs_other_ratio`), so the 2024–2025 coverage gap affects both sides equally. The "Use buffer in Scenario Builder"
hand-off is removed.

Other fixes from the same audit: the early warning treats a province-month with no DOH report as unavailable, not zero
cases; the early warning and Medicine Outlook state that Albay is not covered (decision 020); Medicine Outlook need
ranges are labelled the widest spread (three lows × three highs); the day-20 estimate shows a backtest demonstration
after the final client month (decision 039); scenario-builder multipliers are labelled made-up stress tests.

**Consequence:** no forecast, model or approved figure changes. Supersedes the uplift part of the surge-preparedness
scenario.

## 043. Unclassified medicines and vitamins/supplements promoted to medicine

**Decision (29 November 2026, Adrian):** 517 `unclassified` labels in `catalog_standardized_v2.csv` become
`medicine`: 287 with a generic already identified, 110 with a strength or dosage form on the label, and 120
vitamins/supplements (vitamin C, zinc, iron, folic acid, calcium, B-complex, multivitamins). Vitamins and supplements
count as medicine for this study even where FDA registers them as food supplements. Antiseptics follow the existing
povidone-iodine convention (medicine); hand rubs, disinfectants and alcohol stay out. The list and reason per label are in
`outputs/catalog_standardization_20261119/decision_043_promotions.csv`, and each row's `research_note` records it.

Non-product rows (contract lump sums such as `PAGBILAO # …`, `QMC # …`, `#REF!`, blank labels) are ignored, as in
decision 029; they are not reclassified. 372 labels stay `unclassified`, mostly brand-only names that need a registry
lookup.

**Consequence:** only `reporting_category` and `research_note` changed (517 rows). Generic, SKU and unit approvals
are unchanged. The warehouse reference table and Gold category scope are unchanged until `load_warehouse.ts` runs;
dashboard medicine figures and forecasts move only after that load.

## 044. Whole-catalog classification: ATC corrections, therapeutic groups and subcategories

**Decision (29 November 2026, Adrian):** every label in `catalog_standardized_v2.csv` gets a proper category.

- **ATC corrections (368 labels):** systemic products had been given eye/ear (S) ATC codes because the lookup matched
  the generic to its ophthalmic entry, e.g. amikacin injection `S01AA21` → `J01GB06`, cefuroxime `S01AA27` → `J01DC02`,
  cetirizine tablets `S01GX12` → `R06AE07`. 29 generics were remapped to their systemic codes; chlorhexidine goes to
  `A01AB03` (gargle) or `D08AC02` (wash). Genuine eye products (e.g. OPTRYL ointment, tobramycin 0.3% drops) keep S.
- **ATC added (363 labels):** generics that had none (combinations, vitamins, iron, vaccines, sera) get a WHO ATC code.
- **Category moves (122 labels):** unclassified alcohol, disinfectants, diapers and wipes → medical supply (79);
  soaps, toothbrushes, water, milk, tarpaulins, acrylic signs and services → non-medical (40); repairs and a push cart →
  medical equipment (4, one later to non-medical); two vitamin products moved out of non-medical into medicine.
- **New column `therapeutic_group`** for medicines (plain-language grouping of ATC, e.g. Anti-infectives,
  Cardiovascular & antithrombotic, Vitamins & minerals); **new column `product_subcategory`** for supplies, equipment
  and non-medical items (e.g. Gloves, Syringes & needles, Office & printing, Food & groceries).

Each changed row's `research_note` records the change; full lists are in
`outputs/catalog_standardization_20261119/decision_044_atc_changes.csv` and `decision_044_category_changes.csv`.

**Second pass:** 13 more labels with a known generic got ATC codes (albumin, clindamycin, cholecalciferol, ORS, TB
combinations, water for injection). **Still open:** 587 medicines have no therapeutic class (brand-only names with no generic), and 252 labels stay
unclassified; both need an FDA registry lookup. The "Other" subcategories are a residual bucket.

**Consequence:** catalog counts are medicine 2,868, medical supply 1,464, non-medical 929, equipment 204,
unclassified 252. Any therapeutic split computed before this is wrong for the S group, notably
`outputs/medicine_scope_20261121` (sensory organs 14.9% of the October medicine forecast), which must be rerun.
The warehouse reference table changes only when `load_warehouse.ts` runs.

## 045. Business category hierarchy for a pharmaceutical distributor

**Decision (29 November 2026, Adrian):** Medical / Non-medical is too coarse for a company that supplies pharmacies and
hospitals. `catalog_standardized_v2.csv` and `reference_generic_v2` gain `business_category` and
`business_subcategory`, derived from `reporting_category`, `therapeutic_group` and `product_subcategory` (decision 044):

| Business category | Share of 2017–2025 net sales | Subcategories |
|---|---|---|
| Medicines (Rx & OTC) | 65.1% | therapeutic group (Anti-infectives, Cardiovascular, Pain, GI, …) |
| Hospital & surgical supplies | 12.1% | Gloves, Syringes & needles, IV/catheters/tubes, Sutures, Wound care, Respiratory, Instruments |
| Vitamins & supplements | 6.2% | Vitamins & minerals, Iron & anti-anemia |
| Vaccines & biologics | 6.0% | Vaccines & immune sera |
| Non-medical goods | 3.8% | Office, Food, Cleaning, Signage, Furniture, Clothing |
| Medical equipment & devices | 2.6% | Diagnostic & monitoring, Beds & mobility, Resuscitation, Sterilization |
| Antiseptics & infection control | 1.8% | antiseptic medicines plus disinfectant supplies |
| IV fluids & electrolytes | 1.0% | |
| Laboratory & diagnostics supplies | 0.5% | Lab & specimen |
| Patient care & hygiene | 0.4% | Diapers, underpads, personal care |
| Unclassified | 0.5% | needs registry or client lookup |
| Equipment repairs & services, Other services | <0.1% | |

Shares are from the raw yearly exports and are approximate; the Gold-reconciled shares (Medicines 59.4%, Hospital & surgical supplies 10.9%, Vaccines & biologics 10.8%, Non-medical goods 6.0%, Vitamins & supplements 5.3%) supersede them (product category panel, 29 November 2026). `reporting_category` is unchanged, so the medicine scope,
forecasts and the dashboard Medical / Non-Medical filter do not move.

## 046. Researcher identification of top unresolved brands

**Decision (29 November 2026, Adrian):** instead of waiting for the client, the top 40 unresolved labels by value were
identified from internal evidence: catalog siblings with the same brand stem (e.g. HIVENT EM = salbutamol, SHARJVAX =
tetanus antitoxin, XYNETIN = calcium + vitamin D, OFPLEMED = lagundi), strength and form signatures (dopamine 40MG/ML
(200MG/5ML), dexamethasone 8MG/2ML, carvedilol 6.25MG, dobutamine 250MG vial, ampicillin + sulbactam 500MG/250MG) and
name stems. 23 labels with high or medium confidence get a generic, ATC and `generic_evidence_tier = inferred_label`
(₱8.7M, 34.5% of the unresolved value); 17 low-confidence labels stay unresolved. Evidence per label is in
`outputs/catalog_standardization_20261119/brand_identification_20261129.csv`; `brand_lookup_sheet.csv` now lists the
812 remaining labels (₱16.5M).

**Consequence:** identifications are researcher-proposed, not client-confirmed. Medicine scope is 73.7% of 2020–2026
sales; October routine medicine candidate ₱5.40M. Ingredient segments rerun (same rules, outcomes unchanged) and
reloaded; watchlist replay is 300/320 vs 228/320.

## 047. PHARMA area label is Quezon Province

**Decision (29 November 2026, Adrian):** the PHARMA label (hospital pharmacy channel) delivered in Quezon Province, like
GOVERNMENT and HOSPITAL (decision 021). `reference_area_classification_v2` sets PHARMA to province Quezon, Region IV-A
(CALABARZON), `geography_status = user_confirmed`
(`databricks_updated_2/medshield_project/03_warehouse_refresh/sql/area_pharma_quezon_20261129.sql`). Buyer type stays `hospital_pharmacy`.

**Consequence:** a province is known for 93.77% of eligible itemized net sales (was about 93.6%); Quezon holds 80.55%.
On-screen names now read Government accounts (Quezon), Hospital accounts (Quezon) and Hospital pharmacy channel (Quezon).
ADMIN, EQUIPMENT, SUPPLIES, MINDORO and BICOL remain without a province.

## 048. Product planning: reduce, predict, forecast

**Decision (29 November 2026, Adrian):** product-level peso forecasts stay out (about 78% error in earlier studies).
Products → Planning studies shows three candidate outputs from `outputs/product_planning_20261129` (rules fixed in its
docstring before the run):

1. **Reduce:** review flags per label over the last 24 months: keep 633 labels (85.7% of sales), consolidate 76, slow
   mover 989, non-core 880, dormant 3,045.
2. **Predict:** the P5 rule (passed 17 November: AUC 0.87, Brier 0.142 vs 0.244) gives the chance each of 127 class-A
   families sells in October 2026: 27 likely, 29 possible, 71 unlikely.
3. **Forecast:** routine pesos only for 14 steady ingredients (A/B, smooth, not large-order-led): six-month mean with a
   range calibrated on 2022–2023; backtest 2024–2026 40.5% error, bias −0.5%, 87% inside the range.

**Consequence:** tables in `workspace.medshield_warehouse` (`product_review_flags_v1`, `product_sell_outlook_v1`,
`ingredient_routine_forecast_v1`, `product_planning_summary_v1`), served by `GET /api/sales/product-planning`. No
delisting, forecast or procurement approval; mean_6 stays the company forecast reference.

## 049. Proper-case area names as warehouse data quality

**Decision (29 November 2026, Adrian):** area names must not appear in all capitals. Gold keeps the recorded labels
(upper case, used as join keys), and `reference_area_classification_v2` gains `area_name`, a proper-case display name
(e.g. CAM SUR → Camarines Sur, LOWER CAVITE → Lower Cavite (Cavite), GOVERNMENT → Government accounts (Quezon),
HOSPITAL → Hospital accounts (Quezon), PHARMA → Hospital pharmacy channel (Quezon)); unknown future labels fall back to
INITCAP. `vw_itemized_area_classified_v2` exposes `area_name` as its last column and `vw_itemized_generic_v2` was rebuilt
(`databricks_updated_2/medshield_project/03_warehouse_refresh/sql/area_names_20261129.sql`). All 22 labels have a name; view = Gold
₱638,015,351.53.

**Consequence:** the delivery-area, area-ranking and catalog-area panels show proper names; CSV exports keep recorded
labels for traceability. No analytical value changes.

## 050. Dashboard product categories follow the reviewed catalog

**Decision (29 November 2026, Adrian):** the Medical / Non-Medical / Unclassified filter and the category breakdowns
read the reviewed catalog v2 (decisions 043–046) instead of the October category stored in pinned Gold. The shared fact
adapter (`backend/src/originalItemizedSource.ts`) sets `product_category = COALESCE(catalog v2 reporting_category, Gold
product_category)` and keeps Gold's value as `gold_product_category`. Totals are unchanged (40,171 rows,
₱638,015,351.53); Medical moves from 87.28% to 93.08% of sales, Non-Medical is 6.06% and Unclassified falls from 6.59% to
0.85%.

Studies that read the catalog: crisp_semma_analysis and the forecast_pipeline watchlist were refreshed (63 eligible
families, was 49). accuracy_round3 keeps its original pre-registered results; a same-rules rerun is saved as
`results_catalog_v2_rerun_20261129.json` (ensemble test WAPE 36.2% vs 35.7%; pass/fail unchanged). decision_grain and
bias_correction_round4 refuse a second execution by design and keep their original results; their ingredient figures use
the pre-review catalog. The disease outlook keeps its hash-bound payload.

## 051. Three-bucket buyer-sector grouping confirmed (Government, Private, Internal)

**Decision (29 November 2026, Adrian):** the existing area-derived 3-bucket buyer-sector grouping (`DIAGNOSTIC_SECTOR` in `backend/src/databricksDashboard.ts`) is confirmed accurate for dashboard reporting:
- **Government:** `GOVERNMENT` (Quezon government accounts, per decision 021) and `PAGBILAO`.
- **Private:** all provincial/route accounts plus `HOSPITAL` and `PHARMA`.
- **Internal:** internal personal assets, expenses, and direct store/internal buying (`ADMIN`, `SUPPLIES`, `SUPPLLIES`, `EQUIPMENT`, `SUPPLIES AND EQUIPMENT`, `PERSONAL`, `LOSSES`).

**Consequence:** no SQL, calculation, or historical figure changes. The tabbed Overview `Sales change by buyer sector` badge (`frontend/services/api/overview-workspace.ts`) now reads `Area-derived buyer sectors · Confirmed` (preserving derived-mapping provenance while removing the stale `Draft grouping · Buyer categories under review` wording). Client walkthrough sign-off and billed-customer ID coverage remain separate documented limits.

## 056. MINDORO and BICOL are confirmed region-level areas

**Decision (29 November 2026, Adrian):** MINDORO is MIMAROPA (Region IV-B) and BICOL is Region V. They become confirmed
region-level areas (`geography_status = region_confirmed`, names Mindoro (MIMAROPA) and Bicol (Region V)); province stays
empty because Mindoro spans Oriental and Occidental Mindoro and BICOL names the whole region
(`databricks_updated_2/medshield_project/03_warehouse_refresh/sql/area_region_confirmed_20261129.sql`).

**Consequence:** region is known for 93.99% of eligible net sales and province for 93.77%. Only the business lines
(ADMIN, EQUIPMENT, SUPPLIES) and internal adjustments (LOSSES, PERSONAL) have no place.

## 052. Client-side verification of the catalog classifications

**Decision (29 November 2026, Adrian, client side):** the classifications from decisions 043–046 are verified: the 517
promoted medicines and vitamins/supplements (043), the ATC corrections and additions, category moves, therapeutic groups
and subcategories (044), the business categories derived from them (045) and the 23 brand identifications (046). In
`catalog_standardized_v2.csv`, the 23 brands carry `status = generic name verified by Adrian (client side) 2026-11-29
(decision 052)` (evidence tier stays `inferred_label`), and 1,190 changed rows carry a verification note. The same form was
used for the 20 November generic verification.

**Consequence:** catalog categories and those generics are verified for analysis. The 812 labels in
`brand_lookup_sheet.csv` (₱16.5M) stay unresolved; there was no proposal to verify. Planning outputs (decision 048) remain
review prompts, not approvals. Category values are unchanged, so no figure or pin moves.

## 053. Data-quality checks table in the warehouse

**Decision (29 November 2026, Adrian):** `workspace.medshield_warehouse.data_quality_checks_v1` holds 15 checks
(completeness, validity, uniqueness, coverage, consistency, timeliness) plus the 25 Gold rule codes, rebuilt on every
load (`databricks_updated_2/medshield_project/03_warehouse_refresh/sql/data_quality_checks_20261129.sql`; step 7 of the reload runbook). Status
uses the larger of value share and row share. Current result: 7 pass, 3 warn (missing net sales 2.2% of rows, mostly the
2023 workbook; medicine without a generic 5.7% of rows), 5 info.

**Findings:** the 2023 lines without a selling price are mostly offsetting relabel or transfer entries on 21 receipts
(₱2.35M net at transfer price); 55 lines (₱0.81M at transfer price) look like unpriced deliveries and need the client.
Price outliers are mostly unit-of-measure mixes, so quantities stay a limitation. Nothing is imputed.

## 054. Release manifest replaces hardcoded check values

**Decision (29 November 2026, Adrian):** expected values move from code to `workspace.medshield_warehouse.release_manifest_v1`
(Gold rows, eligible net, latest month, catalog category hash, watchlist replay counts), built by
`outputs/release_manifest_20261129/build.ts` with the same code the gateway uses; it writes only with `--approve <name>`
and records the approver. The first manifest (approved by Adrian) reproduces the previous pins exactly (40,171 rows,
₱638,015,351.53, 2026-09, category hash `d0de7954…`, watchlist 300/228/320/1,145). The catalog loader now checks its view
against live Gold; the data-quality date check flags dates before 2017 or after today; product planning takes its latest
month from its cells and moves its windows with it (outputs unchanged; rules SHA `d3a42b74…`).

**Kept pinned on purpose:** the Gold release identity in `backend/src/itemizedPreviewBinding.ts` (dataset-identity gate,
rule 10) and the pre-registered study windows. Bronze, Silver and Gold are not modified by any of this.

## 055. Publish reviewed itemized product categories from Gold v1

**Decision (29 November 2026, Adrian).** Approve Gold v1 for dashboard category reporting on the frozen 2017–September 2026 itemized dataset. The gateway can use `DATABRICKS_ITEMIZED_CLASSIFICATION=catalog_376bbbf1b147e4b2` to read the stored Gold category, superseding Decision 050's query-time category override for this release. Warehouse mode uses the exact v1 copy for release `5df98130b9ec13ef` and checks that release is current. The area and generic views use the same v1 categories.

The original Gold v0 source and receipt remain the provenance for frozen studies. Financial publication, physical units, models and operational replenishment retain their own acceptance requirements. See the [classification release runbook](../databricks_updated_2/medshield_project/original_source_20261129/README.md).

## 057. Warehouse layer rebuilt by one Databricks job on Gold v1

**Decision (30 November 2026, Adrian):** the analytical-warehouse layer is rebuilt by the Databricks job
`medshield-warehouse-refresh` (`databricks_updated_2/jobs/medshield_warehouse_refresh.job.json`, job 1086024686425733):
verify classified Silver v1 and Gold v1 (decision 055) → `08_reference_area` → `07_reference_catalog` →
`10_product_marts` → `09_data_quality` (`databricks_updated_2/medshield_project/03_warehouse_refresh/`). The notebooks replace
the local area, catalog and data-quality runners. The area view SQL now reads Gold v1, so rerunning it keeps the
decision-055 binding. New derived tables: `dim_product_v1` and `mart_business_category_monthly_v1`; the release-bound marts
are unchanged. `reference_generic_v2` keeps 10 years of Delta history because Gold v1 verification reads its version 272.

**Evidence:** job run 758035642541790 passed all six tasks; Gold v1 still has only Delta version 0; views and marts equal
Gold v1 (40,171 rows, ₱638,015,351.53) in total and in every month; data quality 7 pass, 3 accepted warnings, 5 info.
Bronze, Silver v0, Gold v0 and Gold v1 are not modified.

## 058. Equivalent-product groups in the catalog and warehouse

**Decision (30 November 2026, Adrian):** medicine labels with the same generic, strength and dosage form form an
equivalent-product group (`equivalent_group_key`, `_name`, `_size` in `catalog_standardized_v2.csv`;
`outputs/equivalent_products_20261130/build.py`). Every label and brand is kept; nothing is merged away. Labels missing
any of the three fields get no group, and forms are not guessed. The warehouse job builds `dim_equivalent_product_v1` and
adds the group to `dim_product_v1`.

**Result:** 509 labels in 291 groups (102 with several labels selling, 320 labels), ₱113.66M of net sales. Labels in a
top-50 group rank a median of 256 places lower on their own, so label rankings understate brand-split products. Job run
232839798915835 passed. Limits: 2,215 medicines lack a dosage form; salbutamol 1MG/ML is recorded as "injection" (should
be nebule). Categories are unchanged, so Gold v1 is unaffected.

## 059. Data-quality follow-up tables in the warehouse

**Decision (30 November 2026, Adrian):** the warehouse job (task `dq_followups`, notebook `11_dq_followups`) rebuilds three
follow-up tables on Gold v1, with nothing imputed: `dq_unpriced_receipts_v1` (lines without net sales by receipt, read as
relabel/transfer when a receipt has negative-quantity lines, otherwise possible unpriced delivery),
`dq_uom_inconsistent_products_v1` (unit prices over 10× from the product median: pack-size mixes to exclude from quantity
work) and `dq_brand_lookup_v1` (medicine and unclassified labels without a generic, ranked by sales).

**Result (run 945885360563462):** 884 unpriced lines on 122 receipts; 112 receipts (220 lines, ₱0.93M at cost) are possible
unpriced deliveries for the client to confirm. 215 products show unit-of-measure mixes (370 lines, ₱6.11M). 805 labels
lack a generic (₱23.63M); 45 cover half the value and 181 cover 80%. These Gold-based figures supersede the raw-file
lookup sheet (812 labels, ₱16.5M).

## 060. Second round of brand identifications (top-45 lookup)

**Decision (30 November 2026, Adrian):** of the 45 highest-value labels without a generic (`dq_brand_lookup_v1`), 14
medicine labels get a researcher-proposed generic and ATC from internal evidence (8 high confidence, e.g. XOPRAZOLE =
omeprazole, CEPROTRON 500MG TAB = ciprofloxacin, GENVAC-PEPIA = hepatitis B vaccine; 6 medium, e.g. OSCIVIT = calcium +
vitamin D). Status reads "awaiting owner verification" until verified as in decision 052. Three category changes
(OMERLIFE and SCILIN 30 to medicine, MARINE 3/4 to non-medical) are deferred to the next classification release because
Gold v1 is create-only; 28 labels stay unresolved for the client
(`outputs/client_requests_20261130/brand_ids_20261130.csv`). No category changed, so Gold v1 stays valid; generic
coverage rises to 76.4% of net sales.

## 061. Non-medical items excluded from the core analytical view

**Decision (30 November 2026, Adrian):** non-medical items (rice, groceries, coffee, jackets, tarpaulins, office supplies
and similar; `reporting_category = non_medical`) are excluded from product, medicine and planning analysis through
`workspace.medshield_warehouse.vw_itemized_core_medical_v1` and the `analysis_scope` column of `dim_product_v1`. They
are **not deleted**: Gold keeps them, and company revenue totals still include them, because they are real sales and
removing them would break reconciliation to the source workbooks. Unclassified items stay in the core view because some
may be medicines.

**Result (job run 383807994389830):** core view 4,779 labels, ₱599.33M (93.94% of eligible net sales); excluded 914
labels, ₱38.69M. Core plus excluded equals Gold v1. The dashboard gateway does not read the core view yet (no backend
change in this step).

## 062. Approved estimates for unpriced delivery lines (separate from recorded sales)

**Decision (30 November 2026, Adrian):** the cost-based suggestions for lines without a selling price are approved: 158
lines priced at cost × the product's median price/cost ratio and 33 at cost × the company-wide ratio (2.86), ₱2,928,434 in
total. They are stored in the create-only table `adj_unpriced_estimates_v1` with their basis and approver, and shown in
`vw_itemized_generic_adjusted_v1`, where `net_sales_basis` separates `recorded`, `approved_estimate` and `missing`
(`databricks_updated_2/medshield_project/03_warehouse_refresh/sql/approved_unpriced_estimates_20261130.sql`). Recorded sales stay ₱638,015,351.53;
recorded plus approved estimates is ₱640,943,785.74. Gold v1 and the default views are unchanged, so estimates never mix
into recorded figures unless an analysis chooses the adjusted view. The 27 lines without cost and 13 without a basis
remain missing until the client answers.

**Also recorded (decision 061 follow-up):** 18 excluded items (₱4.84M) are medical-related but carry a non-medical
category (vitamins, ECG paper, disinfectants, BP devices; `outputs/core_scope_20261130/proposed_category_corrections.csv`).
They need the next classification release, with the three deferred changes from decision 060.

## 063. Non-medical items removed from the analytical warehouse

**Decision (30 November 2026, Adrian):** non-medical items are removed from the analytical warehouse, not only from one
view: many are company purchases (TVs, tents, air conditioners, meals, printed shirts) rather than pharma sales. The
product-marts task now builds `dim_product_v1`, `dim_equivalent_product_v1`, `mart_business_category_monthly_v1` and
`vw_itemized_core_medical_v1` from medical-scope lines only. Removed items live only in the audit table
`excluded_non_medical_products_v1`. The 18 medical items wrongly categorised non-medical stay in through
`ref_scope_medical_overrides_v1` (`warehouse_refresh/scope_medical_overrides.csv`). Supersedes the "excluded only from one
view" part of decision 061.

**Result (job run 253965718958559):** in scope 4,797 product names, ₱604,168,693.59 (94.7%); removed 896 names,
₱33,846,657.94; in scope + removed equals Gold v1 in labels, in total and in every month. Gold v0/v1 are not modified.
**Not yet changed:** `vw_itemized_area_classified_v2`, `vw_itemized_generic_v2` and the gateway's Gold copy keep every
line because the gateway reconciles them to Gold; the dashboard includes non-medical items until the gateway moves to the
medical scope (backend hand-over).

## 064. All products kept with business taxonomy v2 and corrected categories (supersedes 063's removal)

**Decision (30 November 2026, Adrian):** the corporation sells non-medical goods too, so they are revenue and stay in the
analytical warehouse; decision 063's removal is reversed. Every product gets a proper business category (taxonomy v2:
medicines, vitamins & minerals, supplements & nutrition, vaccines & biologics, IV fluids, antiseptics & disinfectants,
medical & surgical supplies, laboratory & diagnostic supplies, patient care & hygiene, medical equipment, repairs; and for
non-medical goods office, food & beverages, household, furniture/appliances/IT, clothing, signage, personal care,
construction & hardware, events & gifts, pest & vector control, vehicle parts, services). An item-by-item review of the 929
non-medical and 250 unclassified labels corrected 219 categories (41 non-medical → medical, 98 unclassified → medical,
80 unclassified → non-medical), recorded in the catalog's new `corrected_category` and `category_correction_reason`
columns (`outputs/business_taxonomy_20261130/`). `reporting_category` stays equal to Gold v1 for the gateway's checks.

**Warehouse (job run 685908114537921):** `dim_product_v1` and `mart_business_category_monthly_v1` hold every Gold v1 line
with `analysis_scope` and taxonomy v2; `vw_itemized_core_medical_v1` is the medical-scope view. Medical 4,673 names,
₱603.46M (94.6%); non-medical 948, ₱31.93M; unclassified 63, ₱2.57M; not a product 9, ₱0.06M; all equal Gold v1 in
total and every month. The decision-063 tables are dropped. The dashboard keeps Gold's October categories until the
gateway reads the corrected ones, and Gold's stored category is updated in the next classification release.

## 065. Classification release v2: corrected categories stored in Gold and served

**Decision (30 November 2026, Adrian):** the decision-064 corrected categories are stored in Gold through classification
release v2 and served by the dashboard. Frozen mapping `reference_catalog_mapping_ece3e324e4fadfef` (5,717 labels,
mapping SHA `ece3e324e4fadfef…`); notebook `original_source_20261130/classify_itemized_20261130.py` (decision-055 logic,
new pins); Databricks run 11808730190301 returned `PASS_CANDIDATE`: 40,171 rows, ₱638,015,351.53, 4,555 category values
differ from Gold v0 and all 34 other columns are identical. Warehouse copy
`release_5df98130b9ec13ef_gold_itemized_catalog_ece3e324e4fadfef_v2` matches Gold v2 (row fingerprint
-632982972307589425830, zero `EXCEPT ALL` differences). The gateway accepts approved classification releases by ID
(`ITEMIZED_CLASSIFICATION_BINDINGS`) and serves v2 with `DATABRICKS_ITEMIZED_CLASSIFICATION=catalog_ece3e324e4fadfef`.

**Consequences:** dashboard split Medical ₱603,455,719.33 / Non-Medical ₱31,932,342.36 / Unclassified ₱2,627,289.84. The
catalog's `reporting_category` now equals the corrected category; the warehouse job verifies Gold v2 (run 507721704431081
passed). Release manifest re-approved: category hash `e73579ff…`, watchlist 301/320 vs 229/320, 1,182 eligible sellers.
Ingredient segments reran (outcomes unchanged) and product planning reloaded (its non-core rule now uses the corrected
category). Gold v0 and v1 are kept and unchanged. Gateway 787/787 tests and build pass.

## 066. Routine forecast by business category on the corrected categories

**Decision (30 November 2026, Adrian):** forecasts are re-run on Gold v2's corrected categories with the reference method
(mean_6 on routine sales; decisions 017 and 027). A new series-by-category forecast
(`outputs/category_forecast_20261130/`, rules fixed before the run; table `forecast_business_category_v1`) gives a peso
forecast only where the 2024–2026 one-month-ahead backtest error is 50% or less. October 2026: company routine ₱7.45M
(Q4 ₱22.35M; WAPE 32.7%, bias −20.0%; equal to the forecast pipeline), all medical ₱6.30M (Q4 ₱18.91M; 31.1%, −17.1%),
Medicines (Rx & OTC) ₱3.34M (Q4 ₱10.01M; 34.3%, −13.1%). Vaccines, vitamins, supplies, equipment, IV fluids,
antiseptics, laboratory, patient care and non-medical goods are too irregular for a peso forecast (WAPE 62–184%). The
medicine-scope study reran (74.3% of sales; October candidate ₱5.42M; WAPE 32.1%) and the pipeline watchlist now draws on
65 eligible families. Candidate planning figures; no forecast, purchase or stock-level approval.

## 067. Two-track disease & weather architecture and literature-validated Track 2

**Decision (1 December 2026, Adrian):** MedShield formalizes a strict two-track architecture from Databricks Gold onward (`DOH / PAGASA / NASA POWER / PSA → Bronze → Silver → Gold → bridge views → Express gateway → Next.js dashboard`):
- **Track 1 — Sales forecast:** client sales only; `mean_6` remains the reference forecast (Decision 017) and `Inventory Planning` remains sales-led. Disease and weather variables never enter or adjust sales forecasts without a separate pre-registered Decision 017 + 038 challenger beating `mean_6` on held-out months.
- **Track 2 — Seasonal preparedness:** DOH, PAGASA, NASA POWER, PSA, and cited clinical protocols (`protocol_map_v0_1`, pending clinical review gate G04). Track 2 targets territory disease burden and medicine need (Decision 033) and is validated externally against territory epidemiological data and peer-reviewed Philippine/Southeast Asian literature rather than against MedShield's sales.

**Basis:**
- **Literature & benchmark (`outputs/disease_weather_program_20261201/`):** 17 verified sources (DOIs/PMC IDs) confirm 2-week to 2-month rain/temperature → dengue, leptospirosis, ILI, and enteric lags in the Philippines, retail-OTC-only drug-sales co-movement, localized landfall supply disruption, and order-batching / RA 9184 institutional attenuation. Benchmarking 10 local Track 2 patterns yields **5 Consistent, 5 Partly Consistent, 0 Inconsistent**.
- **Phase 3 pre-registered sales-link test (`outputs/disease_weather_program_20261201/sales_link_test/`, registration SHA-256 `1a17c6c46d9e…`, runner SHA-256 `deac0e17404d…`):** Isolating routine orders (`< ₱500k`) in private and office/drugstore accounts (`private_accounts` + `house_accounts`, 21,888 rows, ₱120.33M) on directly indicated outpatient generics (`paracetamol`+ORS, `doxycycline`, `azithromycin`+`cefixime`) yielded **FAIL (0 of 6)** after Holm correction (Dengue lag 0 ρ = −0.1146, lag 1 −0.1094, Holm 1.00; Leptospirosis `INSUFFICIENT_SAMPLE`, 1 positive month / ₱225; Typhoid lag 0 −0.0684, lag 1 +0.0994, Holm 1.00).

**Consequences:**
- Hash-pinned Gold reference table `workspace.medshield_warehouse.reference_disease_literature_benchmarks_v1_candidate` (`5` rows, SHA-256 `d3e7a0d7848e…`) is loaded and verified via `databricks_updated_2/medshield_project/load_disease_literature_benchmarks_20261201.ts`.
- Gateway serves authenticated, fail-closed `GET /api/planning/disease-evidence` (`503` on outage/drift) and enriches `GET /api/planning/disease-medicine-outlook` with `literature_consistency` per disease.
- Dashboard navigation separates **Sales forecast** (`Sales Forecasts`, `Inventory Planning`) from **Seasonal preparedness** (`Seasonal & Health`), and displays one concise evidence line on Track 2 pages while keeping methodology detail in the paper. Candidate planning evidence; authorizes no purchase.


## 068. Client operating inputs replace shelf-life and lead-time assumptions for SO4

**Decision (2 December 2026, Adrian):** The client's verbal answers become the reference values for SO4 scenario reporting: supplier lead time 7 days (normal) to 30 days (worst), shelf life on receipt 24–36 months, storage about ₱50,000 a month, actual expired stock ₱0.5M–₱1M a year. Buying is contract-driven, so stock-policy and EOQ/ROP results describe routine, non-contract replenishment only.

**Basis:** Post-hoc replay [outputs/so4_client_inputs_20261202/](../outputs/so4_client_inputs_20261202/README.md): SINGLE simulated expiry 1.5–3.7% at the client's settings versus 6.6–10.8% at 12 months; simulated ₱0.66M–₱1.99M a year overlaps the reported ₱0.5M–₱1M. Policy ordering unchanged.

**Consequences:**
- No pre-registered verdict is re-judged; the 21 November registered reference (87.0% / ₱12.58M / 7.8%, 12-month shelf life) stays as recorded history.
- Values stay labelled as scenario inputs (verbal, not records) in `config/planning_assumptions.json` (`client_reported_20261202`); runtime defaults stay disabled.
- Still missing: per-order processing cost (EOQ), average stock value (holding %), months of stock kept, validation of findings, and post-turnover data. Contract-driven buying is the Chapter 4–5 explanation for weak seasonality and the absent disease–sales link. Authorizes no purchase.

## 069. Scenario planner removed from the dashboard (supersedes the scenario-builder part of 041)

**Decision (2 December 2026, Adrian):** the Inventory Planning "Scenario planner" tab (manual stock-scenario builder) and the anomaly inspector's "Build this Scenario" button are removed. Inventory Planning keeps two tasks: Stock review and Medicine watchlist.

**Why:** the planner needed six typed values per product (demand, usable stock, reserve, units per pack, pack cost, supplier limit). The client has supplied no stock-on-hand or pack data, and SO4 stays in pesos (decision 029), so users were asked for numbers nobody holds. Like the Growth Scenario (decision 041), its results came from typed assumptions rather than the served forecasts, and users found it hard to follow.

**Consequences:**
- SO4 is reported through the stock-policy replay (decisions 019, 068), the readiness range and the Automatic Baseline Plan, which need no manual input.
- Deleted from the frontend: `prescriptive-planning-runtime.ts`, `planning-drafts.ts`, `planning-guidance.ts`, `operating-input-review.ts`, the planning solve/shortlist/robustness/decision calls in `dashboard-interactions.ts`, and the planner-only e2e specs and contract scripts.
- The gateway routes (`/api/sales/planning-shortlist`, `planning-solve`, `planning-robustness`, `planning-dated-review`, `planning-dated-select`, `/api/planning/decisions`) and their backend tests stay for now. No dashboard page calls them; removing them is a separate backend change.
- Earlier evidence packets and figures that show the scenario planner describe a removed feature.

## 070. No October 2026 data: prospective forecast scoring will not happen within the study

**Decision (2 December 2026, Adrian):** the client cannot provide October 2026 or later sales. This replaces the 29 November plan that the client would load October 2026 onward after turnover.

**Consequences:**
- SO3 forecast accuracy is reported as retrospective held-out evaluation only (9.99% quarterly receipts WAPE; 49.7% monthly pesos mean_6). That is the approved objective wording ("on held-out months"), so SO3 status is unchanged.
- The frozen, hash-locked forecasts (`outputs/frozen_forecasts_20261127/`) and `scripts/score_frozen_forecasts.py` stay as a ready-to-run capability for any future data owner. Their targets remain PENDING. Prospective accuracy is a Chapter 5 limitation and a recommendation, not a planned step.
- The large-order calendar re-test with October–December 2026 (`outputs/so1_robustness_20261201/`) cannot run; the complete-years 2020–2025 result (p ≥ 0.12 at all cuts) stands as the final answer.
- Margin findings use the client's 2 December confirmation that Total TP is the full landed purchase cost; likely explanations for the five families are in [outputs/margin_drivers_20261202/](../outputs/margin_drivers_20261202/README.md) and were confirmed by the client on 2 December 2026 (verbal). The confirmed SPEEDA box-versus-vial recording means the 2019 company margin is about 65.7%, not 70.7%, so the 2019–2025 fall is about −16 points (estimate; warehouse figures unchanged).

## 071. Medicine Outlook needs no clinical review

**Decision (2 December 2026, Adrian):** the territory Medicine Outlook does not require review by a clinician or pharmacist. It is not clinical advice. It is a planning aid that turns DOH disease-case outlooks into a reminder of which medicine groups to check stock for, and it never sets doses, treatments or purchase quantities.

**Consequences:**
- The SO3 disease-and-weather row moves from "Met with limits" to "Met". The outlook keeps its on-screen label as a planning aid, plus its sources and limits.
- Clinical review is removed from the open gates in `docs/OBJECTIVE_EVALUATION_TABLE.md`. Decision 017 is unchanged: disease and weather inform preparedness only.

## 072. Retained predictive model set (draft — awaiting Adrian's approval)

**Proposed decision (3 December 2026, drafted for Adrian):** the predictive layer keeps simple references as the forecasts and keeps complex models only for the jobs where they passed a registered rule. This formalizes decisions 017, 027, 032 and 035; it changes no forecast, threshold or dashboard figure. Retrospective evidence only; no model authorizes procurement.

**Retained (in use):**

| Job | Model | Evidence |
|---|---|---|
| Headline forecast | mean_2, quarterly routine receipts | 9.99% WAPE (2024Q1–2026Q3); +4.8 to +5.3 pts over naive / seasonal naive (decision 032) |
| Segment forecast | mean_2 by segment (Private, Quezon, Batangas) | 9.7% / 15.6% / 18.8% (decision 035) |
| Monthly reference | mean_6 (receipts and routine pesos) | 14.0% receipts; 32.7% routine pesos, +24.7 pts over seasonal naive (decision 017) |
| Budget planning | Quarterly 80% ranges (pesos, receipts) | Coverage 72.7% and 81.8% |
| Current month | Day-20 estimate | 28.8% vs 41.8% WAPE, bias −2.3% |
| What to stock | P5 family sells next month (XGBoost) | AUC 0.87; Brier 0.142 vs 0.244 |
| Stock preparation | Activity watchlist | 301 of 320 vs 229 of 320; offline candidate until approved |
| Large-order readiness | Large-order chance; Government large-order range | Brier 0.216 vs 0.25; coverage 78.8% |
| Sales follow-up | Late-reorder flag (P4) | 88% vs 7% lapse |
| Territory outlook | Dengue case forecast (NB GLM) | 27.5% vs 47.2%; never a sales input (decision 033) |

**Supporting tools (not forecasts):** STL / SARIMA (seasonality description, risk calendar); seasonal naive (forecast-value-added baseline); ARIMA(1,1,1) (reported as best observed on the total, did not generalize: 17.7% vs 16.0% pooled); ABC–XYZ (planning classes); 95% safety stock (activates once units are verified).

**Retired to comparison evidence:** Prophet, Ridge, HistGBDT, RF, LightGBM, global XGBoost variants, log mean_6, Theta, SES, Holt, Holt-Winters, Croston, SBA, TSB, COMBO and blends, growth-adjusted means, routine-plus-large split forecasts, bottom-up and unit forecasts, P1, P3, ABC classifiers, and all disease/weather → sales links. Their results stay in the model register and Chapter 4 as proof that the references were not cherry-picked.

**Consequences:**
- Accuracy is reported by level with forecast value added against seasonal naive, not as a single WAPE.
- Peso error is attributed to concentrated large orders (231 documents, 44.6% of net; 20.7% floor with perfect large-order knowledge). The next improvement is dated tender/PO data, not new models (`docs/FORECAST_DATA_REQUIREMENTS.md`).
- Retired models keep the register rule: at most one new pre-registered attempt with a stated reason. Under decision 070 no prospective test is possible within the study.

## 073. Databricks workspace numbered by stage; unused warehouse objects archived; unit-cost reference moved into Gold

**Decision (4 December 2026, Adrian):** reorganize `/Workspace/medshield/` by pipeline stage, archive warehouse objects that nothing uses, keep the names of tables the system uses, and serve the prescriptive unit-cost reference from Gold instead of gateway code. This supersedes decision 008's "remote `/Workspace/medshield/` destinations remain unchanged".

**What changed (all verified the same day; evidence in [outputs/databricks_cleanup_20261204/](../outputs/databricks_cleanup_20261204/README.md)):**
- Workspace: 273 objects moved into `01_sales_intake/`, `02_warehouse_build/`, `03_warehouse_refresh/` (notebooks numbered in the order their Job runs them), `lib/` (shared modules and the reviewed Silver parser copy), `90_source_files/` (raw sales, reference, DOH and PAGASA files) and `99_archive/<month>_<topic>/`. Remote file bytes were moved as they were; only `/Workspace/...` path strings in 10 active notebooks changed. The five Jobs keep their IDs and point to the new notebooks. The local `databricks_updated_2/medshield_project/` mirrors the deployed files in the same folders.
- Warehouse: 43 objects (37 legacy `sales_restart_*`/`external_restart_*` tables and 6 old views) were deep-cloned at their exact Delta version into `workspace.medshield_archive` (row counts matched, manifest in `medshield_archive.archive_manifest`) and then dropped. None was named by any of 1,272 distinct gateway or offline-job queries from the last 30 days, and an `EXPLAIN` replay of those queries gave the same 1,243 passes before and after the drop.
- Kept on purpose: the active release tables (including `release_5df98130b9ec13ef_gold_itemized_v0`, which the gateway reads, and the frozen `gold_contracts_v0` under decision 026), the `*_source_20261022` rollback release bound by `DATABRICKS_DESCRIPTIVE_SCHEMA`, the original-source lineage schemas and every object a repository loader or study names.
- Labels: every MedShield schema carries a role comment (LIVE, ROLLBACK, FROZEN LINEAGE, EVIDENCE, archive). Table metadata was not changed, because a comment or property adds a Delta version and pinned readers such as the family mapping check require version 0.
- Unit-cost reference: the 65-family / 100-product reference (SHA-256 `49a71278…160fd`, as of 2026-09) is stored in `workspace.medshield_warehouse.reference_prescriptive_unit_cost_v1` (one row, Delta version 0). `backend/src/unitCostReference.ts` reads it, requires version 0 and the pinned checksum, and fails closed; the 1,690-line `prescriptiveUnitReference.ts` was removed. Live output for lead times 7, 14 and 30 days is identical to the previous embedded version apart from two added provenance fields.

**Consequences:**
- Recover an archived table with `CREATE TABLE <original> DEEP CLONE workspace.medshield_archive.<schema>__<table>`; view bodies are in the manifest. The archived one-off notebooks in `99_archive/` still contain their old hard-coded paths and are not meant to be run.
- Deploy refresh notebooks with `scripts/ops/warehouse-deploy.ts` (now targets `03_warehouse_refresh/`). Local `lib/warehouse_pipeline.py` and `lib/warehouse_runners.py` carry offline additions that were never deployed; that drift predates this change.
- Databricks remains the only source of served analytical numbers. The model register (`modelRegister.ts`) stays as recorded test evidence, labelled as such.

## 074. Supabase keeps identity, roles, audit and planning decisions only; legacy analytical schemas archived

**Decision (4 December 2026, Adrian):** apply the planning-decision migration (`20261117020000_planning_decisions.sql`, gate G06) to the live project, and archive, then drop, the legacy Supabase analytical objects. Databricks Gold stays the only analytical source (rule 7).

**What changes:**
- Migration `20261204120000_archive_legacy_analytical_schemas.sql` renames `medshield_common`, `medshield_etl`, `medshield_sales`, `medshield_external` and `medshield_analytics` to `medshield_archive_<name>`, and moves the old `public.vw_*` views and the `refresh_sales_aggregates` / `sync_databricks_yearly_sales_candidate` routines into `medshield_archive` with a `public__` prefix. A rename keeps every row, index, sequence, policy and grant unchanged, so the archive is exact and reversible (`alter schema … rename to …`). `medshield_archive.archive_manifest` records each object with its exact row count. All API roles (`anon`, `authenticated`, `service_role`) lose access to every archive schema.
- The migration stops and rolls back if any view, foreign key or routine outside the archive still depends on an archived object, or if a legacy schema name survives.
- The last writer is retired: `POST /api/integrations/databricks/sync/yearly` now returns `410 YEARLY_SYNC_RETIRED` for administrators (others still get 401/403), `databricksYearlySync.ts` and `supabaseWarehouse.ts` are removed, and the offline Python writer in `services/data_pipeline.py` no longer writes to Supabase.
- Inventory before the change (live, 4 December 2026): 57 relations and 1 routine (`refresh_sales_aggregates`) in the five schemas, plus the public yearly-sync routine; the largest table held 192 rows; the yearly candidate copy held 9 rows and was never read.
- `public.rls_auto_enable` stays: it is an event-trigger helper, not analytical.

**Applied live on 4 December 2026** (Management API): exposed schemas narrowed, both migrations applied, check clean. **Order of operations:** run `supabase/verification/legacy_analytical_retirement_check.sql` (read-only), remove the five schemas from Project Settings → API → Exposed schemas, apply `20261117020000_planning_decisions.sql`, apply `20261204120000_archive_legacy_analytical_schemas.sql`, run the check again. Evidence: [outputs/supabase_cleanup_20261204/](../outputs/supabase_cleanup_20261204/README.md).
## 075. Contract sales shown as totals beside itemized sales

**Decision (5 December 2026, client approval relayed by Adrian):** contract sales may appear as totals only (amount and
recorded month) beside itemized net sales on the yearly performance chart, the monthly sales trend and the buyer-sector
Y/Y comparison. This narrows decision 026 for these totals; everything else in 026 stands.

- **Databricks:** `databricks_updated_2/medshield_project/03_warehouse_refresh/sql/contract_totals_20261205.sql` creates
  `workspace.medshield_warehouse.vw_contract_totals_monthly_v1` from the pinned Gold contract candidates (`VERSION AS OF 0`)
  and the create-only `ref_workbook_stated_totals_v1` (workbook footer totals, labelled stated and unverified). It is in
  `scripts/ops/warehouse-deploy.ts`.
- **Gateway:** `GET /api/sales/contract-totals` reconciles the view to the Gold receipt (352 rows, ₱118,330,249.95) and
  fails closed otherwise.
- **Dashboard:** yearly net sales add an "itemized + contracts" band and a company-stated marker; the monthly trend stacks
  contract months on itemized bars and names the 42 rows dated 31 December (year-end posting likely, never redistributed);
  the sector card shows the Y/Y both ways with contracts outside the sector bars. Gross profit, margin and any single
  sector stay itemized-only. If the totals fail, charts stay itemized and say so.

**Consequence:** contracts still never enter forecasts, inventory, products, areas, buyer sectors or model training. The
stated totals are a reference marker, not observations; the gap beyond contracts (other withheld rows) stays unexplained.

## 076. SO3 Prophet comparison, SO4 policy & expiry comparison, and SO4 EOQ sensitivity surfaced in the dashboard

**Decision (6 December 2026, Adrian):** surface three previously offline SO3/SO4 evidence views inside the dashboard without weakening Decisions 017, 068, 069, or 073:

- **SO3 Prophet with disease & rainfall regressors (`Sales Forecasts → Research`):** immutable Delta version-0 table `workspace.medshield_warehouse.reference_prophet_comparison_v1_candidate` (SHA-256 `dccbfcb6f5ed0b5c1b05416b22c83a813edd52ad9921f5761fef8473d6757e19`), served via `GET /api/sales/prophet-comparison` with live Gold routine-sales reconciliation and fail-closed `503`. Both `Prophet (univariate)` and `Prophet + external regressors` are listed as retired benchmarks in `backend/src/modelRegister.ts` with `View comparison` links to `#prophetComparison`. Decision 017 stands (`mean_6` stays reference; disease/weather inform preparedness only).
- **SO4 Stock policy comparison & simulated expiry ≤ 5% (`Inventory Planning → Policy comparison`):** immutable Delta version-0 table `workspace.medshield_warehouse.reference_so4_policy_replay_v1_candidate` (SHA-256 `395319abe3947b43c4926885bea7d8a00b1d49f15ba075403e85044ceaa9a030`), served via `GET /api/sales/so4-policy-comparison` with Gold release verification and fail-closed `503`. Displays `SINGLE`, `COVER`, and `SEGMENT` fill rate, average stock held, simulated expiry vs. the ≤ 5% target, B3 annual net value (`53/54` robustness), and B1 demand-pattern service targets across client operating settings (Decision 068).
- **SO4 Economic Order Quantity (EOQ) & Reorder Point (ROP) sensitivity (`Inventory Planning → EOQ sensitivity`):** immutable Delta version-0 table `workspace.medshield_warehouse.reference_so4_eoq_rop_sensitivity_v1_candidate` (SHA-256 `7e95285e9521b21a3ae136db756ace5b9fc83d7f05c86828357077f003881782`, built from `outputs/eoq_client_inputs_20261202/results.json` and `rop_results.json`), served via `GET /api/sales/so4-eoq-sensitivity` with Gold release verification and fail-closed `503`. Sweeps 192 routine medicine ingredients (₱21.0M/yr · ₱57.7k/day at cost) across 12%–15% holding rates, ₱500–₱5,000 per-order costs (marking ₱1,000 as a pending researcher estimate), and client lead times (`7 / 14 / 30` days), displaying `ROP = average daily demand × lead time + empirical safety stock` (`₱1.45M / ₱2.28M / ₱3.89M`) in the KPI strip, sensitivity grid column, lead-time breakdown, and top-15 ingredient schedule, scoped strictly to non-contract routine top-ups under Decision 068 (`scenario_only: true`, `procurement_approved: false`). Decision 069 stands intact: no manual Integer LP / scenario-builder UI is mounted in the dashboard (existing backend LP routes and tests stay intact). *(EOQ & ROP UI and gateway route removed under Decision 077, then restored under Decision 078.)*

## 077. Economic Order Quantity (EOQ) & Reorder Point (ROP) feature removed from dashboard and gateway (supersedes EOQ/ROP part of 076)

**Decision (6 December 2026, Adrian):** remove the Economic Order Quantity (EOQ) & Reorder Point (ROP) sensitivity feature from Inventory Planning and the Express gateway.

**What changed:**
- **Frontend:** deleted `frontend/services/api/so4-eoq-sensitivity-panel.ts`, unmounted `installSo4EoqSensitivityPanel` from `frontend/hooks/use-dashboard-runtime.ts`, removed the `EOQ sensitivity` tab from `frontend/services/api/planning-workspace.ts` (Inventory Planning now has three tabs: `Stock review`, `Policy comparison`, and `Medicine watchlist`), and removed `'so4EoqCanvas'` from `frontend/services/api/chart-business-answers.ts`.
- **Backend & ops:** deleted `backend/src/so4EoqSensitivity.ts` and `backend/tests/so4EoqSensitivity.test.ts`, removed `GET /api/sales/so4-eoq-sensitivity` from `backend/src/server.ts`, and removed `readSo4EoqSensitivity` from `scripts/ops/smoke-readers.ts`.
- **Preserved:** SO3 Prophet comparison (`Sales Forecasts → Research`), SO4 Policy comparison (`Inventory Planning → Policy comparison`), Stock review (`sales_led_family_policy_v2`, Automatic Baseline Plan, Category Stock Posture, readiness range), Medicine watchlist, offline evidence in `outputs/eoq_client_inputs_20261202/`, historical Databricks candidate tables, and legacy Decision 069 backend LP/planning routes stay intact.




## 078. EOQ and ROP sensitivity restored

**Decision (7 December 2026, user direction):** restore the retained EOQ/ROP v1 candidate in Inventory Planning and the gateway, superseding Decision 077 for this feature.

Restore the `EOQ sensitivity` tab, panel, runtime installation/disposal, chart-summary exclusion, authenticated `GET /api/sales/so4-eoq-sensitivity`, hash-bound reader and operations smoke-reader entry. The tab order is `Stock review`, `EOQ sensitivity`, `Medicine watchlist`. Preserve the subsequent removal of the Policy comparison tab and Decision 069's removal of the manual planner.

Use the same immutable Delta version-0 table and payload hash recorded in Decision 076. Restore holding-rate, order-cost and lead-time controls, empirical ROP breakdown, ingredient details and CSV export. Preserve fixed historical scope, PHP-at-cost units, researcher-estimate labels, `scenario_only: true`, `procurement_approved: false`, authenticated access and explicit unavailable states. This UI restoration changes no formula, analytical publication status, model activation, procurement authority, warehouse table or manuscript artifact. Verification and remaining limits are recorded in [the restoration evidence](../outputs/eoq_rop_restore_20261207/README.md).
