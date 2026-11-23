# RRL sources: Disease & Weather Medicine Outlook (searched 23 November 2026)

Supports decision 033 and the Stage 1 result. Found via Consensus, PubMed and web search. Figures come from abstracts,
not full texts: **open and verify every entry (authors, year, journal, finding) before citing.** Pre-2021 entries are
marked *foundational* (the main RRL prefers 2021–2026; see `rrl_sources_2021_2026.md`).

## A. Weather → dengue and leptospirosis in the Philippines (supports the early warning and Stage 1)

| Source | Year | Finding (to verify) | Use in paper |
|---|---|---|---|
| [Olana et al., Spatial distribution and comparative forecasting of dengue resurgence in the Philippines (2025–2027), *Transboundary and Emerging Diseases*](https://consensus.app/papers/details/w:a3e5faef-8b4d-490f-904d-b075238c38e6/?utm_source=claude_code) | 2025 | Monthly provincial dengue 2017–2024 (1.9M cases); peaks Jul–Sep; train to 2023, test 2024; NNAR best of SARIMA, RF, LSTM, TBATS, Prophet | Closest national analogue: same period, same test year; our 27.5% WAPE can be discussed beside it. Uses case history only, no weather |
| [Cruz et al., Current and lagged associations of meteorological variables and Aedes indices with dengue in the Philippines, *PLoS NTD*](https://consensus.app/papers/details/w:81051f92-f3ce-49b3-8af3-bccab8bcf60d/?utm_source=claude_code) | 2024 | Rain and diurnal temperature range explain dengue; DTR and minimum temperature 1–2 months ahead; useful for early warning | Supports rain/temperature as early-warning signals and adding temperature in v1 |
| [Sandoval et al., Spatiotemporal trends in leptospirosis in the Philippines, 2015–2024, *Frontiers in Public Health*](https://doi.org/10.3389/fpubh.2026.1871644) | 2026 | 10-year national surveillance analysis in a climate / One Health context | Current national leptospirosis context |
| [Almazar et al., Leptospirosis in Southeast Asia, *Trop. Med. Infect. Dis.*](https://doi.org/10.3390/tropicalmed11010018) | 2026 | Heavy rainfall and flooding drive transmission; seroprevalence high but variable; diagnostic gaps | Why reported leptospirosis is sparse and noisy (our Stage 1 fail) |
| [Matsushita et al., Non-linear and lagged relationship between rainfall and leptospirosis; role of floods, Philippines, *PLoS NTD*](https://doi.org/10.1371/journal.pntd.0006331) | 2018 | Manila: lagged, non-linear rain → leptospirosis effect, partly through floods | *Foundational*; matches our rain → leptospirosis result (ρ +0.46 at 1 month) |
| [Sumi et al., Temperature, humidity and rainfall vs dengue and leptospirosis in Manila, *Epidemiology & Infection*](https://doi.org/10.1017/S095026881600203X) | 2017 | Seasonal patterns of both diseases correlate with weather | *Foundational* |
| [Pineda-Cortel et al., Modeling and predicting dengue in key Philippine regions using remote sensing, *Asian Pac. J. Trop. Med.*](https://consensus.app/papers/details/w:6f53d7c9-5735-49bb-a830-38dff88f40c6/?utm_source=claude_code) | 2019 | Satellite rainfall, land temperature, NDVI in ARIMA models; good fit for 2015 | *Foundational*; satellite weather (like our NASA POWER index) for dengue |

## B. Does weather improve short-term case forecasts? (explains our Stage 1 result)

| Source | Year | Finding (to verify) | Use in paper |
|---|---|---|---|
| [Johansson et al., Climate-driven vs seasonal dengue forecasts for Mexico, *Scientific Reports*](https://consensus.app/papers/details/w:acd26d71-056e-46fc-bb16-a1d857f85694/?utm_source=claude_code) | 2016 | Climate data **did not significantly improve** seasonal autoregressive models; recent and seasonal autocorrelation mattered most | *Foundational*, highly cited; same pattern as our dengue result (rain adds no skill beyond recent cases and season) |
| [Sesay et al., Probabilistic forecasting of monthly dengue: BiLSTM-NB vs mechanistic and count baselines, *PLOS Global Public Health*](https://consensus.app/papers/details/w:fdd3110a-091a-489c-8c6b-e62eab38a39e/?utm_source=claude_code) | 2026 | Rolling-origin, 1–3 months; adding lag-1 rainfall/temperature gave **small, non-significant gains** to a negative binomial GLM | Very close to our design (NB-GLM, rolling origin, climate ablation) and result; also warns NB-GLM ranges can under-cover |
| [Beal et al., Forecasting dengue: role of hydroclimate information in subseasonal to seasonal prediction, *GeoHealth*](https://consensus.app/papers/details/w:20f3d9c5-5009-4c36-afee-584122528f30/?utm_source=claude_code) | 2025 | Hydroclimate models skilful at **3–6 month** leads where autoregressive models fail; sea surface temperature best predictor | Future work: weather/ENSO may help at longer horizons; our test was 1–2 months only |

## C. Turning cases into medicine need: morbidity-based quantification (the Stage 3 method)

| Source | Year | Finding (to verify) | Use in paper |
|---|---|---|---|
| [MSH / USAID, Quantification of Health Commodities: A Guide to Forecasting and Supply Planning for Procurement](https://rhsupplies.org/activities-resources/publications/quantification-of-health-commodities-a-guide-to-forecasting-and-supply-planning-for-procurement) | grey lit. | Standard consumption, morbidity and proxy methods; morbidity = cases × standard treatment guidelines | **Main method source** for Stage 3 (cases × share treated × units per case) |
| [MSH Quantification manual (UK gov. host)](https://assets.publishing.service.gov.uk/media/57a08abc40f0b652dd000890/QuantificationManual.pdf) | grey lit. | Worked morbidity-based and consumption-based examples | Method detail, worked examples |
| [UNDP Health Implementation Guide: quantification and forecasting](https://healthimplementation.undp.org/functional-areas/health-product-management/quantification-and-forecasting/) | grey lit. | Consumption uses past use adjusted for stock-outs; morbidity uses incidence and standard treatment guidelines; use morbidity when consumption data is absent | Justifies morbidity method where MedShield's sales do not reflect need |
| [Shubbar et al., Medicine need estimation in Iraq's public health system, *Iraqi J. Pharm. Sci.*](https://consensus.app/papers/details/w:6eb11482-1b63-43f9-ae81-a4f648e5df78/?utm_source=claude_code) | 2026 | Consumption, morbidity and proxy methods in public-sector practice; budget and procurement limits cause shortages | Public procurement on budgets, as with MedShield's buyers |
| [Leonardi Vinci et al., European COVID-19 drugs calculation tool, *Eur. J. Hosp. Pharm.*](https://consensus.app/papers/details/w:f660c6c6-eacb-4111-9833-28e1b77eeae4/?utm_source=claude_code) | 2021 | Epidemic model → forecast patients → drugs needed from guideline doses and treatment length | **Closest analogue to the whole feature** (forecast cases → protocol → drug quantities) |

## D. Disease-linked decision support for medicine supply (positions the feature)

| Source | Year | Finding (to verify) | Use in paper |
|---|---|---|---|
| [Atek et al., Predictive DSS for COVID-19 response and medical logistic planning, *Digital Health*](https://consensus.app/papers/details/w:bd6cdfd9-80e0-4d78-97ff-6c49b774eeef/?utm_source=claude_code) | 2023 | DSS forecasting regional risk, ER attendances and medicine purchases (16% RMSPE) | A DSS that links disease forecasts to supply |
| [Khan et al., Hospital trust network features for medicines demand forecasting, *Discover AI*](https://consensus.app/papers/details/w:cea83021-88f3-45c1-957d-c142f7cb8aa4/?utm_source=claude_code) | 2026 | NHS 2019–2025; LightGBM best on RMSLE but **rolling means best on WAPE**; rolling-origin validation | Supports simple-mean references (mean_6) and rolling-origin testing |
| [Makanyadevi et al., Outbreak-linked smart drug inventory and supply chain tracking, CI2A conference](https://consensus.app/papers/details/w:e86ea7e8-deba-41b5-be94-669179505af1/?utm_source=claude_code) | 2026 | System merging outbreak prediction with drug stock alerts | Conference paper, no validation reported; cite only as a similar idea, if at all |
| [Romanello et al., 2024 Lancet Countdown on health and climate change, *Lancet*](https://doi.org/10.1016/S0140-6736(24)01822-1) | 2024 | Record heat and climate extremes increasingly affect health | Background on climate-sensitive disease |

## F. Added in a second search round (23 November 2026)

| Source | Year | Finding (to verify) | Use in paper |
|---|---|---|---|
| [Kapobe et al., Morbidity-based forecasting improves accuracy of malaria commodity quantification in Zambia, *Open J. Business and Management*](https://consensus.app/papers/details/w:a9ac7120-ba94-425c-bdd3-824eb14f4c0f/?utm_source=claude_code) | 2026 | National data 2022–2025: morbidity-based forecasts beat consumption-based by ~36–76% error reduction (Wilcoxon, Diebold–Mariano) | **Strongest support for Stage 3**: cases × protocol can beat past-sales methods for disease-linked medicines. Check journal quality |
| [Argadiredja et al., Medicine requirements for pediatric ALL in Indonesia: a morbidity-based approach, *Risk Manag. Healthc. Policy*](https://consensus.app/papers/details/w:d62fadd5-71fe-4e6c-9d7d-66be89418648/?utm_source=claude_code) | 2026 | Incidence × standardized regimens × prices from the national e-catalogue → national drug quantities and budget | Recent Southeast Asian worked example of the exact Stage 3 arithmetic |
| [Angula et al., AI/ML for forecasting medication demand in public pharmaceutical systems: systematic review, *GSC Biol. Pharm. Sci.*](https://consensus.app/papers/details/w:5dd348ba-87a6-45e1-9925-aae92fab6194/?utm_source=claude_code) | 2024 | 13 studies; linear regression and random forest dominate; data quality and organizational barriers | Background; supports keeping models simple |
| [Kokkaew et al., Environmental drivers and ML forecasting of leptospirosis, five provinces, Thailand, *Int. J. Environ. Health Res.*](https://consensus.app/papers/details/w:192c00b5-1ce3-4bb3-9d40-2b3dab8aba74/?utm_source=claude_code) | 2026 | 1-month-ahead; rain lag 2–3 months ρ 0.41; but **recent incidence dominated** (55.6% importance) vs rainfall ~5%; skill varied widely by province (R² 0.06–0.68) | Same pattern as our Stage 1: history beats weather; leptospirosis is province-dependent |
| [Nelson et al., Predicting climate-sensitive water-related disease (leptospirosis, typhoid, dengue) in Fiji, *J. Climate Change and Health*](https://consensus.app/papers/details/w:440b0a4c-8ffc-4e1f-8b68-8b301352f06e/?utm_source=claude_code) | 2022 | Seasonality the most common predictor; rainfall explained 1–8% of variation; recommends **pre-positioning treatment resources** by season and rain peaks | Directly supports the outlook's purpose (preparedness, not sales) |
| [Gunathilaka et al., Spatiotemporal patterns and climate influences on leptospirosis in Sri Lanka 2009–2024, *BMC Infect. Dis.*](https://consensus.app/papers/details/w:89c3e13e-30ea-4e7c-b71c-fe0e443bc7d5/?utm_source=claude_code) | 2026 | District monthly cases with **NASA POWER** climate; rainfall and humidity effects at 1–3 month lags; hotspots | Same climate source as our rain severity index |
| [Wu et al., Ensemble approaches for short-term dengue forecasts: a global evaluation, *PNAS*](https://consensus.app/papers/details/w:92d8ec46-743a-4d53-a296-5d7fdd002b39/?utm_source=claude_code) | 2025 | Province-level 1–3 month forecasts in 180+ locations (incl. Malaysia, Thailand); no single model best everywhere; ensembles consistently top 3 | Future work: ensemble for v1; supports province-level design |
| [Leung et al., Systematic review of dengue outbreak prediction models, *PLoS NTD*](https://consensus.app/papers/details/w:137d2184-014c-42d0-8d00-2072be075cc4/?utm_source=claude_code) | 2023 | 99 models: all used climate; ~20% reported **no validation**, only 5% external validation | Justifies our pre-registered, held-out, baseline-compared test as a methodological strength |

## E. Gap this feature addresses (for Chapter 2 synthesis)
- Philippine studies forecast dengue cases (Olana 2025) or link weather to disease (Cruz 2024; Matsushita 2018), but stop
  at **cases**. None found turns provincial case forecasts into **medicine quantities matched to a distributor's catalogue**.
- Quantification guides (MSH, UNDP) give the morbidity method for **annual national procurement**, not monthly provincial
  outlooks for a private distributor.
- The closest analogue (Leonardi Vinci 2021) is COVID-19 hospital-specific, not climate-sensitive endemic disease.
- Recent studies (Johansson 2016; Sesay 2026) agree with our result: weather adds little to **1–2 month** case forecasts.
  Beal 2025 suggests it may help at **3–6 months**, a limit and future direction for this study.
