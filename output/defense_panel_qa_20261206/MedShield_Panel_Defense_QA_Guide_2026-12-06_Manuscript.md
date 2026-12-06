# MedShield Decision-Support System: Panel Defense Q&A Guide

**Business questions, business answers, likely panelist attacks and counters, arranged by dashboard tab**

Group 9 · Capstone 2 defense preparation · Prepared 6 December 2026

## About this guide

Screenshots were taken from the live, signed-in dashboard on 6 December 2026. The data is MedShield's recorded sales from January 2017 to September 2026, read from the Databricks warehouse. The signed-in user's name is covered in every screenshot.

> **Note.**
>
> **Who this is for.** The four presenters (Angeles, Atabelo, Benedicto, San Miguel). Every answer is written in plain language, the way you would say it to a panelist who is not a data scientist. Where a technical word appears on screen, this guide explains it in one line.


## How to use this guide

Each dashboard screen has the same six parts:

1. **Where to click.** The path from the left sidebar to the tab.
2. **Screenshot.** What the panel will see when you open the tab.
3. **What this screen shows.** One sentence.
4. **Business question and business answer.** The question the screen exists to answer, and the answer to say out loud.
5. **Panelist attacks and counters.** The hard questions a panelist is likely to ask, each with a short answer you can give.
6. **Terms on this screen.** Plain meanings for the words printed on the screen.

Part 3, **The yearly sales story**, answers questions like "Why is 2025 so high?", "Why is 2024 so low?" and "Why did 2026 jump?". Read it first: most attacks on the charts come back to it.

## The ten answering rules

Use these in every answer. They protect you from the attacks panelists use most.

| # | Rule | Say it like this |
|---|---|---|
| 1 | **Name the period.** Every number belongs to a time window. | "That is January to September 2026, compared with the same nine months of 2025." |
| 2 | **Compare like with like.** Never compare a partial year with a full year. | "2026 has only nine months, so we compare it with January to September 2025." |
| 3 | **Missing is not zero.** Months with no records stay blank. | "That month has no records in the files we received. We leave it blank instead of guessing zero." |
| 4 | **Link is not cause.** | "The data shows where the change happened. It does not prove why." |
| 5 | **Tested on past data.** Forecast and stock results are replays of history. | "We tested it on months the method had not seen. It is not a guarantee for future months." |
| 6 | **Simulated is not saved.** | "₱1.7M to ₱3.0M is a simulated advantage under stated assumptions, not actual savings." |
| 7 | **A plan is not a purchase order.** | "The dashboard suggests a planning level. A person approves every purchase." |
| 8 | **Weather and disease are reminders.** They never change the sales forecast. | "Disease and weather tell us when to check readiness. Our tests found no reliable link to MedShield's sales." |
| 9 | **Contracts are totals only.** Contract sales are under a non-disclosure agreement (NDA). | "The client allowed us to show contract totals beside sales. They are never used in any analysis." |
| 10 | **September 2026 is the last month.** The client cannot provide October 2026 onward. | "Our accuracy figures are on past months, because September 2026 is the final month of data." |

> **Avoid.**
>
> **Words to avoid.** "Proves", "guarantees", "causes", "saves", "no seasonality" (say "no reliable seasonal pattern was detected"), "AI predicts", "real-time", "itemized" (say "sales data"). Never guess the reason behind a contract, tender, new account or customer. Say: "That cause is unconfirmed and cannot be verified under the NDA."


## The dashboard at a glance

After signing in, the left sidebar has twelve destinations in five groups. Each analytics page opens with a **Business Answer card**: one bold decision line, a traffic light (green = on track, amber = needs attention, red = act now) and a confidence rating out of 4.

| Sidebar group | Page | Tabs inside the page | Business question it answers |
|---|---|---|---|
| (top) | **Overview** | Executive Summary · Business Answers · Sales Patterns & Calendar · Planning Brief | How is the business doing overall? |
| Sales | **Sales Analysis** | Sales trend · Growth & margin · Seasonality · Investigate changes | Why did sales and margin change? |
| Sales | **Product Sales** | Sales summary · Find a product · Planning studies | Which products bring in sales? |
| Sales | **Sales by Area** | Sales summary · Sales history · Territory baseline | Where do sales come from? |
| Sales forecast | **Sales Forecasts** | Outlook · Past accuracy · Research | What workload and sales should we expect next quarter? |
| Sales forecast | **Inventory Planning** | Stock review · Policy comparison · EOQ sensitivity · Medicine watchlist | What stock level should we plan for? |
| Seasonal preparedness | **Seasonal & Health** | Seasonal preparedness · Regional health market · Disease & weather signals | Is there a seasonal or health surge to prepare for? |
| Data & checks | **Data Sources** | (one page) | Where does the data come from, and is it reviewed? |
| Data & checks | **Sales Records** | Transactions · Quality & Summary | Which sales records are behind a number? |
| Data & checks | **Weather Data Checks** | (one page) | Is the outside weather and disease data ready to use? |
| (bottom) | **Settings** | Preferences · Account · System | Personal settings and two-step sign-in |
| (bottom) | **Audit Logs** | (one page) | Who did what, and when? |

![The sidebar groups the twelve pages by purpose. Overview opens first after sign-in.](screenshots/00-sidebar.png)

### The four kinds of answers

Panelists often ask, "Is this descriptive, predictive or prescriptive?" The dashboard follows four layers, and every Business Answer card is labelled with one of them.

| Layer | Plain question | Where in the dashboard |
|---|---|---|
| **Descriptive** | What happened? | Overview, Sales by Area, Seasonal & Health |
| **Diagnostic** | Why did it happen? | Sales Analysis |
| **Predictive** | What will likely happen? | Product Sales (watchlist), Sales Forecasts |
| **Prescriptive** | What should we do? | Inventory Planning |

### The two tracks

The system has two separate tracks. Keep them separate in every answer.

- **Track 1, sales.** MedShield's own sales records produce the sales history, forecasts and stock plans.
- **Track 2, seasonal preparedness.** Public data from DOH (disease cases), PAGASA and NASA POWER (rain and temperature) and PSA (population and prices) produce a readiness calendar.

Track 2 never changes a Track 1 number. Our pre-registered tests found no reliable link from disease or weather to MedShield's sales, so Track 2 is used only as a reminder to check supplier contacts, cash and delivery capacity.

# Part 3. The yearly sales story: why each year looks high or low

Panelists will point at the yearly chart and ask, "Why is this year so high? Why is that year so low?" The short answer is that **three different things change the height of a bar**, and only one of them is real business change.

1. **Missing months.** Some years have months with no records in the files we received. A year with nine recorded months looks smaller than a year with twelve.
2. **Contract sales.** Some sales were recorded separately as contract sales under a non-disclosure agreement (NDA). They are kept out of all analysis. Since 5 December 2026 the client has allowed their **totals** to appear as a shaded band above the sales line.
3. **Real change.** Bigger government orders, new product lines, lower tender prices and so on.

![Overview ▸ Executive Summary ▸ Yearly performance. Blue line: sales data. Shaded band: contract sales totals. Triangles: the company's own stated totals from its workbooks (not verified).](screenshots/03-yearly-chart.png)

## How to read the yearly chart

| Mark on the chart | What it means | What to say |
|---|---|---|
| **Blue line with dots** | Net sales in our sales data for that year. A hollow dot means the year is partial (some months have no records). | "This is the sales data we analysed." |
| **Dashed line to 2026 YTD** | 2026 has only January to September. YTD means year to date. | "2026 is nine months, so it is not compared with full years." |
| **Shaded band above the line** | Contract sales totals for that year. Totals only, under NDA. | "This shows contract totals, which the client allowed us to display. They are never used in forecasts, stock plans or any model." |
| **Triangles** | The company-stated total written in the client's own workbook footer. Not verified against records. | "This is a reference marker from the client's workbook. We do not treat it as data." |

## Year by year

Exact values from the chart's **View yearly values** table (₱ millions; sales data uses recorded months only).

| Year | Months recorded | Sales data | Contract totals (NDA) | Sales + contracts | Company-stated (unverified) |
|---|---|---|---|---|---|
| 2017 | 7 of 12 | 10.21 | – | 10.21 | – |
| 2018 | 10 of 12 | 51.62 | – | 51.62 | 36.97 |
| 2019 | 9 of 12 | 62.54 | – | 62.54 | 104.60 |
| 2020 | 12 of 12 | 53.08 | 10.51 | 63.59 | 63.61 |
| 2021 | 12 of 12 | 77.86 | – | 77.86 | 78.19 |
| 2022 | 12 of 12 | 63.23 | – | 63.23 | 63.42 |
| 2023 | 12 of 12 | 62.23 | – | 62.23 | 74.88 |
| 2024 | 12 of 12 | **28.47** (lowest) | 21.79 | 50.26 | 58.73 |
| 2025 | 12 of 12 | 88.57 | **85.36** | **173.93** (peak) | 185.40 |
| 2026 YTD | 9 of 12 | **140.20** (best Jan–Sep) | 0.67 | 140.87 | 142.60 |

**Why each year looks the way it does**

- **2017, low.** The earliest file. Only seven months have records, and May to August and October are missing. September has only ₱480. It is not comparable with later years.
- **2018.** January and February are missing. The company-stated total is lower than our records, so that workbook footer must cover a different set of sheets or months. We cannot verify it, so it stays a reference marker.
- **2019.** October to December are missing, and the company-stated total (₱104.6M) is much higher, so the 2019 records are incomplete. The recorded 2019 margin (70.7%) is overstated by a box-versus-vial entry. The corrected figure is about 65.7%.
- **2020, dip.** The first pandemic year, and the first year with all twelve months recorded. Monthly sales swung between ₱1.5M (April) and ₱10.5M (May). With contract totals, 2020 matches the company's own total within ₱13 thousand.
- **2021, high.** The best full year in the sales data before 2025. October 2021 alone was ₱15.3M because of large orders. It matches the company total within 0.4%.
- **2022 and 2023, steady.** Both about ₱62–63M. 2022 matches the company total within 0.3%. 2023 had large-order spikes in February (₱13.8M) and May (₱14.5M).
- **2024, the lowest bar.** A large part of 2024's business sits outside the sales data: ₱21.8M of contract sales and lines without product names. It does **not** mean the business collapsed.
- **2025, the peak when contracts are shown.** ₱85.4M of contract sales in 223 lines, the most of any year, plus ₱88.6M of sales data. Forty-two contract rows are dated 31 December.
- **2026 YTD, the highest January–September ever.** ₱140.2M in nine months, driven by large orders and new product lines. Almost no contract lines (2 lines, ₱0.67M).

> **Note.**
>
> **The company totals check our data.** In 2020, 2021 and 2022, our figures match the company's own workbook totals within 0.4%. In 2023 to 2025 the remaining gaps add up to about ₱32.6M, close to the ₱32.3M of sales lines that had no product name and were excluded from analysis. So most of the difference is accounted for by two known exclusions. We say "close to", not "exactly", because the workbook totals are not verified.


## The questions panelists will ask about the yearly chart

> **Panelist attack.**
>
> **"Why is 2025 the peak of the chart?"**
>
> **Counter:** "When the contract band is shown, 2025 is the highest point because ₱85.4 million of contract sales (223 contract lines) were recorded in 2025. That is more than in any other year. Our sales data for 2025 alone is ₱88.6 million. Forty-two contract rows are dated 31 December, which looks like year-end posting, so we do not spread them across months. The contract amounts stay out of every analysis. They are shown only as a total, with the client's permission."


> **Panelist attack.**
>
> **"Why is 2024 so low? Did the business collapse?"**
>
> **Counter:** "No, and we do not claim that. 2024 is the lowest year in our sales data at ₱28.5 million, but a large part of 2024's business sits outside it: ₱21.8 million in contract sales (124 lines) under NDA, plus sales lines with no product name, which we excluded because they cannot be analysed by product. With the contract total, 2024 is about ₱50 million. The 2024–2025 gap is a known, permanent limit of the records we received, and the system labels it on every comparison that touches those years."


> **Panelist attack.**
>
> **"Why did sales more than double in 2026?"**
>
> **Counter:** "Comparing the same nine months, January to September, sales rose from ₱64.5 million in 2025 to ₱140.2 million in 2026, an increase of ₱75.7 million. Large orders of ₱500,000 or more added ₱51.0 million, and product families new to the period added ₱36.2 million. Continuing routine products added only ₱0.7 million, and other items took away ₱12.2 million. Government accounts grew by ₱48.1 million and private accounts by ₱28.1 million. There were fewer orders (1,152 to 1,021), but the average order almost doubled (₱76.9 thousand to ₱137.3 thousand). The dashboard also warns that part of the jump may come from more complete recording, because 2025 is one of the incomplete years."


> **Panelist attack.**
>
> **"If you add the contract band, is the 2026 growth still real?"**
>
> **Counter:** "Yes, but it is much smaller, and the dashboard shows both. On the same nine months with contract totals included, sales went from ₱118.4 million (January to September 2025) to ₱140.9 million (2026), an increase of ₱22.5 million or about 19%. On sales data alone it is +117.4%, because ₱53.9 million of January–September 2025 business was recorded as contracts and only ₱0.7 million in 2026. The 117% describes the sales data we analyse. The 19% is the better guide to growth of the whole business. We present both, and we never use contract amounts in any model."


> **Panelist attack.**
>
> **"Why are 2017, 2018 and 2019 so different from each other?"**
>
> **Counter:** "Those are the earliest files and some months are missing. 2017 has records for only seven months, and May to August and October are missing. 2018 is missing January and February, and 2019 is missing October to December. Missing months are left blank, never counted as zero. That is why most of our analysis starts in 2020, the first year with all twelve months recorded."


> **Panelist attack.**
>
> **"What happened in 2020?"**
>
> **Counter:** "2020 was the first pandemic year. April (₱1.5 million) and July (₱1.6 million) were the two weakest months of that year, while May reached ₱10.5 million. Sales were uneven because institutional orders came in large, irregular batches. We describe this pattern. We do not claim the pandemic caused each month's movement."


> **Panelist attack.**
>
> **"The legend says 'band above itemized'. What does 'itemized' mean?"**
>
> **Counter:** "It is the screen's label for the sales lines that list each product, which is our sales data. Contract sales were recorded as totals without product lines, so they sit as a separate band on top. In our answers we simply call it sales data."


> **Panelist attack.**
>
> **"Why does the company-stated total (triangle) differ from your line?"**
>
> **Counter:** "The triangle is the total written in the client's workbook footer, and it is not verified against sales lines. Our line is built from the 40,171 recorded sales lines and checks to the centavo against the warehouse receipt. Where both are complete they agree closely: 2020 (with contracts) within ₱13 thousand, and 2021 and 2022 within 0.4%. In 2023 to 2025 the gaps add up to about ₱32.6 million, close to the ₱32.3 million of no-product lines we excluded. Early years such as 2019 are missing months. We explain the gaps instead of filling them."


> **Panelist attack.**
>
> **"The chart shows margin falling. Is MedShield becoming less profitable?"**
>
> **Counter:** "The margin percentage fell, from about 65.7% in 2019 to 49.4% in 2025 (the records show 70.7% for 2019, but the client confirmed one product was priced per box and costed per vial, so the true 2019 figure is about 65.7%). The reason is a move into government volume business, where MedShield wins on price, and cheaper replacement brands of the same drugs. The client confirmed this on 2 December 2026. Supplier costs barely changed, so lower selling prices drove the fall. Gross profit in pesos held up or grew on the largest lines. In 2026, margin recovered slightly to 50.1%."


> **Panelist attack.**
>
> **"Is the 2026 growth real or just inflation?"**
>
> **Counter:** "Medicine prices in CALABARZON rose 23.6% from January 2021 (PSA data). Between 2021 and 2025, recorded sales rose 13.8%, from ₱77.9 million to ₱88.6 million. After adjusting for medicine inflation, that is flat. The 2026 jump is far larger than inflation, and our breakdown shows it came from quantity and new products, not higher prices: prices on the same products actually fell."


## Same measure, different window: why numbers seem to disagree

Panelists like to catch two different numbers for the "same" thing. In this dashboard, the difference is almost always the **time window** or the **base**.

| Measure | Value on screen | Window or base | Where |
|---|---|---|---|
| Gross margin | **59.03%** | All years, January 2017 to September 2026 | Sales Analysis, Product Sales, Sales Records |
| Gross margin | **50.1%** | January to September 2026 only | Business Answers, Growth & margin |
| Gross margin | **≈47%** | One month, September 2026 | Overview KPI "Latest gross margin" |
| Gross margin | **49.4%** | Full year 2025 | Margin bridge |
| Gross margin | **65.7%** (recorded 70.7%) | Full year 2019, corrected for the box/vial entry | Paper and defense script |
| Large-order share | **44.6%** (231 receipts) | 2020 to September 2026 | Overview donut |
| Large-order share | **40.0%** (267 orders) | All years, 2017 to 2026 | Unusual Orders panel |
| Large-order share | **60%** | January to September 2026 | Business Answers mix bar |
| Cost coverage | **91.6%** | Share of sales **records** (lines) with a cost | Product Sales KPI |
| Cost coverage | **88.86%** | Share of sales **pesos** on those lines | Sales trend note |
| Province known | **93.8%** | All years | Sales by Area ▸ Sales history |
| Province known | **99.2%** | 2026 only | Sales by Area Business Answer |
| Quezon share | **98.1%** | 2026 only | Sales by Area |
| Quezon share | **about 86%** | All years, of province-known sales | Paper |

> **Counter.**
>
> **General counter:** "Both numbers are correct. They cover different periods. This one is all years, and that one is January to September 2026. The dashboard prints the period under every figure."


# Part 4. Page by page

## 4.1 Overview

The first page after sign-in. Four tabs give the whole-business picture.

### Overview ▸ Executive Summary

> **Where to click.**
>
> Sidebar ▸ **Overview** ▸ tab **Executive Summary** (opens by default)


![Overview ▸ Executive Summary: four headline figures, the yearly chart, the buyer-sector change and the routine/large-order split.](screenshots/01a-overview-exec.png)

**What this screen shows.** Total sales, growth, latest margin and record coverage, then the yearly trend and where the latest growth came from.

> **Business question.**
>
> How is MedShield doing overall?


> **Business answer · say this.**
>
> "MedShield recorded **₱638.0 million** in net sales from January 2017 to September 2026, across **107 of 117** calendar months. Comparing the same nine months, **January to September 2026 sales were up 117.4%** over 2025. Government accounts added the most (₱48.1 million), then private accounts (₱28.1 million). Since 2020, **55.4% of sales came from routine orders** under ₱500,000 and **44.6% from 231 large orders** averaging about ₱1.0 million each. So MedShield should plan routine stock for the steady part and keep cash and supplier credit ready for large orders."


**How to read it.**

- **Net sales ₱638.0M.** All recorded sales after returns and adjustments, January 2017 to September 2026.
- **Sales growth +117.4%.** January to September 2026 against the same nine months of 2025, with all 9 months matched.
- **Latest gross margin ≈47%.** One month only, September 2026.
- **Sales records 107 of 117.** 10 calendar months have no records in the files received. They stay blank.
- **Sales change by buyer sector.** The +₱75.7M increase split into Government (+₱48.09M), Private (+₱28.09M) and Internal (−₱482.92K).
- **Where sales come from, 2020 – Sep 2026.** ₱513.6M recorded: routine ₱284.5M (55.4%) and large orders ₱229.1M (44.6%).

![Overview ▸ Executive Summary, lower half: sales change by buyer sector, and the routine/large-order donut.](screenshots/01b-overview-sector-mix.png)

> **Panelist attack.**
>
> **"Your growth is 117%. That sounds too good. Is it real?"**
>
> **Counter:** "It compares the same nine months only. Part of it is real: large government orders and new product lines. Part of it may be more complete recording, because 2025 is one of the years with incomplete records. The dashboard prints that warning on the comparison. If you include the contract totals for the same nine months, growth is about 19% (₱118.4 million to ₱140.9 million), and the sector card shows both versions. We report 117% as growth in the sales data, not as proof of business growth."


> **Panelist attack.**
>
> **"Why is the latest margin 47% when the margin elsewhere is 59%?"**
>
> **Counter:** "47% is a single month, September 2026. 59.03% is all years from 2017. January to September 2026 is 50.1%. They are three periods, and the period is printed under each one."


> **Panelist attack.**
>
> **"Why ₱500,000 as the cutoff for a large order? Isn't that arbitrary?"**
>
> **Counter:** "It is a fixed, stated rule applied to each delivery receipt. We tested other cutoffs and reported them: large orders are 64.1% of sales at ₱250,000, 44.6% at ₱500,000 and 21.6% at ₱1 million. The conclusion, that a few big orders carry a large share of pesos, holds at every cutoff."


> **Panelist attack.**
>
> **"What are 'Government', 'Private' and 'Internal'? Are those customers?"**
>
> **Counter:** "They are buyer groups built from the area label on each sale, not named customers. The sales files have no customer field, and the client keeps the customer link confidential. Government means the Quezon government accounts (district and municipal hospitals, the provincial health office and an LGU). Private means hospital and pharmacy-channel accounts plus provincial and route accounts. Internal means office, supplies and other house accounts."


> **Terms on this screen.**
>
> **YTD**: year to date (January to the latest month). **Net sales**: sales after returns and adjustments. **Gross margin**: the share of each peso left after the product's purchase cost, before rent, salaries and other expenses. **Matched months**: months that have records in both years being compared. **Routine order**: a delivery receipt under ₱500,000. **Large order**: a delivery receipt of ₱500,000 or more.


### Overview ▸ Business Answers

> **Where to click.**
>
> Sidebar ▸ **Overview** ▸ tab **Business Answers**


![Overview ▸ Business Answers: seven plain-language answer cards, one per business question.](screenshots/01c-overview-answers.png)

**What this screen shows.** All seven Business Answer cards in one place. Each card has a decision line, a traffic light, a confidence rating and a link to the page that holds the full evidence.

> **Business question.**
>
> What should management do now, in one screen?


> **Business answer · say this.**
>
> "This tab answers the seven questions management asks most, in their own words. Each card gives one decision. For example: keep routine stock for the routine share and prepare cash for large orders; protect Quezon deliveries first; staff for about 329 routine deliveries in October to December 2026; plan around ₱13.8 million of stock at sales value, then confirm the ordering cost before any order. Every card names its period, and if its data fails it shows 'unavailable' instead of a number."


![Business Answers, lower cards: watchlist, next-quarter workload and the stock level to plan for.](screenshots/01d-overview-answers-2.png)

| Card | Question | Answer on screen (6 December 2026) |
|---|---|---|
| 01 Descriptive | How is the business doing overall? | ₱140.2M net sales Jan–Sep 2026 (+117.4%); margin 50.1%; 60% of 2026 sales came from large orders (74 so far in 2026). |
| 02 Diagnostic | Why did sales and margin change? | Margin rose 0.7 points (49.4% to 50.1%): mix +0.1, price/cost +0.6. Fewer but bigger orders. |
| 03 Descriptive | Where do sales come from? | Quezon, about 98% of 2026 sales. Province known for 99.2% of 2026 sales. |
| 04 Predictive | Which products should we watch? | The 10-family watchlist sold next month 301 of 320 times (94%), against 229 of 320 (72%) for "sold last month". |
| 05 Predictive | What workload should we expect? | About 329 routine deliveries in Q4 2026 (likely 278–378); routine sales ₱15.6M–₱36.8M. |
| 06 Descriptive | Is a seasonal surge coming? | Readiness months are now or next month. Check suppliers, cash and delivery capacity. Not a reason to add stock. |
| 07 Prescriptive | What stock level should we plan for? | About ₱13.8M at sales value (14-day lead time). Months fully covered 93.9% against a 95% target. |

> **Panelist attack.**
>
> **"The overall card says 40% routine, but the Executive Summary says 55% routine. Which is right?"**
>
> **Counter:** "Both. The card covers January to September 2026 only, when large orders were 60% of sales. The Executive Summary covers 2020 to September 2026, when routine orders were 55.4%. 2026 had unusually many large orders: 74 in nine months."


> **Panelist attack.**
>
> **"What does 'Confidence 4 of 4' mean? Who decided that?"**
>
> **Counter:** "It follows a fixed rule, not a judgement. Four dots means exact accounting from recorded sales. Three means a forecast that missed by 12% or less, or a hit rate of 90% or more. Two means a forecast within 25%, or any scenario. Scenarios never get more than two dots."


> **Panelist attack.**
>
> **"The stock card shows 75% demand covered. Isn't that poor?"**
>
> **Counter:** "75% is the share of past demand pesos the draft stock level would have covered in the replay, across all products including hard-to-predict ones. Steady products were covered 97.3% of the time. The hard-to-predict group pulls the average down, and the card says to check upcoming orders and current stock before using the estimate."


> **Panelist attack.**
>
> **"The seasonal card says a readiness window is now. Should MedShield buy more?"**
>
> **Counter:** "No. The card says it in bold: it is not a reason to add stock. In peak disease months, routine sales were only 1.04 times other months, which is essentially the same. The window is a reminder to check supplier contacts, cash and delivery capacity."


> **Terms on this screen.**
>
> **Traffic light**: green on track, amber needs attention, red act now; set by a fixed rule printed in the card. **Replay**: testing a method on past months, using only the data available at each month. **Mix**: which products sold. **Price/cost**: the selling price and purchase cost of the same products.


### Overview ▸ Sales Patterns & Calendar

> **Where to click.**
>
> Sidebar ▸ **Overview** ▸ tab **Sales Patterns & Calendar**


![Overview ▸ Sales Patterns & Calendar: monthly averages, record coverage by year and the colour-coded monthly calendar.](screenshots/01e-overview-calendar.png)

**What this screen shows.** Every month's net sales in one table, coloured by size, with blank cells where there are no records.

> **Business question.**
>
> Which months are high or low, and which months are missing?


> **Business answer · say this.**
>
> "The highest month on record is **September 2026 at ₱26.05 million**, followed by July 2026 (₱24.7 million). The calendar shows sales are lumpy: a single month can jump to ₱14 million and drop to ₱2 million the next, because large institutional orders arrive irregularly. Ten months have no records: May to August and October 2017, January and February 2018, and October to December 2019."


> **Panelist attack.**
>
> **"Why does 2017 September show only ₱480?"**
>
> **Counter:** "That month has only a tiny recorded amount in the 2017 file. We show what was recorded, without rounding it up or filling it in. 2017 is one of the incomplete early files, so we do not use it for trend comparisons."


> **Panelist attack.**
>
> **"February 2023 and May 2023 are very high. Why?"**
>
> **Counter:** "Those months contain large orders of ₱500,000 or more. The Sales Analysis ▸ Investigate changes tab lets you click any month to see which large orders it contains. We describe what was ordered. The reason behind each order, such as a contract or tender, is not in the data and cannot be verified under the NDA."


> **Terms on this screen.**
>
> **Colour bands**: Low = more than ₱0 and under ₱5M, Mid = ₱5M to under ₱10M, High = ₱10M or more. These are sizes, not performance targets. **–** means missing (no records). **0** means a real zero.


### Overview ▸ Planning Brief

> **Where to click.**
>
> Sidebar ▸ **Overview** ▸ tab **Planning Brief** ▸ button **Print or save as PDF**


![Overview ▸ Planning Brief: a one-page printable summary for management.](screenshots/01g-overview-planning-brief.png)

**What this screen shows.** A one-page brief to print before a planning meeting: season watch, government order range and a candidate stock target.

> **Business question.**
>
> What should management check before the next ordering meeting?


> **Business answer · say this.**
>
> "The brief shows three things. First, the season to watch: in December it is SARI, a respiratory illness, and it reminds us that past sales did not rise in disease seasons. Second, the typical government large-order range: ₱0 to ₱6.63 million in a month, seen in 17 of 24 months, and it can be higher. Third, a candidate stock target of ₱13.85 million across 45 product families: a ₱5.50 million monthly sales base plus a ₱5.78 million safety buffer. These are sales values, not a purchase budget."


> **Panelist attack.**
>
> **"₱13.85 million: is that what they should spend?"**
>
> **Counter:** "No. It is valued at selling price. At recorded purchase cost it is about ₱6.84 million. It is a planning level for review, and the dashboard says so on the card."


> **Terms on this screen.**
>
> **SARI**: severe acute respiratory infection. **Safety buffer**: extra stock held for sales swings. **Lead time**: days between ordering from the supplier and receiving the goods.


## 4.2 Sales Analysis

Sidebar group **Sales**. This page explains **why** sales and margin changed.

### Sales Analysis ▸ Sales trend

> **Where to click.**
>
> Sidebar ▸ **Sales Analysis** ▸ tab **Sales trend**


![Sales Analysis ▸ Sales trend: total sales, gross profit, margin, and the yearly chart with matched-period growth.](screenshots/02a-sales-trend.png)

**What this screen shows.** All-time totals (₱638.02M sales, ₱334.67M gross profit, 59.03% margin), the yearly chart and month-to-month changes.

> **Business question.**
>
> What is the long-term sales trend?


> **Business answer · say this.**
>
> "Across all years, MedShield made **₱334.67 million gross profit** on ₱638.02 million sales, a **59.03% gross margin** before operating expenses. The margin uses only sales with a recorded cost, which is 88.86% of sales pesos. The trend is uneven: early years are incomplete, 2024 and 2025 are missing contract and no-product sales, and 2026 is the strongest January–September on record. The largest month-to-month jump was ₱15.29 million in February 2026."


![The Business Answer card on Sales Analysis: same-month growth, order count and size, and the margin bridge.](screenshots/02b-sales-why.png)

> **Panelist attack.**
>
> **"A 59% gross margin is very high for a distributor. Is your cost data right?"**
>
> **Counter:** "The client confirmed on 2 December 2026 that the cost field is the full landed purchase cost after discounts. 59% is gross margin before rent, salaries, delivery and other operating expenses, so it is not net profit. It is high partly because older hospital and provincial brands carried 60–90% margins. Recent government business runs at about 45–50%."


> **Panelist attack.**
>
> **"Why is gross profit computed on 88.86% of sales? What about the rest?"**
>
> **Counter:** "Some sales lines have no recorded cost. Rather than guess a cost, we compute margin only on lines that have both a sale and a cost, and we show that base on screen. 91.6% of the lines have costs, and they carry 88.86% of the pesos."


> **Terms on this screen.**
>
> **Gross profit**: net sales minus purchase cost. **Margin bridge**: a chart that splits a margin change into the part from which products sold (mix) and the part from prices and costs of the same products. The two parts add up exactly to the total change.


### Sales Analysis ▸ Growth & margin

> **Where to click.**
>
> Sidebar ▸ **Sales Analysis** ▸ tab **Growth & margin**


![Sales Analysis ▸ Growth & margin: latest matched comparison, growth by year and the margin drivers.](screenshots/02c-growth-margin.png)

**What this screen shows.** Matched-period growth, the long-run margin fall and its causes, an inflation check, and where the growth came from.

> **Business question.**
>
> Why did sales grow, and why did margin fall over the years?


> **Business answer · say this.**
>
> "Growth from 2025 to 2026 came mostly from **large orders (+₱51.0 million)** and **new products (+₱36.2 million)**. The typical order rose from ₱3,150 in 2017 to ₱15,260 in 2026. On margin, the screen shows the fall from about 69% to 50%, with the biggest drops in 2023, when government margins fell, and 2025, when more sales went to low-margin buyers. The client confirmed the reason: MedShield moved into government volume business, which wins on price, and switched to cheaper replacement brands of the same drugs."


![Medicine Price Inflation Benchmark: recorded sales against their value in 2021 pesos, using PSA medicine price data.](screenshots/02d-inflation.png)

![Where sales growth came from, and how orders changed.](screenshots/02e-growth-sources.png)

> **Panelist attack.**
>
> **"Your margin chart says it fell from 69% to 50%, but your slides say 65.7% to 49.4%. Which is it?"**
>
> **Counter:** "The screen compares the first year in the data with 2026, using recorded figures. The slide compares 2019 with 2025 and corrects one known recording issue. SPEEDA in 2019 was priced per box but costed per vial, which inflates 2019's margin. Recorded, 2019 is 70.7%; corrected, it is about 65.7%. The warehouse keeps the recorded figure, and the correction is stated in the paper as an estimate."


> **Panelist attack.**
>
> **"Read margin with care in 2019, 2020, 2021 and 2025. Why the warning?"**
>
> **Counter:** "In those years, the share of sales with a usable cost moved by more than 5 points from the year before (2019: 66%, 2020: 73%, 2021: 100%, 2025: 90%). When that share moves, part of the margin change may come from which sales happen to have costs. The dashboard flags it so nobody over-reads those years."


> **Panelist attack.**
>
> **"Real growth is 0%? So the business did not grow?"**
>
> **Counter:** "From 2021 to 2025, recorded sales grew 13.8%, while medicine prices in CALABARZON rose about 14% over the same years. In 2021 pesos, 2025 is flat with 2021. That compares full years only. 2026 is a partial year and is not compared with full years in that card, but nine months of 2026 already exceed every full year before it."


> **Panelist attack.**
>
> **"'Sales from new products 43%'. What counts as new?"**
>
> **Counter:** "A product name first recorded in that year. First recorded does not always mean a launch, because names can be spelled differently or an existing item can be renamed. We say 'new to the records', not 'launched'."


> **Terms on this screen.**
>
> **Rate effect / price-cost**: a change in margin on the same product. **Mix effect**: a change in which products sold. **Inflation-adjusted (real) value**: sales restated in 2021 prices using PSA's medicine price index. **CPI**: consumer price index.


### Sales Analysis ▸ Seasonality

> **Where to click.**
>
> Sidebar ▸ **Sales Analysis** ▸ tab **Seasonality**


![Sales Analysis ▸ Seasonality: sales split into the long-term direction, a repeating pattern and the remaining difference.](screenshots/02f-seasonality.png)

**What this screen shows.** Each month's sales separated into three parts that add back to the recorded total: the long-term direction, the repeating seasonal pattern and what is left over.

> **Business question.**
>
> Do MedShield's sales follow a season?


> **Business answer · say this.**
>
> "Not reliably. We split 81 months of sales (January 2020 to September 2026) into a long-term direction, a repeating pattern and a leftover. The repeating part is weak: seasonal strength is 0.31 for total sales and 0.21 for routine sales, on a scale where 1 is strongly seasonal. We also tested 19 product categories and found **no detectable seasonal pattern in any of them**. The client explained why: buying is contract-driven, so deliveries follow contract awards, not the calendar. That does not mean diseases have no season. It means the season does not show up in this company's sales."


> **Panelist attack.**
>
> **"Everyone knows dengue peaks in the rainy season. How can you say there is no seasonality?"**
>
> **Counter:** "We do not say there is no seasonality in disease. Our Seasonal & Health page shows dengue peaking in July and August, matching published studies. What we found is that MedShield's sales do not rise reliably in those months. A test that finds no pattern is not proof that none exists, and we word it that way: 'no reliable seasonal pattern was detected'."


> **Panelist attack.**
>
> **"For September 2026 the pattern shows +₱9.37 million. Isn't that a seasonal effect?"**
>
> **Counter:** "That number is the estimated repeating part for that month, and it is labelled 'historical estimate, under review, not a forecast'. With weak seasonal strength, the method still produces monthly numbers, but they are not stable enough to plan with. That is why planning uses ranges, not seasonal adjustments."


> **Panelist attack.**
>
> **"The largest unusual difference was ₱12.09 million in October 2021. What happened?"**
>
> **Counter:** "October 2021 was ₱15.3 million, much more than the trend expected. The leftover flags the month for review. It does not prove a cause or an error. That month's records can be opened directly from this tab."


> **Terms on this screen.**
>
> **Long-term direction (trend)**: the smoothed path of sales. **Repeating pattern (seasonal)**: the part that repeats at the same month each year. **Remaining difference (residual)**: what is left after the first two are removed. **Seasonal strength**: 0 means no repeating pattern, 1 means a very strong one.


### Sales Analysis ▸ Investigate changes

> **Where to click.**
>
> Sidebar ▸ **Sales Analysis** ▸ tab **Investigate changes** ▸ choose **Buyer group / Area / Product / Month**


![Sales Analysis ▸ Investigate changes: the +₱75.7M change split by buyer group, with drill-down.](screenshots/02g-investigate.png)

**What this screen shows.** Where the January–September change happened, split by buyer group, area, product or month. Click any row to drill down to the sales records.

> **Business question.**
>
> Exactly where did the ₱75.7 million increase come from?


> **Business answer · say this.**
>
> "By buyer group: Government went from ₱26.2 million to ₱74.3 million (+₱48.1 million, 63.5% of the change), Private from ₱36.7 million to ₱64.8 million (+₱28.1 million), and Internal fell slightly. By product category: vaccines and biologics added ₱32.1 million, medicines ₱15.2 million and IV fluids ₱8.8 million. The pieces add up exactly to the total, with a ₱0.00 accounting difference."


![Unusual Orders & Data Anomalies: monthly sales split into everyday orders and big bids of ₱500,000 or more.](screenshots/02h-anomalies.png)

![Matched-period change by business category, split into routine and large-order movement.](screenshots/02i-category-yoy.png)

> **Panelist attack.**
>
> **"So the government is your growth. Which government accounts?"**
>
> **Counter:** "The data records buyer groups, not customer names, and the customer link is confidential. We can say Government accounts in Quezon grew by ₱48.1 million in matched months. Which contracts or tenders were behind it is unconfirmed and cannot be verified under the NDA."


> **Panelist attack.**
>
> **"Why does a pharmaceutical distributor sell food, furniture and construction items?"**
>
> **Counter:** "Institutional buyers sometimes order non-medical supplies from the same supplier. Non-medical items are 5.0% of all sales (₱31.9 million). We keep them visible and labelled as non-medical, and they are kept apart from medicine planning."


> **Panelist attack.**
>
> **"Doesn't 'contribution' mean those groups caused the growth?"**
>
> **Counter:** "No. Contribution is arithmetic: it shows where the change sits. The screen says 'Accounting decomposition does not prove business causation', and so do we."


> **Terms on this screen.**
>
> **Big bid**: a delivery receipt of ₱500,000 or more in a month. **Everyday order**: a receipt under ₱500,000. **Contribution**: each group's share of the total change. **Drill-down**: clicking a group to see the smaller groups or records inside it.


## 4.3 Product Sales

Sidebar group **Sales**. Which products matter, and which need review.

### Product Sales ▸ Sales summary

> **Where to click.**
>
> Sidebar ▸ **Product Sales** ▸ tab **Sales summary**


![Product Sales ▸ Sales summary: headline figures, top products and how sales are spread (A/B/C groups).](screenshots/03a-products-summary.png)

**What this screen shows.** Which products bring in the most sales and how concentrated sales are.

> **Business question.**
>
> Which products bring in most of the sales?


> **Business answer · say this.**
>
> "Sales are highly concentrated. **Only 629 of 5,623 product names, about 11%, bring in 80% of sales.** These are the A group. The next 1,221 names (B) bring 15%, and the remaining 3,754 names (C) only 5%. The top product is SPEEDA, a rabies vaccine, at ₱27.2 million. By category, medicines are 59.3% of sales, vaccines 10.9% and medical and surgical supplies 10.9%. Medical goods are 94.6% of all sales."


![Sales by product category (click a tile to see its subcategories) and the business-category table with margin and order mix.](screenshots/03b-products-categories.png)

> **Panelist attack.**
>
> **"5,623 products? A distributor that size cannot carry 5,623 items."**
>
> **Counter:** "5,623 is the number of different product **names** recorded over ten years. The same item can be recorded under several spellings, strengths or pack descriptions, and many names sold only once. The catalog groups 671 names that carry 64% of sales into product families. The dashboard says 'different recorded names may refer to the same item'."


> **Panelist attack.**
>
> **"Why use A, B and C? That's a textbook method."**
>
> **Counter:** "It is simple on purpose. The client needs to know where to focus, and ABC answers that clearly. We also tested whether a machine-learning model (XGBoost) could predict next year's A, B or C class better than simply using last year's class. It could not: 0.43 against 0.54 on the validation score. So we kept the simple method and reported the negative result."


> **Panelist attack.**
>
> **"Medicines have a 64.7% margin but vaccines only 51%. Should MedShield drop vaccines?"**
>
> **Counter:** "No, and the dashboard does not recommend it. Vaccines are mostly large government orders (58% of their sales). The margin percentage is lower, but the peso profit is large. ZINACARE is a good example: its margin fell from 92% to 47% when it moved to government volume, yet its gross profit in pesos held at about ₱1.5 million. Product decisions also depend on contracts and supply, which the data does not cover."


> **Terms on this screen.**
>
> **ABC / Pareto**: ranking products by sales so that A = the few that make up 80% of sales, B = the next 15%, C = the last 5%. **Candidate**: a result that is computed and tested but not formally approved. **Product family**: names grouped as the same item.


### Product Sales ▸ Find a product

> **Where to click.**
>
> Sidebar ▸ **Product Sales** ▸ tab **Find a product** ▸ type in **Search product names**


![Product Sales ▸ Find a product: search any product, see its rank, sales, share and evidence.](screenshots/03c-products-find.png)

**What this screen shows.** A searchable list of every product name with its sales, share and A/B/C group, plus ingredient-level sales and when names were first and last recorded.

> **Business question.**
>
> How much did a specific product sell, and is it still active?


> **Business answer · say this.**
>
> "Type the product name. For example, SPEEDA ranks first with ₱27.2 million (4.25% of sales). Below the table, the catalog shows that 181 names first appeared in 2026, and 3,502 names were last recorded in 2024 or earlier. By active ingredient, cefuroxime leads at ₱39.4 million."


> **Panelist attack.**
>
> **"3,502 names have not sold since 2024. Is that dead stock?"**
>
> **Counter:** "We cannot say that, because we have no stock records. Those names stopped appearing in sales. Some were renamed, replaced by another brand or were one-time orders. The Planning studies tab flags them for review, not for disposal."


### Product Sales ▸ Planning studies

> **Where to click.**
>
> Sidebar ▸ **Product Sales** ▸ tab **Planning studies**


![Product Sales ▸ Planning studies: findings from past sales and the reduce / predict / forecast summary.](screenshots/03d-products-studies.png)

**What this screen shows.** Short findings from past sales, and a three-step product clean-up: reduce the catalog, predict which families will sell, and forecast routine sales.

> **Business question.**
>
> Which products should MedShield review, merge or watch?


> **Business answer · say this.**
>
> "Of 5,623 labels, 4,988 are flagged for review. 635 labels are 'Keep' and carry 87% of the last 24 months' sales. 76 can be merged because they are the same generic, strength and form as another label, for example EVAPROST and ENDOPROST. Big orders dominate 58% of medicine sales, and only 23.4% of newly recorded product families were still selling in year two. These are review prompts. They do not approve delisting or purchases."


> **Panelist attack.**
>
> **"89% of your catalog is flagged. Isn't your catalog useless?"**
>
> **Counter:** "It shows how messy ten years of free-text product names become. The flags are prompts. 'Dormant' means no sales in 24 months, and 'Consolidate' means a duplicate name. The 11% kept still carries 87% of recent sales, so the clean-up costs little and makes planning simpler."


> **Terms on this screen.**
>
> **Consolidate**: two labels for the same medicine (same generic name, strength and form). **Slow mover**: few sales in 24 months. **Non-core**: outside the main medical lines. **Dormant**: no sales in 24 months.


## 4.4 Sales by Area

Sidebar group **Sales**. Where sales come from.

### Sales by Area ▸ Sales summary

> **Where to click.**
>
> Sidebar ▸ **Sales by Area** ▸ tab **Sales summary**


![Sales by Area ▸ Sales summary: year totals, confirmed-area ranking and the Business Answer on province coverage.](screenshots/04a-area-summary.png)

**What this screen shows.** Sales by delivery area for the selected year, with two different bases: labels that name a place directly, and the broader province assignment.

> **Business question.**
>
> Which areas bring in the most sales?


> **Business answer · say this.**
>
> "**Quezon dominates**, at about 98% of 2026 sales and about 86% of all province-known sales across all years. CALABARZON as a whole is 94.5%. The recommended action is to protect Quezon deliveries first."


> **Panelist attack.**
>
> **"The screen says confirmed delivery areas are only 4.12% of sales. So you don't know where 96% of sales went?"**
>
> **Counter:** "We do know, for 99.2% of 2026 sales. Most 2026 sales are labelled by channel, such as 'Government' or 'Hospital', instead of a place name. The client confirmed in an interview on 18 November 2026 that all Government, Hospital and Pharma sales were delivered in Quezon Province, and the client list supports this. The 4.12% is only where the record names a province word for word. The dashboard shows both bases side by side so nobody mixes them up."


> **Panelist attack.**
>
> **"If 98% is Quezon, why show other provinces at all?"**
>
> **Counter:** "Because MedShield's territory covers CALABARZON, MIMAROPA and Bicol, and management needs to see that the business depends heavily on one province. That dependence is a risk worth stating."


> **Panelist attack.**
>
> **"Batangas sales fell 42%. Should they worry?"**
>
> **Counter:** "Batangas is small in the confirmed-label data: about ₱1.6 million in nine months. The suggested follow-up is to check invoices and delivery records. It is a review prompt, not a conclusion."


> **Terms on this screen.**
>
> **Confirmed delivery area**: the record names the place directly. **Interpreted province**: a province assigned by a client-confirmed rule (for example, Government = Quezon accounts). **Unresolved**: the label does not state a place (such as ADMIN or SUPPLIES), so no province is guessed.


### Sales by Area ▸ Sales history

> **Where to click.**
>
> Sidebar ▸ **Sales by Area** ▸ tab **Sales history**


![Sales by Area ▸ Sales history: share of sales by province across all years.](screenshots/04b-area-history.png)

> **Business answer · say this.**
>
> "Across all years, a province is known for **93.8%** of sales. The other 6.2% has labels that do not state a place, and we leave it unknown instead of guessing."


### Sales by Area ▸ Territory baseline

> **Where to click.**
>
> Sidebar ▸ **Sales by Area** ▸ tab **Territory baseline** ▸ choose two areas, a year and a comparison year


![Sales by Area ▸ Territory baseline: compare two areas month by month over matching months.](screenshots/04c-area-baseline.png)

**What this screen shows.** A side-by-side comparison of any two areas for the same months, with margin and monthly sales.

> **Business answer · say this.**
>
> "Using confirmed labels, Quezon sold ₱4.18 million from January to September 2026 at a 61.0% margin, up ₱1.31 million (45.6%) from 2025. Batangas sold ₱1.6 million, down ₱1.18 million. Quezon peaked in June at ₱1.93 million. Only months with records in both areas and both years are compared."


> **Panelist attack.**
>
> **"Quezon is ₱4.18 million here but ₱137.5 million on the summary. That's a huge mismatch."**
>
> **Counter:** "This tab uses only labels that literally say 'Quezon'. The summary also counts Government and Hospital accounts that the client confirmed are in Quezon. The tab is for comparing like-for-like confirmed areas, and its base is printed at the top."


## 4.5 Sales Forecasts

Sidebar group **Sales forecast**. What to expect next quarter, and how accurate past forecasts were.

> **Note.**
>
> **Before any forecast question, remember one fact.** September 2026 is the final month of data, and the client cannot provide October 2026 onward. Every accuracy figure is from **past months the method had not seen**, never from the future. The forecast for October to December 2026 exists, but it cannot be scored within the study.


### Sales Forecasts ▸ Outlook

> **Where to click.**
>
> Sidebar ▸ **Sales Forecasts** ▸ tab **Outlook** ▸ sub-views **Quarterly outlook / Monthly estimates / Routine & large orders**


![Sales Forecasts ▸ Outlook: next-quarter regular sales, deliveries and the big-order cash buffer, with past error by year.](screenshots/05a-forecast-outlook.png)

**What this screen shows.** The outlook for October to December 2026: routine deliveries to expect, routine sales as a range, and a separate cash buffer for large orders.

> **Business question.**
>
> What workload and sales should MedShield expect next quarter?


> **Business answer · say this.**
>
> "For October to December 2026, expect about **329 routine deliveries, likely between 278 and 378**. This delivery forecast has usually been within 10% in past quarters. Routine sales should be **between ₱15.6 million and ₱36.8 million**, with ₱22.3 million as the middle estimate. Large orders are planned separately: a cash buffer of up to ₱6.6 million a month, seen in 17 of the last 24 months. Because the business is growing and past forecasts ran low in 2026, plan near the upper end."


![Quarterly outlook for all sales and routine sales, and the order-activity (delivery) outlook by segment.](screenshots/05b-forecast-quarterly.png)

**How to read it.**

- **Orders to deliver (329).** A count of routine delivery receipts, used for staffing and scheduling.
- **Regular sales ₱22.3M (₱15.6M–₱36.8M).** Routine sales under ₱500,000 per receipt. The range held in 8 of 11 past quarters.
- **Big order cash buffer.** Large orders are not forecast as a number. Management keeps cash and supplier credit ready instead.
- **Past order forecast error.** 7.8% in 2024, 8.0% in 2025 and 14.7% in 2026, when the forecast ran low because sales grew.
- **By segment.** Private accounts 109–158 receipts (past error 9.7%), Quezon 81–125 (15.6%), Batangas 28–60 (18.8%).

> **Panelist attack.**
>
> **"Why forecast deliveries instead of pesos? The owner cares about pesos."**
>
> **Counter:** "Because deliveries are steady and pesos are not. Monthly delivery counts swing far less than monthly pesos, so they can be forecast within about 10% per quarter. Pesos swing because a few large orders arrive irregularly. Over 33 test months, large orders caused about 62% of the peso miss. So we forecast deliveries as a number and give pesos as a range, and the owner still sees the peso range on the same card."


> **Panelist attack.**
>
> **"Your range is ₱15.6 to ₱36.8 million. That's so wide it's useless."**
>
> **Counter:** "The width is honest. It reflects how much routine sales really moved in the past, and it held in 8 of 11 past quarters. A narrow range that misses would be worse. For decisions that need precision, such as staffing, we use the delivery forecast, which is much tighter at 278 to 378."


> **Panelist attack.**
>
> **"Why is your forecast just an average of recent months? That's not a model."**
>
> **Counter:** "It is the simplest honest model, and it won. We tested 23 model families, including ARIMA, SARIMA, Prophet, regression and gradient boosting, against the six-month average on months they had not seen. None beat it under the rule we fixed before testing. Using a more complex model that loses would be harder to explain and less accurate."


> **Panelist attack.**
>
> **"'If recent growth keeps up' shows ₱67.1 million. Why not use that?"**
>
> **Counter:** "It is labelled reference only. A growth-adjusted version was tested before scoring and was not adopted: it reduced the 2026 error but made 2024 worse. We show it so management can see the upside, but the main forecast stays the tested one."


> **Terms on this screen.**
>
> **Delivery receipt (DR)**: one delivery document; we count them as orders. **80% range**: the band that real results fell inside about 8 times out of 10 in past tests. **Estimate**: the middle of the range. **Q4**: October to December. **mean_6**: the average of the last six months, our reference forecast. **mean_2 (quarterly)**: the average of the last two quarters.


### Sales Forecasts ▸ Past accuracy

> **Where to click.**
>
> Sidebar ▸ **Sales Forecasts** ▸ tab **Past accuracy**


![Sales Forecasts ▸ Past accuracy: delivery forecast against actual, with error rate, range coverage and direction.](screenshots/05d-forecast-accuracy-receipts.png)

**What this screen shows.** How close past forecasts came to what really happened: first for routine deliveries, then for monthly pesos, with a breakdown of why the peso forecast missed.

> **Business question.**
>
> How accurate were the forecasts?


> **Business answer · say this.**
>
> "For routine deliveries, the monthly forecast was off by about **14 per 100 orders** (14.0%), and the quarterly forecast by about **10 per 100** (10.0%, precisely 9.99% over 11 test quarters). The 80% range held in 27 of 33 test months. For monthly pesos the error is much higher, because of large orders. In July to September 2026 the peso forecast was 45.6% too low, mostly because large orders explained 47% of the miss, bigger orders 36% and more orders 18%. Prices did not drive it: prices on the same products actually fell."


![Monthly peso forecast for July to September 2026, and the breakdown of why it missed.](screenshots/05e-forecast-accuracy-pesos.png)

![Mid-month (day 20) check and the category miss matrix: which categories cost the most when the forecast is wrong.](screenshots/05g-forecast-missmatrix.png)

> **Panelist attack.**
>
> **"Your forecast was 46% wrong. Why should anyone trust it?"**
>
> **Counter:** "That 46% is the monthly peso forecast for three growth months, and it includes large orders. That is exactly why the system does not use it as the main number. The main forecast, routine deliveries, was 10% to 14% off. The screen shows why pesos missed: large orders and new products that had not started selling yet. No average of past months can foresee an order that has not happened. The biggest remaining improvement is data, not models: if MedShield recorded upcoming large orders with dates, our test shows peso error could fall from 49.7% toward 20.7%."


> **Panelist attack.**
>
> **"What is WAPE? Why not accuracy percentage?"**
>
> **Counter:** "WAPE is the total forecast error divided by total actual sales. 10% means the misses add up to about a tenth of the actual total. Lower is better. We use it because it weighs big months more than tiny months, which matches how money works, and it never divides by a zero month."


> **Panelist attack.**
>
> **"The forecast is always too low. Isn't that bias?"**
>
> **Counter:** "Yes, and we report it. The delivery forecast ran 3.7% low on average, and in 2026 about 9% low, because an average of past months lags behind a growing business. That is why the outlook card says to plan near the upper end of the range while sales are growing."


> **Panelist attack.**
>
> **"The day-20 estimate overshot September by 15%. Isn't that a failure?"**
>
> **Counter:** "One month is one month. Over 33 months, the day-20 estimate had 28.8% error against 41.8% for the plain six-month average, and it passed our rule. The September 2026 replay is shown as an honest example, not a cherry-picked one."


> **Panelist attack.**
>
> **"Your slides say the six-month average is 49.7% off, but this screen says 41.8%. Which is it?"**
>
> **Counter:** "Different test windows. 49.7% is scored over 57 months, January 2022 to September 2026. 41.8% is over 33 months, January 2024 to September 2026, the window used for the Prophet comparison and the miss breakdown. Each figure prints its window."


> **Terms on this screen.**
>
> **WAPE**: weighted absolute percentage error = total of all misses ÷ total of actual values. **Bias**: whether the forecast is usually too high (+) or too low (−). **Range held**: how often the real value fell inside the 80% range. **Day-20 estimate**: a mid-month estimate of the month-end total, using deliveries up to the 20th. **Backtest**: a test on past months.


### Sales Forecasts ▸ Research

> **Where to click.**
>
> Sidebar ▸ **Sales Forecasts** ▸ tab **Research**


![Sales Forecasts ▸ Research: the register of tested models, and the Prophet comparison with disease and rainfall inputs.](screenshots/05h-forecast-research.png)

**What this screen shows.** Every method we tested, including the ones that failed, and the comparison of Prophet with and without disease and rainfall data.

> **Business question.**
>
> Did you try better models, and did disease or weather data improve the forecast?


> **Business answer · say this.**
>
> "Yes, we tried, and no, they did not. The register has 48 entries: 18 kept, 16 failed, 9 benchmarks and 5 waiting. In the Prophet test on 33 held-out months, the six-month average had **41.8%** error, plain Prophet **65.6%**, and Prophet with Quezon rainfall, dengue, leptospirosis and El Niño inputs **63.6%**. Both Prophet versions were about 20 points worse. So disease and weather inform the readiness calendar, and the six-month average stays the sales forecast."


![Prophet with disease and rainfall inputs, against the six-month average.](screenshots/05i-forecast-prophet.png)

> **Panelist attack.**
>
> **"Your proposal promised Prophet and machine learning. Why did you drop them?"**
>
> **Counter:** "We did not drop them without testing. We tested them under rules fixed in advance, and they lost to the simple average on months they had not seen. The adviser approved objectives that require comparing against the six-month average, and we report the losing results openly. A failed test is still a finding: it tells MedShield which approach not to rely on."


> **Panelist attack.**
>
> **"Isn't a negative result a weakness of your study?"**
>
> **Counter:** "It is a result. MedShield's sales are driven by irregular contract-based orders, and no model can learn timing that is not in the data. Showing that clearly spares the client from paying for a complex system that would perform worse. The positive finding is that choosing the right target, deliveries instead of pesos, cut error from about 33% to about 10–14%."


> **Terms on this screen.**
>
> **Prophet**: a forecasting tool from Meta that models trend and yearly seasonality. **Regressor**: an outside input added to a model, such as rainfall. **Pre-registered**: the test rules and pass mark were written down and locked before the results were seen. **Held-out months**: months kept aside so the model never trained on them.


## 4.6 Inventory Planning

Sidebar group **Sales forecast**. How much stock to plan for, which policy works best, and when to reorder. Every figure here is a **simulation or planning level**, never a purchase order.

> **Note.**
>
> **Why pesos, not boxes?** The records have no stock counts, expiry dates, purchase orders or reliable pack sizes. So stock is planned in pesos of sales value. Say this early, before a panelist asks.


### Inventory Planning ▸ Stock review

> **Where to click.**
>
> Sidebar ▸ **Inventory Planning** ▸ tab **Stock review** ▸ lead time **7 / 14 / 30 days**


![Inventory Planning ▸ Stock review: next quarter at a glance, what to stock and the medicine watchlist preview.](screenshots/06a-inv-glance.png)

**What this screen shows.** The next-quarter workload and sales range, a draft stock level, category guidance and the products that arrive in large orders.

> **Business question.**
>
> What stock level should MedShield plan for?


> **Business answer · say this.**
>
> "Plan around **₱13.8 million of stock at sales value** across 45 product families, assuming a 14-day supplier lead time. That is about ₱6.84 million at recorded purchase cost, and it includes ₱5.78 million of safety stock for sales swings. In the replay, steady products were covered 97.3% of the time, products with some swings 90.3%, and hard-to-predict products 65.4%. SPEEDA alone is 46% of the estimate. For categories where half or more of sales arrive as large orders, such as medicines, vaccines and IV fluids, MedShield should keep a separate tender reserve instead of inflating routine stock."


![Category stock posture: which categories are routine core, tender reserve, order on demand or kept separate.](screenshots/06b-inv-posture.png)

![Estimated stock value, replay coverage by sales pattern and the largest families.](screenshots/06c-inv-stock.png)

![Products that come in large orders: 231 large orders worth ₱229.12M from January 2020 to September 2026.](screenshots/06d-inv-large-orders.png)

> **Panelist attack.**
>
> **"₱13.8 million of stock. Did you check the warehouse?"**
>
> **Counter:** "No. There are no stock records in the data, and we say so. This is a planning level from sales history: what stock level would have covered past sales. Before any order, staff must check stock on hand, open purchase orders, lead times and expiry dates. The card says 'Draft target · Not a purchase order'."


> **Panelist attack.**
>
> **"Hard-to-predict products were covered only 65%. Isn't that a failure?"**
>
> **Counter:** "It shows where a formula cannot do the job. Hard-to-predict products sell in irregular bursts, mostly through large orders. For them the system recommends ordering on demand or keeping a tender reserve, not a bigger buffer. The system tells you which products need a person's judgement."


> **Panelist attack.**
>
> **"The seasonal risk window says February to December. That's the whole year."**
>
> **Counter:** "The card shows the span from the first to the last readiness month. The actual readiness months are February and June to December. The Seasonal & Health page shows which disease peaks in which month. It is a reminder to check readiness, not a period to add stock."


> **Panelist attack.**
>
> **"Why does SPEEDA make up almost half the stock estimate?"**
>
> **Counter:** "Because it is MedShield's largest-selling product and is bought in large government volumes. The card flags this concentration so management sees the risk. SPEEDA is also marked as government tender-led demand: watch contract schedules rather than inflating routine buffers."


> **Terms on this screen.**
>
> **Stock at sales value**: stock valued at selling price. **At cost (TP)**: valued at the recorded purchase (trade) price. **Safety stock / reserve**: extra stock for swings in demand. **Tender reserve**: stock or cash readiness for large institutional orders, kept apart from routine stock. **Steady / variable / erratic**: how regularly a family sells.


### Inventory Planning ▸ Policy comparison

> **Where to click.**
>
> Sidebar ▸ **Inventory Planning** ▸ tab **Policy comparison** ▸ choose **Lead time** and **Shelf life**


![Inventory Planning ▸ Policy comparison: three stock policies compared on fill rate, stock held, simulated expiry and net value.](screenshots/06e-inv-policy.png)

**What this screen shows.** A month-by-month simulation of three stock rules on 278 medicine ingredients from 2022 to 2026, using the client's lead times (7 to 30 days) and shelf life (24 to 36 months).

| Policy | Plain meaning |
|---|---|
| **SINGLE** | Each month, stock the six-month average plus safety stock based on past forecast errors. Covers all demand, including large orders. |
| **COVER** | Keep two months of average demand. A simple benchmark. |
| **SEGMENT** | Stock routine demand only and supply large orders to order. Leaner. |

> **Business question.**
>
> Which stock rule gives MedShield the best result?


> **Business answer · say this.**
>
> "**SINGLE had the highest net value in all 6 client settings and in 53 of 54 sensitivity cases.** At a 14-day lead time and 24-month shelf life, it served 87.1% of routine demand, against 81.2% for COVER and 68.8% for SEGMENT. It held ₱15.68 million of stock at sales value (₱6.42 million at cost) with 3.0% simulated expiry, under the 5% target. Its net value was ₱14.90 million a year, ₱2.55 million more than SEGMENT. Across the client's settings, SINGLE gains ₱1.7 million to ₱3.0 million a year over the lean policy. Simulated expiry at cost is ₱0.27 to ₱0.81 million a year, consistent with the ₱0.5 to ₱1 million the client actually experiences. These are simulated values, not actual savings."


> **Panelist attack.**
>
> **"Is ₱1.7 to ₱3.0 million real savings?"**
>
> **Counter:** "No. It is a simulated advantage of SINGLE over the lean policy, under stated assumptions: the client's lead times and shelf life, a 59.03% margin on served sales, and a 10% yearly capital cost on stock. Real savings can only be measured in a pilot with actual stock, supplier and expiry records. That is our first recommendation."


> **Panelist attack.**
>
> **"Fill rate is 84.8% to 91.4%. Your target was 95%. You failed."**
>
> **Counter:** "Correct, the fill rate is below the proposed 95% target, and we report that. 95% would require much more stock, and the net-value test shows the trade-off: past a point, extra stock costs more in capital and expiry than it earns in margin. The policy with the best net value is still SINGLE. These are simulated fill rates on routine demand."


> **Panelist attack.**
>
> **"Did you reduce expiry to 5% or less, as your objective says?"**
>
> **Counter:** "In the simulation, every policy stays under 5% simulated expiry at the client's 24–36 month shelf life (SINGLE 1.5% to 3.6%). We did not measure real expiry, because there are no batch or stock records. The client's own expiry cost, ₱0.5 to ₱1 million a year, matches the simulated range, which supports the model."


> **Terms on this screen.**
>
> **Fill rate**: the share of demand that could be served from stock. **FEFO**: first-expired, first-out, the order stock is used in. **Net value**: margin earned on served sales minus expiry at cost minus the cost of money tied up in stock. **Sensitivity cases**: re-running the simulation with different assumptions to see if the winner changes.


### Inventory Planning ▸ EOQ sensitivity

> **Where to click.**
>
> Sidebar ▸ **Inventory Planning** ▸ tab **EOQ sensitivity** ▸ choose **holding rate**, **order cost** and **lead time**


![Inventory Planning ▸ EOQ sensitivity: how often to order and when to reorder, under different cost assumptions.](screenshots/06f-inv-eoq.png)

**What this screen shows.** For 192 routine medicine ingredients, the textbook ordering formulas: how much to order each time (EOQ) and at what stock level to reorder (ROP), across a range of costs.

> **Business question.**
>
> How often should MedShield reorder routine top-up stock, and when?


> **Business answer · say this.**
>
> "With the researcher's estimate of ₱1,000 per order and a 12% yearly holding cost, the typical ingredient needs only about **1.2 orders a year**, about 340 purchase orders in total, which fits the 2–3 year shelf life. The **reorder point at a 14-day lead time is about ₱2.28 million at cost**: about ₱0.81 million of demand during the lead time plus ₱1.47 million of safety stock, or about 39.5 days of cover. At 7 days it is ₱1.45 million and at 30 days ₱3.89 million. This applies only to routine top-up stock outside contracts, because contract quantities are fixed by the contracts."


> **Panelist attack.**
>
> **"Where did ₱1,000 per order come from?"**
>
> **Counter:** "The client did not give a per-order cost, so we estimated it: about 4 to 5 staff hours at ₱100 to ₱150 an hour plus calls and printing, excluding delivery, which the supplier pays. It is labelled as a researcher's estimate on screen, and the grid shows results from ₱500 to ₱5,000 so the client can see how much the answer depends on it."


> **Panelist attack.**
>
> **"The screen says '₱0.81M daily × 14d'. ₱0.81 million a day?"**
>
> **Counter:** "That is a wording slip on the label. ₱0.81 million is the demand during the whole 14-day lead time: about ₱57.7 thousand a day times 14 days. The table below it shows the same figure correctly as 'daily × lead'."


> **Panelist attack.**
>
> **"Ordering once a year means a year of stock sits in the warehouse."**
>
> **Counter:** "For routine top-up only, and the median ingredient is small. The formula says frequent orders are not worth the ordering cost when holding cost is low and shelf life is two to three years. In practice, MedShield's buying is contract-driven, so this is a cadence guide, not a schedule. Live reorder triggers would need verified stock on hand."


> **Terms on this screen.**
>
> **EOQ (economic order quantity)**: the order size that balances ordering cost against holding cost. **ROP (reorder point)**: the stock level at which to place the next order = daily demand × lead time + safety stock. **Holding cost**: the yearly cost of keeping stock, as a share of its value. **Cycle stock**: the stock that is used up between orders (about half the order size on average).


### Inventory Planning ▸ Medicine watchlist

> **Where to click.**
>
> Sidebar ▸ **Inventory Planning** ▸ tab **Medicine watchlist**


![Inventory Planning ▸ Medicine watchlist: the ten families picked for the latest replay month, and the six-month rule against the last-month rule.](screenshots/06g-inv-watchlist.png)

**What this screen shows.** Ten medicine families to review before ordering, ranked by how many of the past six months they sold, and a test of that rule on 32 past months.

> **Business question.**
>
> Which medicines should MedShield review first for next month?


> **Business answer · say this.**
>
> "Rank families by how many of the last six months they sold in. In the September 2026 replay, all 10 picked families sold again. Over 32 replay months, the six-month rule's picks sold the next month **301 of 320 times (94%)**, against **229 of 320 (72%)** for simply picking what sold last month: 72 more correct picks."


> **Panelist attack.**
>
> **"Of course regular sellers sell again. Isn't that obvious?"**
>
> **Counter:** "Partly, and we say so. Almost all six-month picks also sold last month, so the gain is in ranking regular sellers better, not discovering new ones. But it is a measurable gain: where the two rules chose differently, the six-month pick sold 159 times against 87. Simple, explainable and tested."


> **Panelist attack.**
>
> **"Why not use machine learning for this?"**
>
> **Counter:** "A simple rule using the share of the last six months with a sale already scored strongly in a separate test (AUC 0.87, where 1.0 is perfect and 0.5 is a coin toss). A complex model would need to beat that and stay explainable to staff. Our tests of complex models elsewhere did not beat the simple rules."


> **Terms on this screen.**
>
> **Watchlist**: the ranked list of families to review first. **Slot**: one of the 10 places on the list each month (32 months × 10 slots = 320). **AUC**: a 0.5–1.0 score of how well a rule separates items that will sell from items that will not.


## 4.7 Seasonal & Health

Sidebar group **Seasonal preparedness**. This is Track 2. It uses public disease and weather data to tell MedShield **when to check readiness**. It never changes the sales forecast.

### Seasonal & Health ▸ Seasonal preparedness

> **Where to click.**
>
> Sidebar ▸ **Seasonal & Health** ▸ tab **Seasonal preparedness**


![Seasonal & Health ▸ Seasonal preparedness: the four steps from season to action, and the October 2026 rain window.](screenshots/07a-seasonal-answer.png)

**What this screen shows.** Which months disease and rain usually peak in MedShield's territory, an October 2026 outlook of territory disease cases, and what MedShield should prepare for each medicine.

> **Business question.**
>
> Is there a seasonal or health surge to prepare for?


> **Business answer · say this.**
>
> "Disease and rain usually peak in **February and June to December**. October 2026 falls inside the wettest window for 6 of 7 provinces. Dengue cases historically run at about 2.1 times their average in July, and leptospirosis 2.3 times in August. But when we checked MedShield's own routine sales, peak months were only **1.04 times** other months, so sales did not rise reliably in disease seasons. The action is to check supplier contacts, cash and delivery capacity before the season, **not to add stock**."


![The Seasonal & Health Business Answer card: readiness months, and routine sales in peak months against other months (1.04×).](screenshots/07b-seasonal-card.png)

![Which provinces have the highest estimated disease burden, and which months have elevated historical disease signals.](screenshots/07c-seasonal-heat.png)

![Pharma readiness actions and the October 2026 Medicine Outlook: territory medicine need, not a sales forecast.](screenshots/07d-seasonal-outlook.png)

**How to read the disease calendar.** Each cell is that month's disease level compared with its own yearly average. 1.0× is average, 1.2× or more is a surge and 1.5× or more is a peak. The weather rows count wet provinces and tropical cyclones in the Philippine Area of Responsibility (PAR).

> **Panelist attack.**
>
> **"Your data ends in September 2026. How can you show October 2026 cases?"**
>
> **Counter:** "Those 1,327 cases are an **outlook**, an estimate of territory cases for October 2026 based on recent cases and the usual season, with a range of 502 to 2,387. It is clearly labelled as a planning estimate. It is about disease in the territory, not about MedShield sales, and it does not depend on MedShield's sales data."


> **Panelist attack.**
>
> **"If sales don't rise in disease season, why build this page at all?"**
>
> **Counter:** "Because readiness still matters even when the sales link is not there. Disease seasons are real and documented in 17 Philippine studies. Our weather-to-disease pattern matched published results: rain is followed by more leptospirosis about one month later. MedShield is contract-driven, so sales follow contract awards, not outbreaks. But a distributor still needs supplier contacts, cash and delivery capacity ready when hospitals get busy. The page supports that without pretending to predict sales."


> **Panelist attack.**
>
> **"Is rain causing leptospirosis? Prove it."**
>
> **Counter:** "We do not claim proof of cause. We found an association: higher rainfall was followed by more leptospirosis about a month later, consistent with published studies. We say 'linked to', not 'caused by'."


> **Panelist attack.**
>
> **"The dengue outlook has 27.5% error. Is that good?"**
>
> **Counter:** "It is better than the simple baseline, which had 47.2%. Adding rainfall to the dengue outlook did not improve it, and we report that too. The outlook is used only as a readiness reminder."


> **Panelist attack.**
>
> **"Paracetamol 19,070. Is that how much MedShield should buy?"**
>
> **Counter:** "No. That is the estimated medicine need in the whole territory for the season's expected cases, based on standard treatment doses. It is not MedShield's demand and not a purchase order. The page marks it 'Territory need, not a sales forecast'. The action column says what to do: keep safety stock, prepare tender pricing, order only on confirmed purchase orders, or check the catalog."


> **Terms on this screen.**
>
> **Track 2**: the seasonal preparedness track, separate from the sales track. **DOH**: Department of Health disease surveillance. **PAGASA**: the national weather agency. **NASA POWER**: satellite-based weather estimates. **ILI**: influenza-like illness. **SARI**: severe acute respiratory infection. **El Niño**: a warm climate phase that changes rain and heat patterns. **Outlook**: an estimate of future disease cases in the territory, not company sales.


### Seasonal & Health ▸ Regional health market

> **Where to click.**
>
> Sidebar ▸ **Seasonal & Health** ▸ tab **Regional health market** ▸ choose **Region** and **Scope**


![Seasonal & Health ▸ Regional health market: public medical buying, population, hospitals and medicine inflation across 16 provinces.](screenshots/07e-regional-market.png)

**What this screen shows.** The size and timing of the public health market in MedShield's three regions, from open government data. It is market context, not MedShield sales.

> **Business answer · say this.**
>
> "Across 16 provinces, public medical purchases from 2022 to 2026 total **₱37.48 billion in 37,106 public awards**, serving 26.24 million people through 520 hospitals and 947 clinics. Public buying peaks in January and March, when budgets are released, and in December at year-end. Medicine prices rose 23.6% in CALABARZON since 2021, slower than general inflation of 26.9%."


> **Panelist attack.**
>
> **"Public buying peaks in January, March and December. Do MedShield's sales peak then?"**
>
> **Counter:** "We tested whether public tender activity is linked to MedShield's sales, and the test did not pass. So this page gives market context and timing awareness only. It does not change any sales number."


> **Terms on this screen.**
>
> **PhilGEPS**: the government's public procurement portal, the source of the public awards. **Public award**: a government purchase contract award.


### Seasonal & Health ▸ Disease & weather signals

> **Where to click.**
>
> Sidebar ▸ **Seasonal & Health** ▸ tab **Disease & weather signals**


![Seasonal & Health ▸ Disease & weather signals: rain and disease indicators by province.](screenshots/07f-signals.png)

**What this screen shows.** A monthly early-warning monitor for rain and disease in each delivery province, and a nine-year Quezon reference of dengue against rainfall.

> **Business answer · say this.**
>
> "In October 2026, no province is on heavy-rain watch. One of seven provinces has dengue above normal and three of six have leptospirosis above normal (September 2026 reports). The Quezon history shows the highest dengue month was **August 2019, with 2,234 cases**. The data is 89% complete: 96 of 108 months have dengue reports."


![Historical dengue and rainfall in Quezon, 2017–2025, with a choice of rainfall source.](screenshots/07g-quezon-dengue.png)

> **Panelist attack.**
>
> **"Why are there gaps in the dengue line?"**
>
> **Counter:** "Those months have no published DOH report. We leave them blank instead of filling them in, the same rule we use for sales."


> **Panelist attack.**
>
> **"Why three rainfall sources?"**
>
> **Counter:** "PAGASA ground stations (Tayabas and Alabat) are the official records but have gaps. NASA POWER gives complete satellite-based estimates for every province. Showing all three lets users check that the pattern does not depend on one source."


## 4.8 Data Sources

Sidebar group **Data & checks**.

> **Where to click.**
>
> Sidebar ▸ **Data Sources**


![Data Sources: the serving data status, the controlled upload for new sales, and the client feedback survey.](screenshots/08a-data-sources.png)

**What this screen shows.** Where the dashboard's data comes from and its review status, how new sales files are submitted, and the feedback survey.

> **Business question.**
>
> Where does the data come from, and can we trust it?


> **Business answer · say this.**
>
> "All sales figures come from one approved dataset in the Databricks warehouse: **40,171 sales lines, January 2017 to September 2026, ₱638,015,351.53**, approved on 23 November 2026. The data passes through three layers. **Bronze** keeps the original files as received, **Silver** cleans and checks them, and **Gold** is the final version the dashboard reads. Totals check to the centavo against the warehouse receipt. New sales files are submitted here as a separate candidate and never change the live numbers until they are reviewed and released."


> **Panelist attack.**
>
> **"It says 'Source-owner completeness unverified'. So your data might be incomplete?"**
>
> **Counter:** "Yes, and we say so openly. Technical reconciliation passed: every total matches the receipt. But only the client, as the source owner, can confirm that the files they gave us contain every sale. We already know of gaps: 10 months with no records, contract sales under NDA, and lines without product names. They are disclosed on every affected chart."


> **Panelist attack.**
>
> **"Why can't users just upload a spreadsheet and see new numbers?"**
>
> **Counter:** "For data quality and safety. An upload goes into a controlled pipeline as a candidate. It is checked, and a person approves it before it becomes the official data. That prevents a wrong file from silently changing every chart and forecast."


> **Panelist attack.**
>
> **"What is the survey for? How many people answered?"**
>
> **Counter:** "It is the System Usability Scale plus three usefulness questions, saved as an audit record. One reported score was 52.5 out of 100, below the common reference of 68. With only one respondent, we cannot judge overall usability, and we say that more verified evaluation is needed."


> **Terms on this screen.**
>
> **Databricks**: the cloud data warehouse that stores and processes the sales data. **Bronze / Silver / Gold**: raw, cleaned and final layers of the warehouse. **Reconciliation**: checking that totals match exactly. **Candidate**: a new file waiting for review. **System Usability Scale (SUS)**: a standard 10-question usability survey scored 0–100.


## 4.9 Sales Records

Sidebar group **Data & checks**. The evidence behind every number.

### Sales Records ▸ Transactions

> **Where to click.**
>
> Sidebar ▸ **Sales Records** ▸ tab **Transactions** ▸ search, filter by year or quality


![Sales Records ▸ Transactions: the read-only sales ledger with matching totals.](screenshots/09a-sales-records.png)

**What this screen shows.** The individual sales lines behind every chart, with matching totals that update with the filters.

> **Business question.**
>
> Can we see the actual records behind a number?


> **Business answer · say this.**
>
> "Yes. Every chart traces back to these lines. With no filters, the ledger shows **40,171 records, ₱638,015,351.53 net sales, ₱334,666,271.55 gross profit and a 59.03% margin**, the same figures as the Overview. Filter by year, search a product, and the totals update. The records are read-only: nobody can edit sales from the dashboard."


> **Panelist attack.**
>
> **"Every row says WARNING. Is your data bad?"**
>
> **Counter:** "No. A warning means the automatic checks attached at least one note to that row, for example a recalculated amount that differs slightly from the file, or a possible duplicate to review. It is a note for review, not a rejection. The row still counts, and the totals still check to the centavo."


> **Panelist attack.**
>
> **"I see aircon cleaning and brake pads under Hospital. Why?"**
>
> **Counter:** "Hospitals buy some non-medical goods and services through MedShield. They are real recorded sales, so we keep them and label them non-medical (5.0% of sales). They are kept out of medicine planning."


> **Panelist attack.**
>
> **"Can anyone download all this data?"**
>
> **Counter:** "No. Detailed records are limited to administrators, managers and analysts. Financial exports need an administrator or manager role, two-step sign-in and an audit entry before the file is released."


### Sales Records ▸ Quality & Summary

> **Where to click.**
>
> Sidebar ▸ **Sales Records** ▸ tab **Quality & Summary**


![Sales Records ▸ Quality & Summary: dataset source, reconciliation result and a local CSV preview.](screenshots/09b-records-quality.png)

> **Business answer · say this.**
>
> "This tab shows where the dataset came from and the result of the reconciliation check: no reconciliation differences. A downloaded CSV can be previewed here in the browser without sending it anywhere."


## 4.10 Weather Data Checks

Sidebar group **Data & checks**.

> **Where to click.**
>
> Sidebar ▸ **Weather Data Checks** ▸ choose **Provider**, **Territory** and **Year**


![Weather Data Checks: monthly weather records by provider and province.](screenshots/10a-weather.png)

**What this screen shows.** The raw monthly weather records behind Track 2, by provider and province, so anyone can check them.

> **Business answer · say this.**
>
> "This page shows the weather data itself, for example PAGASA rainfall for Batangas, Camarines Norte, Cavite and Quezon in 2024. Users can switch between PAGASA official records and estimate sources such as NASA POWER and Open-Meteo. It is there so the seasonal calendar can be checked against its source."


> **Panelist attack.**
>
> **"Why does Cavite show 0.0 mm in April 2024? Is that missing data?"**
>
> **Counter:** "That is a recorded value of zero rainfall from PAGASA for that month, during the dry season. Missing months are shown as missing, not as zero."


## 4.11 Settings

> **Where to click.**
>
> Sidebar ▸ **Settings** ▸ tabs **Preferences / Account / System**


![Settings ▸ Preferences: number format, table density, default period and default lead time.](screenshots/11a-settings-pref.png)

**What this screen shows.** Personal display preferences, the signed-in account and role, and the system's fixed rules.

> **Business answer · say this.**
>
> "Preferences only change how numbers are displayed in this browser. They never change the data or the forecast. The Account tab shows the user's role, which is enforced on the server and cannot be changed from the browser, and it is where users set up two-step sign-in. The System tab states the fixed rules: the approved dataset, the six-month average as the reference forecast, and the outage policy: if data fails, show 'unavailable', never substitute numbers."


![Settings ▸ Account (identity covered) and Settings ▸ System: role governance and the system's fixed boundaries.](screenshots/11b-settings-account.png)

![Settings ▸ System: approved dataset, reference forecast, authentication and the fail-closed outage policy.](screenshots/11c-settings-system.png)

> **Panelist attack.**
>
> **"What happens if Databricks goes down during the demo?"**
>
> **Counter:** "The page shows an 'unavailable' message instead of numbers, and offers a retry. That is deliberate. The system never shows old, bundled or made-up figures in place of live data, because a wrong number is worse than no number for a purchasing decision."


> **Panelist attack.**
>
> **"How is the system secured?"**
>
> **Counter:** "Sign-in through Supabase, roles checked on the server, two-step sign-in (MFA) for sensitive exports, database passwords kept only on the server and never in the browser, and an append-only audit log."


> **Terms on this screen.**
>
> **Fail-closed**: on any data failure, show 'unavailable' instead of guessing. **MFA / two-step sign-in**: a password plus a code from an authenticator app. **Role**: what a user is allowed to see and do (administrator, manager, analyst, viewer).


## 4.12 Audit Logs

> **Where to click.**
>
> Sidebar ▸ **Audit Logs** ▸ search or filter by event type


![Audit Logs: the append-only activity trail (account names covered).](screenshots/12a-audit.png)

**What this screen shows.** A permanent record of sign-ins, account recovery, exports and survey submissions.

> **Business answer · say this.**
>
> "Every sensitive action is recorded here with the account, event and time, in Manila time. The log is append-only: entries can be added but not edited or deleted. It can be exported for review."


> **Panelist attack.**
>
> **"Only 11 events? Is anyone using the system?"**
>
> **Counter:** "The audit log records selected sensitive events, such as account recovery, password resets, exports and survey submissions, not every page view. The system has been used in local testing and the client walkthrough. Hosted deployment for daily use is still an open next step, and we say so."


# Part 5. Attacks that cut across the whole system

These questions are not tied to one screen. Panelists often open or close with them.

> **Panelist attack.**
>
> **"In one sentence, what does your system do for MedShield?"**
>
> **Counter:** "It turns ten years of spreadsheet sales records into one trusted dashboard that tells MedShield what happened, why it changed, what to expect next quarter and what stock level to plan for, and it shows 'unavailable' instead of guessing when data is missing."


> **Panelist attack.**
>
> **"What is new here? Dashboards already exist."**
>
> **Counter:** "Three things. First, every number is tied to a checked, approved dataset and shows its period and limits. Second, we separated steady routine orders from large institutional orders, which is what made forecasting work: deliveries can be forecast within about 10% per quarter, while pesos cannot. Third, we tested advanced models and disease and weather inputs under rules fixed in advance, and we report honestly that they did not beat the simple method."


> **Panelist attack.**
>
> **"Why should the client trust a system built by students?"**
>
> **Counter:** "Because it shows its evidence. Every total checks to the centavo against the warehouse receipt, every chart can be traced to the sales records, every forecast shows its past error, and the system refuses to show numbers when data fails. The client reviewed it and accepted it verbally on 3 December 2026. The written record is still being completed."


> **Panelist attack.**
>
> **"Are all your objectives met?"**
>
> **Counter:** "The five adviser-approved objectives, SO1 to SO5, were all implemented and evaluated. 'Met' means built, tested and reported, including negative results. Against every clause of the original proposal, the preserved assessment is 12.5 of 33 (37.9%), because the approved scope changed after we learned what the data could support."


> **Panelist attack.**
>
> **"You had no inventory data. How can you call this inventory planning?"**
>
> **Counter:** "We plan in pesos from sales history, and we say so on every planning screen. The stock levels are simulations of what would have covered past sales. A pilot with real stock, supplier and expiry records is our first recommendation, and the system is ready to use them when they exist."


> **Panelist attack.**
>
> **"Why Databricks? Isn't it expensive for a small distributor?"**
>
> **Counter:** "It gives one controlled place for raw, cleaned and final data, with version history, so every number can be traced and reproduced. The dashboard reads a fixed, approved version. Cost and hosting choices for long-term use are part of the deployment step, which is still open."


> **Panelist attack.**
>
> **"What about data privacy? These are client sales."**
>
> **Counter:** "Customer names are not in the data. Buyer groups are channels, not customers. Contract details are under NDA and never analysed; only totals are shown, with the client's permission. Database credentials stay on the server, sensitive exports need two-step sign-in, and every export is logged."


> **Panelist attack.**
>
> **"Why not include customer analysis?"**
>
> **Counter:** "The sales files have no customer field, and the link between delivery receipts and customers is confidential. We recommend MedShield keep a coded customer ID in future records, with the name lookup kept in the company's restricted files."


> **Panelist attack.**
>
> **"What if the client adds new data? Does the system break?"**
>
> **Counter:** "New sales files go through the controlled pipeline: Bronze, Silver, Gold. They are checked, reviewed and released as a new version. The dashboard reads only the approved version, so a bad file cannot silently change the numbers."


> **Panelist attack.**
>
> **"How do you know your forecast will work in 2027?"**
>
> **Counter:** "We do not claim it will. We froze the methods at September 2025 and scored them on October 2025 to September 2026: deliveries were 12.5% off quarterly and 13.9% monthly, and the routine peso range held in 10 of 12 months. Those months had been seen in earlier tests, so this is a replay, not a blind test. Forecasts for October to December 2026 are frozen and ready to score whenever data becomes available."


> **Panelist attack.**
>
> **"Why is the usability score low?"**
>
> **Counter:** "It is one reported response, 52.5 out of 100, which we have not verified. It is below the reference of 68. One response cannot judge usability, so more verified evaluation is needed, and we list it as an open item."


> **Panelist attack.**
>
> **"What would you do differently?"**
>
> **Counter:** "Ask for stock, purchase order, expiry and unit records at the start, and a coded customer ID. With those, the planning results could be measured in real pesos instead of simulated."


> **Panelist attack.**
>
> **"What should MedShield do on Monday morning?"**
>
> **Counter:** "Open Overview ▸ Business Answers. Staff and schedule for about 329 routine deliveries in October to December. Keep cash and supplier credit ready for large orders, up to about ₱6.6 million a month. Review the ten watchlist families before ordering. Treat ₱13.8 million at sales value as the planning level, then check stock on hand. And start recording stock, expiry, purchase orders and unmet requests."


# Part 6. Live demo walkthrough script

A suggested 6-minute path for the system demo. Say the line in quotes on each step.

| Step | Click | Say |
|---|---|---|
| 1 | Sign in, land on **Overview ▸ Executive Summary** | "This is the first screen management sees: ₱638 million in sales over ten years, and 2026 up 117% on the same months last year." |
| 2 | Point at the **yearly chart** | "The line is our sales data. The shaded band is contract totals, shown with the client's permission and never analysed. Partial years are marked." |
| 3 | **Overview ▸ Business Answers** | "Seven questions, seven answers. Each has a decision, a traffic light and a confidence rating, and each links to its evidence." |
| 4 | **Sales Analysis ▸ Investigate changes** | "Here is where the ₱75.7 million increase came from: Government ₱48.1 million, Private ₱28.1 million. Click a group to drill down to records." |
| 5 | **Product Sales ▸ Sales summary** | "629 product names, about 11%, bring 80% of sales." |
| 6 | **Sales Forecasts ▸ Outlook** | "Next quarter: about 329 routine deliveries, likely 278 to 378, and routine sales of ₱15.6 to ₱36.8 million. Large orders get a cash buffer instead of a guess." |
| 7 | **Sales Forecasts ▸ Past accuracy** | "Deliveries were off by about 10 to 14%. Pesos miss more, and this chart shows why: large orders." |
| 8 | **Inventory Planning ▸ Policy comparison** | "In simulation, SINGLE was best in 53 of 54 cases, ₱1.7 to ₱3 million a year ahead of the lean policy. Simulated, not saved." |
| 9 | **Seasonal & Health ▸ Seasonal preparedness** | "Disease and rain peak from June to December. Sales did not rise with them, so this is a readiness reminder, not a buying signal." |
| 10 | **Sales Records ▸ Transactions** | "Every number traces back to these 40,171 records. Read-only." |
| 11 | **Settings ▸ System** | "If data fails, the system says 'unavailable'. It never shows a substitute number." |

> **Note.**
>
> **If the data does not load during the demo.** Say: "This is the fail-closed design working: the system will not show numbers it cannot verify." Then use this guide's screenshots.


# Part 7. Glossary in plain words

| Term | Plain meaning |
|---|---|
| **ABC analysis** | Ranking products so A = the few that make 80% of sales, B = the next 15%, C = the last 5%. |
| **AUC** | A 0.5–1.0 score of how well a rule tells apart items that will sell from items that will not. 0.5 is a coin toss. |
| **Backtest / replay** | Testing a method on past months using only information available at the time. |
| **Bias** | Whether forecasts are usually too high (+) or too low (−). |
| **Bronze / Silver / Gold** | Raw files, cleaned and checked data, and the final approved data the dashboard reads. |
| **Candidate** | Computed and tested, but not formally approved. |
| **Contract sales** | Sales recorded separately under an NDA. Only totals are shown; never analysed. |
| **Delivery receipt (DR)** | One delivery document. We count them as orders. |
| **EOQ** | Economic order quantity: the order size that balances ordering cost and holding cost. |
| **Fail-closed** | On data failure, show 'unavailable' instead of any substitute number. |
| **FEFO** | First-expired, first-out. |
| **Fill rate** | Share of demand served from stock. |
| **Gross margin** | Share of each sales peso left after purchase cost, before operating expenses. |
| **Large order** | A delivery receipt of ₱500,000 or more. |
| **Lead time** | Days from ordering to receiving from the supplier (client: 7 to 30 days). |
| **mean_6** | The average of the last six months; the reference forecast. |
| **Net sales** | Sales after returns and adjustments. |
| **Pre-registered** | Test rules and pass mark locked before seeing results. |
| **Prophet** | A forecasting tool that models trend and yearly seasonality. It lost to mean_6 in our tests. |
| **ROP** | Reorder point: daily demand × lead time + safety stock. |
| **Routine order** | A delivery receipt under ₱500,000. |
| **Safety stock** | Extra stock for swings in demand. |
| **Seasonal strength** | 0 = no repeating yearly pattern; 1 = a very strong one. |
| **SINGLE / COVER / SEGMENT** | Three stock rules: average plus safety stock for all demand; two months of demand; routine only with large orders to order. |
| **SUS** | System Usability Scale, a 10-question survey scored 0–100 (reference 68). |
| **Track 1 / Track 2** | Sales forecasting and planning / seasonal disease and weather preparedness. |
| **WAPE** | Total of all forecast misses ÷ total actual. Lower is better. |
| **YTD** | Year to date. |

# Part 8. Numbers to remember

| Topic | Number |
|---|---|
| Data period | January 2017 to September 2026 (107 of 117 months recorded) |
| Sales lines | 40,171 |
| Net sales, all years | ₱638.02M (₱638,015,351.53) |
| Gross profit, all years | ₱334.67M; gross margin 59.03% |
| Jan–Sep 2026 vs 2025 | ₱140.2M vs ₱64.5M (+₱75.7M, +117.4%) |
| Growth drivers | Large orders +₱51.0M; new product families +₱36.2M; continuing routine +₱0.7M; other −₱12.2M |
| Buyer groups (matched months) | Government +₱48.1M; Private +₱28.1M; Internal −₱0.5M |
| Routine vs large, 2020–Sep 2026 | 55.4% (₱284.5M) vs 44.6% (₱229.1M, 231 receipts) |
| Margin | 2019 ≈65.7% (recorded 70.7%) → 2025 49.4% → Jan–Sep 2026 50.1% |
| Contract totals (NDA, display only) | ₱118.3M in 352 lines: 2020 ₱10.5M, 2024 ₱21.8M, 2025 ₱85.4M, 2026 ₱0.7M |
| Product concentration | 629 of 5,623 names (11%) = 80% of sales |
| Area | CALABARZON 94.5%; Quezon about 86% of province-known sales (98.1% in 2026) |
| Seasonality | Seasonal strength 0.31 total, 0.21 routine; 0 of 19 categories seasonal |
| Delivery forecast error | Quarterly 9.99%; monthly 14.0%; replay 12.5% / 13.9% |
| Peso forecast error | Routine 32.7%; total 49.7% (57 months) |
| Q4 2026 outlook | 329 deliveries (278–378); routine sales ₱15.6M–₱36.8M |
| Watchlist | 301/320 (94%) vs 229/320 (72%) |
| XGBoost vs last year's class | 0.43 vs 0.54 (kept the simple method) |
| Prophet vs six-month average | 65.6% / 63.6% vs 41.8% (33 test months) |
| Dengue outlook | 27.5% error vs 47.2% baseline |
| SINGLE stock policy | Best in 6/6 client settings and 53/54 cases; +₱1.7M–₱3.0M a year (simulated); fill 84.8%–91.4% |
| Simulated expiry | 1.5%–3.6%; ₱0.27M–₱0.81M a year at cost (client reports ₱0.5M–₱1M) |
| Draft stock level | ₱13.8M at sales value (₱6.84M at cost), 45 families, 14-day lead |
| Reorder point (14 days) | ₱2.28M at cost (₱1.45M at 7 days, ₱3.89M at 30 days) |
| Client inputs (2 Dec 2026) | Lead time 7–30 days; shelf life 24–36 months; storage about ₱50k a month; expiry ₱0.5M–₱1M a year |
| Ordering cost | ₱1,000 per order (researcher's estimate, not client data) |
| Usability | One response, 52.5 of 100 (reference 68); not enough to judge |

> **Note.**
>
> **Sources.** Live dashboard (signed in, 6 December 2026); `docs/CURRENT_STATE.md`, `docs/DECISIONS.md`, `docs/OBJECTIVE_EVALUATION_TABLE.md`, `docs/DEFENSE_PRESENTATION_SCRIPT.md`; evidence folders `outputs/margin_drivers_20261202`, `outputs/gap_drivers_20261203`, `outputs/service_value_20261203`, `outputs/so1_robustness_20261201`. This guide is preparation material. It does not approve any forecast, stock level or purchase.
