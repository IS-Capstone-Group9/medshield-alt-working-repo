# MedShield Capstone 2 Defense Presentation — 4 December 2026

**Deliverable:** [`MedShield_Capstone2_Defense_Presentation_20261204.pptx`](MedShield_Capstone2_Defense_Presentation_20261204.pptx) — 23 widescreen (16:9) slides built on the official **University of Santo Tomas — College of Information and Computing Sciences (UST CICS)** slide template, matching your required `b1`–`b8` defense format, exact verbatim 1.3.1–1.3.2 objectives, and live MedShield DSS system as of **4 December 2026**.

## 1. Final 23-Slide Structure (`b1`–`b8` + Demo + Supporting Q&A)

| Defense Section | Slide(s) | Content Summary |
|---|---|---|
| **b1) Title & Members** | Slide 1 | Official title, UST CICS Dept. of Information Systems, Group 9 members (Angeles, Atabelo, Benedicto, San Miguel), Adviser (Joseph Richard G. Catubag, MBA), MedShield logo |
| *Table of Contents* | Slide 2 | Exact `b2`–`b8` defense roadmap |
| **b2) Company Background** | Slide 3 | MedShield Pharma Corp. operations, CALABARZON/MIMAROPA/Bicol footprint, verified 2017–Sep 2026 baseline (`₱638.02M`, `40,171` lines, `59.03%` gross margin), and verbal client operating profile (2 Dec 2026, Decision 068) |
| **b3) Statement of the Problem** | Slide 4 | Five evidenced challenges: fragmented records, lumpy institutional orders (`44.6%`), lack of validated forecasting or seasonal-preparedness workflow, missing stock/batch/cost ledgers, and lack of a fail-closed DSS |
| **b4) General & Specific Objectives** | Slide 5 | Exact verbatim **1.3.1 General Objective** and **1.3.2 Specific Objectives 1–5** tied to the 5 dashboard modules (Decision 034) |
| **b5) Scope & Limitations** | Slide 6 | Reconciled Gold v2 scope (`catalog_ece3e324e4fadfef`, contracts excluded per Decision 026, `93.6%` province-known, advisory-only) vs. confirmed inventory, unit, confidentiality (Decision 036), retrospective-cutoff (Decision 070), and deployment/SUS limits |
| **b6) Conceptual Framework & Methodology** | Slides 7–9 | **Slide 7:** Two-Track Conceptual Framework (Decision 067, replaces old Fig. 1.1); **Slide 8:** CRISP-DM, runtime stack & pre-registered evaluation protocols (replaces old Table 3.1, Fig. 3.5 & old Model Eval tables); **Slide 9:** Databricks Unity Catalog Gold v2 & Supabase Data Design (replaces old Fig. 3.6 star schema) |
| **b7) Results of the Research Work** | Slides 10–16 | **Slide 10:** Executive SO1–SO5 scorecard (5/5 Met, negative findings disclosed); **Slide 11 (SO1):** YoY growth bridge (`+₱75.7M`), routine/large mix & client-confirmed margin drivers; **Slide 12 (SO2):** Family ABC–XYZ (`82%`), 6-mo Watchlist (`94%`), P5 (`AUC 0.87`) vs. XGBoost ABC negative finding; **Slide 13 (SO3 Track 1):** Receipts (`9.99%` / `14.0%` WAPE) vs. pesos & 3 Dec frozen-origin live-style replay (`G1–G3 PASS`); **Slide 14 (SO3 Track 2):** Weather→disease lags (`ρ = +0.46`) & 17-source PH literature benchmark (`5/5/0`) vs. disease→sales negative findings (`0/64`, `0/6`, `0/12`); **Slide 15 (SO4):** FEFO stock-policy net value (`SINGLE +₱1.7M–₱3.0M/yr`, `53/54` robust), expiry consistency (`₱0.27–0.81M` vs. client `₱0.5–1.0M`), Newsvendor targets (`95%`/`90%`/on-demand), EOQ & reserve negative finding (`69.7%`); **Slide 16 (SO5):** Real live dashboard captures, Gold v2 parity, MFA/audit, `833` gateway & `710/710` Python tests, `7/7` WCAG 2.1 AA, verbal client acceptance (3 Dec) |
| **b8) Conclusion & Recommendation** | Slides 17–18 | **Slide 17:** Three evidence-bounded conclusions (Chapter 5.2); **Slide 18:** Immediate planning prescriptions, 5 prioritized MedShield data upgrades & future research/deployment roadmap |
| *System Output Demo* | Slide 19 | Matches legacy `SYSTEM OUTPUT DEMO` transition with a 4-step live dashboard walkthrough guide |
| *Thank You* | Slide 20 | Matches legacy `THANK YOU` closing with Group 9 & Adviser credits |
| *Supporting Slides (Backup Q&A)* | Slides 21–23 | **Supporting A:** Original Proposal vs. Approved Scope (Decision 034); **Supporting B:** Retained Model Jobs vs. Retired Challengers (Decision 072 Draft); **Supporting C:** Core Analytical Formulas Actually Implemented (replaces legacy 7 obsolete formula slides) |

## 2. Exact Crosswalk vs. Legacy Deck (`MEDSHIELD Capstone 2.zip`, 35 Slides)

| Legacy Zip File(s) | Legacy Slide Content | Action | New Slide / Rationale |
|---|---|---|---|
| `Adrian.png` | Title, CAPSTONE 2, Members, Adviser | **Kept & Updated** | **Slide 1** (UST CICS master, updated subtitle & date Dec 2026) |
| `Adrian (2).png` | Table of Contents | **Kept & Updated** | **Slide 2** (aligned 1:1 to `b2`–`b8`) |
| `Adrian (3).png`, `Adrian (4).png` | Introduction (Company Overview, Challenges, Proposed Solution, 2026 Goals) | **Replaced & Split** | **Slide 3 (`b2` Company Background)** + **Slide 4 (`b3` Statement of the Problem)** — removes unverified manual/spoilage claims and replaces with reconciled Gold v2 baseline & verbal client inputs |
| `Keith.png` | General Objective & 4 old Specific Objectives | **Replaced** | **Slide 5 (`b4` Objectives)** — exact verbatim 1.3.1 General Objective & 5 module-tied Specific Objectives (1.3.2, Decision 034) |
| `Keith (2).png` | Scope (2021–2025) & Limitations | **Replaced** | **Slide 6 (`b5` Scope & Limitations)** — updated to 2017–Sep 2026 Gold v2 (`₱638.02M`), Decisions 026/036/068/070/071 |
| `Kerr.png` | 1.5 Conceptual Framework (old Fig. 1.1 with Prophet/XGBoost/DOH→demand) | **Replaced** | **Slide 7** — Two-Track Evidence Flow & Fail-Closed Architecture (Decision 067) |
| `8.png`, `9.png`, `10.png`, `11.png` | Supporting Slides: Gantt Charts (Figures 1.2–1.9) | **Removed** | Proposal-stage timeline; not required in final defense format `b1`–`b8` |
| `Ethan.png`, `Ethan (2).png` | Chapter 2: Review of Related Literature (2 slides) | **Removed** | Not in `b1`–`b8`; 17-source PH literature benchmark integrated concisely into Slide 14 (SO3 Track 2) |
| `Adrian (5).png`–`Adrian (8).png` | Chapter 3 divider + raw Dec 2025 Sales Excel, DOH PDF, PAGASA map | **Removed** | Proposal placeholders replaced by real Gold v2 baseline (Slides 3 & 6) and live dashboard captures (Slide 16) |
| `Keith (3).png`, `Kerr (2).png` | CRISP-DM + SEMMA (PostgreSQL/Prophet) + Fig. 3.5 Data Pipeline | **Replaced** | **Slide 8** (CRISP-DM, Databricks/Express/Next.js/Supabase stack & pre-registered evaluation) |
| `Adrian (9).png` | Data Design (Fig. 3.6 star schema with `DimCustomer` & `FactExternalSignals`) | **Replaced** | **Slide 9** — real Databricks Unity Catalog Gold v2 + Supabase Auth/Audit schema (no unrecorded `DimCustomer`) |
| `Ethan (3).png` | Risk Management table (broken Impact column) | **Removed** | Not in `b1`–`b8`; verified boundaries & fail-closed controls covered in Slides 6 & 16 |
| `Keith (4).png`, `Ethan (4).png` | Model Evaluation tables (Prophet+DII/RSI, K-Means, EOQ, MCDA, Collaborative Filtering) | **Replaced** | **Slide 8** (real evaluation matrix) + **Slides 10–15** (empirical results) + **Supporting B** (Retained vs. Retired Models) |
| *(Missing in legacy deck)* | Results of the Research Work & Conclusions/Recommendations | **Added** | **Slides 10–18** (`b7` Results across SO1–SO5 + `b8` Conclusions & Recommendations) |
| `Adrian (10).png`, `Adrian (11).png` | `SYSTEM OUTPUT DEMO` & `THANK YOU` | **Kept & Upgraded** | **Slide 19** (`SYSTEM OUTPUT DEMO` + 4-step walkthrough) & **Slide 20** (`THANK YOU`) |
| `26.png`, `27.png` | Supporting Slides: Mind Map & unverified Spoilage table (`₱13.07M`) | **Removed** | Obsolete/unverified artifacts; replaced by client verbal expiry benchmark (`₱0.5M–₱1.0M/yr`) & FEFO consistency check (Slide 15) |
| `28.png`–`35.png` | 8 Supporting Formula Slides (K-Means, STL→Prophet, Pareto→CF, Prophet+DII/RSI, XGBoost Urgency, DII/RSI, Rule-Based/EOQ, MCDA/CF/Typhoon Signal 2 — incl. duplicate `34`/`35`) | **Removed & Replaced** | **Supporting Slide C (Slide 23)** — concise reference of the actual formulas implemented in MedShield (STL, Gross Margin, Pareto/P5, WAPE/Bias, Newsvendor & FEFO Net Value) |
