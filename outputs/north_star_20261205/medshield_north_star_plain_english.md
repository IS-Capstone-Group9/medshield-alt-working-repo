# MedShield Planning Guide — Plain-English North Star

**Date:** 5 December 2026  
**Audience:** Business owners, operations planners, finance managers, and non-technical reviewers. *(For the technical/defense-Q&A version with model names, API routes, and decision IDs, see [medshield_north_star_structure.md](medshield_north_star_structure.md) and [medshield_north_star_structure.png](medshield_north_star_structure.png).)*  
**Visual diagram:** [medshield_north_star_plain_english.png](medshield_north_star_plain_english.png) · [medshield_north_star_plain_english.svg](medshield_north_star_plain_english.svg)

---

## The Main Business Question

> **How can MedShield see its demand more clearly, separate steady everyday sales from big one-time deals, and plan safer stock levels using the sales records it actually has?**

- **What our records cover:** Nearly 10 years of sales (`Jan 2017 – Sep 2026`, `107` recorded months, `40,171` sales lines, `₱638.02M` total net sales; separate standalone contracts excluded). Gross profit margin is `59.03%` on the `91.6%` of sales with recorded purchase costs. `94.6%` of sales are medical goods (`₱603.46M`), and `93.6%` have a confirmed delivery province (`Quezon 85.7%`).
- **Real-world limits we respect:** Planning is done in **pesos and delivery counts** because records do not include live warehouse stock counts, expiry dates, consistent box/pack sizes, or customer names. Weather and health watches are kept strictly separate from sales forecasts. The dashboard is an **advisory tool only** — people always make the final buying decision.

---

## 1. What Happened? *(Past Sales Picture)*

1. **Overall Business Health — *How is MedShield doing overall?***  
   MedShield recorded **₱638.02M** in eligible sales across **107 recorded months** (`Jan 2017 – Sep 2026`), earning a **59.03%** gross profit margin on the `91.6%` of sales with recorded purchase costs. Missing months are left blank, never guessed as zero.
2. **Everyday Orders vs. Big Deals — *How much comes from steady everyday sales vs. huge one-time orders?***  
   Since 2020, **55.4% (`₱284.5M`)** came from everyday orders under `₱500,000`, while **44.6% (`₱229.1M`)** came from just **231 large institutional orders**. Order counts stay steady while large deals cause sudden peso spikes. *Action:* Keep warehouse stock for the steady `55.4%` base; manage big deals separately with cash and supplier credit.
3. **Where Sales Come From — *Which provinces bring in the most sales?***  
   Location is known for **93.6%** of sales (`97.3%` of medicines). **CALABARZON accounts for 94.5%** — led by **Quezon at 85.7%**, Batangas (`5.0%`), and Laguna (`2.5%`), plus Bicol (`3.5%`) and Mindoro (`2.0%`). *Action:* Protect Quezon deliveries first. Customer names remain private.
4. **Top Products & Record Quality — *Which products matter most, and how clean are the records?***  
   **94.6% (`₱603.46M`)** are medical goods (`4,673` items) and `5.0%` (`₱31.9M`) are non-medical. Just **11% of products (`627` items)** bring **80% of sales**, and top steady medicine families keep **82%** of their value into the next year. Automatic checks verify every total to the centavo and flag missing prices or mixed pack sizes.

---

## 2. Why Did It Change? *(Real Business Causes)*

1. **Why 2026 Sales Jumped — *Why were Jan–Sep 2026 sales ₱75.7M higher than 2025?***  
   Comparing the exact same months (`Jan–Sep`), sales jumped from **₱64.5M to ₱140.2M (`+117%`)**, driven by **big orders (`+₱51.0M`)** and **newly added medicine lines (`+₱36.2M`)**, while regular items stayed steady. *Note:* 2025 records were only partly itemized, so part of this jump reflects more complete record-keeping; nationwide medicine prices also rose `23.6%` since 2021.
2. **Why Profit Margin Dropped — *Why did margin fall from 70.7% (2019) to 49.4% (2025)?***  
   Mostly a shift in **which products sold** (`−17.1` points) plus **lower selling prices** (`−4.2` points) from competitive government bidding (`ZINACARE`, `SPEEDA`) and cheaper replacement brands. The owner confirmed supplier costs barely changed and include full landed cost; fixing a 2019 box-vs-vial entry on SPEEDA puts true 2019 margin near **65.7%** (about a 16-point drop).
3. **Do Sales Follow Seasons? — *Do sales rise reliably in certain months?***  
   **No reliable repeating seasonal pattern** appeared in total sales, everyday sales, or any of the `19` tested product groups. The owner confirmed buying is **contract-driven**, so deliveries follow contract awards and billing rather than calendar seasons.
4. **Why Forecasts Miss & Do Outbreaks Lift Sales? — *Why do pesos swing?***  
   Big monthly misses come from **lumpy large orders** (even knowing every big deal still leaves ~21% natural swing). Careful tests found **no reliable link** from regional disease outbreaks, rainfall, or public tender awards to MedShield's own sales. *Next improvement:* Log upcoming purchase orders and tenders as soon as they are known.

---

## 3. What Comes Next? *(Sales Outlook + Separate Health Watch)*

1. **Expected Deliveries & Budget Band — *What workload and budget range come next?***  
   Simple recent averages stay **within ~10%** on quarterly everyday deliveries (Q4 outlook: **278–378 deliveries**; Private, Quezon & Batangas within `10%–19%`). Everyday sales are planned as a safe **budget band (`₱15.6M–₱36.8M` for Q4)**. Only `4` of `14` product groups are steady enough for peso forecasts; `10` bumpy groups use cash buffers. Mid-month (Day 20) checks improve month-end accuracy.
2. **Simple Rules vs. Complex AI — *Did complex AI models beat simple averages?***  
   **No — 0 of 23 tested AI and statistical models** beat simple recent averages on past months. In a realistic 12-month replay (frozen Sep 2025), our simple rules stayed within **12.5%–13.9%** on deliveries and caught **10 of 12** months inside the budget range. *Limit:* Records end in September 2026, so accuracy is measured on past months only.
3. **Products to Watch Next Month — *Which medicines will likely sell next month?***  
   Tracking which medicine families sold steadily over the **past 6 months** correctly predicted **94% (`301 of 320`)** of next-month top sellers — far ahead of checking last month only (`72%`). A late-reorder alert also flags overdue regular sellers (`88%`).
4. **Separate Health & Weather Watch *(Readiness Only — Never Changes Sales Forecasts)* — *Is a rainy-season or health surge coming?***  
   Across **16 provinces**, heavy rain and heat precede dengue, leptospirosis, and flu peaks (**July–November** watch), matching **17 published health studies**, alongside `₱37.48B` in tracked public medical tenders. *How to use it:* Use the Medicine Outlook and regional calendar as a readiness reminder to check supplier contacts, cash, and delivery capacity — never as medical advice or an automatic stock order.

---

## 4. What Should We Do? *(Practical Actions & Safety Controls)*

1. **Smart Availability Targets — *How reliably should we stock each item type?***  
   Balancing MedShield's `59%` margin against holding and expiry costs gives three clear targets for everyday (non-contract) stock: **95% availability** for core everyday medicines (`77.5%` of sales), **90%** for occasional items (`20.5%`), and **order on request** for rare items (`2.0%`), grounded in the owner's real profile (`1–4 week` lead time, `2–3 year` shelf life, `₱50k/mo` storage).
2. **Best Stock Rule & Expiry Control — *Which stock rule gives the best net return?***  
   Tested across **278 medicines**, one **steady restocking rule** won **53 of 54** cost tests — adding **₱1.7M–₱3.0M per year** in net value over leaner cutbacks while keeping simulated expiry at **1.5%–3.7%** (`₱0.27M–₱0.81M/yr` at cost), matching the owner's real `₱0.5M–₱1M/yr` experience and staying well under the `5%` limit. Planners can toggle `7`, `14`, or `30`-day supplier lead times on screen.
3. **Planning Without Stock Counts — *How to plan today without warehouse counts?***  
   Complicated manual entry forms were removed. Instead, the **Automatic Baseline Plan** turns forecasts into clear **peso budgets** and simple action labels (*Core stock*, *Tender reserve*, *Order on demand*, *Keep separate*). Because a fixed buffer for huge institutional deals covered only `69.7%` of past months, large orders stay a **cash & credit readiness range**, never extra shelf stock.
4. **Safe, Clear & Human-Approved — *How do we know the dashboard is trustworthy?***  
   All 10 screens open with plain-English **Business Answer cards** pulled from one verified cloud database. If offline, the screen clearly shows **"Unavailable"** — never fake numbers. Sensitive downloads require **two-step sign-in**, and **people approve every purchase**. Over `1,800` automated checks pass and the client gave verbal approval (3 Dec); remaining steps are written sign-off, live web hosting, and adding stock counts, pack sizes, and order logs in future upgrades.
