# Draft input requests — 6 November 2026

**DRAFTS. Not sent.** Send only if you choose to; no one has been contacted. Both ask for aggregates only. Please do not send raw customer or account records.

## 1. To the source steward (whoever supplied the sales files)

Subject: Please confirm 10 empty months and 3 near-empty months in the 2017–2019 sales data

Our ledger has no records at all in these months: 2017-05, 2017-06, 2017-07, 2017-08, 2017-10, 2018-01, 2018-02, 2019-10, 2019-11, 2019-12. September, November and December 2017 hold only 1, 9 and 9 records, against roughly 290 in a typical recent month.

Could you tell us, in writing and with the date:
1. For each month: was it left out of the export you gave us, or were there genuinely no sales?
2. If it was left out, do the original records for it exist, and can they be exported?
3. For 2017-09, 2017-11 and 2017-12: is the low count real, or is the export incomplete for those months?

We will not fill these months with zero or estimates. Until we hear back, we show them as unavailable and disclose the limitation.

## 2. To the data operator (Databricks / gateway owner)

Subject: Aggregate export request: monthly net sales by buyer sector, 2020-01 to 2026-09

For a seasonality check we need one aggregate table: **net sales (PHP) and record count per buyer sector per month, from 2020-01 to 2026-09**, from the existing authenticated sector route and the same eligibility policy as the dashboard (Contracts excluded, signed net).

Please include: the dataset ID and fact table version it was read from, the read time, and the total across sectors so we can reconcile it to ₱638,015,351.53 for the full period. Please do not include customer, account or product-level rows. Please do not change any table, model pointer or approval. A read through the existing gateway is enough; no new job is needed.

Reconciliation we will perform: sector totals must sum to the company monthly totals we already hold; any mismatch stops the analysis.
