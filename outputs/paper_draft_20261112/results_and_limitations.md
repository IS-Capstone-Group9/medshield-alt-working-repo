# Chapter 4. Results

## 4.1 Data and evaluation design

The analysis uses MedShield's original itemized sales records from January 2017 to September 2026 (39,286 eligible
lines; ₱638,015,351.53 net), excluding NDA contract lines and lines without a product (decisions 026 and 029). Forecast experiments use the
contiguous window January 2020 to September 2026 (81 months). Accuracy is reported as the weighted absolute percentage
error (WAPE), the total absolute miss divided by total actual sales, together with normalized bias (negative values mean
under-forecasting).

Every confirmatory test was pre-registered: the method, parameters, evaluation months and pass rule were fixed and
hashed before any result was computed. The standard rule required a 90% block-bootstrap interval of the paired error
difference wholly below zero, absolute bias of 5% or less, and the improvement present in both halves of the evaluation
period. Because all months had been inspected by earlier studies, results are retrospective; the exploratory search in
Section 4.7 selected methods at each forecast date using only errors known at that date.

The work followed the CRISP-DM lifecycle declared in Chapter 3, with SEMMA's five steps inside the Modeling phase (Table
4.1). SEMMA's Sample step here is the fixed split into development months (2022–2023), on which every setting was chosen,
and test months (2024-01 to 2026-09), on which each method was scored once; all rows were used rather than a random
sample. Checking that split showed the two periods are not alike: routine sales had similar average levels (₱3.5M and
₱3.7M a month) but fell about 37% a year in development and rose about 86% a year in test, with higher volatility (CV 0.52
against 0.71) and a larger large-order share (33% against 52%). Settings chosen on the falling period were scored on the
rising one, which explains why development choices repeatedly failed to carry over. The Explore step also found weak and
unstable seasonality (STL seasonal strength 0.39 for 2020–2023 and 0.11 for 2020–2026; the month-of-year pattern
correlated negatively between most consecutive years). The full phase-by-phase analysis is in
`outputs/crisp_semma_analysis_20261121/report.md`. The lifecycle was iterative. Evaluation sent the work back to data preparation when large orders were found to
cause most of the monthly swings (Section 4.4), and back to data understanding when the test years turned out to span a
change in what was recorded (Section 4.3.1).

**Table 4.1. Where each CRISP-DM phase and SEMMA step appears in this study**

| Phase / step | What was done | Sections | Dashboard page |
|---|---|---|---|
| Business understanding | Objectives SO1–SO5; SO4 stock-policy decision brief | 1.x, 4.11 | Overview, Prescriptive Planning |
| Data understanding | Workbook reconciliation, coverage by year, demand profile, unusual months, data audit | 4.2, 4.5 | Data Source, View Sales Data |
| Data preparation | Bronze/Silver/Gold layers, product catalog (generic names, ATC groups), routine vs large-order split | 3.x, 4.4 | Data Source, Product Prioritization |
| Modeling: Sample | Development months 2022–2023; test months 2024-01 to 2026-09; origin-local forecasts | 4.1 | Forecast Modeling |
| Modeling: Explore | Descriptive and diagnostic analysis by buyer, product, area and ingredient | 4.2, 4.9, 4.10 | Overview, Sales Diagnostic, Product and Area Prioritization |
| Modeling: Modify | Large-order split, log, price index, outlier cap, working days, Box-Cox, seasonal adjustment, quantity × price, drug-group reconciliation | 4.3.1, 4.4 | Forecast Modeling |
| Modeling: Model | 23 model families at five scales; stock-policy replays | 4.3, 4.7, 4.11 | Forecast Modeling, Prescriptive Planning |
| Modeling: Assess | Pre-registered win rule; separately written recomputation | 4.1, 4.8 | Forecast Modeling |
| Evaluation | mean_6 kept; day-20 estimate and quarterly range passed; ingredient planning by demand pattern | 4.6, 4.8, 4.10 | Forecast Modeling, Product Prioritization |
| Deployment | Gateway and dashboard cards that fail closed and recompute passed results on read | 4.10 | All pages |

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
65.9% of 2019 sales had usable cost data against 90.3% in 2025. Imputing the missing costs from the same standard
product's cost ratio in the nearest year with recorded cost (else the same generic, else the category; rules fixed
before the results were viewed) raises 2019 margin from 70.7% to 71.8% and leaves 2025 at 48.8%, so the decline is about
23 points rather than smaller; imputed costs are labelled and kept separate from recorded costs.

**Sales change.** Each year's change was split into large orders (documents of ₱500,000 or more) and routine sales from
continuing, new and lost families, comparing only months recorded in both years:

| Years (matched months) | Change | Large orders | Continuing | New families | Lost families |
|---|---|---|---|---|---|
| 2023→2024 (12) | −₱33.8M | −₱16.3M | −₱5.2M | +₱5.5M | −₱17.9M |
| 2024→2025 (12) | +₱60.1M | +₱36.7M | +₱7.3M | +₱21.1M | −₱5.1M |
| 2025→2026 (Jan–Sep) | +₱75.7M | +₱51.0M | +₱0.7M | +₱36.2M | −₱12.2M |

Converting sales to pieces (estimated units under decision 023, with undetermined periods imputed from the same
product's price per piece in the nearest year) splits continuing products' change into volume and price. The price
effect was small in every year (−₱2.0M to +₱4.1M; −₱1.8M to +₱4.2M without imputation), so changes came from volume and
from new and lost products, not from price increases: 2024→2025 volume +₱40.0M, 2025→2026 (January–September) new
products +₱37.6M and volume +₱21.4M. Pieces cover 74.1% of value (45.1% estimated, 29.0% imputed). Products whose price
per piece jumps more than 1.5 times between two years are reported separately as unit-inconsistent (at most ₱4.5M a year;
rule added after a billing-unit error was found and disclosed).

Applied by product and buyer (`outputs/decomposition_20261120/`; rules fixed before viewing): at standard-product level
the 2019→2025 margin fall splits about evenly into mix (−12.3 points) and rate (−11.7 points). The largest rate drags are
tender antibiotics and vaccines whose own margins fell (cefoxitin 1 g −3.7 points, cefuroxime 750 mg −1.5, rabies vaccine
−1.3, ceftriaxone 1 g −1.2); the largest mix drag is the growth of low-margin cefuroxime and enoxaparin. The mix/rate
split depends on the grouping (family level gave mostly mix), so only the total is robust. By buyer, 2024→2025 growth came
from Hospital volume (+₱17.6M) and new Government products (+₱18.2M); 2025→2026 (January–September) from Government
volume (+₱18.2M) and new products in both channels (+₱24.9M Government, +₱21.9M Hospital), while Hospital volume of
continuing products was flat (+₱0.9M). Rabies vaccine alone added ₱15.3M of volume in 2026. Labels without a stated
strength or form were first merged into their product where exactly one match existed (156 merges).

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

## 4.3 Baseline: simple averages are hard to beat

Across a tournament of fifteen methods (simple averages, seasonal naive, ETS, SARIMA, Ridge regression and gradient
boosting), no method met the pre-registered rule against the six-month mean (mean_6). Company-level WAPE ranged from
61.1% (ETS) to 85.2% (Ridge) on pooled 1-, 3- and 6-month forecasts. Machine-learning models had the highest error
(77–85%), consistent with the short series. On the wider rolling study (57 months, one month ahead), mean_6 scored 49.7%
WAPE with −10.8% bias. Accuracy is much higher in the CALABARZON regional series (24.9–31.7% WAPE), where sales are less
dominated by single large orders.

### 4.3.1 Later confirmatory tests on the 2024–2026 holdout

Six further methods were pre-registered against mean_6 on the same 33 one-month-ahead targets (January 2024 to
September 2026), where mean_6 scores 41.8% WAPE on total sales and 32.7% on routine sales (large documents removed),
with biases of −24.2% and −20.0%. Each followed the standard rule in Section 4.1.

| Method | Target | WAPE | Bias | Result |
|---|---|---|---|---|
| Prophet | Total / routine | 65.6% / 52.6% | −31.8% / −22.0% | Failed |
| Prophet with Quezon rainfall, dengue, leptospirosis and ENSO (lag 1) | Total / routine | 63.6% / 53.7% | −39.5% / −29.9% | Failed |
| Bottom-up: sum of family expected sales from the top-family model | Routine | 34.6% | −28.6% | Failed |
| Growth-adjusted mean_6 (year-on-year ratio, clipped 0.80–1.25, power 3.5/12) | Routine | 32.7% | −17.9% | Failed |
| Same, full yearly ratio (reported only) | Routine | 35.1% | −11.4% | Not eligible |
| Units per generic, renamed labels merged (seven generics) | Units | mean_6 82.8%; no model passed | — | Failed |

Adding external signals made Prophet worse, and the growth correction reduced the under-forecast without reducing error:
months with large institutional orders, not a steady lag behind growth, explain the bias (single months were missed by
−71% in September 2025 and +146% in January 2026). Missing months are not a factor: months with fewer than 50 eligible
lines occur only in 2017 (eight), 2018 (two) and 2019 (three), so every holdout target and every mean_6 window is fully
observed.

One forecast output passed. A quarterly forecast (three times the six-month mean) with an 80% range taken from the 10th
and 90th percentiles of earlier quarterly errors contained the actual value in 8 of 11 test quarters (72.7%) for both
total and routine sales, inside the pre-registered 70–90% band, with quarterly routine WAPE of 32.0%. The range is wide
(mean width 91% of the routine forecast), which states the uncertainty honestly. Quarterly ranges are therefore used for
budgeting, and mean_6 stays the monthly reference.

A further pre-registered test asked how much history the forecast should use (`outputs/forecast_history_window_20261120/`).
Averages from a fixed start year (2017 to 2023) recorded 49–54% routine WAPE on the holdout against 32.7% for mean_6;
rolling windows of 3, 6 and 9 months scored 32.5–33.0% and longer ones 35.8–55.5%; Holt-Winters trained from 2020 to 2023
scored 40.6–47.1%. Selected on 2022–2023, the average from 2020 looked best (43.8%) but failed on 2024–2026 (51.3%):
long history helped before growth began and hurt after. Short windows are therefore the right design, and mean_6 stays.
For the quarterly range, calibrating on all quarters since 2017 gave the same 8-of-11 coverage as later start years with
the narrowest range, so the registered setting is kept.

The remaining model families were then tested in one pre-registered study (`outputs/forecast_untested_models_20261120/`):
pooled LightGBM across 299 ingredient series, an N-BEATS-style network and a DeepAR-style LSTM trained on all recorded
months since 2017 (windows spanning unrecorded months skipped), the pre-trained Chronos-Bolt and TimesFM 2.5 models,
hierarchical WLS reconciliation and an ensemble. None beat mean_6 on routine sales (32.7%): TimesFM 36.5%, Chronos 38.1%,
ensemble 38.1%, DeepAR-style LSTM 39.1%, hierarchical 53.5%, pooled LightGBM 56.5% and N-BEATS-style 63.3%. The candidate
selected on 2022–2023 (hierarchical, 43.4%) failed on 2024–2026. The pooled and bottom-up models under-forecast by about
half (bias −50% to −56%) because they forecast each existing ingredient and cannot anticipate products that did not yet
exist, which supplied much of the 2025–2026 growth. Monthly 80% ranges passed: conformal around mean_6 covered 81.8%
(routine) and 84.8% (total) of test months, Chronos and the LSTM 75.8% (routine), all wide. Every sales-history model
family has now been tested; none replaces mean_6.

Public procurement records were then tested as an advance signal for large orders. PhilGEPS open-data exports for
2024–2025 (eight quarterly files, about 3.4 million line items nationally) yielded 1,513 Quezon medicine and
medical-supply line items in 1,090 awards (`outputs/philgeps_20261120/`; buyers coded, supplier names dropped). A
pre-registered test compared the monthly value of Quezon medicine awards with MedShield's large government deliveries,
February 2024 to August 2025, at leads of zero to three months, on month-to-month changes. No lead was supported (largest
ρ +0.31 at the same month, Holm-adjusted p = 0.41; one- to three-month leads ρ −0.26 to +0.22). MedShield's government
sales in the window equalled about 4.8% of the value awarded (₱25.2M against ₱521.6M), and large government deliveries
occurred in only 7 of the 19 months, so the province's total awards mostly reflect other suppliers' contracts. Aggregate
public awards therefore do not time MedShield's large orders; the supplier's own dated order log remains the input that
could. The test had low power (18 paired months).

An extension with the same rules added 2023 (2026 exports leave award fields empty), giving 30 paired months
(February 2023 to August 2025; 2,512 line items from 15 quarterly files). It also failed: the only notable link was within
the same month (ρ +0.36, Holm-adjusted p = 0.09), which gives no advance warning. Among the reported-only analyses, bid
notices published in a month moved with MedShield's large government deliveries one month later (ρ +0.40, Holm-adjusted
p = 0.026 across four lags; about 0.10 allowing for all sixteen reported tests), with an opposite-signed neighbouring lag
that can arise from differencing. This is recorded as a candidate signal to confirm on future months, not a finding.

Three further pre-registered tests asked whether the public data improves forecasting, analytics or prescriptive
outputs (retrospective, on months already examined). Adding last month's bid-notice value to mean_6 did not improve the
one-month total-sales forecast (45.9% against 45.4% WAPE, January 2025 to July 2026) or large government deliveries (62.5%
against 63.0%; bias worse), so the candidate bid signal does not translate into a better forecast. The public procurement
calendar did not match MedShield's government sales calendar month by month (ρ +0.01, p = 0.48): both put about 15% of
the year in November–December, but public awards nearly stop in January (0.7%) while MedShield's government sales do not
(6.7%), consistent with deliveries against earlier contracts. As an opportunity list, ingredients bought by Quezon
agencies in 2023–2024 but not sold by MedShield then were not more likely to be sold by MedShield in 2025–2026 (9 of 18,
50%, against 38 of 83, 46%; Fisher p = 0.47). PhilGEPS therefore informs market context (size, buyers, a roughly 5% share)
but improves none of the tested outputs.

A second pre-registered test asked what a forecast made at the end of 2025, when only data through 2025 was available,
would have achieved for January–September 2026. Sales grew sharply in 2026 (routine ₱55.8M in nine months; the 2025
total was 25% above 2024), and every method under-forecast. On routine sales mean_6 recorded 37.0% WAPE with −24.5% bias;
the growth-adjusted mean 36.3% (−19.4%), the 12-month mean 46.0% and seasonal naive 44.4%. On total sales mean_6
recorded 54.7% with −46.5% bias, because large orders grew faster still. No candidate met the rule. The quarterly 80%
range held two of the three 2026 quarters. A plan made from 2025 history alone would have under-budgeted 2026 by about a
quarter for routine sales and by nearly half including large orders.

A third pre-registered round (21 November 2026) tried approaches not used before, on the same 33 routine targets. A
global XGBoost model was trained across all medicine ingredients (about 14,000 ingredient-months, retrained yearly on
past data only) and its forecasts were summed. A second method used a pattern-specific forecast per ingredient (mean_6
for smooth and erratic demand, SBA for intermittent and lumpy, none for rare). The third was an equal-weight ensemble of
mean_6, Theta and the two. All three failed against mean_6 (32.7%): the ensemble scored 35.7% (bias −27.2%), the
pattern method 38.9% (−31.1%) and the global model 46.2% (−40.8%). The global model was, however, more accurate for
individual ingredients (85.2% WAPE against 94.1% for each ingredient's own six-month mean). It was trained to minimize
absolute error, which predicts each ingredient's median. For irregular demand the median sits below the average, so the
summed forecast fell short of the company total.

A fourth pre-registered round tested preprocessing for four models (mean_6, Theta, Ridge and the global model). The
options were a log transform, adjustment by the PSA medicines price index, outlier capping and working-day adjustment.
Each model's option was chosen on the 2022–2023 development months and tested once. No choice passed: inflation-adjusted
Theta scored 33.5%, log Ridge 39.6% and the global model 92.5%, against 32.7% for mean_6. A log transform gave the
lowest test errors (mean_6 30.7%, Theta 30.3%) but was worse on the development months. It shifts every forecast upward
(bias +13.6% to +21.5% in development, −20.0% to −14.0% in test), which helps while sales grow and hurts while they fall.
It is a bias shift, not better forecasting. Working-day and price adjustments changed little, and capping made the
under-forecast worse.

A last pre-registered benchmark ran 23 model families at five scales of the same data: company routine sales by
quarter, company total and routine sales by month, the 13 WHO ATC drug groups and the 50 largest ingredients. The
families were naive and seasonal naive, moving means and medians, exponential smoothing, Theta, ARIMA and SARIMA,
Croston-type methods, Prophet, Ridge, a combination, and random forest, gradient boosting, XGBoost and LightGBM, both per
series and pooled across series. No challenger passed at any scale (Table 4.3c). Simple methods ranked first at every
scale. Machine-learning models ranked in the lower half everywhere, and Prophet in the bottom four. Accuracy fell quickly
at finer scales: mean_6 recorded 32.7% for company routine sales, 53.9% per drug group and 86.2% per ingredient. Only
one challenger, the six-month median per ingredient, had significantly lower absolute error (80.2%), and it failed
because it under-forecast by 40.7%: it predicts a typical month and ignores spikes, which would leave spiky ingredients
short. Quarterly aggregation did not remove the problem (32.0% for the two-quarter mean, bias −24%), because the error
is a level shift as sales grew rather than noise that averages out. A further pre-registered round tried a Box-Cox
transform, seasonal adjustment (STL), forecasting quantity times price, and forecasting by drug group and adding up. None
passed (33.4%, 49.0%, 32.7% and 33.8% against 32.7%), and seasonal adjustment was significantly worse. Settings that were
best on 2022–2023 were among the worst on 2024–2026 and the reverse, because the test window spans a change in what was
recorded: the itemized rows held 48.5% and 47.7% of the client's stated sales in 2024 and 2025, against 98.5% in 2026
(Section 4.5; limitation 4). These rounds close the search among sales-only
methods: the remaining error comes from large orders and growth, which only advance order information can address,
and ingredient-level planning has to rely on demand patterns and stock buffers (Section 4.11.5) rather than point
forecasts.

A final pre-registered round (22 November 2026) tested bias corrections for the two near-misses, because both had good
shape but a known bias. Log mean_6 with a smearing correction for the back-transform scored 31.2% (bias −16.9%). The
global XGBoost model with an out-of-sample ratio correction scored 30.1% (−15.2%), the lowest test error recorded, and
with a Tweedie objective 45.3% (+2.1%). All three failed against mean_6 (32.7%). The corrections removed part of the bias,
but not the level shift: the same smearing that helped in the 2024–2026 growth over-forecast by 20.6% in the falling
2022–2023 development months, and the ratio correction gained only in 2025–2026. mean_6 therefore stays the reference
(decision 017), and each model is assigned the job it does well instead (Section 4.12).

**Table 4.3c. Multi-scale benchmark, test WAPE (bias), 33 months 2024-01 to 2026-09 (11 quarters at the quarterly scale).**
No challenger met the win rule.

| Scale | Series | Reference | Best challenger | Best machine learning | Prophet |
|---|---|---|---|---|---|
| Company routine, quarterly | 1 | Two-quarter mean 32.0% (−24.0%) | Naive 28.8% (−20.4%) | — | 54.6% |
| Company total, monthly | 1 | mean_6 41.8% (−24.2%) | Six-month median 41.7% (−31.3%) | Random forest 50.1% | 66.2% |
| Company routine, monthly | 1 | mean_6 32.7% (−20.0%) | Damped Holt 32.3% (−16.8%) | Random forest 34.7% | 55.4% |
| ATC drug groups, monthly | 13 | mean_6 53.9% (−13.2%) | 12-month mean 52.5% (−17.8%) | Pooled XGBoost 60.9% | 73.1% |
| Top 50 ingredients, monthly | 50 | mean_6 86.2% (−13.5%) | Six-month median 80.2% (−40.7%) | Pooled XGBoost 101.0% | 128.8% |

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

Two client confirmations later improved coverage. Government and Hospital sales were confirmed as Quezon Province for
every year (decision 021), and the business-line and route labels were given their meanings (decision 022). The share of
eligible net sales with a known province rose from 18.1% to 93.6%; Quezon holds 98.1% of 2026 sales. The product catalog
was then standardized to international non-proprietary names (INN), strength, dosage form and WHO ATC class. The 200
unresolved medicine labels covering 80% of unresolved medicine value were researched from label text, brand families and
public sources; 45 could not be identified. The share of eligible net sales with a standardized generic rose from 65.1%
to 74.7%, and 61.0% has an ATC class. The generic names were verified on 20 November 2026; 933 labels remain without a
generic. The billed unit (piece or pack) is estimated from price, not verified. Brand labels with and without a written
strength (for example SPEEDA and SPEEDA 2.5IU/0.5ML, the same rabies vaccine) are priced about five times apart in some
years, consistent with a box of five vials billed as one unit; the estimator therefore takes a missing strength from its
brand family and allows packs of five. Checked against the one confirmed case (BUPIRIGHT, one ampoule per box), packs of
two were rejected because ordinary price changes mimic them. A unit is determined for 60.4% of sales value; 174 brand
families appear billed both per piece and per pack. One-month-ahead estimates of pieces for the top 20 ingredients in
2026 erred by 67–135%, far above peso forecasts.

Each real item was then given one standard label (generic, strength and form), merging 2,282 recorded labels into 781
standard products (after 156 merges of labels without a stated strength or form), and the billing-unit estimate was checked by a rule fixed before the results were viewed: a correct
estimate should give one steady price per piece across a product's labels and years. Conversion reduced the median price
spread within products from 5.35 times (per recorded unit) to 1.20 times (per estimated piece), supporting the method
overall. A product was approved for analysis only with at least two comparable periods, a price-per-piece spread of 1.5
or less, at least 80% of its value with a determined unit and no low-confidence pack without a matching pack on the
label. 132 products (12.3% of value) met all four; 253 (72.3%) remain estimates and 396 (15.4%) had a single period and
could not be tested. Rabies vaccine, the largest product, has a steady price per piece (spread 1.20) but low-confidence
box-of-five periods, so it is not approved. Approval is an analytical decision, not client confirmation, and units are
not procurement quantities. These changes regroup sales but leave company totals unchanged, and
every earlier forecast result reproduced exactly.

## 4.6 The largest accuracy gain: day-level data

Delivery dates allow an estimate of the current month before it closes. A blend of month-to-date sales, scaled by the
usual share delivered by that day, and the six-month mean, with the blend weight fixed on 2022–2023 data, was evaluated on
33 months (January 2024 to September 2026). By day 20, the estimate reached 28.8% WAPE with −2.3% bias, against 41.8%
WAPE and −24.2% bias for the forecast available before the month (a 31% reduction). It met the pre-registered rule. The
day-15 estimate was similarly accurate (27.8%) but missed the bias limit (−5.4%); its single registered retry worsened
bias to −9.6%, and it was retired.

The day-20 estimate is now shown on the dashboard's Forecast page. Each time the page loads it, the gateway recomputes
the 33-month result from the warehouse and refuses to show the card if the result does not reproduce. Over the latest
12 months (October 2025 to September 2026) it recorded 30.3% WAPE with +3.5% bias, against 37.0% and −22.4% for the
six-month mean. Single months ranged from −58.8% to +57.2%, because one large order delivered just before or just after
day 20 moves the estimate. The warehouse holds sales through September 2026, so the card currently shows those past
months. September 2026 is the last month available, so the card is a replay, not a live estimate.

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

The client confirmed this reading on 2 December 2026: purchasing is decided by the contracts the company receives,
and each contract must be delivered in full. Order timing therefore follows contract awards and delivery schedules,
not the disease calendar. The seasonal rise in disease is documented in the surveillance data and the literature
(weather → dengue passed in this study, Section 4.x); it does not reach this company's sales because the buyer's
contract, not the patient's illness, sets when medicines are bought.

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
exploratory. The growth-adjusted mean was later tested confirmatorily on routine sales and failed (Section 4.3.1); the
blend remains queued for confirmation on new months.

## 4.8 Model selection

Models were selected through a four-gate funnel with criteria fixed before testing: (1) valid data exists for the
model's target; (2) the model beats the six-month mean under the pre-registered win rule; (3) absolute bias is at most 5%
and the gain holds in both halves of the evaluation period; (4) the model answers a specific objective and the system can
serve it with provenance. Models were eliminated by these rules, never by choosing the best score on inspected months.

Of 52 models and methods assessed, 30 are reliable, defensible and meaningful in the role they are used for, and 20 of
these are part of the integrated system or its evaluation; the other 10 are validated offline and await dashboard panels. The selected model per job is: financial summaries and
matched-period year-over-year (SO1); STL as a seasonality diagnostic (SO1); Pareto/ABC and family ABC–XYZ (SO2); the
six-month mean as the monthly forecast, routine delivery receipts as the activity forecast (decision 031), the day-20 estimate for the current month, and large-order frequency for readiness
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

# Chapter 5. Limitations

1. **Retrospective evidence only.** Every evaluated month had been inspected by earlier work. Pre-registration and
   no-hindsight selection limit, but cannot remove, this bias. A forward test was implemented and registered, but no
   sales after September 2026 were available, so prospective accuracy is unmeasured.
2. **Accuracy target reached for activity, not for sales value.** No peso forecast reached the 10–15% error target.
   Routine delivery receipts are forecast within it (14.0% monthly, 10.0% quarterly; decision 031), but receipts measure
   order activity, not value. The peso ceiling is structural: erratic
   institutional orders dominate revenue, and the client could not share its order and tender pipeline because it is
   commercially sensitive. Six later methods, including Prophet with external signals and a growth correction, also
   failed (Section 4.3.1), and no model of 23 families beat the simple average on receipts either. Quarterly peso
   ranges are the one passed peso forecast output.
3. **Pesos, not medicine units.** Recorded quantities exist but their pack and unit meaning is unverified; unit forecasts
   were 18% less accurate than peso forecasts. Billing units are estimated from price and were approved for analysis
   (decision 028), but they are not client-confirmed. They cover 60.5% of drug value, mostly because brand price spread
   makes the price ratio ambiguous; non-drug items (25.3% of itemized value) have no unit basis and are reported
   separately. Stock planning therefore stays in pesos (decision 019), and results are not purchase quantities.
4. **Incomplete coverage.** Contract sales (₱118.3M) are additional sales, confirmed by the client on 21 November 2026, but
   are covered by a non-disclosure agreement, so they are excluded at every layer, including the data warehouse and the
   dashboard (decision 026). A further 651 lines (₱32.3M, mostly Government, 2023–2025) carry no product name and are
   also excluded (decision 029). Itemized coverage is therefore permanently about half of stated sales in 2024–2025. A province is known for
   93.6% of eligible itemized sales after decisions 021–022. The office, PPE, supplies and pharmacy lines keep no stated
   place; a product-mix estimate (office accounts closest to Batangas, the others to Quezon) rests on weak evidence and
   is not used in province results. The sales records carry no award or tender date, so large orders can be listed by
   delivery month, buyer type and value only.
5. **External signals.** Rainfall and temperature precede disease (Section 4.11.5), but disease does not move sales:
   the territory-matched Quezon test (80% of sales, 100 months) found no supported link (largest ρ +0.10 after Holm
   correction, all p ≥ 0.73). Disease and weather therefore inform planning, not forecasts (decision 017).
6. **Family and generic mapping not expert-validated.** The family mapping passed a statistical null test and an
   AI-assisted review, and 74.7% of sales now carries a standardized generic name, verified on 20 November 2026; 933
   labels have no identified generic.
7. **No data after September 2026.** September 2026 is the last month the client can provide, so no method can be tested
   on unseen months and the day-20 estimate can only be shown as a replay of past months, not used live.

## 4.10 Robustness checks

### Reading the forecast errors

The monthly peso error (49.7% total, 32.7% routine) is the reason MedShield plans with ranges, not the measure of the
system's forecasting value. About 45% of sales are large, irregular contract orders, and no model of 23 families
predicted them better than the six-month average. Where the business activity is regular, accuracy is high: quarterly
routine delivery receipts reach 9.99% error, and the quarterly peso range covered 72.7% of outcomes. The dashboard
therefore leads with receipts and ranges, and gives large orders their own chance and size estimate.

### Dress rehearsal: a forecast frozen for a year

The client cannot supply October 2026 or later sales (decision 070), so the frozen September 2026 forecasts cannot be
scored. A pre-registered rehearsal applied the same rules from September 2025, froze them, and scored them once on
October 2025 to September 2026. Monthly receipts reached 15.5% error and quarterly receipts 13.4% (rolling benchmarks
14.0% and 9.99%); 8 of 12 months fell inside the 80% range. Routine pesos stayed weak at 42.8%. Every miss came in
July to September 2026, when receipts rose to 156 a month against a frozen 88.8, the growth reported in SO1. A frozen
forecast held for about eight to nine months; the dashboard re-forecasts monthly for this reason.

### The disease chain

| Link | Result |
|---|---|
| Weather → dengue cases | Passed (case forecast 27.5% vs 47.2%) |
| Dengue → public medicine tenders | Failed narrowly (best Holm p 0.053 at a 2-month lag; positive in every lag and both halves) |
| Public tenders → MedShield large orders | Failed twice (29 November 2026) |
| Dengue → MedShield sales | Failed (0 of 64 tests; 0 of 19 categories seasonal) |

Disease seasons are real and partly reach public procurement, in value more than in number of awards. They do not
reach MedShield's sales, because purchase timing follows the contracts the company receives (client, 2 December 2026).
Disease and weather therefore inform preparedness only (decision 017).

### After-the-fact checks

The checks below were run after the main results, mostly when client inputs arrived. None changes a pre-registered
pass or fail.

| Check | Registered in advance? | Result | Evidence |
|---|---|---|---|
| Stock-policy replay with client lead time and shelf life | No (post-hoc) | 84.8–91.4% served, 1.5–3.7% simulated expiry; policy order unchanged | `outputs/so4_client_inputs_20261202/` |
| Replay at original settings on the corrected catalog | No | 86.6% / 8.1% vs registered 87.0% / 7.8% | same |
| Lead-time and shelf-life sweep | No | Policy order kept in all 12 cells | `outputs/so4_segment_policy_20261121/` |
| EOQ over cost per order | No | 0.6–1.9 orders per ingredient a year | `outputs/eoq_client_inputs_20261202/` |
| Area score against next-year sales | No | Spearman 0.841, top-5 27 of 30; coverage weight adds nothing | `outputs/area_score_backtest_20261202/` |
| Dress-rehearsal forecast | **Yes** (`0e66254`) | Accuracy and ranges hold | `outputs/dress_rehearsal_20261202/` |
| Dengue → public tenders | **Yes** (`0e66254`) | Fail (Holm p 0.053) | `outputs/disease_tender_test_20261202/` |

## Recommended planning decisions

The evidence supports seven decisions for an institutional distributor of this kind, none of which authorizes procurement:

1. **Forecast order activity, plan pesos as a range.** Use the routine delivery-receipt forecast (14.0% monthly, 10.0%
   quarterly error) for workload, staffing and delivery scheduling (decision 031).
2. **Monthly baseline.** Use the six-month mean as the monthly reference and treat it as a floor: it ran 20–25% below
   actual sales during growth (Section 4.3.1).
3. **Budgets as ranges.** Present quarterly budgets as the 80% range, the one forecast output that passed, and finance to
   its upper end.
4. **Readiness for large orders.** Size working capital, supplier credit and delivery capacity to the large-order range
   (Sections 4.4.1–4.4.2) rather than forecasting the orders or pre-stocking specific products.
5. **Pesos before units.** Plan in pesos; unit estimates are price-based and far less accurate. Apply reorder rules only to
   the small steady base and order the rest on demand (Section 4.9).
6. **Weather and disease as early warning.** Use rainfall and disease alerts for readiness, not order quantities
   (decision 017).
7. **Choose the stock service level deliberately.** Use the Section 4.11.5 table to pick a target service level from the
   stock and expiry it costs; the single policy (87.0% at ₱12.6M) is the reference point, not a required choice.

The single change that would most improve planning is dated advance information on large orders (order or award date,
buyer type, value and delivery months, with coded buyers). Every test locates the remaining error there. A second is a
unit-of-measure master (pieces per billed unit for each product), which would let stock rules move from pesos to pieces.

None of the results authorizes procurement or replaces business judgment.
