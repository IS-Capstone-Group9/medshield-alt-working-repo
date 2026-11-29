# Request: selling prices for delivered items recorded without a price

**To:** MedShield Pharma Corp. accounting / sales records
**From:** MedShield DSS project team
**Date:** 30 November 2026

## What we found

In the sales workbooks from 2017 to 2026, 112 delivery receipts have item lines with a quantity but **no selling price
or net sales amount**. These receipts have no offsetting return or relabel lines, so they look like real deliveries
whose price was not entered. At transfer price (cost) they are worth about ₱0.93 million in total.

We have **not** estimated or filled in any of these amounts. They are left out of all sales figures until you confirm them.

## What we need

For each receipt in the attached list (`unpriced_receipts_112.csv`), please tell us one of the following:

1. **The selling price or net sales amount** for the listed items, or
2. That the delivery was **free of charge** (for example a sample, replacement or donation), or
3. That it was an **internal stock transfer or relabel**, not a sale.

**Please start with the 13 receipts from 2023.** They hold about ₱0.81 million of the ₱0.93 million. The 99 receipts from
other years total about ₱0.12 million at cost; the largest single receipt is ₱17,590.

| Year | Receipts | Item lines | Value at cost |
|---|---|---|---|
| 2017 | 53 | 92 | ₱73,339 |
| 2018 | 1 | 2 | ₱49 |
| 2019 | 26 | 45 | ₱11,189 |
| 2020 | 5 | 6 | ₱5,037 |
| 2021 | 5 | 6 | ₱8,507 |
| 2022 | 5 | 10 | ₱18,075 |
| **2023** | **13** | **55** | **₱810,523** |
| 2026 | 4 | 4 | ₱0 |
| **Total** | **112** | **220** | **₱926,719** |

The attached file lists each receipt's DR number, delivery date, recorded area label, number of lines, value at cost and
up to five of the products on it.

**To save you time, we pre-filled a suggestion for every line** in `unpriced_receipt_lines_prefilled.csv` (220 lines).
These are our estimates, not recorded values, and we will not use them until you confirm them:

- 191 lines: the line's cost multiplied by that product's usual price-to-cost ratio on its priced sales (or the
  company-wide ratio of 2.86 when the product has fewer than 3 priced sales).
- 27 lines have no recorded cost, so the suggestion uses the product's median unit price. These are marked
  **CHECK UNIT**: the quantity may be in pieces while the usual price is per box.
- 13 lines have no basis for a suggestion; please give the price.

Please fill in `client_confirmed_price` (or write *free* or *transfer* in the note column) and return the file.

## Second request: ordering and holding costs

Our stock recommendations depend on two costs we currently estimate from published ranges. A rough figure for each is
enough, and either a peso amount or a percentage is fine:

1. **Cost of placing one purchase order** (staff time, delivery or freight, paperwork): about how many pesos per order?
   We currently assume ₱500 to ₱5,000.
2. **Cost of holding stock for a year**, as a share of its purchase cost (storage, financing, insurance, damage and
   expiry): about what percentage? We currently assume 15% to 35%.
3. **Supplier lead time**: from placing an order to receiving it, about how many days for most suppliers? We currently
   assume 7 to 30 days.

With these, we can give one order frequency per product instead of a range.

Thank you.
