# MedShield Capstone 2 defense speaking script

Selected by the team on 5 December 2026. The spoken passages below reproduce the selected five-page script, with PDF line wraps removed. Speaker assignments remain suggestions.

- [Selected source PDF](defense/MedShield%20Capstone%202%20Defense%20Script.pdf)
- [PowerPoint with this script in speaker notes](../output/presentations/MedShield_Capstone2_Defense_With_Script_20261205.pptx)
- [Current corrected deck](../output/presentations/MedShield_Capstone2_Defense_Corrected_v2_20261205.pptx)
- [Panel Q&A guide by dashboard tab, with screenshots (6 December 2026)](../output/defense_panel_qa_20261206/README.md): business questions, answers, likely attacks and counters for every page and tab

The deck has 19 main slides and five backup slides. Open **View → Notes** or **Presenter View** in PowerPoint to read the script. Existing slide sources and evidence limits remain in the notes after the speaking lines.

The source suggests 12–14 minutes before the demonstration. Confirm timing through rehearsal.

## Speaker assignments

| Speaker | Main slides |
|---|---|
| Angeles | 1–4 |
| Atabelo | 5–9 |
| Benedicto | 10–13 |
| San Miguel | 14–19 |

## Slide 1: Title

Suggested speaker: Angeles.

> Good day, panelists. We are Group 9. Our study is a decision support system for demand forecasting and planning at MedShield Pharmaceutical Corporation. Our main question is simple: how can MedShield use its sales records to plan better?

## Slide 2: Outline

Suggested speaker: Angeles.

> We will cover the company, the problem, objectives, scope, method, results, conclusions and recommendations, then a system demo.

## Slide 3: Company background

Suggested speaker: Angeles.

> MedShield distributes pharmaceuticals in CALABARZON, MIMAROPA and Bicol. We studied about ₱ 638 million in sales from January 2017 to September 2026. Where the province is known, 94.5% is from CALABARZON. Gross margin on lines with cost data is 59%, before operating expenses. Orders of ₱ 500,000 and up make up about 45% of sales from 2020 onward. The client also told us that supplier lead time is 7 to 30 days, shelf life is 24 to 36 months, and expired stock costs about ₱ 500,000 to ₱ 1 million a year.

## Slide 4: Statement of the problem

Suggested speaker: Angeles.

> MedShield had almost ten years of records, but they were in spreadsheets and did not clearly answer planning questions. There are four problems. First, the records alone could not guide planning. Second, big institutional orders make monthly sales jump up and down. Third, estimated gross margin fell from 65.7% in 2019 to 49.4% in 2025, and management needed to know why. Fourth, stocking too little risks shortage, while stocking too much risks expiry.

## Slide 5: Specific problems

Suggested speaker: Atabelo.

> We turned the problem into five questions. What do the sales patterns look like? Which products and areas need review? Can models forecast better than a simple average? Which stock policy works best? And how can we put all of this in a dashboard people can trust?

## Slide 6: Objectives

Suggested speaker: Atabelo.

> Our general objective is to design, develop and evaluate a decision support system. The five specific objectives are: describe sales, prioritize products and areas, evaluate forecasts, compare procurement scenarios, and combine everything in one dashboard.

## Slide 7: Scope and limitations

Suggested speaker: Atabelo.

> We used sales records plus outside data from DOH, PAGASA, NASA POWER, PSA and PhilGEPS. We did not have stock, expiry, purchase order or lost sale records. So we do not claim that shortage or expiry actually went down. Our stock results are simulations in pesos, and our forecast scores are tested on past data.

## Slide 8: Conceptual framework

Suggested speaker: Atabelo.

> Data goes into a Databricks warehouse in three layers. Bronze keeps the original data, Silver cleans and checks it, and Gold is the final version the system reads. Then there are two tracks. Track 1 is sales. Track 2 is disease and weather preparedness. Weather and disease data never change the sales forecasts. Both tracks appear in the dashboard.

## Slide 9: Methodology

Suggested speaker: Atabelo.

> We followed CRISP-DM, from understanding the business up to deployment and review. We tested predictions on later time periods that the model did not train on, and always compared them with simple baselines.

## Slide 10: Results overview

Suggested speaker: Benedicto.

> All five objectives were implemented and evaluated. 'Met' means we built it, tested it and reported the result, even when the result was negative.

## Slide 11: SO1, sales

Suggested speaker: Benedicto.

> Comparing January to September, sales grew from ₱ 64.5 million in 2025 to ₱ 140.2 million in 2026. Of the ₱ 75.7 million increase, large orders added ₱ 51 million and new product families added ₱ 36.2 million. Continuing routine sales added only ₱ 0.7 million, and other items took away ₱ 12.2 million. Note that 2025 is only partly itemized. Estimated margin also dropped by 16.3 points. We found no detectable seasonal pattern in 19 categories, but that does not prove there is none.

## Slide 12: SO2, prioritization

Suggested speaker: Benedicto.

> Only 629 of 5,623 product names, about 11%, bring in 80% of sales. A simple six-month activity rule worked well: 94.1% of watchlist picks sold the next month, compared with 71.6% for the 'sold last month' rule. We also tried XGBoost, but it did worse than using last year's class, so we kept the simple method.

## Slide 13: SO3, forecasting

Suggested speaker: Benedicto.

> We measure error using WAPE, where lower is better. Quarterly routine receipts had the lowest error at 9.99%. Monthly receipts had 14%. Monthly peso sales were harder, at 32.7% for routine sales and 49.7% for total sales. These are different targets, so they are not a direct contest. In a replay of October 2025 to September 2026, receipt error was 12.5% quarterly and 13.9% monthly. We had already seen those months, so it is not a blind test.

## Slide 14: SO3, preparedness

Suggested speaker: San Miguel.

> Rainfall was linked to leptospirosis one month later. This is an association, not proof of cause. Our dengue outlook had 27.5% error against 47.2% for the baseline. However, none of our tests linking disease or tenders to company sales passed. So we use this only as a readiness reminder.

## Slide 15: SO4, stock policy

Suggested speaker: San Miguel.

> In our simulation, the policy called SINGLE gave ₱ 1.7 million to ₱ 3 million more net value per year than the lean policy. It was best in all 6 client settings and 53 of 54 sensitivity cases. Its fill rate was 84.8% to 91.4%, still below the proposed 95% target. These are simulated values, not actual savings.

## Slide 16: SO5, dashboard

Suggested speaker: San Miguel.

> We built a dashboard with 12 views, role controls, multi-factor authentication and export logs. If data is unavailable, it says so instead of showing old or wrong values. It was verified in local testing. One reported usability score was 52.5 out of 100, below the reference of 68. With only one respondent, we cannot judge overall usability. Written acceptance, hosted staging and a manual screen reader check are still open.

## Slide 17: Conclusions

Suggested speaker: San Miguel.

> First, the data shows where sales are concentrated and how large orders and pricing or mix affect them. Second, routine delivery receipts are a steadier thing to plan around than monthly pesos. Third, SINGLE led our simulations, but real savings still need to be measured.

## Slide 18: Recommendations

Suggested speaker: San Miguel.

> We recommend a pilot of SINGLE after checking actual inventory, supplier and expiry data. MedShield should also start recording unmet requests, standard product units, purchase orders, batch stock, expiry dates and privacy-safe customer IDs.

## Slide 19: Closing

Suggested speaker: San Miguel.

> That ends our presentation. Thank you. We are ready for the system demo and your questions.

## Likely panel questions

### What is WAPE?

> Total forecast error divided by total actual value. 10% means the errors add up to about a tenth of the actual total.

Also included in the notes for backup slide 22.

Presenter clarification, separate from the verbatim source answer: WAPE is the sum of absolute forecast errors divided by the sum of actual values, multiplied by 100. The word absolute is essential; signed errors must not cancel.

### Why did you not use Prophet, as in your original proposal?

> The adviser-approved scope tests forecasts against a six-month moving average. Prophet was compared and its negative findings are reported (appendix, slides 20 and 21).

Also included in the notes for backup slide 21.

### Why is XGBoost not used?

> Its validation macro-F1 was 0.43, compared with 0.54 for the prior-year class.

Also included in the notes for backup slide 21.

### Did you reduce expiry to 5% or less?

> We did not measure that. We had no batch or stock records, so the approved objective compares simulated policies.

Also included in the notes for backup slide 24.

### Is the ₱ 1.7 to ₱ 3 million real savings?

> No. It is a simulated advantage over the lean policy under stated assumptions.

Also included in the notes for backup slide 24.

### Are all your original objectives met?

> The approved SO1 to SO5 are implemented and evaluated, 5 of 5. Against the original proposal's clauses, the preserved assessment is 12.5 of 33, or 37.9%.

Also included in the notes for backup slide 20.

### Why is the usability score low?

> It is one screenshot-reported response that we have not verified. It is below the reference, and more verified evaluation is needed.

Also included in the notes for backup slide 24.

## If time is short

Shorten slides 2, 5, 6 and 9. Keep the limitations and the word "simulated" in slides 7 and 15.

## Source and verification

Selected PDF SHA-256: `b399d214b71107f728fde3354eee6496e55b244ae5095e11e1720d1c524bc2af`. The PDF in `docs/defense/` is an exact byte copy of the supplied file.

Integration checks and source identities: [verification report](../outputs/script_integration_20261205/verification.json). These checks verify script placement and file preservation; they do not grant academic, business or release acceptance.

The earlier fresh Seasonal & Health screenshot request remains pending. Its labelled workflow diagram remains in the deck.
