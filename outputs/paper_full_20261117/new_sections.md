# 4.11 Seasonal preparedness: disease and weather inform planning (SO3)

## 4.11.1 Design

Earlier tests found no supported link between disease or weather data and sales: 0 of 64 pre-registered disease–category
tests survived correction, and the disease incidence (DII) and rainfall severity (RSI) indices showed no significant
association with detrended monthly sales. The study therefore changed where these data enter the system (decision 017).
Disease and weather **inform planning** (when to prepare and what a seasonal buffer would cost). They do **not** drive
forecasts. The analysis (`outputs/surge_preparedness_20261117`) used DOH weekly reported cases by province (2021–2025, 15
diseases), PAGASA tropical cyclones entering the Philippine Area of Responsibility (PAR, 2021–2024) and PAGASA daily
rainfall from Science Garden and Port Area, a Metro Manila proxy for the territory.

## 4.11.2 Observed risk calendar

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

## 4.11.3 Do surge alerts come before sales rises?

An alert fired when territory cases exceeded the 75th percentile of the same calendar month in earlier years, or when a
typhoon or super typhoon entered PAR. A hit was a rise of at least 10% in an exposed category's routine sales in that
month or the next. Under the pre-registered rule (one-sided Fisher test, Holm correction over eight alert types), only
the diarrhoeal alert passed. It fired in 28 of 36 months because reported cases rose every year, so it reflects a trend,
not distinct surges, and it is not a usable early warning. The other seven alerts were not useful. After strong
typhoons, exposed sales were *less* likely to rise (45% vs 73%).

## 4.11.4 Can weather drive predictions in other roles?

Two further pre-registered tests (`outputs/weather_prediction_tests_20261117`) gave weather its strongest fair chance:

- **W1, weather drives forecast uncertainty.** Season-specific 80% forecast ranges (wet June–October vs dry) covered 66.1%
  of 62 months (55.2% and 75.8% by half), against a 75–85% rule. The normal ranges covered 67.7%. **Failed.**
- **W2, typhoons disrupt deliveries.** Across 25 typhoon and super-typhoon events, routine delivery documents per working
  day were unchanged (median ratio 1.03; 12 of 25 lower; one-sided Wilcoxon p = 0.43). **Failed.** This did not confirm
  the exploratory observation in 4.11.3.

## 4.11.5 Rain and temperature come before disease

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

## 4.11.6 Discussion

Weather and disease were tested as drivers of demand, of forecast uncertainty and of delivery disruption. None was
supported. The most likely explanation is the buyer mix: about 28% of sales are programme and hospital products, and
large tender orders follow budget and procurement cycles rather than current case counts. The system keeps these data
where they are defensible: an observed risk calendar, a "this month" risk indicator, a planner-chosen buffer
scenario (4.13.3), and, after 4.11.5, rainfall as a short-lead early warning of disease in a territory.

# 4.12 Prediction targets that work (SO3)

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

# 4.13 Prescriptive benefit and sensitivity (SO4)

## 4.13.1 Benefit at equal service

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

## 4.13.2 Sensitivity to missing operating inputs

MedShield confirmed that it does not record supplier lead times, holding and ordering costs, or billed units
(decision 019). Lead time (7–30 days) and holding cost (15–35%) are therefore assumption ranges anchored on public
sources: a commonly cited 20–30% annual carrying cost [S1, S2], 2–3 days for drugstore replenishment with longer
provincial deliveries [S3], and about 14 days for delivery after award in DOH procurement [S4]. The conclusion holds
across the full ranges. Lead time changes the size of the saving more than the service target does, and a 98% target
raises stock by 30–45% for about one point of service.

## 4.13.3 Seasonal buffer scenario

For each product category exposed to a seasonal disease, the Planning page shows the extra stock a planner-chosen
+20/40/60% buffer would require, based on mean routine monthly sales in that category's outbreak months. At +40%, the
largest is antibacterials at ₱203,312 a month. This is a scenario, labelled as such, and authorizes no purchase.

# 4.14 Backtest replay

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

# 4.15 System features for decision support (SO5)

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

# 4.16 Objective evaluation summary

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
