# Phase 5: Manuscript Updates for Chapters 2–5 (1 December 2026)

**Scope:** Drop-in academic prose and tables integrating Phases 0–4 of the Disease & Weather Evidence Program into the MedShield capstone manuscript (`docs/chapters/MedShield_Chapters_1_to_5_Proposed_Objectives_Draft_20261106.md` and the complete manuscript assembly). All citations carry verified DOIs/PMC IDs from [LITERATURE_EVIDENCE.md](LITERATURE_EVIDENCE.md); all local numbers reconcile to [BENCHMARK.md](BENCHMARK.md) and [sales_link_test/results.json](sales_link_test/results.json).

---

## Chapter 2 Addition — Review of Related Literature (Weather, Disease, and Pharmaceutical Demand)

### 2.1.1 Climate–Disease Dynamics in the Philippines and Tropical Asia
Peer-reviewed epidemiological studies consistently demonstrate lagged, non-linear relationships between meteorological variables and infectious disease incidence in the Philippines. Using distributed lag non-linear models (DLNMs), Iguchi, Seposo, and Honda (2018; DOI: `10.1186/s12889-018-5532-4`) found that moderate weekly rainfall (32 mm/wk) increased cumulative dengue risk (RR = 1.67, 95% CI 1.07–2.62) in Davao, while Carvajal et al. (2018; DOI: `10.1186/s12879-018-3066-0`) and Sumi et al. (2017; DOI: `10.1017/S095026881600203X`) confirmed monsoon-aligned lagged weather associations for dengue in Metro Manila. Nationwide two-stage DLNM assessments across 61 Philippine provinces (Seposo et al., 2023, DOI: `10.1371/journal.pntd.0011700`; 2024, DOI: `10.3389/fpubh.2024.1420457`) established consistent non-linear temperature–dengue links at multi-week to 1–2-month lags. For leptospirosis, Matsushita et al. (2018; DOI: `10.1371/journal.pntd.0006331`) demonstrated steep flood-mediated relative risks in Manila peaking at a 2-week lag after heavy rainfall. National sentinel surveillance confirms Philippine influenza-like illness (ILI) peaks during the June–November rainy and school-opening season (Lucero et al., 2016, DOI: `10.1186/s12879-016-2087-9`; Otomaru et al., 2016, DOI: `10.1371/journal.pone.0167712`). Enteric and diarrhoeal admissions in the Philippines respond to both non-optimal temperature extremes and heavy precipitation over 0–3-week lags (Chua et al., 2021, DOI: `10.3390/ijerph18158191`; 2022, DOI: `10.1289/EHP9324`; 2024, DOI: `10.1097/EE9.0000000000000320`), while tropical urban monsoon studies report 3–5-week rainfall/temperature lags for typhoid fever (+14.2% per +1 °C; Dewan et al., 2013, DOI: `10.1371/journal.pntd.0001998`).

### 2.1.2 Pharmaceutical Demand Sensitivity, Typhoon Disruption, and Institutional Attenuation
Syndromic surveillance literature establishes that infectious disease waves move **consumer-facing retail over-the-counter (OTC) drug sales** with short lead times: Pivette et al.'s systematic review (2014; DOI: `10.1186/s12879-014-0604-2`) and Liu et al. (2013; DOI: `10.1371/journal.pone.0059273`) found retail OTC respiratory and analgesic sales lead clinical ILI surveillance by 1–3 weeks (or 1–2 days in urgent-care daily tracking), whereas prescription antibiotics and gastrointestinal remedies show weaker or synchronous links. Extreme weather also disrupts medicine availability immediately after direct typhoon landfall through warehousing damage and transport bottlenecks (Salenga et al., 2015, DOI: `10.5365/wpsar.2015.6.2.HYN_012`; Rocha, 2022, DOI: `10.1017/S1049023X2200053X`; Ryan et al., 2015, PMC4587532). Crucially, however, supply-chain theory explains why upstream institutional distributors rarely observe smooth monthly morbidity curves in their order ledgers: **order batching, lead-time amplification, and shortage gaming** (Lee, Padmanabhan, & Whang, 1997, DOI: `10.1287/mnsc.43.4.546`) combined with rigid public hospital tendering and statutory Philippine bidding calendars under **RA 9184** (JPHP, 2025, DOI: `10.56338/jphp.v6i1.6653`) decouple upstream distributor billing from month-to-month community disease incidence.

---

## Chapter 3 Addition — Methodology (Two-Track Architecture, Pre-Registration, and Data Flow)

### 3.3.1 Two-Track Data Flow and Separation of Concerns
Following Decisions 017, 033, and 067, MedShield separates its analytical runtime into two non-overlapping tracks from Databricks Gold onward:

`DOH / PAGASA / NASA POWER / PSA → Databricks Bronze → Silver → Gold → Bridge Views → Express Gateway → Next.js Dashboard`

- **Track 1 — Sales Forecast (`Sales Forecasts`, `Inventory Planning`):** Consumes reconciled client sales only (`₱638,015,351.53`, 2017–2026-09). `mean_6` remains the reference forecast; disease and weather variables cannot enter or adjust sales forecasts unless a new pre-registered challenger beats `mean_6` under Decision 038 (paired block-bootstrap 90% CI below zero, both-halves improvement, and |bias| ≤ 15%).
- **Track 2 — Seasonal Preparedness (`Seasonal & Health`):** Consumes DOH surveillance, PAGASA/NASA POWER climate series, PSA population/CPI, cited clinical protocols (`protocol_map_v0_1`, pending clinical review gate G04), and hash-pinned literature benchmarks (`workspace.medshield_warehouse.reference_disease_literature_benchmarks_v1_candidate`, SHA-256 `d3e7a0d7848e…`) served fail-closed (`503` on outage or hash drift) via `GET /api/planning/disease-evidence` and enriched onto `GET /api/planning/disease-medicine-outlook`. Track 2 is validated against territory disease outcomes and published literature, never against distributor sales.

### 3.4.1 Pre-Registration Protocol for Disease–Sales Hypotheses
Every new statistical test in the disease–weather program is locked before first execution via a SHA-256-hashed `registration.json` and `run.py` specifying the exact channel filter, product mapping, disease series, lags (≤ 2 months), within-year detrending (to prevent multi-year growth or reporting-trend confounds), permutation null (10,000 within-year shuffles), Holm step-down family correction, minimum-sample gate, both-halves consistency check, and pre-written pass/fail interpretation paragraphs. Each script executes once and is reported regardless of outcome.

---

## Chapter 4 Addition — Results and Discussion (Rain → Disease, Literature Benchmark, and Phase 3 Test)

### 4.4.1 Track 2 Epidemiological Validation and Literature Benchmark
Pre-registered territory tests confirm that local weather precedes disease surges in MedShield's 7 Decision-020 provinces: NASA POWER rainfall severity (RSI) precedes leptospirosis (`lag 1 ρ = +0.459`, Holm `p = 0.0008`) and dengue (`lag 1 ρ = +0.248`, Holm `p = 0.0008`), confirmed by calendar-month anomalies (4/4 pass) and observed PAGASA station rainfall (dengue `lag 1 ρ = +0.374`, leptospirosis `lag 1 ρ = +0.469`, all Holm `p = 0.0008`). Temperature precedes dengue at 2 months (`ρ = +0.408`; `+0.437` beyond rainfall, caveated for seasonal calendar). Benchmarking 10 local Track 2 patterns against the 17-source literature synthesis yields **5 Consistent** (dengue surge & rain lag, temperature → dengue lag, leptospirosis surge & rain lag, ILI Jun–Nov/Aug–Oct window, and institutional attenuation of distributor sales), **5 Partly Consistent** (typhoid monthly rain lag, diarrhoeal reporting trend, monthly vs weekly case-forecast rain skill, PAR-wide vs direct-landfall typhoon W2, and unreviewed Decision 033 share-treated assumptions under gate G04), and **0 Inconsistent**.

### 4.4.2 Phase 3 Pre-Registered Private-Channel Sales-Link Test
To test whether institutional Government and Hospital orders masked a retail-like signal in earlier tests, one final pre-registered test (`private_channel_protocol_sales_link_20261201`, registration SHA-256 `1a17c6c46d9e…`, runner SHA-256 `deac0e17404d…`) isolated routine orders (`< ₱500,000`) from `private_accounts` and `house_accounts` (21,888 rows, `₱120.33M`, 100 recorded months 2018-01–2026-09) for directly indicated outpatient generics from `protocol_map_v0_1.csv` (`sodium chloride` excluded due to a known alcohol-swab catalog defect). **Result: FAIL (0 of 6 passed):**
- **Dengue → `paracetamol` + `oral rehydration salts`** (`₱774,884`, 72 positive months): lag 0 `ρ = −0.1146` (`Holm p = 1.00`), lag 1 `ρ = −0.1094` (`Holm p = 1.00`) — **FAIL**.
- **Leptospirosis → `doxycycline`** (`₱225`, 1 positive month in private/office routine accounts): lag 0 & lag 1 — **INSUFFICIENT_SAMPLE**.
- **Typhoid Fever → `azithromycin` + `cefixime`** (`₱284,133`, 38 positive months): lag 0 `ρ = −0.0684` (`Holm p = 1.00`), lag 1 `ρ = +0.0994` (`Holm p = 1.00`, halves `−0.103` / `+0.269`) — **FAIL**.

---

## Chapter 5 Addition — Conclusions and Limitations

### 5.1.1 Synthesis of Disease–Weather Evidence
Across all pre-registered tests on MedShield's ledger — therapeutic-category (0/64), Quezon territory (0/8), pre-season timing (0/2), weather-regime uncertainty and PAR typhoon disruption (0/2), public PhilGEPS tender leads (0/12 and 0/3), and private/office directly-indicated protocol generics (0/6) — disease and weather do **not** show a statistically reliable monthly effect on MedShield's distributor sales. Simultaneously, local rainfall and temperature strongly precede territory dengue and leptospirosis surges by 1–2 months in agreement with Philippine epidemiological literature. Separating **Track 1 (sales-only forecasting on `mean_6`)** from **Track 2 (disease- and weather-informed seasonal preparedness)** resolves this apparent tension honestly without overclaiming predictive sales accuracy.

### 5.2.1 Limitations of the Disease–Weather Program
1. **Short, irregular client series and channel mix:** 100 recorded months (81 continuous from 2020-01 to 2026-09) dominated by institutional hospital and government tender cycles limit statistical power for weak retail-side effects; directly indicated outpatient generics represent `< 1%` of private-channel routine value.
2. **Weather proxy granularity:** The historical risk calendar's PAGASA rainfall stations (Science Garden and Port Area) are Metro Manila proxies; while NASA POWER provides province-level monthly grids, satellite/reanalysis grids remain proxies rather than local rain-gauge networks, and PAR cyclone entry does not equal territory landfall.
3. **Unreviewed clinical protocol map (gate G04):** `protocol_map_v0_1.csv` doses are source-checked against WHO and PSMID/DOH guidelines, but outpatient/inpatient share-treated ranges and durations await formal clinician review, and `sodium chloride` requires catalog-label remediation.
4. **Confidentiality and procurement boundaries:** Customer identities remain coded/unmatched (Decision 036), and all Track 2 outputs remain candidate planning aids that authorize no purchase without verified inventory, supplier lead-time, unit-of-measure, and expiry inputs.
