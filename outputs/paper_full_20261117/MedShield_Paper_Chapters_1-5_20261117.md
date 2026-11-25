# MedShield: A Decision-Support System for Pharmaceutical Distribution and Inventory Planning

**Complete Chapters 1–5 reading copy, 17 November 2026.** Assembled by `outputs/paper_full_20261117/build_full.py` from
the parts listed in that script. The adviser approved the revised SO1–SO5 on 23 November 2026 (decision 034).
Items marked **[VERIFY]** need checking against the original
manuscript or a source before submission. Format in the institutional Word/PDF template before submission.

---

# Chapter 1 — Introduction

## 1.1 Company Background
Retain the verified company description from the original Chapter 1.1 (CapstonePaper_1.pdf pp. 8–9). Add no measured wastage, savings, stockout or clinical-outcome figure. Industry statistics keep their original attribution **[VERIFY]**.

## 1.2 Project Context
MedShield maintains historical sales records that can support review of financial performance, product contribution and recorded delivery-area activity. Their usefulness depends on coverage, financial eligibility, identity and level of detail. Missing months, mixed source labels and the absence of inventory records limit what can be inferred about comparable medicine demand and stock conditions. The study therefore develops and evaluates a decision-support dashboard that organizes supported recorded-sales findings, compares forecasting methods on documented historical series, and examines procurement planning scenarios under explicit assumptions. Outputs support commercial and planning review and keep the evidence and limits needed to interpret them.

## 1.3 Purpose and Objectives

### 1.3.1 General Objective
To develop and evaluate a decision-support dashboard for MedShield that integrates recorded-sales diagnostics, product and delivery-area prioritization, historical forecast-performance evaluation, and explicitly assumed procurement planning scenarios to support evidence-based sales and inventory-planning review.

### 1.3.2 Specific Objectives (proposed)
1. **SO1.** To analyze MedShield's recorded sales performance from 2017 to September 2026 using financial summaries, matched-period year-over-year comparisons, and STL decomposition where sufficient historical data are available, to identify sales trends, seasonal patterns, and differences across supported delivery areas through the Sales Diagnostic module.
2. **SO2.** To identify products and delivery areas that warrant commercial review using recorded sales, revenue contribution, matched-period growth, Pareto analysis, and descriptive ABC classification, supported by a comparative evaluation of baseline and XGBoost ABC classifiers through the Product and Area Prioritization modules.
3. **SO3.** To evaluate the forecasting performance of baseline and selected statistical and machine-learning models on supported sales series and a documented product-unit pilot using time-ordered historical evaluation, error metrics, and external variables where valid data are available; to use disease and weather data to inform seasonal preparedness; and to present the results and limitations through the Forecast Modeling and Prescriptive Planning modules.
4. **SO4.** To develop and evaluate procurement planning scenarios using explicitly entered inventory, demand, cost, lead-time, and expiry assumptions through EOQ, ROP, weighted integer-pack allocation, and dated supply-feasibility checks, to compare budget use, demand coverage, and potential expiry exposure through the Prescriptive Planning module.
5. **SO5.** To integrate sales diagnostics, product prioritization, area prioritization, forecast evaluation, and prescriptive planning into a decision-support dashboard that provides filters, source provenance, data-availability notices, exportable results, and evidence-based review recommendations to support MedShield's sales and inventory planning.

**Table 1.1. Change from the original objectives.**

| | Original commitment | Proposed objective | Why it changed |
|---|---|---|---|
| SO1 | 2021–2025 regional baseline | 2017–Sept 2026 recorded sales, supported delivery areas | Longer history is available; area labels are what the source supports |
| SO2 | Territories/accounts, predictive XGBoost ABC | Products and areas for review; descriptive ABC plus baseline-vs-XGBoost evaluation | No stable account IDs; classifier is evaluated, not assumed superior |
| SO3 | Demand forecast from Dec 2026 with Prophet + DII/RSI | Time-ordered model evaluation; disease and weather data inform seasonal preparedness rather than drive forecasts | Prospective accuracy cannot be measured yet; disease/weather links were tested and not supported (decision 017) |
| SO4 | Reduce expiry wastage ≤5% | Entered-assumption EOQ/ROP, integer-pack and dated-feasibility scenarios | No physical stock, batch or expiry records exist |
| SO5 | CSV workflow, Signal-2 alerts, collaborative filtering | Filters, provenance, availability notices, exports, review recommendations | Alerts and recommender are not implemented as verified outputs |

## 1.4 Scope and Limitations

### 1.4.1 Scope
The study uses MedShield recorded sales from January 2017 through September 2026. The current original-itemized candidate retains 40,171 records; 39,286 support eligible net sales totaling ₱638,015,351.53. These controls describe the assessed source population, not certified complete company revenue. The calendar holds 107 observed company months across 117 study-month slots; missing months stay unavailable and 2026 is a partial year. Gross margin is reported before operating expenses.

CALABARZON, MIMAROPA and Bicol remain the intended regional context. Delivery-area comparison uses the nine confirmed delivery labels (19,455 retained records; ₱115,614,895.77 eligible signed net). Government, Hospital and Admin remain separate nongeographic categories. Regional totals are an optional rollup of supported areas, not complete regional activity.

### 1.4.2 Limitations
- Sales files do not establish stock, batch/expiry balances, supplier lead times or ordering/holding costs. Planning outputs are therefore scenarios.
- Recorded quantity is not a universally comparable medicine unit; the BUPIRIGHT HOSPITAL ampoule pilot keeps its own unit boundary.
- No stable client-account identity exists. Customer-concentration claims are not made.
- 2026 is partial. 3,343 itemized records remain unreviewed at source and 77 physical lines are withheld pending review ([source triage](../../outputs/source_review_20261106/README.md)).
- Real DOH/PAGASA variables are used only where source, geography and timing support the specific comparison.
- Technical verification does not equal adviser, client or business acceptance.

## 1.5 Conceptual Framework
Controlled source assessment and provenance feed five analytical modules. Sales diagnostics and prioritization use eligible recorded financial data and supported mappings. Forecast Modeling uses saved, source-bound historical evaluations. Prescriptive Planning uses entered assumptions and disclosed constraints. All modules feed human review through charts, tables, availability notices and exports. A required source failure produces an explicit unavailable state, never a substitute dataset.

*Figure 1.1. Evidence flow for the MedShield DSS.* Redraw to show source/coverage gates and to mark outputs as observed, derived, forecast, assumed, simulated or unavailable. Remove the old disease/typhoon → demand multiplier → procurement arrows.

## 1.6 Timeline
Keep the dated Capstone 1 and Capstone 2 activities. Separate completed work from proposed closeout and remove any implied acceptance without a record.

---

# Chapter 2 — Review of Related Literature, Studies, Systems and Technologies

## 2.1 Related literature and studies
Retain the pharmaceutical-industry, wastage and digital-transformation sections. Another organization's wastage or accuracy figure is context, not MedShield's baseline.

## 2.2 Models and technologies
| Topic | Treatment under the proposed objectives |
|---|---|
| Fact-constellation modelling (2.2.1) | Retain; map to the Databricks Bronze/Silver/Gold design |
| Pareto, ABC, rule-based encoding (2.2.5–2.2.7) | Retain. Separate a descriptive class (assigned from current-period contribution) from predicting a later class |
| ARIMA/SARIMA/SARIMAX, Holt-Winters, Prophet, comparative review (2.2.8) | Retain as competing candidates. Rewrite the claim that Prophet is the only acceptable model |
| XGBoost (2.2.9) | Retain as a candidate classifier/regressor evaluated against baselines |
| DII/RSI and disease/weather integration (2.2.4) | Retain as a conditional extension; add availability, revision and join-validity issues |
| EOQ, ROP, safety stock, allocation (2.2.10–2.2.12) | Retain the theory. Distinguish formula review, integer-pack allocation and dated feasibility from measured savings |
| Collaborative filtering and official alerts (2.2.13–2.2.14) | Shorten and move to future work; no longer mandatory delivered mechanisms |
| Evaluation metrics (2.2.15) | Add class-sensitive metrics, calendar lead, common-cohort comparison, bias and zero-denominator policy |
| CRISP-DM/SEMMA, DSS (2.3–2.4) | Retain as the organizing process; describe steps actually applied |

## 2.3 Climate, disease and pharmaceutical demand

### 2.3.1 Climate and disease in the Philippines

Climate is an established driver of several infectious diseases in the Philippines. A scoping review of 69 Philippine
climate-health studies published from 2018 to 2023 found that dengue, the most studied disease, was associated with
rainfall, humidity and temperature, that leptospirosis increased with heavy rainfall and flooding, and that diarrhoea
and other enteric infections rose with high temperatures, especially among children under five (De Guzman et al.,
2025). The same review reported links between heat and non-communicable conditions, including cardiovascular disease,
chronic kidney disease and hypertension.

For dengue, the evidence is strongest for temperature. Using weekly provincial dengue cases from 2010 to 2019, Seposo
et al. (2024) attributed 72.1% of reported cases to temperature, with the largest attributable share in epidemiological
weeks 15 to 24, the warm-dry season. A causal analysis across 16 Philippine climatic regions confirmed that temperature
consistently increased dengue incidence, but found that rainfall's effect depended on the local dry-season pattern: it
reduced incidence where dry-season length varied little and increased it where it varied greatly (Cawiding et al.,
2025). Climate effects on disease are therefore real but regional and lagged, not uniform.

The lag between rainfall and disease is short and has been measured in Philippine data. In Manila, hospital admissions
for leptospirosis peaked two weeks after rainfall, with relative risk rising from 1.53 for moderate to 13.77 for torrential
weekly rainfall; adjusting for floods weakened the association, placing flooding on the causal pathway (Matsushita et al.,
2018). Also in Manila, the annual peaks of rainfall, humidity and temperature were followed by the peaks of
laboratory-confirmed dengue and leptospirosis, which the authors proposed as a basis for epidemic prediction (Sumi et al.,
2016). Using DOH weekly dengue cases in Davao from 2011 to 2015, Iguchi et al. (2018) found cumulative dengue risk rose
with rainfall (relative risk 1.67 at 32 mm) and dew point, and recommended these thresholds for an early-warning system.
At provincial scale, long-term average rainfall was the most important predictor of dengue incidence in a nationwide
remote-sensing model for 2016 to 2020 (Buebos-Esteve et al., 2024).

Rainfall and flooding drive water- and rodent-borne diseases. In a 2022–2023 Philippine case study, dengue,
leptospirosis and typhoid cases were significantly higher during monsoon weeks than outside them (Tan et al., 2025).
Leptospirosis cases rose 43.4% from January to July 2025 compared with the same period in 2024, with outbreaks
consistently following intense rainfall and flooding (Interior et al., 2025).

### 2.3.2 Disease and medicine use

If disease drives demand, medicine sales should follow disease activity. Over-the-counter drug sales have been shown to
anticipate influenza-like illness and respiratory hospitalisation surges across 510 Brazilian regions from 2022 to 2025
(Oliveira et al., 2026). Within hospitals, climate also affects prescribing: in a southern Thai tertiary hospital,
7,696 antibiotic prescriptions from 2021 to 2023 responded to weather differently by class: beta-lactam use rose within
about two biweeks of warming and with heavier rainfall, while tetracycline and macrolide use rose after sudden
temperature drops (Pannoi et al., 2026). The study covers a single hospital and reports little seasonality for
tetracyclines. In retail pharmacy data, sales grouped by ATC therapeutic class show clear seasonal patterns
(Fourkiotis & Tsadiras, 2024).

### 2.3.3 Forecasting and classifying pharmaceutical demand

Machine learning can improve pharmaceutical demand forecasts, but its advantage over simple methods is often small.
Fourkiotis and Tsadiras (2024) found XGBoost performed best on about 600,000 single-pharmacy sales records grouped by ATC
class. In a Beijing tertiary hospital, a LightGBM-Tweedie model outperformed a naive last-week forecast by only 2.2
percentage points of weighted MAPE for smooth-demand drugs and 0.9 points for erratic-demand drugs on 2024 test data (Liu
et al., 2026). Simple benchmarks therefore remain essential reference points.

For inventory classification, combining value (ABC) with demand variability (XYZ) remains effective in hospital
settings. In a public tertiary cancer hospital in northern India, an ABC–XYZ intervention covering 286 medicines reduced
average monthly stock-outs by 88.5% (p < 0.001) during a six-month 2024 pilot, while a 76.5% reduction in wastage cost
was not statistically significant (Singh et al., 2026).

### 2.3.4 Public procurement of medicines in the Philippines

The Philippine government is a large and growing buyer of medicines. Direct public procurement more than doubled from
PhP 7.8 billion in 2014 to PhP 20.1 billion in 2019; among almost 50,000 procurement records in 2019, about a third of
posted opportunities lacked descriptions sufficient for purchase, and mandated price caps were associated with longer
posting periods and more failed procurements (Abrigo et al., 2021). Institutional demand is thus shaped by procurement
rules, budgets and tender timing, not only by patient need.

### 2.3.5 Disease burden and the Philippine medicine market

Both chronic and infectious diseases shape medicine demand in the Philippines. Of 694,821 registered deaths in 2023, ischaemic heart diseases caused
18.6%, neoplasms 10.7% and cerebrovascular diseases 10.0%, while pneumonia, an infectious disease,
ranked fourth at 6.3% (Philippine Statistics Authority [PSA], 2025). Households carry much of the cost: out-of-pocket
payments were 44.4% of current health expenditure in 2023 (PSA, 2024), and about half of household health spending
goes to medicines (Reyes & Tabuga, 2020).

The national market is mainly a retail market. Of PhP 173.1 billion in pharmaceutical sales in 2016, 87.2% went through
retail outlets such as drugstores and only 12.8% through hospitals (Reyes & Tabuga, 2020). Prescription ("ethical")
products account for about 70% of market value, with over-the-counter products making up the rest (Magno, 2022). Policy
has aimed at affordability: the Generics Act of 1988 required generic names in prescribing and dispensing, the
Universally Accessible Cheaper and Quality Medicines Act of 2008 allowed price regulation, and the CREATE Act of 2021
exempted prescription medicines from value-added tax: those for diabetes, high cholesterol and hypertension from
January 2020, and those for cancer, mental illness, tuberculosis and kidney diseases from January 2021 (Section 12).

The institutional channel works differently. Government hospitals largely buy branded generics (78%), and multinational
firms supplied 79% of government-procured medicines in 2016 (Magno, 2022). Public buyers purchase through competitive
bidding under the Government Procurement Reform Act of 2003, replaced in 2024 by the New Government Procurement Act.
Some demand is created by programmes rather than by current illness: the Anti-Rabies Act of 2007 makes the Department of
Health responsible for keeping rabies vaccine available in animal bite treatment centres, and in Albay Province attendance at animal bite treatment centres "reflected availability
of PEP and proximity to ABTCs rather than rabies incidence" (Rysava et al., 2022).

Seasons provide the expected timing of infectious disease. PAGASA (n.d.) describes a rainy season from June to November
and a dry season from December to May, divided into a cool dry season (December to February) and a hot dry season
(March to May). The disease studies in Section 2.5.1 place dengue, leptospirosis and typhoid peaks in the rainy season.

### 2.3.6 Basis for classifying products

Products can be grouped by what they treat using the WHO Anatomical Therapeutic Chemical (ATC) classification, which
has five levels from the anatomical main group (14 groups) down to the chemical substance (WHO Collaborating Centre for
Drug Statistics Methodology, n.d.). This study maps product families to therapeutic categories aligned with ATC groups
(for example J01 antibacterials, J07 vaccines, B01 antithrombotics) and classifies them by value and demand variability
with ABC–XYZ (Singh et al., 2026). A common design assumption follows from Sections 2.5.1 to 2.5.5: chronic-disease
medicines should sell steadily all year, while infection medicines should surge with the rainy season. Table 2.x states
these expectations so that Chapter 4 can test them against MedShield's records.

**Table 2.x. What the literature leads one to expect, and what Chapter 4 tests**

| Expectation from the literature | Source | Tested in |
|---|---|---|
| Most medicine sales go through drugstores (87.2%); prescription products are about 70% of value | Reyes & Tabuga (2020); Magno (2022) | 4.2, 4.6.1: MedShield's buyer and category mix |
| Chronic-disease medicines form a large, steady base | PSA (2025) | 4.6.1: share of chronic-disease categories |
| Infection medicines rise in the rainy season, June to November | PAGASA (n.d.); Tan et al. (2025) | 4.6.1: seasonality of each category |
| Disease activity moves medicine sales within weeks | Oliveira et al. (2026) | 4.6.1: disease cases against category sales |
| Steady, high-value items suit automatic reordering | Singh et al. (2026) | 4.5: family ABC–XYZ |

## 2.4 Synthesis and research gap
The reviewed studies motivate analytical methods that may support pharmaceutical distribution decisions, but performance depends on target, source quality, temporal design and operating context. For MedShield, the central need is to connect recorded-sales evidence, comparative model results and planning assumptions in one traceable decision-support workflow. Historical financial observations, verified physical units and operational inventory facts are different evidence and need different interpretation.

The study therefore uses transparent descriptive methods and baselines, evaluates selected statistical and machine-learning candidates on supported time-ordered series, and compares entered planning scenarios under disclosed constraints. Disease/weather literature informs a conditional extension where geography and issue-time data are valid. Literature on alerts and recommenders stays relevant to future development but does not show they are implemented or effective here. The contribution is the evaluated integration, reproducible local findings and explicit availability boundaries, not a presumption that a particular model beats its baseline.

### 2.4.1 Additions from the recent literature
The literature supports a chain from climate to disease to medicine demand: climate drives dengue, leptospirosis,
typhoid and enteric disease in the Philippines (Cawiding et al., 2025; De Guzman et al., 2025; Seposo et al., 2024; Tan
et al., 2025), and disease activity moves medicine use in retail and hospital settings (Oliveira et al., 2026; Pannoi et
al., 2026). This justifies collecting DOH disease and PAGASA/NASA POWER weather data and testing whether they explain
sales.

Two gaps remain. First, the disease-to-demand evidence comes from retail pharmacy sales or single-hospital dispensing,
where purchases follow patients closely, and the Philippine market itself is 87.2% retail (Reyes & Tabuga, 2020). No
study found for 2021–2026 examines whether the link holds for a distributor in the smaller institutional channel,
selling mainly to government offices and hospitals, whose purchases follow procurement rules and programmes (Abrigo et
al., 2021; Magno, 2022; Rysava et al., 2022).
Second, published accuracy gains of machine learning over simple benchmarks are often small (Liu et al., 2026), so a
distributor with limited history needs evaluation designs that compare every model against a simple reference. This
study addresses both gaps: it tests the climate–disease–demand link at brand, family and therapeutic-category level for
an institutional distributor, and it evaluates every forecasting model against a simple benchmark under pre-registered
rules.

---

# Chapter 3 — Methodology

## 3.1 Research design
Applied, retrospective evaluation research building a decision-support system, organized by CRISP-DM. Five objectives map to the four analytics layers: descriptive and diagnostic (SO1–SO2), predictive (SO2–SO3), prescriptive (SO4), integrated delivery (SO5).

## 3.2 Data sources and preparation
The analysis uses a version-bound original-itemized sales candidate. Source identity, row dispositions, financial eligibility and coverage carry through the pipeline. Months without supported observations are not imputed as zero. Area comparisons keep their observed month sets and mapping coverage. Contract summaries are a separate financial scope and supply no product or unit detail. External DOH, PAGASA and NASA POWER data are separate Databricks candidates; NASA POWER is a provider-derived proxy, not official PAGASA data.

## 3.3 Architecture
Next.js frontend → Express/TypeScript gateway → Databricks Gold (analytical system of record). Supabase provides authentication, roles and audit only. Python jobs run offline; dashboard requests never train models or start Python services. A Databricks or Gold failure returns an explicit error and an unavailable state.

## 3.4 Methods by objective

**SO1 — Sales diagnostics.** Eligible financial summaries; matched-period year-over-year; signed contribution bridge; gross-margin percentages computed only on matching numerator/denominator eligibility. STL is a retrospective diagnostic on a sufficiently long contiguous observed segment: period 12, seasonal window 13, robust fitting, no imputation, 36-month minimum. Component reconstruction, fitted window and trend/seasonal strength are reported.

**SO2 — Prioritization.** Pareto and descriptive ABC from cumulative positive contribution: below 80% is A, below 95% is B, otherwise C; the crossing label stays in its starting class; nonpositive contributions stay unclassified. The predictive ABC experiment compares majority and prior-year ABC baselines with frozen XGBoost recipes using prior-year features, training-only preprocessing and an exact-label-disjoint split. A separately declared fixed-recipe retrospective comparison on 2025 and partial-2026 labels involves no tuning or reselection.

**SO3 — Forecast evaluation.** For each case define target unit, source population, training cutoff, origin, target month and actual calendar lead. Compare transparent baselines and selected statistical/ML recipes on identical targets. Report MAE, RMSE, WAPE, signed bias and origin-local MASE where valid, with denominator rules, sample counts and failed-fit reasons. A descriptive on-target rate (share within ±15% of actual) is a reporting band, not a client tolerance. Repeatedly inspected windows are labelled retrospective. PHP and ampoule-count results are never pooled. Real external variables enter only after a source/geography/as-of validity check.

**SO4 — Planning scenarios.** Entered inventory, demand, cost, lead-time and expiry assumptions. Classical EOQ/ROP; shared-budget weighted integer-pack allocation under exact whole-pack and cent constraints; dated FEFO feasibility with a one-slot-per-product, 0–20-pack domain. Optimality is claimed only within the declared domain and completed proof. Baseline and candidate share assumptions and are compared on budget use, demand coverage, unmet quantity and modeled expiry exposure.

**SO5 — Integration.** Checks of source/API/chart/table/export consistency, filters, partial-period behavior, provenance and availability notices, error and stale states, access, and responsive/keyboard behavior.

## 3.5 Evaluation matrix (replaces Table 3.5)
| Output | Evaluation | Qualification |
|---|---|---|
| Financial/YoY | Exact eligible totals, comparable periods, signed conservation | Scope, units, eligibility, partial year visible |
| STL | Eligibility, reconstruction, fit interval, strength | Retrospective; unavailable if history is short |
| Pareto/descriptive ABC | Full-population cumulative totals, thresholds, ties | Source-label identity retained |
| ABC classifiers | Confusion, support, macro-F1, per-class recall, A recall | Same target and cohort; actual partition |
| Forecast candidates | MAE/RMSE/WAPE/bias/MASE by lead on identical targets | Origin-safe preprocessing; failed models disclosed |
| External features | Valid cohort, then common-cohort ablation | Blocked cohort reported as blocked |
| EOQ/ROP, allocation | Units, exact feasible packs/spend, no-purchase baseline, proof or bound | Entered-input scenario; no savings claim |
| Dated feasibility | Stock-flow conservation, event order, unmet demand, expiry exposure | Assumed supply and demand; horizon and censoring disclosed |
| Dashboard | Source/API/chart/table/export agreement; error states | Technical checks separate from client acceptance |

Remove MAPE <15%, urgency MAPE <20%, 100% real mapping and wastage ≤5% as completion claims. If a threshold is kept, label its origin and whether it was met, and do not change a protocol after seeing results.

## 3.6 Ethics, security and governance
Databricks and Supabase server credentials stay in the gateway. Evidence gates apply: a passing check or `PASS_CANDIDATE` is not business approval, and candidate results never authorize procurement.

---

# Chapter 4. Results and Discussion

## 4.1 Data and evaluation design

The analysis uses MedShield's original itemized sales records from January 2017 to September 2026 (39,286 eligible
lines; ₱638,015,351.53 net), excluding contract summaries, which carry no product breakdown. Forecast experiments use the
contiguous window January 2020 to September 2026 (81 months). Accuracy is reported as the weighted absolute percentage
error (WAPE), the total absolute miss divided by total actual sales, together with normalized bias (negative values mean
under-forecasting).

Every confirmatory test was pre-registered: the method, parameters, evaluation months and pass rule were fixed and
hashed before any result was computed. The standard rule required a 90% block-bootstrap interval of the paired error
difference wholly below zero, absolute bias of 5% or less, and the improvement present in both halves of the evaluation
period. Because all months had been inspected by earlier studies, results are retrospective; the exploratory search in
Section 4.7 selected methods at each forecast date using only errors known at that date.

## 4.2 Sales structure (SO1)

Eight descriptive views were computed directly from the itemized records, January 2017 to September 2026 (2026 covers
January to September); each is a count or ratio with no estimation.

| View | Finding |
|---|---|
| Order size | The median delivery document rose from ₱3,150 (2017) to ₱15,260 (2026). Documents of ₱500,000 or more grew from 0% of sales (2017) to 49% (2025) and 60% (January–September 2026) |
| Buyer channel mix | Government and Hospital labels carry most sales since 2019, but the split swings, for example Government 69% in 2023 and 19% in 2024 |
| Category mix and margin | Medicine is 64–85% of sales each year; its recorded gross margin fell from 73.4% (2019) to 51.5% (2025) |
| Portfolio change | 23–55% of each year's sales comes from product families with no sales the year before |
| Concentration | Top-10 family share ranges from 22% (2023) to 42% (2026); every year is unconcentrated (HHI below 1,500) |
| Returns and adjustments | At most 2.2% of sales (2020), near zero since |
| Discounts | Fell from 1.7% of gross sales (2018) to 0.2% (2026) |
| Within-month timing | By day 20, the median month has delivered 59–74% of its sales, except 2025 (36%) |

The order-size shift is the descriptive counterpart of the forecasting result in Section 4.4: MedShield moved from many
small orders to fewer, larger institutional ones, which makes monthly totals harder to predict. Channel labels follow
source-workbook conventions that changed between years, and margin uses only rows whose cost and sales pass quality
checks, before operating expenses.

### 4.2.1 Why margin fell and where growth came from (diagnostic)

Two accounting breakdowns explain the changes above (`outputs/diagnostic_breakdowns_20261115/`). Both are exact
identities on recorded figures: the parts add up to the total change, and no model or estimate is involved.

**Margin.** Gross margin on margin-eligible rows fell from 70.7% (2019) to 49.4% (2025), a drop of 21.3 points. Each
change splits into a mix effect (selling different things) and a rate effect (lower margin on the same things):

| Breakdown by | Mix effect | Rate effect |
|---|---|---|
| Product category | −2.1 pts | −19.2 pts |
| Channel label | −3.4 pts | −17.9 pts |
| Product family | −17.1 pts | −4.2 pts |

At category level the fall looks like a rate drop. At family level, the finest grouping, it is mostly mix: high-margin
families shrank or stopped (SPEEDA 9.2% → 2.6% of eligible sales, EVAPROST 6.4% → 1.0%, EUROXONE 2.9% → 0.0%, LACTAMOX
3.2% → 0.1%), and newer families carry lower margins. A few same-family margins also fell sharply (SPEEDA 86% → 33%,
ZINACARE 92% → 48%), which points to price or cost changes the records cannot separate. Cost coverage limits this result:
65.9% of 2019 sales had usable cost data against 90.3% in 2025, so if the 2019 rows without cost had lower margins, the
true decline is smaller.

**Timing of the decline.** Splitting each consecutive pair of years by channel label shows the fall came in two steps
rather than gradually (`/api/sales/margin-drivers`; same exact identity). In 2023 margin fell 11.3 points (67.4% →
56.1%), almost all of it a rate effect (−15.0 pts): Government margin dropped from 75% to 55% while its share of
margin-eligible sales rose from 47% to 69%. Margin held at 56.6% in 2024. In 2025 it fell a further 7.2 points to 49.4%,
this time mostly mix (−6.7 pts): sales moved away from the Batangas and Quezon territories, whose margins stayed near
65–69% throughout, toward Government and Hospital. January–September 2026 is 50.1%. Read with the family breakdown, the
evidence points to institutional business (lower tender prices and a changing product range) rather than weaker selling
in the territories.

**Sales change.** Each year's change was split into large orders (documents of ₱500,000 or more) and routine sales from
continuing, new and lost families, comparing only months recorded in both years:

| Years (matched months) | Change | Large orders | Continuing | New families | Lost families |
|---|---|---|---|---|---|
| 2023→2024 (12) | −₱33.8M | −₱16.3M | −₱5.2M | +₱5.5M | −₱17.9M |
| 2024→2025 (12) | +₱60.1M | +₱36.7M | +₱7.3M | +₱21.1M | −₱5.1M |
| 2025→2026 (Jan–Sep) | +₱75.7M | +₱51.0M | +₱0.7M | +₱36.2M | −₱12.2M |

Recent growth came from large orders and new families. Continuing routine families grew by only ₱0.7M in
January–September 2026. Across 2019–2026, new families add ₱5–36M a year and lost families remove ₱5–18M.

Both breakdowns describe the same structural shift seen in Section 4.2 and confirmed by the forecast results in
Section 4.4: from steady sales of established, high-margin products to tender-driven institutional business. This
supports SO1 (explain what drives sales) and is the reason the system treats large orders as a readiness question rather
than a forecasting one.

### 4.2.2 Unusual months

Each recorded month was compared with the median of the 12 recorded months before it and flagged when it lay at least 3
robust standard deviations (1.4826 × MAD) away (`outputs/unusual_months_20261115/`; rule fixed before running). Each
flagged month's gap was split into large orders and routine sales by family. Of 101 scorable months, 16 were flagged in
total sales. One was a data gap: December 2017 holds only ₱3,900 against a usual ₱2.4M and should be treated as missing.
Of the 15 unusually high months, 11 were explained mainly by large orders, and 5 fell in 2025. In routine sales,
13 months were flagged. The spikes were usually driven by newly introduced products (for example pandemic supplies in
July–August 2021, and CUROXIM, MONOWEL, GENVAC B and EPOGEN in 2025). The two unusually low months, October and November
2024, were spread across many products, consistent with the 2024 losses in Section 4.2.1. The flags are retrospective
descriptions, not alerts.

### 4.2.3 Product survival

New product families (first sold 2020–2025, with no sales in any earlier recorded month) were followed from their first
month (`outputs/product_survival_20261115/`; rules fixed before running). Of the 1,526 families whose second year is
known, 23% still sold in year 2 and 16% in year 3. 53% sold in a single month only. As a group they kept 27% of their
first-year sales in year 2. The 2021 cohort kept only 8%, consistent with pandemic supplies that were not reordered.
A simple early signal separated lasting products: families that sold in at least 3 of their first 6 months survived to
year 2 at 52% against 19% for the rest, and the direction held in all five cohorts. Families introduced mainly through
large orders kept only 9% of their first-year value in year 2, against 49% for routine starts, although whether they
kept selling at all did not differ consistently. The 2023 cohort (626 families, about twice the usual) likely includes
label variants not merged by the candidate family mapping, which would make products look newer and shorter-lived.
Together with Sections 4.2.1 and 4.4.1, this shows that growth depends on a steady inflow of new products and large
orders rather than on a stable, growing product range.

### 4.2.4 Catalog, area mix and data limits

Three further descriptive views were built as candidate Databricks views on the same pinned records
(`outputs/descriptive_databricks_20261117/`; each reconciles to the itemized total of ₱638.0M for 2017–September 2026).
**Catalog:** the records hold 5,623 distinct product labels; 1,133 first appear in 2026, and about 580 carry a candidate
therapeutic category. One product often appears under several labels (for example `SPEEDA` and `SPEEDA 2.5IU/0.5ML`),
so label counts overstate the true range until the product master is approved. **Area mix:** in 2026 Government buying
is led by SPEEDA (22% of the area's sales) and SHARJVAX, and Hospital by SEROALBUMIN (15%); several of the largest
Hospital items carry low margins, such as CEFOXITIN at 25%. **Data limits:** the DOCTOR column added in the 2026 workbook
is blank on 3,324 of 3,338 eligible lines, so prescriber analysis is not possible; four of the filled cells hold product
names, suggesting column-shifted source rows. Monthly DOH cases in the territory and sales of the matching therapeutic
categories moved together only weakly in 2021–2025 (correlation −0.13 to 0.30, unadjusted), consistent with
Section 4.6.1. The dashboard presents these views summary first, with tables on request.

## 4.3 Baseline: simple averages are hard to beat

Across a tournament of fifteen methods (simple averages, seasonal naive, ETS, SARIMA, Ridge regression and gradient
boosting), no method met the pre-registered rule against the six-month mean (mean_6). Company-level WAPE ranged from
61.1% (ETS) to 85.2% (Ridge) on pooled 1-, 3- and 6-month forecasts. Machine-learning models had the highest error
(77–85%), consistent with the short series. On the wider rolling study (57 months, one month ahead), mean_6 scored 49.7%
WAPE with −10.8% bias. Accuracy is much higher in the CALABARZON regional series (24.9–31.7% WAPE), where sales are less
dominated by single large orders.

## 4.4 The source of error: large institutional orders

A decomposition of monthly variance showed that document size, not document count, explains 77% of the variation in
log monthly sales. The 231 delivery documents of ₱500,000 or more (2.6% of documents) carry 44.6% of net sales. Removing
them leaves a routine series with a coefficient of variation of 0.60 against 0.84 for the total, and a one-month-ahead
WAPE of 36.7–38.4% against 49.7%. Large orders on their own were not predictable (68–89% WAPE across all methods), and
rebuilding the total from routine forecasts plus a large-order allowance did not beat mean_6 (50.8–58.0%). A
frequency analysis showed large orders arrived in 71% of recent months for Government and Hospital buyers, but timing was
only weakly predictable (Brier score 5.8–9.5% better than the long-run rate) and amounts were not (84–95% WAPE).

### 4.4.1 Large-order profile: planning for readiness

Since large orders cannot be forecast, a separate pre-registered analysis described how they behave
(`outputs/large_order_profile_20261115/`; all 267 documents of ₱500,000 or more, 2017 to September 2026).

- **Frequency.** Large orders were occasional until 2024 (3 of 12 months) and became a monthly event afterwards: 20 of
  the 21 months from January 2025 had at least one, and January–September 2026 has 74 large documents, more than any full
  year. Their share of sales rose from 16% (2018) to 60% (2026).
- **Size.** A typical document is ₱846k (90th percentile ₱1.56M, maximum ₱4.89M). A month with large orders typically
  has 3 documents totalling ₱3.0M, with 80% of such months between ₱0.8M and ₱9.0M.
- **Timing.** Calendar-month differences were not reliable (within-year permutation test, p = 0.134 against a 0.05 rule).
- **Content.** Large orders spanned 1,001 product families; the top 10 carry only 28.5% of their value, and only 29–48%
  of each year's large-order value was in families seen in earlier large orders. Pre-stocking specific products is
  therefore not supported.

Two history-based readiness estimates were forward-tested from January 2021, each using only earlier months. The chance
of at least one large order next month (long-run share, selected on 2021–2023) scored a Brier score of 0.216 on 2024 to
September 2026 against 0.25 for a coin flip, predicting 61% against 70% observed. The range of next month's large-order
total (10th to 90th percentile of the previous 24 months) contained the actual value in 83% (2021–2023) and 73% (2024–2026)
of months, inside the pre-registered 70–90% band. Both pass narrowly and both run low: all 15 range misses were above
the range, and the unselected last-12-months share would have scored better on the holdout (0.161), which we report
without switching. These estimates are kept as benchmarks that give a floor for readiness. Readiness is framed as
working capital, supplier access and delivery capacity sized to the large-order range, not as stock of specific products.

### 4.4.2 Readiness sizing

A follow-up pre-registered test asked how much large-order value to be ready for each month
(`outputs/readiness_sizing_20261115/`). Eight options set the reserve to a percentile (50th, 75th, 90th or maximum) of
the previous 12 or 24 monthly large-order totals. The cheapest option covering at least 80% of months on 2021–2023 was
the 90th percentile of the last 12 months (81%). On January 2024 to September 2026 it covered 23 of 33 months (69.7%),
narrowly failing the 70% rule, so no default reserve is claimed. Every option lost coverage in the holdout as large
orders grew; the only options above 75% held the highest past month, leaving ₱4.5–6.4M unused in an average month. The
system therefore presents readiness as a trade-off table for the user to choose a risk level (for October 2026,
₱7.8–15.2M of large-order value, or about ₱3.9–7.7M of cash at the 2025 cost share), not as a recommendation. The result
reinforces that advance notice of large orders, which only the client can provide, would add more than any
history-based rule.

## 4.5 Data quality outweighed model choice

Product-level analysis was initially limited by label churn: 35–61% of top-value product labels each year were new. A
rule-based product-family mapping grouped 5,623 labels into 3,508 families. At family level, the share of top steady
products' value retained the next year rose from 52% to 82%. A pre-registered null test confirmed this was not an effect
of group size alone: 200 random groupings of identical sizes averaged 60%, and only 3.5% reached 82%. An AI-assisted
review of a 50-family sample found 46 of 48 classifiable families correct (95.8%), rising to 48 of 48 after two
formulation splits. The same change reduced the over-forecasting of the TSB intermittent-demand method from +77% to +18%,
although TSB still did not beat mean_6.

The 2025 family ABC–XYZ classification shows why total sales resist forecasting: 91 high-value families with erratic
monthly sales carry 72.8% of net sales, while only 8 steady high-value families (3.4%) suit automatic reorder rules.

## 4.6 The largest accuracy gain: day-level data

Delivery dates allow an estimate of the current month before it closes. A blend of month-to-date sales, scaled by the
usual share delivered by that day, and the six-month mean, with the blend weight fixed on 2022–2023 data, was evaluated on
33 months (January 2024 to September 2026). By day 20, the estimate reached 28.8% WAPE with −2.3% bias, against 41.8%
WAPE and −24.2% bias for the forecast available before the month (a 31% reduction). It met the pre-registered rule. The
day-15 estimate was similarly accurate (27.8%) but missed the bias limit (−5.4%); its single registered retry worsened
bias to −9.6%, and it was retired.

### 4.6.1 Disease and therapeutic categories

Earlier tests of the disease link used brands and product families. To give the hypothesis its strongest fair test,
the top 200 product families (68.7% of sales) were mapped to therapeutic categories from their label names, strengths
and forms (174 with high or medium confidence; candidate, not verified against FDA registrations). The mapping shows
that programme and hospital products (vaccines and immune sera 10.3%, obstetric 4.4%, critical care, anaesthetics,
anticoagulants) carry 27.8% of sales, infection-related categories 20.7% (antibacterials 17.1%), and chronic-disease
categories only 4.6%. Nine DOH diseases were matched in advance to plausible categories (ILI and SARI to respiratory and
antibacterial medicines; COVID-19 to PPE, critical care and anticoagulants; dengue and chikungunya to fever and pain
medicines; typhoid, diarrhoeal disease and leptospirosis to antibacterials; rabies to vaccines and immune sera). Each pair
was tested on month-to-month changes in routine sales, 2021–2025, in MedShield's regions and nationally, at the same
month and one month later (`outputs/category_disease_test_20261115/`; rules fixed before running).

None of the 64 tests was supported after Holm correction. The strongest pairs were medically plausible (COVID-19 to
enoxaparin one month later, ρ = 0.34, raw p = 0.005; typhoid to antibacterials, ρ = 0.26; dengue to fever medicines,
ρ = 0.25), but none survived correction. No category's routine sales were seasonal (0 of 18, smallest raw p = 0.12). The
disease link has therefore been tested at brand, family and category level with the same result. This contrasts with
retail studies, where over-the-counter sales track disease within weeks, and is consistent with institutional buyers
purchasing in batches for stock and programmes.

A sensitivity rerun with a corrected mapping (v0.1) gave the same result. Three families changed: JUBI-R was classified
as remdesivir, CORBAL as a probable hydrocortisone injection, and DROXISUR was corrected from an antibiotic to
hydrocortisone after a registry lookup. With the same rules and pairs, 0 of 64 tests were supported and 0 of 19
categories were seasonal; five correlations moved by 0.02 or more, all involving critical care. Antiviral sales
(remdesivir and aciclovir, ₱6.2M) occurred in only four months of 2021–2022, during the pandemic, which is too few
months to test. With the corrected mapping, programme and hospital products are 28.4% of sales, infection-related
categories 21.3% and chronic-disease categories 4.6%; 24 of the top 200 families (4.4% of sales) remain unclassified.

**Table 4.x. Expectations from the literature (Table 2.x) against MedShield's records**

| Expectation from the literature | Observed in MedShield |
|---|---|
| Most medicine sales go through drugstores (87.2% nationally) | Government and Hospital labels carry most sales since 2019; large orders are 60% of January–September 2026 sales |
| Chronic-disease medicines form a large, steady base | Chronic-disease categories are 4.6% of sales |
| Infection medicines rise in the rainy season | No category is seasonal (0 of 18; 0 of 19 in the sensitivity rerun) |
| Disease activity moves medicine sales within weeks | 0 of 64 disease–category tests supported |
| Steady, high-value items suit automatic reordering | 8 steady high-value families carry 3.4% of 2025 sales; 91 erratic ones carry 72.8% |

MedShield therefore sits in the smaller institutional channel of the Philippine market, and the retail-based
expectations do not describe it.

## 4.7 Exploratory search for well-fitting models

Fourteen methods and four selection or blending schemes were compared with no-hindsight selection on 2022–2026 targets.
Gains over mean_6 were modest:

| Use | Best-fitting method | WAPE | Bias | mean_6 WAPE |
|---|---|---|---|---|
| Routine sales, 1 month ahead | Blend of 3- and 6-month means, 6-month median and growth-adjusted mean | 37.3% | −6.9% | 37.8% |
| Routine sales, 3 / 6 months | 3-month mean | 38.2% / 46.9% | about −10% | 40.9% / 48.3% |
| Total sales, 1 month ahead | Same blend | 48.4% | −11.2% | 49.4% |
| Budgeting (bias focus) | Growth-adjusted 6-month mean | 51.2% | +0.4% | 49.4% (−11.9% bias) |

ETS, Theta, trend extrapolation and automatic method selection added little or increased bias. These figures are
exploratory; the blend and the growth-adjusted mean are queued for confirmation on new months.

## 4.8 Model selection

Models were selected through a four-gate funnel with criteria fixed before testing: (1) valid data exists for the
model's target; (2) the model beats the six-month mean under the pre-registered win rule; (3) absolute bias is at most 5%
and the gain holds in both halves of the evaluation period; (4) the model answers a specific objective and the system can
serve it with provenance. Models were eliminated by these rules, never by choosing the best score on inspected months.

Of 52 models and methods assessed, 30 are reliable, defensible and meaningful in the role they are used for, and 20 of
these are part of the integrated system or its evaluation; the other 10 are validated offline and await dashboard panels. The selected model per job is: financial summaries and
matched-period year-over-year (SO1); STL as a seasonality diagnostic (SO1); Pareto/ABC and family ABC–XYZ (SO2); the
six-month mean as the monthly forecast, the day-20 estimate for the current month, and large-order frequency for readiness
(SO3); per-family safety stock and the EOQ, reorder-point, allocation and FEFO scenarios (SO4); and the integrated
dashboard (SO5).

Models that failed as forecasters but were evaluated on identical cases serve as comparison benchmarks, each supporting
one claim: seasonal naive (68.6% WAPE) shows seasonality is too weak to forecast from; nearby simple rules show the
reference was not cherry-picked; SARIMA (63.3–76.9%) and machine-learning models (77.3–85.2%) show that added complexity
does not help on 81 monthly observations. Three models have no remaining role and are retired: the split total forecast,
the day-15 estimate, and disease or rainfall indices as forecast inputs. A test of disease intensity against units of
disease-linked medicines was not feasible, because medicines are recorded by brand and most such sales lack a delivery
location. Five candidates are registered for one confirmatory test once twelve months beyond September 2026 exist.

## 4.9 Demand profile by product group

The results above were brought together in one table per therapeutic category (`outputs/demand_profile_20261115/`;
rules and check fixed before running). For October 2024 to September 2026, each category was given a class from fixed
rules: mostly large orders (50% or more of its sales from documents of ₱500,000 or more), or, by the steadiness of its
regular monthly sales, steady (coefficient of variation up to 0.5), uneven (up to 1.0) or erratic. Each class carries a
planning approach: plan for readiness, reorder from the six-month mean, reorder with a larger buffer, or order on demand.

| Class | Share of recent sales | Categories |
|---|---|---|
| Mostly large orders | 50.0% | Antibacterials, vaccines and immune sera, critical care, blood thinners, respiratory medicines, non-medical goods, epilepsy medicines |
| Uneven | 39.2% | Unclassified products, childbirth medicines, heart medicines |
| Erratic | 8.5% | Stomach acid and cramps, anaesthetics, medical supplies, kidney and anaemia products, metronidazole |
| Steady | 2.3% | Vitamins and minerals; pain and fever medicines |

The classes were then checked as a planning guide by assigning them on October 2022 to September 2024 and judging them
on the following 24 months. Forecast error for regular sales rose across classes as expected (median one-month-ahead
error 54.3% for uneven and 93.2% for erratic categories; 26.4% for the single steady one), so the first check passed.
The second did not: only 7 of 13 categories (53.8%) kept their class, against a rule of 60%. Four of the six changes
were categories moving into the large-order class. The profile is therefore reported as a description of recent
behaviour, not as a validated planning rule.

The profile gives the study's answer to the design assumption in Chapter 2 (Table 2.x). MedShield's product groups do
not divide into steady chronic-disease medicines and seasonal infection medicines: no category is seasonal, none moved
with disease cases, steady categories carry 2.3% of recent sales, and half of sales sit in categories driven by large
orders. Planning for this distributor is mainly a question of readiness for large orders, with reorder rules applying
to a small routine base.

> **Sections not yet merged:** `four_branch_framework.md`, `o4_prescriptive_section.md` (parallel workstream, not yet committed). Rebuild after they are committed, or run with `--with-untracked`.

## 4.10 Objective 4: Data-driven prescriptive planning

### 4.10.1 Design

The Prescriptive Planning module originally computed economic order quantities (EOQ) and reorder points from values
entered by the user, including demand and safety stock. To make the prescription evidence-based, its inputs were
connected to the models that passed their tests in Objectives 2 and 3. For each high-value (A-class) product family of
the prior year:

- expected monthly demand is the six-month mean, the reference forecast that no challenger beat;
- the service target follows the family's ABC–XYZ class: 95% for steady (X) and variable (Y) families and 90% for
  erratic (Z) families, a stated policy choice;
- safety stock is the 95th or 90th percentile of the family's last 24 known forecast errors over the protection period;
- the order-up-to level is S = (1 + L/30) × demand + safety stock, under monthly review with supplier lead time L;
- order frequency follows the EOQ in pesos at cost.

Supplier lead time, holding cost and ordering cost were not available from the company. They were set to the researcher
assumptions in the assumptions register (lead time 7, 14 or 30 days; holding cost 15%, 25% or 35% a year; ordering cost
₱500, ₱1,500 or ₱5,000), and results are reported across these ranges.

The policy was backtested on 6,896 family-months (December 2021 to July 2026), using only data known at each review
date. Pass rules were fixed before the analysis. Because the months had been inspected by earlier studies, the results
are exploratory.

### 4.10.2 Results

**Calibration.** At a 14-day lead time the policy achieved 94.4% cycle service against a pooled target of 91.1%. It
achieved 93.0% for families with a 95% target and 94.8% for families with a 90% target, and 94.2–94.6% across lead times
of 7 to 30 days. All results fell within the 5-point tolerance, so the test passed.

**Value over a rule of thumb.** A uniform "keep k months of stock" rule needed about six months of stock (5.9–6.6) to
reach the same service. The differentiated policy held 34.1% less stock overall and 34–39% less in each half of the
period. The pre-set rule nonetheless failed: in the first half, the uniform rule could not reach the policy's service
within the six-month search limit. A widened search, added after the first run, confirmed the saving. The result
therefore favours the policy but requires confirmation on new months.

**Where stock cannot help.** Peso fill rates were 97.2% for steady families and 90.5% for variable families but only
64.1% for erratic families. For erratic families the buffer covered most months but not the large institutional orders
that dominate their sales (Section 4.4). For these families the prescribed response is readiness for large orders,
supported by the large-order frequency signal and advance notice from buyers, rather than larger buffers.

**Sensitivity.** Total stock rose 22% when the lead time increased from 7 to 14 days and 68% when it increased to 30 days.
The order-frequency recommendation held in at least six of nine cost combinations for only 55% of families, against a
70% requirement. Order frequency therefore cannot be prescribed until actual holding and ordering costs are supplied.

### 4.10.3 Current prescription

As of September 2026, at a 14-day lead time, the policy covers 65 A-class families (7 steady, 13 variable, 45 erratic)
with expected demand of ₱6.35 million a month. It recommends safety stock of ₱7.84 million and order-up-to levels
totalling ₱17.15 million at sales value, about ₱7.03 million at cost, or about 2.7 months of demand. One family accounts
for half of this demand.

The Prescriptive Planning module computes these levels live from the pinned Gold data, with a lead-time selector and a
CSV export, so planners can see how the recommendation changes with the lead time. The saving over the uniform rule
was 40% at a 7-day lead time and 27% at 30 days. The policy is registered for one confirmatory test once twelve new
months are available.

### 4.10.4 Scenario planning from entered assumptions

The family-level policy above uses only tested sales evidence. Product-level purchase scenarios need facts the sales
data do not hold (stock on hand, pack size, unit cost, expiry dates), so the module keeps a second task, *Build a
scenario*, where the planner enters them. Three methods run on those entries:

- **EOQ and reorder point.** The classical EOQ, √(2 × annual demand × order cost ÷ annual unit holding cost), is
  rounded to the cheaper adjacent whole-pack lot. The reorder point is the ceiling of lead-time demand plus the entered
  safety reserve, and it is compared with the entered position (usable stock + inbound − backorders).
- **Weighted integer-pack allocation.** A shared budget is allocated in whole packs and exact cents across the
  shortlisted products, maximizing priority-weighted demand coverage. The shortlist checksum binds the dataset, source,
  scope and window, and the solver rejects a request built on a stale shortlist.
- **Dated supply feasibility.** Entered supply lots, demand and expiry dates are simulated first-expiry-first-out,
  reporting unmet quantity and projected expiry. Optimality is claimed only within the declared domain (one slot per
  product, 0–20 packs).

Thirteen backend cases verify the allocation's arithmetic and stale-request rejection. A signed-in browser run on
labelled synthetic inputs returned a proved optimum (3, 3, 3, 1 and 0 packs; ₱10 of a ₱10 budget; 84.44% weighted
fulfillment). It correctly rejected an infeasible 100%-fulfillment request, which needed at least ₱15, and it cleared
results whenever an input changed. These checks show the methods compute correctly. They are not evidence of savings,
because every input is an assumption.

These are recommendations for review in pesos at the family level. They are not purchase quantities, because stock on
hand and verified pack units were unavailable, and they do not authorize procurement.

---

*Addition to Chapter 5 (Limitations), replacing Limitation 8 in Section 4.8:*

8. **Prescriptive outputs rest on assumed costs and lead times.** Stock levels are derived from tested forecasts and
   error distributions, but supplier lead time, holding cost and ordering cost are researcher assumptions. Order
   frequency was not robust to these assumptions, and lead time changed the recommended stock by up to 68%. Purchase
   quantities require stock-on-hand records and verified pack units.

## 4.11 Seasonal preparedness: disease and weather inform planning (SO3)

### 4.11.1 Design

Earlier tests found no supported link between disease or weather data and sales: 0 of 64 pre-registered disease–category
tests survived correction, and the disease incidence (DII) and rainfall severity (RSI) indices showed no significant
association with detrended monthly sales. The study therefore changed where these data enter the system (decision 017).
Disease and weather **inform planning** (when to prepare and what a seasonal buffer would cost). They do **not** drive
forecasts. The analysis (`outputs/surge_preparedness_20261117`) used DOH weekly reported cases by province (2021–2025, 15
diseases), PAGASA tropical cyclones entering the Philippine Area of Responsibility (PAR, 2021–2024) and PAGASA daily
rainfall from Science Garden and Port Area, a Metro Manila proxy for the territory.

### 4.11.2 Observed risk calendar

A surge month is one whose median monthly cases are at least 1.2 times the average month.

**Table 4.11.1. Territory surge months (CALABARZON, MIMAROPA, Bicol), DOH 2021–2025.**

| Disease | Surge months | Cases 2021–2025 |
|---|---|---|
| Dengue | Jul–Oct | 221,425 |
| Influenza-like illness (ILI) | Aug–Oct | 108,436 |
| Severe acute respiratory infection (SARI) | Jun, Sep–Dec | 16,671 |
| Typhoid | Jul, Oct | 12,540 |
| Leptospirosis | Aug–Nov | 5,149 |
| Chikungunya | May–Aug | 2,679 |
| Diarrhoeal diseases | Feb | 9,815 |
| COVID-19 | Pandemic waves, not seasonal | 615,498 |

Seventy tropical cyclones entered PAR in 2021–2024, peaking from July to October. Mean monthly rainfall was at least
200 mm from June to October and highest in July (659 mm). **July to November is the main preparedness window**, when the
rainy and typhoon season overlaps the dengue, ILI, leptospirosis and SARI peaks.

### 4.11.3 Do surge alerts come before sales rises?

An alert fired when territory cases exceeded the 75th percentile of the same calendar month in earlier years, or when a
typhoon or super typhoon entered PAR. A hit was a rise of at least 10% in an exposed category's routine sales in that
month or the next. Under the pre-registered rule (one-sided Fisher test, Holm correction over eight alert types), only
the diarrhoeal alert passed. It fired in 28 of 36 months because reported cases rose every year, so it reflects a trend,
not distinct surges, and it is not a usable early warning. The other seven alerts were not useful. After strong
typhoons, exposed sales were *less* likely to rise (45% vs 73%).

### 4.11.4 Can weather drive predictions in other roles?

Two further pre-registered tests (`outputs/weather_prediction_tests_20261117`) gave weather its strongest fair chance:

- **W1, weather drives forecast uncertainty.** Season-specific 80% forecast ranges (wet June–October vs dry) covered 66.1%
  of 62 months (55.2% and 75.8% by half), against a 75–85% rule. The normal ranges covered 67.7%. **Failed.**
- **W2, typhoons disrupt deliveries.** Across 25 typhoon and super-typhoon events, routine delivery documents per working
  day were unchanged (median ratio 1.03; 12 of 25 lower; one-sided Wilcoxon p = 0.43). **Failed.** This did not confirm
  the exploratory observation in 4.11.3.

### 4.11.5 Rain and temperature come before disease

The tests above asked whether weather and disease move sales. Two further pre-registered tests asked whether weather moves
disease, using the seven territories whose DOH mapping was approved (decision 020) and DII computed per 100,000 people.

- **Rainfall** (`outputs/rain_disease_test_20261118`). Within each territory and year, the NASA POWER rainfall severity
  index (RSI, 2021–2025) was followed by higher leptospirosis one month later (ρ +0.46) and two months later (+0.24), and
  by higher dengue one month later (+0.25); all Holm-adjusted p ≤ 0.001. The link held for rain that was unusual for the
  time of year (leptospirosis +0.26, dengue +0.20 at one month), so RSI adds information beyond the seasonal calendar, and
  it was stronger with observed PAGASA station rainfall (2018–2024, four territories: leptospirosis +0.47, dengue +0.37).
- **Temperature and humidity** (`outputs/climate_disease_test_20261118`). Mean temperature was followed by higher dengue
  two months later (ρ +0.41, and +0.44 after removing the rainfall-linked part); humidity added nothing beyond rainfall.
  This design did not remove the month-of-year pattern, so part of the temperature result may reflect the hot season
  preceding the dengue season.

These results agree with Philippine studies of the same lag (Matsushita et al., 2018; Sumi et al., 2016; Iguchi et al.,
2018). Together with 4.11.3, they give a clear chain: rainfall precedes disease, but disease did not precede MedShield's
sales. Rainfall therefore serves as a one-to-two-month early warning for disease-related planning in a territory, not as a
forecast input.

### 4.11.6 Discussion

Weather and disease were tested as drivers of demand, of forecast uncertainty and of delivery disruption. None was
supported. The most likely explanation is the buyer mix: about 28% of sales are programme and hospital products, and
large tender orders follow budget and procurement cycles rather than current case counts. The system keeps these data
where they are defensible: an observed risk calendar, a "this month" risk indicator, a planner-chosen buffer
scenario (4.13.3), and, after 4.11.5, rainfall as a short-lead early warning of disease in a territory.

## 4.12 Prediction targets that work (SO3)

Because monthly demand proved hard to forecast, the study tested targets that matter for decisions and are plausibly
predictable (`outputs/new_prediction_targets_20261117`, pre-registered).

**Table 4.12.1. New prediction targets.**

| Target | Rule | Result | Outcome |
|---|---|---|---|
| Day-20 month-end estimate (company) | Win rule against mean_6 | 28.8% vs 41.8% WAPE, bias −2.3% (registered 11 Nov) | **Passed** |
| Government large-order readiness range (P10–P90, 24 months) | Coverage 70–90% in both halves | 77.8% and 78.8% | **Passed** |
| Large-order chance by segment | Brier < 0.25, calibration ±0.10 | Government 0.261, Hospital 0.329 | Failed |
| Budget-cycle (calendar) model for tenders | Must beat the long-run share | Worse in every segment | Failed |
| New-product survival model (logistic, month 6) | AUC ≥ 0.70, calibrated | AUC 0.662; predicted 31% vs 17% observed | Failed |
| Late-reorder flag per area | Lapse ≥ 50% and ≥ 2× not-late, p < 0.05 | 88.3% vs 6.7% | Passed, with caveat |

The late-reorder pass is inflated by province labels that stopped appearing years ago. Restricted to areas that ordered
in the previous 90 days (exploratory, not pre-registered), late areas still lapsed six times more often (42% vs 7%).
The survival model failed, but the pattern is strong and monotone as a description: products sold in one of their first
six months had 16% year-2 survival, rising to 81% for products sold in all six.

On live Gold data, the day-20 estimate's error over the latest 12 months was 30.3%, against 37.0% for the six-month
average, and the government readiness amount for October 2026 was up to ₱6.63M. Both appear on the Forecast page.

## 4.13 Prescriptive benefit and sensitivity (SO4)

### 4.13.1 Benefit at equal service

The data-driven stock policy (4.10) was compared with the smallest uniform "keep k months of demand" rule reaching the
same cycle service on the same family-months (`outputs/benefit_sensitivity_20261117`; about 6,900 family-months; simulated).

**Table 4.13.1. Stock policy against a uniform months-of-cover rule.**

| Lead time | Service target | Service reached | Uniform rule needs | Policy holds less stock by |
|---|---|---|---|---|
| 7 days | Default (95/95/90%) | 94.6% | 5.4 months | 39.6% |
| 14 days | Default | 94.4% | 6.0 months | 34.1% |
| 30 days | Default | 94.2% | 7.4 months | 26.9% |
| 14 days | 90% | 93.7% | 5.0 months | 23.9% |
| 14 days | 95% | 96.4% | 13.9 months | 50.1% |
| 14 days | 98% | 97.6% | over 24 months | uniform rule cannot reach it |

Across all settings where the uniform rule can reach the same service, the policy holds **15–52% less stock**. At the
default setting this is ₱19,209 less average stock per family at cost, about ₱312,000 a year in carrying cost across 65
families at a 25% holding rate (illustrative).

### 4.13.2 Sensitivity to missing operating inputs

MedShield confirmed that it does not record supplier lead times, holding and ordering costs, or billed units
(decision 019). Lead time (7–30 days) and holding cost (15–35%) are therefore assumption ranges anchored on public
sources: a commonly cited 20–30% annual carrying cost [S1, S2], 2–3 days for drugstore replenishment with longer
provincial deliveries [S3], and about 14 days for delivery after award in DOH procurement [S4]. The conclusion holds
across the full ranges. Lead time changes the size of the saving more than the service target does, and a 98% target
raises stock by 30–45% for about one point of service.

### 4.13.3 Seasonal buffer scenario

For each product category exposed to a seasonal disease, the Planning page shows the extra stock a planner-chosen
+20/40/60% buffer would require, based on mean routine monthly sales in that category's outbreak months. At +40%, the
largest is antibacterials at ₱203,312 a month. This is a scenario, labelled as such, and authorizes no purchase.

## 4.14 Backtest replay

The replay (`outputs/backtest_replay_20261117`) shows what the system would have displayed for a past month, using only
data known at the time, alongside what happened.

**Table 4.14.1. Replay of three high-risk months.**

| | August 2024 | September 2025 | July 2026 |
|---|---|---|---|
| Forecast before the month (mean_6) | ₱2.60M | ₱6.11M | ₱12.18M |
| Day-20 estimate | ₱2.05M | ₱17.92M | ₱29.50M |
| Actual | ₱2.74M | ₱16.18M | ₱24.69M |
| Forecast error | −4.9% | −62.2% | −50.7% |
| Day-20 error | −24.9% | +10.7% | +19.5% |
| Stock policy: families covered | 97.4% | 85.2% | 91.1% |

In routine months the simple forecast was close. In tender months, large orders made the month two to two and a half
times the forecast, and the day-20 estimate caught most of the jump. Stock levels covered 85–97% of families. The
government readiness range was exceeded narrowly in two of the three months, consistent with its role as a floor rather
than a cap. Because the methods were chosen with later data in view, the replay illustrates behaviour; it is not new
accuracy evidence.

## 4.15 System features for decision support (SO5)

Beyond the nine analysis pages, the dashboard adds:

- **Outbreak and typhoon season** (Planning): the observed calendar, a "this month" risk indicator, a clickable
  twelve-month strip, the buffer scenario with CSV export, and the retrospective alert results.
- **Month-end estimate and tender readiness** (Forecast, Outlook): the day-20 track record and the government range.
- **Models tested** (Forecast, Past accuracy): all 36 models tested, filterable by status (in use, failed, benchmark,
  waiting for new months).
- **Management summary** (Overview): a printable page combining season risk, products to review, tender readiness and
  recommended stock levels.
- **Client feedback survey** (Data Source): the ten-item System Usability Scale and three usefulness questions, saved as
  audit records.

Each panel reads pinned Gold data through the gateway and shows an explicit unavailable state when a source fails; no
substitute values are used. 678 gateway tests and 25 focused browser tests pass. Client survey responses have not yet
been collected.

## 4.16 Objective evaluation summary

**Table 4.16.1. Results against the proposed objectives.**

| Objective | Status | Key result | Main limit |
|---|---|---|---|
| SO1 Sales trends, seasonality, area differences | Met with limits | 2017–Sept 2026 summaries, matched-period Y/Y, STL; seasonality weak (0 of 19 categories seasonal) | Only 18.1% of sales have a confirmed territory |
| SO2 Products and areas for review | Met | Family ABC–XYZ passed (82% A-X value kept vs 60% random); XGBoost evaluated and not better than the prior-year class | No stable account IDs; mapping is a candidate |
| SO3 Forecast evaluation and seasonal preparedness | Met, with negative findings reported | mean_6 beat 15+ challengers (WAPE 49.7%); day-20 estimate and government range passed; disease and weather tested and not supported; seasonal risk calendar delivered | No prospective accuracy; original 10%/5% targets not reached |
| SO4 Procurement planning scenarios | Met with limits | Policy service 94.4% vs 91.1% target; 15–52% less stock than a uniform rule across all assumption ranges (simulated) | No stock, unit, cost-parameter or expiry records (decision 019) |
| SO5 Integrated dashboard | Met with limits | Nine pages plus five decision-support panels; provenance, unavailable states, exports; 678 gateway tests | Client survey, hosted deployment and screen-reader check pending |

**Unit of analysis.** Demand, forecasts and stock levels are in pesos. The sales catalog review screened all 5,717
recorded labels: 4,504 have no resolved billed unit and none was newly confirmed, and within one year the same label
(SPEEDA) sold at ₱1,600 to ₱9,365 per recorded quantity. Pesos are therefore the only consistent, additive measure.

## 4.17 Activity breakdown and analytical closeout

The pre-registered activity breakdown study used eligible recorded sales from January 2020 through September 2026
on pinned Gold v0. It tested the mean of the previous two quarters for routine delivery receipts and calibrated an
80% range from earlier forecast errors. The quarterly evaluation covered 11 quarters from 2024 Q1 through 2026 Q3.
Private accounts met the original 15% WAPE ceiling at 9.7%. Quezon and Batangas exceeded it at 15.6% and 18.8%.
All three ranges covered 9 of 11 quarters (81.8%). No challenger met the registered win rule.
[Activity breakdown study](../activity_breakdown_20261123/README.md)

Decision 035 authorized use of these three segments for workload, staffing and delivery planning while backtest
WAPE stays below 20%. The decision applied the 20% threshold after the study results were available. The
pre-registered verdict remains one passing segment. The Q4 2026 estimates were 135.5 receipts (109–158) for
private accounts, 95.5 (81–125) for Quezon and 40.0 (28–60) for Batangas. Receipt counts describe delivery
documents. The decision grants planning-use approval only and authorizes no purchase quantities.
[Decision 035](../../docs/DECISIONS.md#035-segment-receipt-forecasts-approved-for-planning-under-a-20-error-bar)

The E14 closeout reconciled the approved recorded-sales release at 40,171 lines and ₱638,015,351.53 in eligible
net sales. Gold recorded nine comparison months in each year and Jan–Sep net sales rose 117.36% for the company
and 45.55% for QUEZON. The registered Q4 2026 routine-sales range is ₱15.61M–₱36.83M using 2017-start ratio
errors. The 2020-start pipeline uses a shorter calibration history. On one isolated build, the signed-in dashboard,
gateway and exports agreed for the company and QUEZON comparison months. The Forecast section reproduced all
three decision 035 segment ranges and their usage limits. Controlled browser 503s showed explicit unavailability
and recovered against the real gateway on retry.
[E14 receipt](../analytical_closeout_20261123/receipt.json)

### Growth Scenario (SO4)

The Growth Scenario supports decisions under uncertainty. Management enters a growth percentage,
selects buyer segments and chooses cash-first, full-stock or staged preparation. The DSS uses the
recorded sales mix to scale routine delivery workload, routine sales value and a readiness proxy.
It quantifies the costs of being wrong in both directions. Excess preparation can tie up cash or
incur holding and simulated expiry costs, while insufficient preparation can leave a workload or
sales-value gap. Management decides which trade-off to accept. The scenario authorizes no purchase.
[Decision 037](../../docs/DECISIONS.md#037-growth-scenario-supports-so4-what-if-planning)

---

# Chapter 5. Conclusions and Recommendations

## 5.1 Summary of findings

- **SO1.** Sales from 2017 to September 2026 (₱638.0M eligible net) were summarized, compared on matched periods and
  decomposed with STL where history allowed. Seasonality is weak: no product category is seasonal after correction.
  The margin fall from 2019 to 2025 is explained mainly by product mix (−17.1 of −21.3 points).
- **SO2.** Pareto, descriptive ABC and family ABC–XYZ identify products for review; the family classes passed their
  test (82% vs 60%). The XGBoost and logistic ABC classifiers did not beat the prior-year class.
- **SO3.** A simple six-month average beat more than 15 statistical and machine-learning models (lead-1 WAPE 49.7%),
  because large institutional orders dominate monthly sales. Two decision-relevant targets passed: the day-20 month-end
  estimate (28.8% vs 41.8% WAPE) and the government large-order readiness range (78–79% coverage). Disease and weather
  were tested as drivers of demand, forecast uncertainty and delivery disruption and were not supported; they now
  inform seasonal preparedness through an observed risk calendar.
- **SO4.** The data-driven stock policy reached 94.4% cycle service against a 91.1% target and held 15–52% less stock
  than a uniform months-of-cover rule across all tested lead times and service targets (simulated). Expiry reduction
  and turnover improvement could not be measured.
- **SO5.** The dashboard integrates the analyses with provenance, explicit unavailable states and exports, and adds
  decision-support panels for seasonal preparedness, readiness, model transparency, a management summary and a client
  survey.

## 5.2 Conclusions

The study delivers an evidence-bounded decision-support system and shows what MedShield's recorded sales can and
cannot support. Monthly demand is not reliably predictable from this history, and disease and weather do not move it,
because tender-driven institutional orders dominate. Within the current month and for government tenders, however,
useful predictions are possible, and the stock policy built on tested forecasts and the company's own forecast errors
needs substantially less stock than a uniform rule at the same service level. The general objective is met as a bounded
analytical and evaluation contribution. Its main findings include honest negative results, reported under rules fixed
before each test.

## 5.3 Limitations

1. **Retrospective evidence.** Every evaluated month had been inspected by earlier work. Pre-registration limits but
   cannot remove this bias. No sales after September 2026 were available, so prospective accuracy is unmeasured.
2. **Accuracy depends on the target.** Monthly company sales in pesos missed the original 10–15% error target.
   Quarterly private-account routine receipts met the registered 15% WAPE ceiling at 9.7%. The two area
   series qualified for planning under the later decision 035 threshold.
3. **Pesos, not units.** Recorded quantities do not use a consistent unit (4,504 of 5,717 labels unresolved; one label
   sold at ₱1,600 to ₱9,365 per recorded quantity within a year). Results are not purchase quantities.
4. **Operating inputs unavailable.** The company does not record supplier lead times, holding or ordering costs, or batch
   and expiry data (decision 019). Lead time and costs are cited assumption ranges; expiry exposure is not measured.
5. **Incomplete coverage.** Contract sales (₱118.3M) lack product detail and are excluded, and only 18.1% of net sales
   carry a confirmed delivery territory, which limits regional and disease-signal analysis. Province labels largely
   disappear after 2023, possibly a recording change.
6. **Candidate mappings.** The product family and therapeutic category mappings passed statistical checks but are not
   confirmed by the client's catalog owner; only about a third of labels have a generic name.
7. **Proxies.** The surge calendar uses two Metro Manila rainfall stations; the rain–disease tests use NASA POWER grid
   estimates per territory and four approved PAGASA stations, so three territories rely on modelled rainfall. Cyclone data
   cover entry into PAR, not landfall in the territory.
8. **Client and release acceptance pending.** The adviser approved the revised objectives under decision 034.
   The client usability survey, hosted deployment and an assistive-technology check are pending.

None of the results authorizes procurement or replaces business judgment.

## 5.4 Recommendations

### 5.4.1 To MedShield: records that would make the DSS operational

1. **Unit-of-measure master.** Record one billed unit and pack size per product code and use it on every invoice.
2. **Product master with generic names.** Keep the active ingredient, strength, form and PH FDA registration number for
   each product.
3. **Purchase and receiving records.** Record order date, supplier, delivery date and quantity received, so actual lead
   times replace the 7–30 day assumption.
4. **Batch and expiry tracking.** Record batch numbers and expiry dates at receiving, so expiry exposure can be measured.
5. **Order (request) dates on sales.** Recording when a customer orders, not only the delivery date, enables lead-time
   and disruption analysis.
6. **Cost parameters.** Estimate the yearly holding cost and the cost per purchase order once, so order quantities and
   frequencies use company values.
7. **Timely sales entry.** The day-20 estimate needs sales entered within days of delivery, not in monthly batches.

With these records, the existing system can recommend packs to order, measure expiry and re-run its sensitivity
analysis on real inputs without redesign.

### 5.4.2 To users of the system

| User | Recommendation |
|---|---|
| Management | Use the management summary monthly; treat the government readiness range as a minimum to be ready for, not a cap |
| Purchasing and inventory | Use recommended stock levels as a review starting point; prepare buffers for exposed categories before July to November |
| Sales | Use the late-reorder list to follow up with areas that are unusually overdue |
| Data owner | Resolve unreviewed and withheld source records; keep missing months as missing |

## 5.5 Future work

- Re-test the registered candidates (ETS, prediction ranges, TSB, the four-method blend, the growth-adjusted mean and the
  order-up-to policy) on 12 new months of sales.
- Prospective capture of forecasts to measure real-time accuracy.
- Convert stock levels into packs once unit and cost masters exist.
- Re-test weather as a driver using territory landfall tracks, order dates, buyer type and PAGASA seasonal outlooks
  known at forecast time.
- Hosted deployment, a client usability study and an assistive-technology review.

## 5.6 Analytical closeout and remaining acceptance gates

The activity breakdown supports quarterly private-account workload planning at the original study threshold.
Quezon and Batangas can also inform workload planning under the later decision 035 threshold. The three estimates
are retrospective. The company-wide monthly sales reference remains mean_6. Disease and weather inform
preparedness and the scenario calendar under decision 017.
[Activity breakdown study](../activity_breakdown_20261123/README.md) · [Decision 035](../../docs/DECISIONS.md#035-segment-receipt-forecasts-approved-for-planning-under-a-20-error-bar)

E14 supports conclusions about the observed sales and verified software behavior. Four gates remain separate.
Prospective forecast testing requires newly observed periods after September 2026. Measured inventory outcomes
require operational inputs and outcome records. Clinical review applies to the Medicine Outlook protocol. Client
acceptance requires client review and recorded feedback.
[E14 evidence](../analytical_closeout_20261123/README.md)

### Growth Scenario limitations and customer records recommendation

Growth is a management-entered assumption. The calculation carries the historical segment mix forward,
uses a sales-value proxy for cash or credit exposure, and applies assumed holding and shelf-life values
and a simulated expiry rate. Observed inventory costs, expiry losses and supplier credit terms require
operating records. [Decision 019](../../docs/DECISIONS.md#019-client-operating-inputs-unavailable-so4-runs-on-recorded-data-plus-cited-assumption-ranges) · [Decision 037](../../docs/DECISIONS.md#037-growth-scenario-supports-so4-what-if-planning)

Customer identification (O2.02) is limited by source confidentiality. Delivery receipt numbers identify
documents. The recorded sales contain no customer field or available coded identifier, and the lookup is
confidential. The recorded increase cannot distinguish customer acquisition from increased ordering by
existing customers. Future sales records should include a stable coded customer ID per receipt, with the
identity lookup kept under company access controls. [Decision 036](../../docs/DECISIONS.md#036-customer-level-analysis-is-limited-by-source-confidentiality)

---

# References

Abrigo, M. R. M., Opiniano, G. A., Tam, Z. C., Yee, S. A., & Estopace, K. M. M. (2021). *Public sector procurement of
medicines in the Philippines* (PIDS Discussion Paper Series No. 2021-44). Philippine Institute for Development Studies.
https://pidswebs.pids.gov.ph/CDN/PUBLICATIONS/pidsdps2144.pdf

Buebos-Esteve, D. E., & Dagamac, N. H. A. (2024). Spatiotemporal models of dengue epidemiology in the Philippines:
Integrating remote sensing and interpretable machine learning. *Acta Tropica, 255*, 107225.
https://doi.org/10.1016/j.actatropica.2024.107225

Cawiding, O. R., Jeon, S., Tubera-Panes, D., de los Reyes, A. A., V, & Kim, J. K. (2025). Disentangling climate's dual
role in dengue dynamics: A multiregion causal analysis study. *Science Advances, 11*(7), eadq1901.
https://doi.org/10.1126/sciadv.adq1901

De Guzman, C., Cabaero, M. L., Lo, J. R., Loro, J., Crisostomo, M. V., Ylade, M., & Agrupis, K. A. (2025). Recent trends
in research on the health impacts of climate change in the Philippines (2018–2023): A scoping review. *Frontiers in
Climate, 7*, 1594793. https://doi.org/10.3389/fclim.2025.1594793

Fourkiotis, K. P., & Tsadiras, A. (2024). Applying machine learning and statistical forecasting methods for enhancing
pharmaceutical sales predictions. *Forecasting, 6*(1), 170–186. https://doi.org/10.3390/forecast6010010

Iguchi, J. A., Seposo, X. T., & Honda, Y. (2018). Meteorological factors affecting dengue incidence in Davao, Philippines.
*BMC Public Health, 18*(1), 629. https://doi.org/10.1186/s12889-018-5532-4

Interior, J. S., Bigay-Iringan, K. J. J., Bondad-Delson, R. N. D., Iringan, R. A. A., Calderon, X. M. S., & Castro, A. G.
P. (2025). Leptospirosis in the Philippines: Confronting the structural roots of a recurring threat. *Pathogens, 14*(10),
963. https://doi.org/10.3390/pathogens14100963

Liu, Y., Zhou, M., Yu, J., An, Y., Nie, G., Ji, Z., & Wang, L. (2026). Optimising hospital pharmacy inventory for
high-value, intermittent-demand drugs using a machine-learning approach with LightGBM-Tweedie regression: A
single-centre, retrospective study. *BMJ Open, 16*(10), e119366. https://doi.org/10.1136/bmjopen-2026-119366

Magno, C. (2022). *Pharmaceutical competition in the Philippines* (PCC Discussion Paper No. 01, Series of 2022).
Philippine Competition Commission.
https://www.phcc.gov.ph/storage/pdf-resources/1673487756_DP-2022-01-Pharmaceutical-Competition-in-the-Philippines.pdf

Matsushita, N., Ng, C. F. S., Kim, Y., Suzuki, M., Saito, N., Ariyoshi, K., Salva, E. P., Dimaano, E. M., Villarama, J. B.,
Go, W. S., & Hashizume, M. (2018). The non-linear and lagged short-term relationship between rainfall and leptospirosis and
the intermediate role of floods in the Philippines. *PLoS Neglected Tropical Diseases, 12*(4), e0006331.
https://doi.org/10.1371/journal.pntd.0006331

Oliveira, J. F., Cerqueira-Silva, T., Brito, P. A. N., da Silva, N. B., Fiaconne, R. L., Cunha, M. C. S. L., Cunha, G.
G., Miranda, R. B., Dias, L. M., Filho, F. M. H. S., Penna, G. O., Ramos, P. I. P., Marcilio, I., Barral-Netto, M., &
Boaventura, V. S. (2026). Anticipating influenza-like illness outbreaks via syndromic surveillance using over-the-counter
drug sales and primary health care data. *npj Digital Public Health, 1*. https://doi.org/10.1038/s44482-026-00014-w

Pannoi, T., Sawangppon, S., & Pan, W. C. (2026). Climatic determinants of antibiotic use in Southern Thailand:
Retrospective longitudinal study during 2021 to 2023. *Environmental Epidemiology, 10*(1).
https://doi.org/10.1097/ee9.0000000000000460

Philippine Atmospheric, Geophysical and Astronomical Services Administration. (n.d.). *Climate of the Philippines*.
https://www.pagasa.dost.gov.ph/information/climate-philippines

Philippine Statistics Authority. (2024). *Households share 44.4 percent of the country's total health spending in
2023* (Philippine National Health Accounts). https://psa.gov.ph/statistics/pnha

Philippine Statistics Authority. (2025). *Registered deaths in the Philippines, 2023*.
https://psa.gov.ph/content/registered-deaths-philippines-2023

Reyes, C. M., & Tabuga, A. D. (2020). *A profile of the Philippine pharmaceutical industry* (PCC Issues Paper No. 02,
Series of 2020). Philippine Competition Commission.
https://www.phcc.gov.ph/storage/pdf-resources/1678085936_PCC-Issues-Paper-2020-02-A-Profile-of-the-Philippine-Pharmaceutical-Industry.pdf

Rysava, K., Espineda, J., Silo, E. A. V., Carino, S., Aringo, A. M., Bernales, R. P., Adonay, F. F., Tildesley, M. J.,
& Hampson, K. (2022). One Health surveillance for rabies: A case study of integrated bite case management in Albay
Province, Philippines. *Frontiers in Tropical Diseases, 3*, 787524. https://doi.org/10.3389/fitd.2022.787524

Seposo, X., Valenzuela, S., Apostol, G. L., Wangkay, K. A., Lao, P. E., & Enriquez, A. B. (2024). Projecting
temperature-related dengue burden in the Philippines under various socioeconomic pathway scenarios. *Frontiers in Public
Health, 12*, 1420457. https://doi.org/10.3389/fpubh.2024.1420457

Singh, S., Sharma, H., & Aggarwal, V. (2026). Optimizing drug availability and reducing wastage through ABC-XYZ
inventory management: Insights from a public tertiary cancer hospital in Northern India. *Indian Journal of
Pharmacology, 58*(4), 387–390. https://doi.org/10.4103/ijp.ijp_871_25

Statutes (cite by title and number in text; add Official Gazette links when formatting): Generics Act of 1988, Republic
Act No. 6675 (1988); Government Procurement Reform Act, Republic Act No. 9184 (2003); Anti-Rabies Act of 2007, Republic
Act No. 9482 (2007); Universally Accessible Cheaper and Quality Medicines Act of 2008, Republic Act No. 9502 (2008);
Corporate Recovery and Tax Incentives for Enterprises (CREATE) Act, Republic Act No. 11534 (2021); New Government
Procurement Act, Republic Act No. 12009 (2024), https://lawphil.net/statutes/repacts/ra2024/ra_12009_2024.html

Sumi, A., Telan, E. F. O., Chagan-Yasutan, H., Piolo, M. B., Hattori, T., & Kobayashi, N. (2016). Effect of temperature,
relative humidity and rainfall on dengue fever and leptospirosis infections in Manila, the Philippines. *Epidemiology and
Infection, 145*(1), 78–86. https://doi.org/10.1017/S095026881600203X

Tan, B., De Vera, P., Abrazaldo, J., & Ng, C. (2025). Flood-associated disease outbreaks and transmission in Southeast
Asia. *Frontiers in Microbiology, 16*, 1694246. https://doi.org/10.3389/fmicb.2025.1694246

WHO Collaborating Centre for Drug Statistics Methodology. (n.d.). *ATC: Structure and principles*. Norwegian Institute
of Public Health. https://atcddd.fhi.no/atc/structure_and_principles/

## Sources for planning assumptions (Chapter 4.13)

- [S1] Industry carrying-cost guidance, 20–30% of average inventory value per year: Cleverence, *Annual inventory carrying cost* (https://www.cleverence.com/articles/for-business/annual-inventory-carrying-cost-5729/); Fishbowl, *What is carrying cost?* (https://www.fishbowlinventory.com/blog/what-is-carrying-cost).
- [S2] Open Exam Prep, *Fill rate, carrying cost, stockout cost* (pharmacy study guide using a 25% rate) (https://open-exam-prep.com/study-guides/ptcb-supply-chain/inventory-kpis/fill-rate-carrying-cost-stockout-cost).
- [S3] GMA News, *Pharma group: replenishing med stocks may take 2 to 3 days* (https://www.gmanetwork.com/news/topstories/nation/817179/pharma-group-replenishing-med-stocks-may-take-2-to-3-days/story).
- [S4] Department of Health, *FAQs on DPCB procurement, contract implementation and payment* (https://sites.google.com/doh.gov.ph/intranet/faqs-on-dpcb-procurement-contract-implementation-and-payment).
- [S5] UP Center for Integrative and Development Studies (2002), *An assessment of the DOH procurement system* (https://cids.up.edu.ph/wp-content/uploads/2022/03/An-Assessment-of-the-DOH-Procurement-System-vol.6-no.1-Jan-June-2002-5.pdf).

---

# Appendix A. Model and formula cross-reference

MedShield DSS capstone, 12 November 2026, updated 15 November 2026 with the descriptive extensions, diagnostic
breakdowns, large-order profile, readiness sizing, product survival and category-level disease test. Every model and
analytical method assessed, cross-referenced to its formula, data, test, integration and specific objective (SO1–SO5),
with a verdict on four criteria.

## Criteria

| Criterion | Meaning |
|---|---|
| **Reliable** | Passed a pre-registered test, or is a deterministic calculation that reconciles to the source (net sales ₱638,015,351.53 to the cent) |
| **Defensible** | Standard, citable method with stated assumptions and limits; no tuning on inspected results |
| **Integrated** | Served by the gateway from Databricks Gold to a dashboard page, with an explicit unavailable state and no substitute data |
| **Meaningful** | Answers a business question in an objective (SO1–SO5) |

Shared error metrics (SO3): **WAPE** = Σ|F − A| / Σ|A|; **normalized bias** = Σ(F − A) / Σ|A|; **on-target rate** = share of
forecasts with |F − A| ≤ 0.15·|A|. Standard forecast win rule: 90% block-bootstrap interval (block 6) of the paired
error difference wholly below 0, |bias| ≤ 5%, improvement in both halves of the cases.

## Selection funnel

Every model passed through the same four gates, with criteria fixed before testing. Models were eliminated by these
rules, never by picking the best score on inspected months.

| Gate | Question | Eliminated here |
|---|---|---|
| 1. Data validity | Does valid data exist for the model's target? | Unit forecasts (pack sizes unverified); price-based pack inference (v1 and its retry failed); DII/RSI as forecast inputs (no valid link); disease-to-medicine units (not testable); disease link at category level (0 of 64 tests) |
| 2. Beats the benchmark or meets its rule | Does it beat the 6-month mean under the pre-registered win rule, or meet its own registered rule? | Seasonal naive, SARIMA, ETS, Ridge, HistGBDT, TSB, split total, routine alternatives; readiness reserve (69.7% vs 70% coverage); calendar timing of large orders (p = 0.134) |
| 3. Bias and stability | Bias within ±5% and the gain present in both halves? | Day-15 estimate (−5.4%), 6-month median (−14.8%) |
| 4. Integration and meaning | Does it answer an objective, and can the system serve it with provenance? | Models answering no business question stay research only |

### Final pick per job

| Job | Picked | Winning reason | SO |
|---|---|---|---|
| Sales summaries and growth | Financial summaries, matched-period year-over-year | Exact; reconciles to ₱638,015,351.53 | SO1 |
| Seasonality check | STL decomposition | Standard method; shows seasonality is weak | SO1 |
| Product and area priority | Pareto/ABC; family ABC–XYZ | 82% year-to-year stability vs 60% for random groupings | SO2 |
| Monthly forecast | 6-month mean | No challenger met the rule in more than 15 attempts | SO3 |
| Current-month estimate | Day-20 estimate | 28.8% vs 41.8% WAPE, bias −2.3% | SO3 |
| Large orders | Frequency for readiness; large-order profile; chance and range benchmarks | 5.8–9.5% better than baseline; amounts unpredictable; chance and range pass narrowly as floors | SO3/SO4 |
| Why margin fell and where growth came from | Mix/rate decomposition; sales-change bridge | Exact identities; add up to the total change | SO1 |
| Which months were unusual and why | Robust z-score against the previous 12 months | Rule fixed before running; 11 of 15 high months were large orders | SO1 |
| Whether a new product will last | 3-of-first-6-months signal | 52% vs 19% year-2 survival, same direction in 5 of 5 cohorts | SO2 |
| Readiness amount | Trade-off table (no default) | Selected rule failed narrowly, so the user chooses the risk level | SO4 |
| Evidence for the findings | Benchmarks: seasonal naive, simple rules, SARIMA, ML | Each supports one stated claim | SO3 |
| Stock buffers | Per-family safety stock at 95% | 96.2% service (rule 90–98%) | SO4 |
| Planning scenarios | EOQ, reorder point, pack allocation, FEFO | Correct on entered inputs | SO4 |
| Delivery | Integrated dashboard | 643 gateway tests; CI 12/12 | SO5 |

Waiting for new months (pre-registered): routine blend, growth-adjusted budget mean, ETS and ranges on routine sales,
TSB on families.

## Tier 1: Core (all four criteria met)

| Model / method | Formula | Data | Test and result | Integration | SO | Business meaning |
|---|---|---|---|---|---|---|
| Financial summaries and gross margin | Net = Σ eligible net sales; GM% = Σ gross profit / Σ matching eligible revenue | Itemized Gold, 39,286 eligible lines | Reconciles to ₱638,015,351.53 in every route | Overview, Sales Diagnostics | SO1 | What was sold and earned, from records only |
| Matched-period year-over-year | Δ% = (Σ current matched months − Σ prior matched months) / Σ prior | Same; only months recorded in both years | Deterministic; absent months never treated as zero | Sales Diagnostics, Territory | SO1 | Fair growth comparison despite missing months |
| Pareto and descriptive ABC | Rank by positive contribution; cumulative share < 80% = A, < 95% = B, else C; non-positive unclassified | Itemized Gold by product label or area | Deterministic | Products, Territory | SO2 | Which products and areas carry the revenue |
| Family ABC–XYZ | ABC as above on families; XYZ by CV = σ/μ of 12 monthly values: ≤ 0.5 X, ≤ 1.0 Y, else Z | Gold 2025 sales + hash-pinned family mapping v1.1 | Pre-registered: A-X value kept next year 82% vs 52% for labels and 60% for random groupings (passed); 8 AX families = 3.4% of net, 91 AZ = 72.8% | Products (`/api/sales/family-abc-xyz`, decision 015) | SO2 | Which families suit reorder rules and which need manual, order-based planning |
| 6-month mean (reference forecast) | F(t+h) = (1/6) Σ y(t−i), i = 0..5 | Monthly net, 2017–2026 | No challenger met the win rule (more than 15 tested); lead-1 WAPE 49.7% total, 36.7% routine | Forecast page | SO3 | The honest benchmark every model must beat |
| Forecast evaluation framework | WAPE, bias, on-target rate, block bootstrap, time-ordered origins | All forecast cases | Registered, hashed, reproducible | Forecast page evidence tables | SO3 | Shows how far forecasts can be trusted |
| Routine vs large-order split | Document (month, DR) with net ≥ ₱500,000 = large; rest = routine | Itemized Gold, document level | Reconciles to the cent; routine error 36.7% vs 46.6% total | Forecast (`/api/sales/sales-streams`) | SO3 | Separates plannable routine flow from irregular tenders |
| Large-order frequency | p = share of last 24 recorded months with a large order; Brier = mean (p − o)² | Large documents by channel | Pre-registered: Brier 5.8% (Government) and 9.5% (Hospital) better than all-history; amounts unpredictable (84–95% WAPE) | Forecast panel | SO3/SO5 | Readiness for stock and cash, not a prediction |
| Dashboard integration | Gateway-only access, provenance, unavailable states, exports | All routes | Gateway 643/643 tests; CI 12/12 checks on PR #8 | Whole dashboard | SO5 | One traceable decision-support workflow |

### Comparison benchmarks (part of the evaluation framework)

These models are **not** used to forecast. Their job is to be compared against, and each supports one specific, true claim.
They passed the test for that job: they were run on identical cases under the same rules, so the comparison is fair.

| Benchmark | Formula | Result | Claim it supports (only this) | SO |
|---|---|---|---|---|
| Seasonal naive | F(t+h) = y(t+h−12) | 68.6% WAPE vs 49.7% for mean_6 (lead 1) | Seasonality in MedShield's sales is too weak to forecast from; last year's same month is a poor guide | SO1/SO3 |
| Last value, 12-month mean, 6-month median, simple combinations | F = y(t); mean or median of a fixed window; averages of these | 46.9–71.1% WAPE; none beats mean_6 under the win rule | The reference was not cherry-picked: nearby simple rules perform about the same or worse | SO3 |
| SARIMA (airline, AR seasonal) | Seasonal ARIMA(p,d,q)(P,D,Q)₁₂ | 63.3–76.9% WAPE | Classical seasonal time-series models do not beat a simple average on this data | SO3 |
| Ridge, HistGBDT | Regularized linear regression and gradient-boosted trees on lagged sales | 77.3–85.2% WAPE, the highest error | Machine learning needs more history than 81 monthly points; complexity does not help here | SO3 |

## Tier 2: Defensible and integrated, with stated limits

| Model / method | Formula | Test and result | Integration | SO | Limit |
|---|---|---|---|---|---|
| STL decomposition | y = Trend + Seasonal + Remainder; period 12, seasonal window 13, robust, ≥ 36 contiguous months; seasonal strength = max(0, 1 − Var(R) / Var(S + R)) | Reproducible diagnostic; seasonality weak where fitted | Sales Diagnostics, area and regional STL routes | SO1 | Descriptive only; delivery areas do not cover complete geography |
| Prior-year ABC class (classifier baseline) | Class(t) = Class(t − 1) | 64.0% accuracy vs 61.7% majority floor; A recall 32.7% | Products research panel | SO2 | Barely above the floor; label churn |
| EOQ and reorder point | EOQ = √(2DS / H); ROP = d·L + SS | Correct computation on entered inputs | Inventory page | SO4 | Inputs (stock, lead time, costs) unverified; scenario, not policy |
| Weighted integer-pack allocation | Maximize weighted demand coverage subject to Σ packs × pack cost ≤ budget, whole packs, cents | Exact within declared domain; optimality claimed only where proved | Inventory page | SO4 | Entered-input scenario |
| Dated FEFO supply feasibility | First-expiry-first-out allocation over dated supply slots, 0–20 packs per product | Feasibility checks only | Inventory page | SO4 | No inventory data; expiry reduction not measured |
| RSI territory context | RSI = NASA POWER rainfall severity proxy, monthly per territory | No significant association with sales; used as context | Territory (`/api/sales/territory-signals`) | SO1/SO2 | Proxy; DII withheld until DOH mapping approval |
| Missing-month estimate (chart only) | Linear interpolation between recorded neighbours, dashed | Never in totals, tables or exports | Overview chart | SO1 | Visual estimate only |

## Tier 3: Validated but not yet on the dashboard

| Model | Formula | Test and result | Missing for integration | SO |
|---|---|---|---|---|
| Day-20 mid-month estimate | F = w·(MTD / s̄₂₀) + (1 − w)·mean_6, w = 0.75; s̄₂₀ = median share delivered by day 20 over the prior 24 months | Pre-registered: 28.8% vs 41.8% WAPE, bias −2.3% (passed) | Sales entered within days of delivery | SO3 |
| Per-family safety stock, 95% | Level = mean_6 + 95th percentile of the last 24 lead-1 errors | 96.2% service (rule 90–98%); median buffer about 2.3× forecast | Verified units and pack sizes; real stock data | SO4 |
| Descriptive extensions D1–D8 (13 Nov) | Counts and ratios: order size, channel mix, category margin, portfolio change, concentration, returns, discounts, within-month timing | Deterministic; reconcile to the source | Dashboard panels (after the other session's work) | SO1 |
| Margin mix/rate decomposition (15 Nov) | ΔGM = Σ Δshareₛ·m̄ₛ (mix) + Σ Δmₛ·w̄ₛ (rate), m̄ and w̄ = two-year averages | Exact identity (asserted); 2019→2025 by family: mix −17.1, rate −4.2 pts | Diagnostics panel | SO1 |
| Sales-change bridge (15 Nov) | Δnet = Δlarge + Δcontinuing + new − lost (+ adjustments), matched months only | Exact identity (asserted); 2025→2026: +₱75.7M = large +51.0, new +36.2, continuing +0.7, lost −12.2 | Diagnostics panel | SO1 |
| Unusual-month flag (15 Nov) | z = (y − median₁₂) / (1.4826·MAD₁₂); flag at abs(z) ≥ 3; cause split by large orders and family deviations | Rule fixed before running; 16 of 101 months flagged; 11 of 15 highs mainly large orders; found the December 2017 data gap | Monthly diagnostics view | SO1 |
| Product survival and 3-in-6 signal (15 Nov) | Survival to year k = share of new families with sales in months 12k+1…12(k+1); signal = sales in ≥ 3 of first 6 months | 23% survive to year 2; signal 52% vs 19%, consistent in 5 of 5 cohorts (registered consistency rule) | Products view | SO2 |
| Large-order profile (15 Nov) | Frequency, size quantiles, within-year permutation test, content shares | Descriptive; timing not supported (p = 0.134) | Forecast readiness panel | SO3/SO4 |
| Large-order chance benchmark (15 Nov) | p = share of months since 2020 with ≥ 1 large order; Brier = mean (p − o)² | Holdout 2024–2026: Brier 0.216 vs 0.25, gap −9 pts (rule ≤ 10): narrow pass, runs low | Readiness panel, as a floor | SO3 |
| Large-order range benchmark (15 Nov) | [Q₁₀, Q₉₀] of the previous 24 monthly totals | Coverage 83% / 73% (rule 70–90%): narrow pass; all misses above | Readiness trade-off table | SO3/SO4 |

## Tier 4: Research or exploratory (shown or recorded, not used for decisions)

| Model | Formula | Result | Status |
|---|---|---|---|
| XGBoost ABC classifier | Gradient-boosted trees on prior-year features | 64.4–64.7% accuracy, A recall 25.5% | Research panel, labelled not approved |
| 4-method blend (routine) | Mean of mean_3, mean_6, median_6, growth-adjusted mean | 37.3% vs 37.8% (exploratory) | Queued re-test R4 |
| Growth-adjusted 6-month mean | mean_6 × clip(1 + 0.5(S₁₂ / S₁₂,prev − 1), 0.7, 1.3) | Bias +0.4% vs −11.9%; WAPE 51.2% vs 49.4% (exploratory) | Queued re-test R5 (budgeting) |
| ETS on routine sales | Holt-Winters additive, seasonal 12 | Tied best on total (61.1% tournament) | Queued re-test R1 |
| 80% ranges on routine sales | F + [Q₁₀, Q₉₀] of last 24 errors | Company-level version 69–71% coverage | Queued re-test R2 |
| TSB on families | p ← p + β(occ − p); z ← z + α(y − z) when occ; F = p·z (α 0.3, β 0.1) | 152.2% vs 132.3% at family level | Queued re-test R3 |
| Volatility-scaled ranges (PD3) | Conformal ranges scaled by recent volatility | 75.7% coverage, 12/15 cells; pre-2026 check failed | Research only |
| Ampoule unit baseline | Simple baselines on BUPIRIGHT ampoule counts | 30–54% WAPE on 4–6 cases | Research only |
| External-variable regression | Sales on lagged DII and rainfall | Joins and issue-time data not approved | Research only |
| Therapeutic category mapping v0 (15 Nov) | Brand → likely generic → category → demand driver, from label name, strength and form | Top 200 families (68.7% of sales), 174 high or medium confidence; AI-inferred, not verified against FDA or the client catalog. v0.1 adds two classifications, corrects one, and adds ATC groups (176 high or medium) | Candidate grouping for planning views |
| Demand profile per product group (15 Nov) | Class by fixed rules: large orders ≥ 50% of sales; else by CV of routine monthly sales (≤ 0.5 steady, ≤ 1.0 uneven, else erratic) | Registered check: forecast-error order held (54.3% < 93.2%); stability failed (7 of 13 kept class, rule 60%) | Description only; on the Products page once the category table exists |

## Tier 5: Waiting for data (a real job exists; it needs inputs MedShield does not yet have)

| Model | Formula | Current result | Job it could do | Needs |
|---|---|---|---|---|
| Hierarchical reconciliation | P = S(SᵀW⁻¹S)⁻¹SᵀW⁻¹ (OLS, WLS) | No change while every level uses mean_6 | Make routine, large-order and family plans add up when they use different methods | New months to test that setup |
| Company-level 80% ranges and 95% safety stock | Error quantiles on the total | 69–71% coverage; 82.2% service | Planning ranges (routine version queued as R2; per-family safety stock already validated) | New months |
| Unit forecasts | mean_6 on recorded quantity | 18% worse than pesos | Purchase planning in units | Verified units and pack sizes |

## Tier 6: Retired (no honest job remains on current data)

| Model | Formula | Result | Why no other job fits |
|---|---|---|---|
| Split total forecast | Routine forecast + trailing large-order mean | 50.8–58.0% vs 49.7% | Large orders cannot be predicted from history; the split itself is already core |
| Day-15 mid-month estimate | As day 20 with w = 0.5 | Bias −5.4%; single retry −9.6%; final | Day 20 does the same job and passed |
| DII and RSI as forecast inputs | Lagged regressors | No association with detrended sales | Their valid job, territory context, is already Tier 2 (RSI); as inputs they need unit data for disease-linked medicines |
| Price-based pack-size inference (14 Nov) | Pack factor = price level / family base price | V1 defect; single retry failed all four checks (e.g. demand CV 2.96 → 3.34) | Price levels also reflect strength, form and buyer; the candidates became a client yes/no sheet |
| Readiness reserve (15 Nov) | Reserve = Q₉₀ of the previous 12 monthly large-order totals | 69.7% holdout coverage vs 70% rule | Its job is served by the trade-off table, with no default amount |
| Calendar timing of large orders (15 Nov) | Variance of calendar-month means vs within-year permutation | p = 0.134 (rule p < 0.05) | No calendar pattern to plan around |
| Disease link at therapeutic-category level (15 Nov) | Spearman on Δlog monthly routine sales vs Δlog DOH cases, lag 0–1, Holm over 64 tests | 0 of 64 supported; best COVID-19 → anticoagulants ρ 0.34 (raw p 0.005, Holm 0.30) | Tested at brand, family and category level with the same result |
| Category seasonality (15 Nov) | Within-year permutation of calendar-month means, Holm over 18 categories | 0 of 18 seasonal | Consistent with the weak seasonality found by STL and seasonal naive |

**DII vs disease-linked medicine units (decision 016, 12 Nov):** the pre-registered test was **not testable**. Linked
medicines appear in 4 territory-months for dengue and 0 for typhoid, leptospirosis and cholera (60 required). Medicines are
recorded by brand, and disease-linked sales go mostly to Government and Hospital channels with no location. It needs generic
names and delivery locations ([test](../disease_units_test_20261112/README.md)).

## Summary

| Tier | Count | Use in the capstone |
|---|---|---|
| 1 Core: operational | 9 | Main results and the system's operational content |
| 1 Core: comparison benchmarks | 4 | Evidence for the main findings (weak seasonality; simple beats complex) |
| 2 Defensible, integrated, limited | 7 | Supporting results with explicit limits |
| 3 Validated, not integrated | 10 | Results plus implementation requirements (8 added 13–15 Nov) |
| 4 Research or exploratory | 11 | Transparency and future work (category mapping and demand profile added) |
| 5 Waiting for data | 3 | Future work with named data requirements |
| 6 Retired | 8 | Negative findings (5 added 14–15 Nov) |

**52 models and methods in total. 30 are reliable, defensible and meaningful in the role they are used for (Tiers 1–3);
20 of them are part of the integrated system or its evaluation (Tiers 1–2).** Benchmarks are core only as comparators:
no benchmark is used to forecast. The remaining 22 are research candidates, waiting for data, or retired. The 10 Tier 3
items now have gateway endpoints and dashboard panels. Verified on 15–16 Nov in two halves: live figures match the offline
results exactly, and an automated browser test (`frontend/e2e/diagnostic-profile-panels.spec.ts`) runs the real dashboard
with mocked gateway responses (panels load on their pages, show the unavailable state on failure and recover, and fit a
phone). They move to Tier 1–2 after one signed-in run of that test against the live gateway.

**Correction, 16 November 2026.** The family ABC–XYZ panel (Tier 1) was being removed from the Products page each time
the page opened, from its release on 11 November until a fix on 16 November: a cleanup step that deletes the reference
markup's sample tables also deleted panels added by the runtime. The endpoint and its figures were correct throughout.
The panel is now protected and covered by the same browser test.

All forecast results are retrospective (months already inspected); prospective accuracy is unmeasured because no sales
after September 2026 are available. No model authorizes procurement.

# Appendix B. Source verification notes

## Sections 2.3.5 and 2.3.6: how the uploaded framework PDF was used

Sections 2.3.5 and 2.3.6 apply Sections 1–6 of *PH_Pharmaceutical_Distribution_Disease_Analysis_and_RRL.pdf* (uploaded
15 November 2026) as background and as stated expectations, after checking each point against its source.

| From the PDF | Used? | Reason |
|---|---|---|
| Chronic and infectious disease both matter | Yes, with PSA figures | PDF Table 1 ranks did not match PSA 2023 (it had 19.0% / 10.2% and pneumonia sixth at 5.6%); PSA figures used instead |
| "Non-communicable diseases are 70–72.4% of market value" | Corrected | The source says prescription products are about 70% of value (Magno, 2022); that is not the chronic-disease share. 72.4% was not found |
| Reyes & Tabuga (2018), PIDS | Corrected | The paper is PCC Issues Paper No. 02, Series of 2020 |
| Out-of-pocket share 40–45% | Yes | 44.4% in 2023 (PSA) |
| Generics Act, Cheaper Medicines Act, CREATE Act VAT exemption | Yes | Section 12 of the Act read in full (16 Nov): it sets both groups of medicines and their start dates |
| Seasons: hot dry, rainy, cool dry | Yes | Months from PAGASA; the PDF's lag windows (1–4 weeks) had no source and are not used |
| WHO ATC classification | Yes | Basis for the category mapping |
| Four analytics tiers; steady chronic vs seasonal infection tracks; ABC–XYZ | Yes, as the design expectation tested in Chapter 4 | ABC–XYZ cut-offs stay at the registered 0.5 and 1.0, not the PDF's 0.2 and 0.5 |
| Disease-to-medicine tables (Tables 1–3) | Partly | Used only as the rationale for the registered disease–category pairs; brand lists not reproduced (one error: Humulin is insulin, not metformin) |
| Quiambao et al. (2023) on animal bite centres | Replaced | The DOI given resolves to a different paper (an Indian One Health study); Rysava et al. (2022) used instead |
| +45% and +35% safety stock, +11.4 days port delay, surge alerts 4–6 weeks ahead, automated purchase orders | No | No source; and the system authorizes no purchases |
| DOH FHSIS morbidity ranking, "double burden" attributed to DOH (2023b), retail per-tablet buying | Not yet | Sources not checked; add only after reading them |

## Verification notes

| Source | Checked via | Notes |
|---|---|---|
| Seposo et al. 2024 | Publisher full text | The paper reports both 72.1% and 72.2% for the attributable share; 72.1% (1,370,009 of 1,909,209) is used here |
| Cawiding et al. 2025 | Crossref metadata and abstract | Publisher page blocked automated access; findings from the abstract |
| De Guzman et al. 2025 | Publisher full text | Record count given as 8,346 and 8,436 in different places; not used |
| Tan et al. 2025 | PubMed Central full text | Associations by timing only; the authors do not claim causation |
| Interior et al. 2025 | PubMed Central | 43.4% (abstract says 43.45%) |
| Oliveira et al. 2026 | Crossref metadata; preprint abstract (Europe PMC) | Published full text is behind a login and was not read. The 2025 preprint confirms 510 regions and that drug sales flagged surges 1 to 3 weeks ahead. Its accuracy figures differ from those reported for the published version, so none is quoted here |
| Pannoi et al. 2026 | Full text (PMC12875700), read 16 Nov | The article is inconsistent: the abstract reports a January tetracycline peak and a 2 °C drop threshold, while the results and conclusions report minimal tetracycline seasonality and the methods define a drop as 1 °C. The text here states only what both parts support and quotes no percentages |
| Fourkiotis & Tsadiras 2024 | Crossref abstract | |
| Liu et al. 2026 | PubMed Central full text | |
| Singh et al. 2026 | PubMed Central | |
| Abrigo et al. 2021 | PIDS PDF | Discussion paper: unreviewed, as the series itself states |
| Reyes & Tabuga 2020 | PCC PDF, read locally | Market figures are for 2016 (IQVIA data); commissioned study, views of the authors |
| Magno 2022 | PCC PDF, read locally | Discussion paper, not peer-reviewed, as the series states; its 70% figure cites older IMS data |
| PSA 2025, 2024 | PSA pages block automated access; figures cross-checked | Deaths: 694,821 total and the four shares match a Xinhua report of the PSA release dated 31 January 2025, hence the year 2025. Health accounts: 44.4% is the title of the PSA page itself; news coverage dates the release to August 2024. Open both pages once by hand to record their reference numbers |
| PAGASA n.d. | PAGASA page | The page gives the seasons; it does not use the names Habagat or Amihan |
| WHO Collaborating Centre n.d. | Official ATC page | |
| Rysava et al. 2022 | Crossref metadata and abstract | Quotation is from the abstract; one province (Albay) |
| Statutes | RA 12009 and RA 11534 (Section 12) texts read; others by well-known title and number | RA 12009 repealed RA 9184 with a transition period; most of 2017–2024 fell under RA 9184 |

Not yet verified and not used in the text above: the Rwanda NCD random-forest study, the Lancet Planetary Health heat
and kidney study, the extreme-heat and diabetes systematic review, and the IHME and CPBRD burden profiles (listed in
`rrl_sources_2021_2026.md`).
