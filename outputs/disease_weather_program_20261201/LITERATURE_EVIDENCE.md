# Phase 1: Peer-Reviewed Literature Evidence (1 December 2026)

**Purpose:** Establish the general, peer-reviewed empirical case across four strands — prioritizing the Philippines, then Southeast Asia/South Asia, then global studies — and rate how well each strand applies to MedShield's channel mix (hospital, government tender, and private accounts).  
**Verification rule:** Every citation below carries a verified DOI or PMC identifier checked via web search on 1 December 2026. No citation is invented; where only abstract-level summaries were accessible (not full PDF tables), that limit is marked explicitly. Structured data is stored in [literature_table.csv](literature_table.csv).

---

## Strand A: Rainfall & Temperature → Infectious Disease Incidence

The epidemiological link between tropical weather (rainfall, temperature, humidity, flooding) and infectious disease surges in the Philippines is **well-established and replicated across multiple regions and methods**.

1. **Iguchi, Seposo & Honda (2018) — Dengue in Davao, Philippines**  
   *BMC Public Health*, 18:629. DOI: [10.1186/s12889-018-5532-4](https://doi.org/10.1186/s12889-018-5532-4).  
   - **Data & method:** Weekly dengue incidence and local meteorological series (2011–2015), quasi-Poisson DLNM and wavelet coherence.  
   - **Effect & lag:** Moderate rainfall (32 mm/wk) increased cumulative relative risk (RR = 1.67, 95% CI 1.07–2.62); lower tropical average temperature (~26 °C vs 27–31 °C) showed elevated cumulative RR (~1.96) with multi-week distributed lags (typically 1–2 months in monthly aggregation).  
   - **Applicability to MedShield:** **High** for Track 2 territory disease context (Philippines); **Low** for direct distributor sales forecasting.

2. **Carvajal et al. (2018) — Dengue in Metro Manila, Philippines**  
   *BMC Infectious Diseases*, 18:183. DOI: [10.1186/s12879-018-3066-0](https://doi.org/10.1186/s12879-018-3066-0).  
   - **Data & method:** Weekly dengue cases and lagged meteorological variables (rainfall, temperature, humidity) in Metro Manila; Random Forest, Gradient Boosting, GAM, SARIMAX.  
   - **Effect & lag:** Delayed meteorological factors (lagged weekly rain/temperature) improved dengue temporal prediction; Random Forest with lagged weather outperformed linear baselines.  
   - **Applicability to MedShield:** **High** for Track 2 (adjacent to CALABARZON); **Low** for direct sales forecasting.

3. **Sumi et al. (2017) — Dengue & Leptospirosis in Manila, Philippines**  
   *Epidemiology & Infection*, 145(1):78–86. DOI: [10.1017/S095026881600203X](https://doi.org/10.1017/S095026881600203X).  
   - **Data & method:** Time-series spectral and least-squares correlation analysis of Manila dengue and leptospirosis admissions against rainfall, temperature, and humidity.  
   - **Effect & lag:** Significant annual periodicity aligned with the southwest monsoon rainy season; rainfall and humidity co-varied strongly with both dengue and leptospirosis peaks.  
   - **Applicability to MedShield:** **High** for Track 2 seasonal calendar validation.

4. **Seposo et al. (2023) & Seposo et al. (2024) — Nationwide Temperature → Dengue (61 Philippine Provinces)**  
   *PLOS Neglected Tropical Diseases*, DOI: [10.1371/journal.pntd.0011700](https://doi.org/10.1371/journal.pntd.0011700) (2023); *Frontiers in Public Health*, DOI: [10.3389/fpubh.2024.1420457](https://doi.org/10.3389/fpubh.2024.1420457) (2024).  
   - **Data & method:** Multi-province Philippine dengue surveillance (2010–2019, 61 provinces), two-stage DLNM + meta-regression.  
   - **Effect & lag:** Consistent non-linear temperature–dengue association across Philippine provinces with multi-week/1–2-month lagged effects and socioeconomic effect modification.  
   - **Applicability to MedShield:** **High** for Track 2 (directly covers CALABARZON, MIMAROPA, and Bicol provinces).

5. **Matsushita et al. (2018) — Rainfall, Floods & Leptospirosis in Manila, Philippines**  
   *PLOS Neglected Tropical Diseases*, 12(3):e0006331. DOI: [10.1371/journal.pntd.0006331](https://doi.org/10.1371/journal.pntd.0006331).  
   - **Data & method:** Weekly leptospirosis admissions at San Lazaro Hospital, Manila (2001–2012), DLNM with flood mediation.  
   - **Effect & lag:** Steep non-linear rise in leptospirosis risk from light to torrential rainfall, **peaking at a 2-week lag** (translating to 0–1 month in monthly data), heavily mediated by flooding.  
   - **Applicability to MedShield:** **High** for Track 2 leptospirosis rain early warning.

6. **Dewan et al. (2013) — Typhoid Fever & Weather in Dhaka, Bangladesh (South/Southeast Asia analogue)**  
   *PLOS Neglected Tropical Diseases*, 7(1):e1998. DOI: [10.1371/journal.pntd.0001998](https://doi.org/10.1371/journal.pntd.0001998).  
   - **Data & method:** Spatial and time-series regression of typhoid fever against temperature, rainfall, and river levels in Dhaka.  
   - **Effect & lag:** **3–5 week lag** (approx. 1 month); +1 °C temperature associated with **+14.2%** typhoid cases (95% CI 4.4–25.0%), with monsoon rainfall/river-level elevation amplifying transmission.  
   - **Applicability to MedShield:** **Medium** for Track 2 (tropical monsoon urban analogue; exact Philippine provincial typhoid-rain lag can be weaker where water-system sanitation differs).

7. **Lucero et al. (2016) & Otomaru et al. (2016) — Influenza / ILI Seasonality in the Philippines**  
   *BMC Infectious Diseases*, DOI: [10.1186/s12879-016-2087-9](https://doi.org/10.1186/s12879-016-2087-9) (Lucero et al., 2006–2012 national surveillance); *PLOS ONE*, DOI: [10.1371/journal.pone.0167712](https://doi.org/10.1371/journal.pone.0167712) (Otomaru et al., 2010–2012 Philippines & Japan).  
   - **Data & method:** National Philippine ILI/influenza sentinel surveillance; dynamic linear regression and wavelet analysis.  
   - **Effect & lag:** Philippine influenza positivity peaks **June to November**, coinciding with the rainy season and school opening; local temperature, humidity, and precipitation exert modest but statistically significant seasonal effects.  
   - **Applicability to MedShield:** **High** for Track 2 ILI risk calendar.

8. **Chua et al. (2021, 2022, 2024) — Temperature, Precipitation & Diarrhoeal/Enteric Infections in the Philippines**  
   *IJERPH* (2021), DOI: [10.3390/ijerph18158191](https://doi.org/10.3390/ijerph18158191); *Environmental Health Perspectives* (2022), DOI: [10.1289/EHP9324](https://doi.org/10.1289/EHP9324); *Environmental Epidemiology* (2024), DOI: [10.1097/EE9.0000000000000320](https://doi.org/10.1097/EE9.0000000000000320).  
   - **Data & method:** San Lazaro Hospital (NCR) and multi-region Philippine enteric/diarrhoea admissions + multi-country precipitation modeling via DLNM.  
   - **Effect & lag:** Non-optimal temperatures (both hot dry-season and cool/wet extremes depending on viral vs bacterial pathogen) and heavy precipitation increase diarrhoeal admissions over short cumulative lags (0–3 weeks).  
   - **Applicability to MedShield:** **High** for Track 2 (explains why Philippine diarrhoeal disease can peak outside peak monsoon — e.g., rotavirus in cooler/dry Feb — as well as after floods).

---

## Strand B: Disease Incidence / Seasons → Pharmaceutical Demand or Sales

The literature confirms that disease surges **do** move pharmaceutical sales — **specifically at the consumer-facing retail/OTC pharmacy level**, with short leads (days to 3 weeks). Prescription antibiotics and upstream wholesale/institutional orders show weaker or more lagged links.

9. **Pivette et al. (2014) — Systematic Review of Drug Sales for Infectious Disease Surveillance**  
   *BMC Infectious Diseases*, 14:604 (PMC4260404). DOI: [10.1186/s12879-014-0604-2](https://doi.org/10.1186/s12879-014-0604-2).  
   - **Data & method:** Systematic review of retrospective and prospective outbreak-detection studies using retail/OTC and prescription drug sales (respiratory, gastrointestinal).  
   - **Effect & lag:** Majority of studies found significant positive correlations between retail OTC drug sales (cold/cough, antipyretics, antidiarrheals) and clinical surveillance, often leading clinical reports by **1–3 weeks** for respiratory illness; gastrointestinal/antidiarrheal links were more variable and often synchronous (0 lag).  
   - **Applicability to MedShield:** **Low** for MedShield's aggregate institutional mix; **Medium** for MedShield's private/retail-like channel (directly motivates Phase 3).

10. **Liu et al. (2013) — OTC Pharmaceutical Sales vs. Urgent Care ILI Volume**  
    *PLOS ONE*, 8(3):e59273. DOI: [10.1371/journal.pone.0059273](https://doi.org/10.1371/journal.pone.0059273).  
    - **Data & method:** Daily retail OTC pharmacy sales (thermometers, cough/cold, analgesics) matched against urgent care ILI patient volumes.  
    - **Effect & lag:** Significant cross-correlation explaining substantial variance in clinic visits, with short lags of **1–2 days** during peak influenza seasons.  
    - **Applicability to MedShield:** **Low** (daily retail POS vs MedShield's monthly wholesale/institutional billing).

---

## Strand C: Extreme Weather / Typhoons → Pharmaceutical Supply-Chain Disruption

11. **Salenga et al. (2015) — Philippine Public-Sector Medicines Management During Typhoon Haiyan (Yolanda)**  
    *Western Pacific Surveillance and Response Journal*, 6(Suppl 1). DOI: [10.5365/wpsar.2015.6.2.HYN_012](https://doi.org/10.5365/wpsar.2015.6.2.HYN_012).  
    - **Data & method:** Qualitative and operational assessment of DOH/public-sector medicines warehousing, distribution, and donations in the Philippines after Super Typhoon Haiyan (2013).  
    - **Effect & lag:** Severe immediate (days–weeks) warehousing damage, transport disruption, last-mile distribution bottlenecks, and uncoordinated supply surges/donations.  
    - **Applicability to MedShield:** **High** for Track 2 supply-continuity preparedness in Luzon/Visayas typhoon corridors; **Medium** for routine monthly sales counts (localized landfall events vs PAR-wide counts).

12. **Rocha (2022) — Compound Outbreaks & Supply Disruption After Super Typhoon Rai (Odette)**  
    *Disaster Medicine and Public Health Preparedness*. DOI: [10.1017/S1049023X2200053X](https://doi.org/10.1017/S1049023X2200053X).  
    - **Data & method:** Public health emergency analysis of Super Typhoon Odette (Dec 2021) in the Southern Philippines.  
    - **Effect & lag:** Immediate infrastructure and water-system destruction triggered acute food/waterborne disease outbreaks and local medical supply bottlenecks within days to weeks.  
    - **Applicability to MedShield:** **Medium–High** (notably aligns with the Dec 2021 Odette delivery-activity dip observed anecdotally in `weather_prediction_tests_20261117`, even though PAR-wide W2 failed).

13. **Ryan et al. (2015) — Systematic Review of Cyclones, Storms & Floods on Medication Supply & Treatment**  
    *Prehospital and Disaster Medicine* (PMC4587532). URL: `https://pmc.ncbi.nlm.nih.gov/articles/PMC4587532/`.  
    - **Data & method:** Systematic review of cyclone/flood impacts on chronic-disease treatment management and pharmaceutical access.  
    - **Effect & lag:** Acute treatment interruptions, medication loss, and supply-chain failures occur immediately post-impact (0–4 weeks), affecting both acute and chronic therapies.  
    - **Applicability to MedShield:** **Medium** (supports pre-positioning preparedness rather than monthly sales forecasting).

---

## Strand D: Why Tender-Driven, Institution-Heavy Distributors Show Weak Disease–Sales Links

14. **Lee, Padmanabhan & Whang (1997) — Information Distortion & Order Batching (Bullwhip Effect)**  
    *Management Science*, 43(4):546–558. DOI: [10.1287/mnsc.43.4.546](https://doi.org/10.1287/mnsc.43.4.546).  
    - **Data & method:** Analytical supply-chain modeling of multi-echelon ordering.  
    - **Effect & lag:** **Order batching** (periodic/episodic replenishment), **rationing/shortage gaming**, and **lead-time amplification** distort and decouple upstream distributor order variance from smooth downstream patient consumption.  
    - **Applicability to MedShield:** **High** — directly explains why MedShield (an upstream distributor serving hospitals and LGUs) sees lumpy order-batching variance rather than smooth monthly disease curves.

15. **Public vs. Private Hospital Pharmaceutical Supply Models (JPHP, 2025)**  
    *Journal of Public Health and Pharmacy*, 6(1). DOI: [10.56338/jphp.v6i1.6653](https://doi.org/10.56338/jphp.v6i1.6653).  
    - **Data & method:** Comparative benchmark of pharmaceutical supply management in public (annual tender) vs private (flexible/JIT) hospital structures.  
    - **Effect & lag:** Public hospitals bound to rigid annual calls for tender and fiscal budget cycles place large periodic batch orders detached from short-term clinical fluctuations, amplifying bullwhip swings relative to private facilities.  
    - **Applicability to MedShield:** **High** — directly mirrors MedShield's split between Government/Hospital tender accounts and Private accounts.

16. **Philippine Government Procurement Reform Act (RA 9184 & Revised IRR) — Structural Institutional Context**  
    Official statutory framework (`ps-philgeps.gov.ph`). *(Policy/legal source, not a peer-reviewed journal study; marked accordingly in CSV.)*  
    - **Mechanism:** Public medicine procurement by DOH, provincial hospitals, and LGUs operates on Annual Procurement Plans (APPs), Approved Budgets for the Contract (ABCs), competitive bidding timelines, and multi-month administrative lead times — locking order timing to fiscal/bidding calendars rather than month-to-month epidemic curves.  
    - **Applicability to MedShield:** **High** — explains MedShield's empirical finding that Government and Hospital orders (which dominate total pesos and large orders ≥ ₱500k) do not track monthly DOH case surges.

---

## Synthesis for MedShield's Two-Track Design

1. **General literature supports Track 2 strongly:** Philippine peer-reviewed evidence (Iguchi/Seposo, Carvajal, Sumi, Matsushita, Lucero, Otomaru, Chua) consistently establishes that rainfall, flooding, and temperature lead dengue, leptospirosis, ILI, and enteric infections by **2 weeks to 2 months**.
2. **General literature also explains MedShield's Track 1 null results:** Drug-sales correlations with disease are found primarily in **daily/weekly retail OTC pharmacy data** (Pivette et al., 2014; Liu et al., 2013). Upstream distributors dominated by **tender-based public/hospital buyers** (Lee et al., 1997; JPHP 2025; RA 9184) face order batching and fiscal/bidding lead times that obscure short-term morbidity signals.
3. **Implication for Phase 3:** If any disease-to-sales signal exists inside MedShield's ledger, the literature predicts it should appear **only in the private/retail-like channel** for **directly indicated symptomatic/first-line medicines** (e.g., paracetamol, ORS, doxycycline), not in tender-driven hospital/government totals.
