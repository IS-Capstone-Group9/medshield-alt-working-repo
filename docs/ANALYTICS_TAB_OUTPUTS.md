# Analytics presentation and tab outputs

## Manager chart review - 5 December 2026

The [manager review packet](../outputs/dashboard_manager_review_20261205/README.md)
contains the complete chart audit, source identities, same-input before/after
screenshots and verification limits. Overview and Sales performance now state
selected totals, peaks, matched closed-period comparisons, units and missing
coverage. Margin remains a supported rate on matching eligible sales. Other
Chart.js charts receive a data-derived reading of visible series, their scope,
material limits and keyboard-readable exact values. These presentation readings
do not replace the owning source contract or change analytical calculations.

Inventory category and large-order product cards use labeled percentage bars
instead of rings. Filter-dependent answers distinguish the leading share from
the largest listed peso value. Composition strips use actual proportions, with
their positive-category or supplied-list denominators stated explicitly.
Seasonal questions and answers distinguish estimated territory burden and
historical disease indices from company demand and forecasts.

Exact chart values and Product evidence disclosures remain reachable. Product
source loss clears values and reports unavailable, rather than persisting in a
loading state. Legacy sample-table cleanup preserves the new chart value tables.
The redundant Product review card remains hidden; native commercial evidence
retains its own disclosure. No source pin, forecast model, ingestion path,
business approval or operational purchasing gate changed. Verification uses the
real dashboard runtime with synthetic fixtures; signed-in live Gold review is
still required and is not implied by these checks.

## Visual rollout plan

Keep the default views short across all nine pages. Reuse the MedShield
navigation, cards, typography, color tokens and filter behavior. The result
carries the dates, units and evidence status. Help and Details hold the longer
explanation. [Dashboard visual policy](../.agents/rules/ux-ui-design-rules.md#5-default-results-and-text)

### Page formats

- **Overview.** Keep the KPI row, the recorded sales line and the short ranking. Use the existing compact phone layout.
- **Sales Diagnostics.** Use a line for the trend and zero-centered bars for change or signed contributors. Match comparison dates and keep exact values in Details.
- **Product Prioritization.** Keep horizontal bars or a ranked list for named products. **Product sales concentration** opens the positive-sales donut and its labeled shares. **Exact shares and method** opens exact pesos. **Compare sales and product counts** opens the existing sales-share and product-name-share comparison.
- **Area Prioritization.** Use ranked province bars or a signed comparison with a zero line. Keep unresolved and region-only sales identified. Use a composition chart only for a reconciled nonnegative group of records or amounts.
- **Forecast Modeling.** Show recorded sales and the dated candidate estimate on a shared time axis. Use the supplied range band and keep historical error and its scored dates in Past accuracy.
- **Prescriptive Planning.** Use figures or horizontal bars for stock estimates and a labeled reference marker for a supported target. Identify sales-value pesos, acquisition cost, entered assumptions and scenario status beside their own outputs.
- **Data Source.** Use compact status rows for latest recorded month, technical reconciliation, completeness and publication. Each check retains its own status.
- **View Sales Data.** Keep the filtered ledger and matching record count primary. Keep signed financial amounts, source quantities, evidence and exact exports available.
- **Weather API Validation.** Keep the provider, dates and observation table primary. Where a series helps, use columns for an existing monthly rainfall series with the displayed unit and provider scope. Label proxies and missing values. Weather and disease evidence supports seasonal planning. [Decision 017](DECISIONS.md#017-disease-and-weather-inform-planning-forecasts-stay-on-mean_6)

### Implementation and checks

1. **Capture the baseline.** Review the nine existing default views on desktop and phones. Record where the first useful result starts, what repeats, and which coverage or status labels readers need.
2. **Products pilot.** The donut uses the existing positive-sales distribution for the selected period and category, before the top-product display filter is applied. Segment sizes use reconciled positive pesos. Exact figures retain zero groups. A single positive group shows its total as text, and an unavailable basis shows its status. [Existing ABC distribution](../frontend/services/api/product-chart-view.ts)
3. **Apply in small page groups.** Review the Products pilot and the mobile Sales chart first, then Areas, Forecast and Planning, then the data and weather pages. Reuse the current Chart.js and page components. Move repetitive copy behind the existing disclosures and change each visual only when it makes the result easier to read.
4. **Verify before spreading the pattern.** At 1440, 390 and 320 px, confirm readable labels, usable keyboard controls, visible scope and status, and page fit. Check that chart values, exact tables and CSVs agree for the same selection. Exercise signed adjustments, observed zero, missing and unavailable data, partial periods and a failed share denominator. QA checks the signed-in pages and Adrian reviews client readability. [Verification guide](TESTING.md)

## Results across dashboard pages — 21 November 2026

Each page shows its result in the chart, ranking, status card or ledger that
owns it. **Help** holds the repeated readouts and interpretation. **Exports
and links** still opens native downloads and jumps to the relevant evidence.
On phones, Sales Diagnostics and Products open the shared controls from
**Filters**, with the active dates still visible.

Sales shows the recorded trend with its own dates and measure. Products
ranks positive recorded sales and shows signed adjustments and net sales.
Areas separates sales by delivery province from the confirmed-label analysis.
Forecast marks quarterly ranges as candidates and shows unavailable requests
without a chart. Planning distinguishes stock valued at sales prices from
estimated acquisition cost at trade prices. Data Source shows serving
evidence separately from intake review. The sales ledger reports its matching
row count and the signed cost reconciliation beside the corresponding data.
Weather counts monthly records separately from actual rainfall and sales
pairs. PAGASA's join-ready records do not count as completed sales matches.

## Default readings for Overview, Sales, and Products — 20 November 2026

Overview leads with the sales KPIs and one recorded trend. The five highest
recorded periods for net sales or gross profit sit beside the trend on wider
screens and below it on narrow screens. When both measures are shown, the list
ranks net sales. The list uses the chart's selected dates, buyer sector, and
interval, including matched months in yearly year-over-year comparisons.
On phones, **Filters** opens the financial scope, date, and chart controls. The
current financial scope and dates stay visible when the controls are closed.
**Explore sales, forecasts and planning** opens the four supporting analytics.
**Print planning brief** loads the preparedness, readiness, and stock-value
sources when opened.

Sales Analysis opens on **Sales trend** with the latest matched comparison beside
the recorded trend. **Growth & margin** shows comparable year-over-year changes
and the largest recorded-cost margin drops. Its sales and order breakdowns show
the main figures alongside their periods, with the receipt explanation and full
tables available in Details. **Seasonality** pairs recorded sales
with the historical fit and its monthly effects. **Investigate changes** leads with three matched-period KPI cards (net sales change, selected period, and same period last year), followed by a single contribution card with inline **Buyer group / Area / Product / Month** tabs, zero-centered proportional bars, click-to-inspect drill-down, **View sales records**, and **Export evidence**. Exact centavos, margin basis, verification cues, notes, and technical lineage stay collapsed inside **Source details, audit notes & limitations**, and secondary studies sit under **Additional studies & breakdowns**. **Territory baseline** supports year to date, a single month, a
month range, and full history. Single-month bars compare that month across the
chosen years. Sales-change cards above the monthly chart use only months with
records across the selected areas in both years. Monthly tables and exports
use the selected period. **Regional sales** uses the latest comparable periods
supplied by the gateway for each region, with recorded net sales, leading
products where available, and source details. **Company sales over time**
shows recorded monthly bars and identifies unavailable months beside the chart.
The fitted historical trend and exact values remain in Details.
**Disease & weather** opens with dengue and rainfall coverage for the
fixed Quezon pilot. Its takeaway counts calendar months with reported dengue
and the selected rainfall series. It explains the sales overlap or availability
once. The highest reported dengue month is shown alongside its same-month
rainfall when available. The two plots use separate units and leave missing
months blank. The rainfall control switches between PAGASA Tayabas, PAGASA
Alabat and the NASA POWER gridded estimate. Recorded sales have a separate
trend when available. Exact monthly values includes the selected rainfall
source's highest monthly value, when available. The exact table and CSV keep
every source for the selected study period. Reload sources sits under Sources,
coverage & limitations, and the page offers a retry on source failure. Use the
history for seasonal planning under decision 017.
Product quantities are outside this workspace.

Products names the leading seller for the selected scope. **Search products and
exact sales** opens the existing paged table. Ingredient sales and ingredient
planning research each load on demand. Family and sales-pattern analyses sit
under their own disclosure.

## Area and Products reading order — 20 November 2026

Areas shows recorded itemized net sales by delivery province with the source
mapping version. The rain and disease card uses separate observation months,
shows missing rainfall comparisons explicitly, and supports seasonal
preparedness under decision 017.

On Products, the two rankings distinguish recorded product names and candidate
active ingredients. At phone widths both use ranked lists with readable names.
Ingredient sales show the recorded years and excluded share. Exact signed pesos
are in Details. Products by area and the product catalog load when opened.

## Routine sales outlook — 20 November 2026

Forecast's lead card shows the dated candidate estimate and the latest recorded
itemized sales month. It marks elapsed targets with unavailable sales. Past
sales-weighted error (WAPE) shows the dates and count of scored recorded months.
The chart and Details identify the estimate and recorded sales separately.

The large-order rate describes historical frequency. The government large-order
range shows its own target and cutoff. The card leaves incompatible feeds
unavailable when source identity or the range's target differs from the sales
history. A failed feed leaves the compatible figures visible.

## Evidence beside dashboard results — 17 November 2026

The dashboard guides label the evidence users need for each result. Overview
shows the latest recorded month in the selection and lists matched and excluded
months in the growth card. Sales Diagnostics shows the paired net-sales basis
beside supported gross profit. Area Prioritization shows record coverage and
confirmed signed sales coverage beside the unallocated total. Products keeps
recorded quantity and catalog packaging separate from verified billed units.

Forecast shows the selected origin, window, and retrospective error. Its
Overview preview reports the dates displayed and opens the full Forecast
workspace. Planning labels sales-backed stock estimates in pesos and keeps
entered quantities in the scenario task. Weather Validation links to the
seasonal preparedness panel under decision 017. External Research retains
its reviewed-join and issue-time evidence gates.

Data Source distinguishes date coverage, technical reconciliation, completeness,
and financial publication. The Sales Data ledger labels financial adjustments
and preserves eligibility. Its downloaded CSV preview reads local files in
the browser and has a 10 MiB cap. The paginated ledger and native export remain
available through their existing gateway contracts. Sales intake still runs
through the controlled Databricks pipeline.

## Current explanation and production QA — 5 November 2026

The [model and four-layer guide](MODEL_EXPLAINER.md) connects the descriptive,
diagnostic, predictive and prescriptive decision questions to the proposed
objectives, supported findings, model results and remaining owners. The
[evidence matrix](ANALYTICS_EVIDENCE_MATRIX.md) retains exact criterion-level
traceability. Main manuscript revision and actual client review remain deferred.

The [current local production QA](../outputs/current_integration_20261105/README.md)
records a repaired optimized CSV-helper binding and passing native output,
source recovery, model-readout, keyboard and responsive cases. Its 40 cases
comprise 20 authenticated live and 20 isolated/pure checks, with separate
gateway/numerical verification. This guide update inherits that dated execution;
it does not rerun the application or change analytical calculations.

## Current authenticated verification — 2 November 2026

[Current local live evidence](../outputs/live_dashboard_acceptance_20261102/README.md)
now checks the nine pages, native outputs, source-recovery and responsive/keyboard
contracts against configured Gold. Readout `dd` elements retain native
definition-list semantics with `aria-live=polite`; forecast headings use the
primary text color for contrast. These repairs do not change calculations or
source/model/publication contracts. Actual human/full-release acceptance remains
separate from the named local passes.

Implemented 2 November 2026. A compact companion appears on the nine dashboard
pages: Overview, Sales Diagnostic, Product Prioritization, Area Prioritization,
Forecast Modeling, Prescriptive Planning, Data Source, View Sales Data and
Weather API Validation.

The companion explains the decision question and evidence type, mirrors current
visible source-backed readouts, links to relevant sections, and provides access
to existing outputs. Analytical calculations, source readers, model selection,
filters and approval contracts retain their existing implementation.

## Presentation and downloads

The top bar uses the same page name as the sidebar. Product Sales and Sales
Analysis show active scope and controls in their content toolbars. The shared
source strip shows sales approval. Each page's Help disclosure combines the page guide,
interpretation and key terms; evidence tags and the Limit line stay visible while
Help is closed. The separate Exports and links menu retains native outputs.

Inventory Planning leads with **Next quarter at a glance**, showing delivery
workload, routine sales value, and the historical seasonal risk window. Open
the supporting disclosures for the monthly workload estimate and the separate
government-order scenario. **What to stock** shows the current draft stock target
at sales value and its selected lead time, the top three families from the
historical watchlist, and second-year sales rates by early sales activity.
**Large-order history** shows recorded order count, value, dates, and the three
leading product labels by large-order value. The stock, watchlist, and seasonal
shortcuts open their task tabs.

**Stock review** opens by default with the draft sales-value estimate,
supplier delivery-time assumption, and selectable past-coverage explanations.
The largest product families appear below the estimate. **Medicine watchlist**
shows the searchable September 2026 replay and the two rules’ results over the
full test period. **Seasonal plan** compares extra-stock options for the selected
calendar month. Its area selector controls outbreak and weather context. The
extra-stock values use company-wide routine sales.

**Growth scenario** (removed 29 November 2026, [decision 041](DECISIONS.md#041-growth-scenario-removed-supersedes-037)) took a planner-entered growth percentage and buyer segments
and compares the projected workload and sales value under that assumption with
the existing baseline. It also shows the readiness reserve proxy, how the
receipt ranges overlap and the cost of preparing too much or too little. Staged
stock shows the cost and remaining gap. The panel labels recent sales and receipt
coverage as context. The CSV includes accepted inputs, calculation values,
assumptions, source release and calculation time. Editing inputs or a source
failure clears results and disables export.
[Decision 037](DECISIONS.md#037-growth-scenario-supports-so4-what-if-planning)

**Build a scenario** opens inside Seasonal plan and retains entered assumptions,
allocation results, and the seasonal-buffer handoff. Editing inputs invalidates
the result and acknowledgement. Arrow keys and Home/End operate the task tabs.
Page shortcuts open the appropriate task and disclosure before focusing the
target. Stock, seasonal, and allocation exports retain their separate scopes.

Scenario examples open from one disclosure. Weighted scores/weights appear only
in weighted mode; per-product unit labels appear when a shared cap is entered
(including zero). Values are retained when those controls are hidden. Empty
result tiles stay hidden until a scenario is calculated. Required scenario inputs,
candidate labels and the reviewed-assumptions acknowledgement remain intact.

Overview opens with the recorded sales trend. The four analytics cards sit
inside **Explore sales, forecasts and planning** and link to their next
actions. Buyer sector change and additional sales patterns are available on
demand.

Sales Forecasts opens on **Outlook → Quarterly outlook**. Recorded sales and the
unpublished peso planning range share a scale with a marked cutoff. Order activity
shows the monthly and quarterly routine delivery-receipt ranges and historical errors
in the same view. **Monthly estimates** uses the six-month reference for benchmark-based
estimates and shows the selected buyer, product, measure and window. The first
three requested months lead the view. Recorded values and unpublished
estimates have separate line styles, and missing months stay blank. Historical
error sits beside the chart with the test period, scored month count and a
matched-month example when available. Exact observations and estimates are
available in a disclosure. **Routine & large orders** displays the sales mix and the dated
Government large-order range, with recorded orders and readiness notes on demand.
The reserve backtest is available in Research through the model register.

**Past accuracy** shows errors for the monthly reference and retains the benchmark
comparison table. The separate day-20 test windows and replay keep their own scope. The monthly replay has its
own source-bearing CSV. **Research** opens the searchable, paginated model register
and its selected-method details. Fixed-scope studies retain their own controls.
Switching retains loaded results and selections. Arrow keys and Home/End operate
the main tabs. Export-menu shortcuts open the appropriate view before focusing the
target. The forecast evaluation CSV retains the full selected evidence in Outlook
and Past accuracy.
Area rainfall evidence is also closed initially
and retains its proxy label. Planning keeps stock-policy totals, candidate status
and the lead-time assumption visible in Stock review; family rows
open on demand in pages of ten.
Its CSV covers every returned family, independently of the visible page. Changing
lead time clears old policy values and disables export until the new result is
ready; reloading Area clears old rainfall rows while that source refreshes.
Historical forecast research opens one study at a time. Products leads with
the ranking and searchable table, followed by disclosures for commercial
review, concentration and retrospective ABC research. The export menu keeps links and native
downloads available from those sections. It also holds "Investigate recorded sales
for selected dates" on Overview, Products and Area.

A finding inside a closed section is not treated as displayed, so it is left out
of the header readout and the displayed-summary download. Its export stays
available. Forecast findings appear once in their selected task; collapsed method
notes are also excluded from its displayed summary. The Products table shows ten
rows per page; its export still covers
the full selected cohort.

| Page | Readout and output meaning |
|---|---|
| Overview | "Sales so far" and "Biggest change" readouts and trend output; forecast and planning retain their separate scopes. |
| Sales Diagnostic | Selected one of seven analytical outputs; current visible contribution/territory/movement/quantity/STL/external readout where available. Hidden panels do not supply its current finding. |
| Product | "Top sellers" and "Check next" readouts; source-row export and separate ABC model-evaluation outputs. |
| Area | "Top areas" and "Sales without an area" readouts; source-bound area-review export. |
| Forecast | Outlook, retrospective accuracy or independently scoped research; current displayed finding only, with complete native evaluation and separate company/regional/unit-research downloads. |
| Planning | Entered scenario result and scope; solved-plan, draft-input and dated-review outputs retain different meanings. |
| Data Source | Serving source versus intake/review candidate; templates and review reports do not approve publication. |
| View Sales Data | Matching-record status and financial reconciliation; native financial export covers all matching ledger pages. |
| Weather | Provider-observation status and coverage. A displayed summary is available; no new weather-observation CSV is claimed. |

Every page can download a JSON snapshot of its current displayed readouts when
source evidence and a visible readout are available. The filename identifies it
as a displayed summary. It includes the tab, capture time in Asia/Manila, scope
note, evidence type, interpretation and provenance notice. Source identity is
explicitly null because the text snapshot cannot reconstruct each underlying
panel's source/run/assumption identity; use the native source-specific export
for the complete values and provenance. Exporting the snapshot grants no approval.

Native output shortcuts query the current control at click time and honor its
disabled, hidden and aria-disabled state. A hidden Sales sub-panel must be opened
and its evidence loaded before its output shortcut becomes available.

## State and runtime contracts

- Waiting/unavailable source state clears the companion's values and disables
  its actions. Existing root failure behavior still removes all analytical UI.
- Current text is mirrored using textContent, preserving zero, missingness,
  signed amounts and unavailable messages without recalculation or HTML injection.
- Source, output, panel and control changes refresh the companion. A later click
  rechecks the current native control rather than retaining an old result.
- Fixed research scopes and explicitly entered planning assumptions are labelled
  separately from ordinary Analysis filters.
- Installation is idempotent. Disposal removes companions, observer, event
  listeners, pending animation frame and its style element.
- New actions use DOM listeners. No inline handler/global bridge was added, and
  sidebar pseudo-elements were not changed.

## Implementation and verification

[analytics-output-hub.ts](../frontend/services/api/analytics-output-hub.ts) owns
the presentation definitions and lifecycle. The [dashboard hook](../frontend/hooks/use-dashboard-runtime.ts)
installs it after the existing panels. The Product creator supplies the stable
productPriorityExport ID to its existing source-backed export control.

[Focused browser coverage](../frontend/e2e/analytics-output-hub.spec.ts) checks
the nine assembled pages, missing/zero text, visible-panel changes, native export
states and current run, actual summary downloads, injection safety, reinstall/
disposal and 1440/824/390-pixel layouts. These are isolated browser fixtures,
including actual base/runtime page markup and application global typography;
they do not establish a signed-in live Databricks or complete-release pass.

The [turn evidence packet](../outputs/tab_analytics_and_paper_20261102/README.md)
records the actual checks and remaining limits.

## Paper companion

The [Chapter 1–5 objective-change guide](chapters/MedShield_Objective_Change_Chapter_1_to_5_Guide_20261102.md)
supplies location-specific proposed changes and replacement text. It preserves
the original manuscript/objective register and distinguishes the current local
PDF pagination from older uploaded versions. A final manuscript must use actual
source-bound screenshots and results; isolated fixture images are not study results.
