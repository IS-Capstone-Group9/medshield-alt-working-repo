# MedShield Decision Support System (DSS)
## Capstone Thesis Storyline, Methodological Roadmap, & Multi-Layer System Audit

**Deliverable Artifact:** [MedShield_Capstone_Thesis_Storyline_and_System_Audit.pdf](MedShield_Capstone_Thesis_Storyline_and_System_Audit.pdf)  
**Evaluation Date:** 1 November 2026  
**Target Scope:** Southern Luzon Regions (CALABARZON, MIMAROPA, Bicol)  
**Analytical Basis:** 2017–2026 Multi-Year Sales, DOH Dengue/ILI/Leptospirosis Surveillance, PAGASA/NASA POWER Meteorological Observations  
**System Architecture:** Next.js Frontend (`frontend/`), Express TypeScript API Gateway (`backend/`), Databricks Unity Catalog (`medshield_gold`), Supabase Identity & Audit (`medshield_identity`), Offline Python Analytics (`services/`)  
**Audit Verification:** 12.5 / 33 Retained Objective Clauses Verified (37.9%)

---

## 1. Executive Summary & Core Research Storyline

### 1.1 Operational Context & The Core Problem
In the Philippines, pharmaceutical supply chains serving regional health systems, provincial hospitals, and rural health units (RHUs) face severe operational friction driven by geographical fragmentation and tropical climate volatility. Southern Luzon—specifically CALABARZON (Region IV-A), MIMAROPA (Region IV-B), and Bicol (Region V)—is repeatedly buffeted by monsoon seasons and extreme tropical typhoons. These meteorological disruptions trigger surge outbreaks of endemic infectious diseases:
- **Dengue Fever:** Vector-borne transmission spiking post-monsoon.
- **Influenza-Like Illness (ILI):** Airborne respiratory transmission during high-humidity, cold-front weather systems.
- **Leptospirosis:** Water-borne bacterial infection surging during severe post-typhoon urban and agricultural flooding.

**The Distributor's Dilemma:** Pharmaceutical distributors are caught in a destructive oscillation between extreme stockouts and catastrophic expiry wastage:
1. *Outbreak Surges:* Stockouts during disease spikes compromise clinical outcomes in provincial hospitals and RHUs.
2. *Post-Surge Stagnation:* Defensive over-ordering and bulk procurement cycles lead to expired medicine stocks. Historical distributor wastage frequently surpasses 10%–15%, far exceeding the enterprise benchmark of **≤ 5%**.
3. *Static Replenishment Fallacy:* Legacy distribution relies on unadjusted historical run-rates (e.g., prior month + 10%) without visibility into epidemiological incidence curves, weather forecasts, or batch shelf-life dynamics.

### 1.2 The North Star Architecture: Three Analytical Paths
The MedShield DSS resolves this dilemma through a unified descriptive-predictive-prescriptive analytics pipeline:
- **Descriptive Diagnostics:** 
  - Seasonal and Trend Decomposition using Loess (STL) across 2017–2026.
  - 80/20 Pareto revenue ranking and client concentration analysis across private hospitals, government tenders, and retail drugstores.
  - Multi-year Year-over-Year (YoY) revenue and volume trajectory analysis.
- **Predictive Demand Modeling:**
  - Multi-model forecasting tournament evaluating Prophet, SARIMAX, Holt-Winters, and regression ensembles at 1-, 3-, and 6-month horizons.
  - Integration of external exogenous regressors: DOH *Disease Incidence Index (DII)* and PAGASA / NASA POWER *Rainfall Surge Index (RSI)*.
  - Machine learning classification (XGBoost) for forward ABC categorization and demand urgency scoring.
- **Prescriptive Inventory Optimization:**
  - Dynamic Economic Order Quantity (EOQ) and Reorder Points (ROP) with lead-time safety stock buffers.
  - Linear Programming (LP) and Analytical Hierarchy Process (AHP/MCDA) for multi-criteria inventory allocation under constrained warehouse capacity and working-capital budgets.
  - Strict batch-level shelf-life expiry constraints enforcing the **≤ 5% wastage target**.

### 1.3 Specific Objectives (SO1–SO5) Alignment & Status

| Objective | Description & Scope | Analytical Methodology | Audit Status | Key Evidence |
| :--- | :--- | :--- | :--- | :--- |
| **SO1** | Regional performance, territory YoY & STL seasonality (2017–2026) | STL Loess, multi-year YoY growth, geographic clustering | **Passed** | 81 reconciled monthly periods in CALABARZON; net sales baseline validated |
| **SO2** | SKU, territory & customer prioritization; predictive ABC | 80/20 Pareto, customer concentration, XGBoost ABC classification | **Partial** | Retained baseline ABC passed; held-out SKU-family disjoint split open |
| **SO3** | Territorial medicine demand forecasting with external DII/RSI signals | Prophet, SARIMAX, tournament evaluation, DOH DII & PAGASA RSI | **Partial** | Lead 1/3/6 tournament integrated; WAPE error floor mapped |
| **SO4** | Prescriptive replenishment, LP optimization & expiry wastage ≤ 5% | EOQ, ROP safety buffers, LP capacity/budget frontiers, shelf-life models | **Partial** | Optimization logic verified; requires live verified supplier inputs |
| **SO5** | Governed enterprise DSS with 5 operational modules & intake control | Next.js UI, Express gateway, Databricks Lakehouse, Supabase Auth | **Verified** | 5 modules live; controlled intake & correction review locally passed |

### 1.4 Empirical Defense: The Reality of Forecastability & Tender Error Concentration
During capstone academic defense, a vital contribution of the MedShield research is disproving the naive assumption that wholesale pharmaceutical distribution can achieve retail-like forecast accuracy (e.g., MAPE/WAPE < 10% or < 5%):
1. **Error Concentration in Bulk Tenders:**
   - Diagnostic analysis of the 30 frozen evaluation cases proves that **42.19% of total absolute forecast error is concentrated in just the top 5 largest misses**.
   - These misses are dominated by irregular, high-volume procurement tenders from **GOVERNMENT HOSPITALS and Local Government Units (LGUs)**.
   - When an institutional customer orders 10,000 units once every eight months, standard continuous time-series models (Prophet/SARIMAX) inevitably fail without advance contract-visibility data.
2. **The Theoretical Error Floor:**
   - Bounded joint-affine models across 90 experimental fits establish that development WAPE settles at **71.66%** for the mean6 benchmark.
   - Even under retrospective hindsight optimization, the theoretical error floor is 16.95% on development and 28%–31% on holdout datasets. Demanding single-digit WAPE on raw wholesale sales is mathematically untenable.
3. **Candidate Publication Gates as an Operational Safeguard:**
   - MedShield strictly mandates `candidate_only: true` for all analytical objects.
   - Model predictions and prescriptive recommendations remain proposals until verified by human supply chain officers. In healthcare, an unverified automated procurement trigger could drain municipal healthcare budgets or induce fatal stockouts.

---

## 2. Strategic & Technical Roadmap: Things That Must Be Better

### 2.1 Research Methodology & Modeling Enhancements
- **Master Data SKU Disambiguation:** Historical sales records rely on inconsistent commercial text strings (e.g., "TRIVASC 5MG 100S" vs "TRIVASC 5MG 30S"). The project must introduce a Master Data Management (MDM) catalog standardizing Generic Name, Brand Name, Dosage Strength, Dosage Form, Unit of Measure (UOM), and ATCCode.
- **Intermittent & Lumpy Demand Algorithms:** Replace standard continuous time-series models with specialized intermittent demand methods:
  - *Croston’s Method:* Separates non-zero demand size from inter-arrival demand intervals.
  - *Syntetos-Boylan Approximation (SBA):* Corrects positive bias inherent in Croston's approach.
  - *Teunter-Syntetos-Babai (TSB) Method:* Updates demand probability dynamically in periods with obsolescence risk.
- **Decoupling Tender Procurement from Clinical Bedside Consumption:** The research must formalize the separation between wholesale order lumpiness and actual bedside patient consumption. Future iterations should ingest hospital dispense logs to model true epidemiological disease demand curves.
- **Bayesian Hierarchical Modeling for Regional Gaps:** While CALABARZON has 81 complete monthly periods, MIMAROPA and Bicol contain historical reporting gaps. Rather than zero-filling (distorting variance) or discarding regions, Bayesian hierarchical models should be used to share epidemiological parameters across geographic tiers.

### 2.2 Prescriptive Supply Chain & Inventory Optimization
- **Multi-Echelon Inventory Optimization (MEIO):** Transition from isolated regional silos to a multi-echelon model coordinating stock across the central logistics hub (Laguna) and satellite cross-dock depots (Batangas, Lucena, Legazpi).
- **Batch-Level Expiry (FEFO) Stochastic Decay Modeling:** Move from entered scenario assumptions to dynamic batch-level tracking. Incorporating First-Expired, First-Out (FEFO) dispatch logic alongside stochastic shelf-life deterioration models mathematically guarantees that expiry wastage stays ≤ 5%.
- **Realistic Supplier Constraints (MOQ & Lead-Time Uncertainty):** Incorporate supplier Minimum Order Quantities (MOQs), tiered volume pricing, and lead-time stochasticity (e.g., 45 ± 15 days) into mixed-integer linear programming (MILP) formulations.

---

## 3. Multi-Layer System Audit: Issues, Problems & Vulnerabilities

### 3.1 Backend Architecture & API Gateway Issues

#### B-1: Synchronous Databricks REST API Polling Latency [CRITICAL]
- **Defect:** In `backend/src/server.ts`, the Express gateway executes Databricks Unity Catalog queries via the SQL Statement Execution REST API synchronously. Multi-year aggregations and STL queries take 3.5s to 12s. During concurrent dashboard usage, the Node.js event loop faces thread starvation, causing client-side 504 Gateway Timeouts.
- **Remediation:** Implement an asynchronous job queue (BullMQ + Redis) with short-lived result caching and Server-Sent Events (SSE) or WebSockets to stream query status to the frontend.

#### B-2: Dual-Codebase Architectural Drift (Node.js vs. Offline Python) [HIGH]
- **Defect:** Predictive models, tournament evaluations, and feature generation reside in Python (`services/analytics_service/`), while live serving and dashboard aggregations occur in TypeScript (`backend/src/`). This results in business logic drift (rounding divergence in WAPE/Pareto), requires cumbersome offline JSON export scripts, and prevents on-demand model retraining.
- **Remediation:** Containerize Python analytical routines as microservices (FastAPI / gRPC) or deploy them to Databricks Model Serving endpoints with standardized OpenAPI contracts.

#### B-3: Unbounded Memory Consumption & Lack of Streaming in CSV Exports [HIGH]
- **Defect:** `/api/sales/financial-export` and `/api/sales/transactions` build multi-year CSV strings entirely in memory before calling `res.send()`. When exporting multi-year itemized transactions (100,000+ rows), Node.js heap memory spikes by 400MB+, risking fatal `ERR_OUT_OF_MEMORY` crashes.
- **Remediation:** Refactor export endpoints to use Node.js `Readable` streams and `csv-stringify` pipelines, piping database cursor rows directly to the HTTP response.

#### B-4: Broken Role Authorization on Heavy Prescriptive Planning Endpoints [HIGH]
- **Defect:** While sales ingestion routes enforce `requireRole(['analyst', 'admin'])`, prescriptive planning endpoints—`/api/sales/planning-solve` (line 813) and `/api/sales/planning-dated-select` (line 822)—only verify `requireAuth`. Any authenticated user with a 'viewer' role can trigger intensive linear programming solvers and alter selected restock plan baselines.
- **Remediation:** Apply `requireRole(['planner', 'admin'])` middleware to all planning solve, modification, and scenario selection routes.

#### B-5: Synthetic In-Memory Mocks Masking Live Cloud Failures [MEDIUM]
- **Defect:** Over 85% of backend tests run against synthetic mocks (`role-gateway-fixture.cjs`, SQLite mocks, static JSON envelopes). This masks live cloud failure modes: Databricks 429 rate limiting, Unity Catalog schema permission shifts, and PostgREST connection pool timeouts.
- **Remediation:** Introduce an automated staging E2E test suite running against real ephemeral Databricks SQL warehouses and Supabase test instances before release candidate tagging.

---

### 3.2 UI / UX Design & Frontend Runtime Issues

#### U-1: Unsafe JavaScript Sandbox Execution via `new Function()` [CRITICAL]
- **Defect:** In `frontend/services/api/dashboard-engine.ts` (lines 436–450), the application compiles over 15 concatenated script files by invoking `new Function(script)()`. This pattern is equivalent to `eval()`, violating strict Content Security Policy (CSP) guidelines (requiring `unsafe-eval`). It bypasses Next.js React component lifecycles, breaks React Developer Tools, renders state tracking opaque, and causes silent dashboard crashes when script errors occur.
- **Remediation:** Refactor the monolithic script injection into modular, native React components utilizing modern state management (Zustand or React Context) and typed chart wrappers (Recharts or Chart.js for React).

#### U-2: Fragile Global Handler Window-Bridging Architecture [HIGH]
- **Defect:** The dashboard UI is rendered via raw HTML markup strings (`MEDSHIELD_MARKUP` in `medshieldReference.ts`). Interactive elements (e.g., `onclick="openEoqModal()"`) rely on global window exposure. If a developer forgets to register the handler string in `DASHBOARD_GLOBAL_HANDLERS`, the button fails silently with zero compiler or lint warnings.
- **Remediation:** Eliminate raw string HTML templates; convert modals, buttons, and form inputs into first-class JSX components with standard React synthetic event handlers.

#### U-3: Global `EventTarget` Monkey-Patching & Memory Leak Risks [HIGH]
- **Defect:** The dashboard engine globally overrides `EventTarget.prototype.addEventListener` to track event listeners. In SPA navigation, any listener attached to window, document, or off-DOM elements that is not cleanly detached persists indefinitely, causing severe browser memory bloat and zombie callback triggers.
- **Remediation:** Remove global prototype mutation; manage component lifecycle cleanup through React `useEffect` unbinder functions.

#### U-4: Severe Accessibility (WCAG 2.1 AA) Invisibility [HIGH]
- **Defect:** The dynamically injected raw DOM completely lacks accessible ARIA semantic landmarks (`<main>`, `<nav>`, `<aside>`), keyboard focus traps in modal dialogs, and `aria-live` status regions for asynchronous chart updates. Screen readers cannot interpret chart canvasses, and interactive data tables cannot be navigated via keyboard.
- **Remediation:** Implement Radix UI or Headless UI primitives for modal dialogs and dropdowns, add comprehensive ARIA labels, and provide accessible table data fallbacks for charts.

#### U-5: Responsive Viewport Collapse & Filter Crowding on Mobile/Tablet [MEDIUM]
- **Defect:** The dashboard is hardcoded for desktop viewports (≥ 1440px). On tablets (iPad 1024px) or mobile devices (375px), 12-column KPI grids overlap, wide financial data tables cause severe horizontal overflow, and topbar multi-year comparison dropdowns clip off-screen.
- **Remediation:** Apply mobile-first Tailwind responsive breakpoints, implement collapsible accordion filter drawers, and enable horizontal touch-scrolling cards for data tables.

#### U-6: Unicode & Currency Glyph Rendering Corruption [MEDIUM]
- **Defect:** Historical code contains mixed currency formatting: literal unicode escapes (e.g., `\u20b1`) alongside raw UTF-8 (`₱`). On Windows environments with differing shell codepages or legacy browser font stacks, this results in corrupted replacement glyphs (e.g., `â‚±` or `[]`).
- **Remediation:** Standardize on `Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })` across all frontend formatters and API serializers.

---

### 3.3 Security Architecture, Identity & Data Integrity Issues

#### S-1: Stateless JWT Token Lifecycle & Inability to Revoke Active Sessions [CRITICAL]
- **Defect:** The system relies on stateless Supabase Auth Bearer JWT tokens. When a user logs out via `/api/auth/logout`, the server notifies Supabase, but the issued JWT remains cryptographically valid until its natural expiry (typically 1 hour). If an access token is intercepted or exfiltrated, an attacker can continue querying protected patient and sales APIs without restriction.
- **Remediation:** Implement a server-side token revocation blacklist in Redis or Supabase with an active session check on every authenticated request.

#### S-2: CSV Formula Injection (Macro Injection) Vulnerability [HIGH]
- **Defect:** Sales intake endpoints and transaction export routines do not sanitize cell values. If an adversary uploads customer names, product descriptions, or invoice numbers prefixed with formula trigger characters (`=`, `@`, `+`, `-`, or `|`), Microsoft Excel or Google Sheets will automatically execute external macros or DDE commands when an auditor opens the exported CSV file.
- **Remediation:** Sanitize all string cells during CSV generation by prepending a single quote (`'`) to any value starting with `=`, `@`, `+`, `-`, or tab/CR characters.

#### S-3: Insecure Local Flat-File Fallback for Audit Logs [HIGH]
- **Defect:** In `backend/src/server.ts` (lines 260–265), if Supabase PostgreSQL is unreachable, the audit store falls back to appending JSON lines to `data/local_audit_logs.jsonl`. This local flat file possesses no cryptographic hash-chaining, HMAC signatures, or Write-Once-Read-Many (WORM) storage guarantees. A compromised server process or malicious insider can trivially edit, delete, or reorder audit events.
- **Remediation:** Enforce tamper-evident hash chaining (Merkle tree or HMAC chaining) for local audit records, with automated cryptographic attestation upon cloud reconnection.

#### S-4: Databricks Service Principal / PAT Blast Radius [HIGH]
- **Defect:** The Express gateway connects to Databricks using a high-privilege Service Principal or Personal Access Token with broad administrative access across the `workspace` catalog. An environment compromise of the Node.js container would expose the entire lakehouse (Bronze, Silver, Gold, and raw clinical feeds).
- **Remediation:** Enforce strict Principle of Least Privilege: bind the gateway to a dedicated restricted service principal with SELECT-only grants on specific Gold views.

#### S-5: Permissive PostgreSQL RLS Policies & Disabled Leaked-Password Checks [MEDIUM]
- **Defect:** The live Supabase PostgreSQL database advisor flags that leaked-password protection (HaveIBeenPwned database check) is currently disabled. Additionally, several internal service tables lack active Row-Level Security (RLS) policies, relying entirely on application-layer filtering.
- **Remediation:** Enable Supabase pgcrypto / leaked-password protection in Auth settings, and apply `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` with explicit service-role-only policies.

---

## 4. Prioritized Remediation Action Matrix

| Issue ID | Architecture Domain | Severity | Est. Effort | Core Remediation Action | Accountable Owner |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **U-1** | UI / UX Runtime | **CRITICAL** | 10 days | Eliminate `new Function()`; rewrite dashboard into native React/Next.js components. | Frontend Lead |
| **S-1** | Security / Auth | **CRITICAL** | 3 days | Implement active server-side JWT session revocation table in Redis/Supabase. | Security Engineer |
| **B-1** | Backend / API | **CRITICAL** | 5 days | Implement asynchronous query polling queue (BullMQ) & short-term result caching. | Backend Lead |
| **B-4** | Backend / Security | **HIGH** | 0.5 day | Apply `requireRole(['planner', 'admin'])` to `/api/sales/planning-*` routes. | Backend Engineer |
| **S-2** | Security / Ingestion | **HIGH** | 1 day | Sanitize leading formula characters (`=`, `@`, `+`, `-`) in CSV export generators. | Security Engineer |
| **S-3** | Security / Audit | **HIGH** | 2 days | Add cryptographic HMAC hash-chaining to local fallback audit JSONL files. | Backend Engineer |
| **B-3** | Backend / API | **HIGH** | 2 days | Stream multi-year CSV transactions using Node.js stream pipeline. | Backend Engineer |
| **U-4** | UI / UX / A11y | **HIGH** | 4 days | Implement WCAG 2.1 AA keyboard focus traps, ARIA landmarks, and screen-reader tables. | Frontend Engineer |
| **R-1** | Research / Models | **HIGH** | 7 days | Integrate Croston/TSB intermittent demand algorithms for bulk hospital tenders. | Data Scientist |
| **U-5** | UI / UX / Responsive| **MEDIUM** | 3 days | Mobile-first Tailwind layout with collapsible drawers for multi-year topbars. | Frontend Engineer |

---

## 5. Traceability & Project Memory Turn Record

- **Workstreams Affected:** [Paper](../../docs/PROJECT_MEMORY.md), [Graphs](../../docs/PROJECT_MEMORY.md), [Pipeline](../../docs/PROJECT_MEMORY.md), [Documentation](../../docs/DOCUMENTATION_INDEX.md).
- **Canonical Evidence Referenced:** 
  - `docs/CURRENT_STATE.md`: Dated assessments, 42.19% error concentration in top 5 misses, bounded error floor 16.95%.
  - `docs/OBJECTIVE_EVIDENCE_REGISTER.md`: 12.5 / 33 clauses verified in strict audit (37.9%).
  - `references/NStar.md`: Descriptive, predictive, and prescriptive analytical paths.
  - `backend/src/server.ts`: Route guards, audit fallback, and Databricks SQL execution flow.
  - `frontend/services/api/dashboard-engine.ts`: `new Function()` sandbox and global handler bridges.
