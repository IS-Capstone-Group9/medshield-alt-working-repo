# SO3 — Disease, weather and the Medicine Outlook: draft paper sections (23 November 2026)

Draft text for Chapters 2, 4 and 5. SO3 (approved, decision 034) includes "to use disease and weather data for seasonal
preparedness only". Evidence: decisions 017, 033; `outputs/preseason_procurement_test_20261123`,
`outputs/disease_outlook_stage1_20261123`, `outputs/disease_outlook_20261123`, earlier registered studies cited inline.
Citations come from `rrl_medicine_outlook_20261123.md` and must be verified against full texts before submission.
Numbers in [brackets] point to the evidence folder for each claim.

---

## Chapter 2 — Review of related literature (new subsection)

### 2.x Climate-sensitive disease, short-term case forecasting, and morbidity-based medicine quantification

**Weather and disease in the Philippines.** Rainfall and temperature are consistently associated with dengue and
leptospirosis in the Philippines. In Manila, rainfall has a lagged, non-linear effect on leptospirosis, partly through
flooding (Matsushita et al., 2018), and both diseases follow meteorological seasonality (Sumi et al., 2017). Across three
Philippine cities, rainfall and the diurnal temperature range explained dengue variation, with temperature measures
associated with cases one to two months later (Cruz et al., 2024). Satellite-derived rainfall and land-surface temperature
have been used to model regional dengue incidence (Pineda-Cortel et al., 2019). Similar lagged rainfall effects on
leptospirosis are reported in Thailand (Kokkaew et al., 2026) and Sri Lanka, the latter using NASA POWER climate data
(Gunathilaka et al., 2026).

**Short-term case forecasting.** National Philippine dengue forecasting has compared SARIMA, neural-network,
random-forest, LSTM, TBATS and Prophet models on monthly provincial data from 2017 to 2024, with 2024 as the test year
(Olana et al., 2025). Province-level forecasts one to three months ahead across more than 180 locations show that no
single model is best everywhere, while ensembles rank consistently near the top (Wu et al., 2025). A recurring finding is
that climate inputs add little to *short* horizons once recent cases and seasonality are modelled: climate did not
significantly improve seasonal autoregressive dengue forecasts in Mexico (Johansson et al., 2016); lag-1 rainfall and
temperature produced small, non-significant gains for a negative binomial model in Sierra Leone (Sesay et al., 2026); and
recent incidence dominated leptospirosis forecasts in Thailand (Kokkaew et al., 2026). Hydroclimate information becomes
useful mainly at three- to six-month leads, where autoregressive models fail (Beal et al., 2025). Methodological reviews
note that about one in five published dengue prediction models reported no validation and only 5% reported external
validation (Leung et al., 2023).

**From cases to medicine quantities.** Standard quantification guidance distinguishes consumption-based, morbidity-based
and proxy methods; the morbidity method multiplies expected cases by standard treatment guidelines and is preferred where
consumption data do not reflect need (Management Sciences for Health; UNDP). Recent applications include national
morbidity-based estimates of paediatric leukaemia medicines in Indonesia (Argadiredja et al., 2026) and a comparison in
Zambia where morbidity-based forecasts of malaria commodities outperformed consumption-based forecasts (Kapobe et al.,
2026). The closest analogue to an end-to-end tool is the European COVID-19 drugs calculation tool, which converted
epidemic-model patient forecasts into drug quantities from guideline doses (Leonardi Vinci et al., 2021).

**Gap.** Philippine studies forecast or explain disease cases but stop at cases; quantification guides address annual
national procurement; and the closest end-to-end tool concerns COVID-19 in hospitals. In this search, no study was found
that converts provincial forecasts of climate-sensitive endemic disease into monthly medicine quantities matched to a
private distributor's catalogue. This study addresses that gap while testing, rather than assuming, whether weather adds
forecast skill.

---

## Chapter 4 — Results and discussion (SO3, preparedness component)

### 4.x.1 Disease and weather do not move MedShield's sales

Weather precedes disease in MedShield's territory. In a pre-registered test (2021–2025, seven provinces), rainfall severity
preceded higher dengue and leptospirosis one month later (leptospirosis ρ = +0.46, dengue ρ = +0.25; Holm-adjusted
p < 0.001), and the association held for rainfall that was unusual for the time of year and for observed PAGASA station
rainfall [rain_disease_test_20261118].

Disease, however, did not precede MedShield's sales. None of 64 pre-registered disease–category pairs was supported after
Holm correction [category_disease_test_20261115]; no therapeutic category showed reliable seasonality; a territory-matched
test covering 80% of sales failed [quezon_disease_sales_test_20261118]; and weather did not improve forecast ranges or
predict delivery disruption [weather_prediction_tests_20261117]. A final pre-registered test asked whether infection-related
medicines sell more before the season (April–June) or during its July–October peak. Neither held: April–June sales were
1.16 times the rest of the year (Holm p = 0.44) and July–October 0.99 times (p = 0.54); none of 14 secondary tests passed
[preseason_procurement_test_20261123]. Exploratory charts agree: within the same year, antibiotic sales were 0.82 times and
respiratory medicines 0.74 times as high in rainy months as in dry months, and large tender orders drive monthly swings
[weather_disease_descriptive_20261123].

*Discussion.* Retail and over-the-counter sales track respiratory illness elsewhere (see Section 2.x), but MedShield sells
mainly to hospitals and government programmes that order on budget and tender cycles. The result is consistent across
category, territory, timing and weather tests, and it is reported as a pre-registered negative finding. Accordingly,
disease and weather are not used as sales-forecast inputs (decision 017).

### 4.x.2 A disease case forecast, and what weather adds

Because the territory's need for treatment can be estimated even when MedShield's sales do not follow it, a
pre-registered Stage 1 test evaluated one-month-ahead forecasts of reported cases per province (seven provinces, rolling
origin, every month of 2024–2025). A negative binomial model with province, calendar month, recent cases and population
exposure was compared with "same month last year", "calendar-month mean", and the same model without rainfall
[disease_outlook_stage1_20261123].

| Disease (1 month ahead) | With rainfall | Without rainfall | Best simple rule | Verdict |
|---|---|---|---|---|
| Dengue | 27.5% | 28.6% | 47.2% | Usable; rainfall adds no skill |
| Leptospirosis | 67.2% | 66.3% | 71.4% | Fail (2025) |
| Typhoid (secondary) | 48.4% | 47.0% | 77.8% | As dengue; reported only |

*Note:* WAPE over 7 provinces × 24 months.

Dengue cases were forecast substantially better than simple rules in both years (2024: 29.7% vs 51.2%; 2025: 25.3% vs
43.0%), with 83% of actual values inside the 80% range. Rainfall did not add measurable skill (better in 88 province-months,
worse in 80; sign test p = 0.29). Leptospirosis counts were too sparse to forecast reliably (1,539 cases in two years).

*Discussion.* These results match the literature: climate inputs add little at one- to two-month horizons once recent
cases and seasonality are modelled (Johansson et al., 2016; Sesay et al., 2026; Kokkaew et al., 2026). Rainfall therefore
remains an *early-warning* signal — it precedes disease — but it is not described as improving the forecast.

### 4.x.3 The Disease & Weather Medicine Outlook

The outlook applies the morbidity method: expected cases × share of cases treated × units per treatment course, at low,
mid and high values (decision 033). The treatment map covers 12 regimens for dengue, leptospirosis and typhoid; each dose
was checked against the cited guidelines (PSMID/DOH 2010 leptospirosis CPG; PSMID 2017 typhoid CPG; WHO 2025 arboviral
guidelines), which corrected the typhoid ceftriaxone course to 2–3 g daily for 14 days. All ten generics appear in
MedShield's 2017–2026 sales [disease_outlook_20261123].

For October 2026, the outlook expects about 1,194 reported dengue cases (80% range 493–2,035) across the seven provinces,
with leptospirosis (46) and typhoid (86) shown as typical-October scenarios. Mid territory need includes about 19,000
paracetamol 500 mg tablets, 3,300 litres of isotonic fluids, 2,100 ORS sachets, 1,100 ceftriaxone 1 g vials and 640
penicillin G vials. Ranges are wide because the low and high values of cases, treatment shares and doses are combined.
The outlook is served through a hash-pinned Databricks table and gateway route and shown in the Planning workspace,
labelled as territory need and not a sales forecast; when the table cannot be verified, the dashboard shows an unavailable
state with no substitute values.

*Discussion.* The outlook turns a negative sales finding into a usable planning aid: it tells MedShield when and where
treatment need is likely to rise and which medicines it already carries, without claiming to predict its own sales.
Consistent with SO3, it supports seasonal preparedness only and authorizes no purchase.

---

## Chapter 5 — Conclusions, limitations and recommendations (additions)

**Conclusion.** Weather precedes disease in MedShield's territory, but disease does not drive MedShield's sales, which
follow institutional budget and tender cycles. Dengue cases can be forecast one month ahead with 27.5% error, without
benefit from rainfall. Combining this forecast with guideline-based treatment courses yields a territory medicine-need
outlook that supports seasonal preparedness.

**Limitations.**
1. Reported cases understate true illness; the outlook estimates treatment need for reported cases only.
2. The treatment map was checked against published guidelines but not clinically reviewed; shares of cases treated,
   fluid and ORS amounts, and some durations are assumptions.
3. Ranges are wide because three uncertain quantities are multiplied.
4. Only seven provinces have DOH case data under the approved mapping, and only dengue, leptospirosis and typhoid are
   covered.
5. Weather was tested at one- to two-month horizons only; temperature and ENSO were not included.
6. The outlook estimates need across the territory, not MedShield's share of it.

**Recommendations.**
1. *For MedShield:* use July–November as the preparedness window; review the monthly outlook before tender and stocking
   decisions for infection-related lines; approach hospitals and LGUs in April–June for pre-season supply.
2. *For the outlook:* keep it labelled as a planning aid, not clinical advice (decision 071; no clinical review is
   required); add rabies post-exposure and diarrhoeal disease (ORS,
   zinc), which MedShield already sells; refresh monthly as DOH data arrive.
3. *For future research:* test temperature and ENSO at three- to six-month horizons, where hydroclimate information is
   reported to help (Beal et al., 2025); evaluate ensembles (Wu et al., 2025); and, if MedShield records order dates and
   customer types, retest whether retail-facing accounts respond to disease where institutional accounts do not.
