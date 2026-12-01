# Estimating Government and hospital clients from bulk orders — 24 November 2026

Exploratory, not pre-registered; no forecast or decision changes. Source: approved sales view (pinned Gold v0),
2017-01–2026-09, Government and hospital receipts (14,379 receipt × product rows, [baskets.csv](baskets.csv)). The source
has no customer field, and the receipt-to-customer link is confidential, so all output is counts and coded IDs.
Reproduce: from `backend/`, `npx tsx ../outputs/client_inference_20261124/extract.ts`; then
`python -X utf8 outputs/client_inference_20261124/analyze.py`. Results: [results.json](results.json), [console](run_output.txt).

## Method

- **Order event** = all receipts of one buyer type on one delivery date. Government receipts are bundled: 1,071 receipts on
  318 dates; 75% of Government value arrives on dates with 2+ receipts; only 10 of 1,075 receipts span two dates.
- **Estimated client** = chain of events whose product sets overlap (Jaccard ≥ t with the client's last three events),
  tried at t = 0.3, 0.5 and 0.7 to show sensitivity.

## Finding 1 (robust): Government and hospital growth comes from more order events

| Year | Gov events | Gov ₱M | ₱M per event | Hospital events | Hospital ₱M | ₱M per event |
|---|---|---|---|---|---|---|
| 2019 | 33 | 21.1 | 0.64 | 67 | 18.6 | 0.28 |
| 2020 | 33 | 28.2 | 0.85 | 27 | 12.4 | 0.46 |
| 2021 | 38 | 32.0 | 0.84 | 37 | 19.9 | 0.54 |
| 2022 | 37 | 29.0 | 0.78 | 35 | 15.0 | 0.43 |
| 2023 | 58 | 43.1 | 0.74 | 51 | 9.0 | 0.18 |
| 2024* | 21 | 5.4 | 0.26 | 129 | 13.3 | 0.10 |
| 2025* | 22 | 35.8 | 1.63 | 47 | 43.2 | 0.92 |
| 2026 (Jan–Sep) | **70** | **74.3** | 1.06 | **97** | **59.1** | 0.61 |

\* 2024–2025 company itemization is partial.

In nine months of 2026, Government had **70 order events**, about twice the 33–38 a year of 2019–2022, with value per
event close to earlier full years. Hospitals had 97 events, against 27–51 in 2020–2023. For these two buyer types, the
2026 jump is mainly **more orders (more delivery events)**, which is consistent with more clients or existing clients
ordering more often. Company-wide receipts look flat only because private accounts dominate the count.

## Finding 2 (negative): client identity cannot be recovered from product mix

- **Government:** almost every event looks like a new client at every threshold (304–314 "clients"). Successive events
  share too few products to link. That matches the large-order study (only 29–48% of large-order value is in products
  ordered in earlier large orders). The A/R client list has about 8 Government-like names among 178, so 300+ clients is
  implausible: product mix does not identify the buyer.
- **Hospital:** 262–507 estimated clients depending on the threshold, so the result is unstable.

So we cannot count **new vs returning clients** from the data. Events are a usable proxy for order activity; clients are not.

## What this allows

- **Measured:** Government and hospital order events per month or quarter, value per event, and receipts per event.
- **Possible next study (pre-registered):** forecast quarterly Government and hospital order events (count) and value per
  event separately, the same decomposition that worked for receipts.
- **Needs data:** a coded client ID per receipt (no names) to measure acquisition, retention and revenue per client.

## Driver checks, 2024 vs 2025 (exploratory, counts only) — [driver_checks.json](driver_checks.json)

"Large orders" describes receipt size, not cause: new clients would also appear as more large orders. These checks try to
separate "more clients" from "same clients buying more" without a customer mapping.

| Check | 2024 | 2025 | Reading |
|---|---|---|---|
| MS-series DR numbers issued (all buyers, incl. receipts missing from our data) | ~518 | ~758 (+46%) | MedShield issued about 46% more delivery documents; the recorded share is similar (56% vs 58%), so 2024's low total is not only a coverage gap in this series |
| Government: delivery dates / separate DR blocks on those dates | 19 / 35 | 22 / **101** | Nearly 3× as many separate deliveries on a similar number of days, consistent with more destinations (more clients, or more facilities of the same LGUs) |
| Hospital: separate DR blocks | 159 | 198 (+25%) | Modest rise |
| Private accounts: separate DR blocks | 262 | 152 | Down; private accounts did not drive the jump |
| Government ₱ per date event | ₱0.29M | ₱1.63M | Bigger order days as well |

Product-novelty shares (products new to a buyer type) are not used: label variants in the catalog inflate them.
The MS serial changes format in 2026 (span 22,720), so 2026 serial counts are unusable.

**Reading:** 2025 shows both more orders (about +45% documents; Government separate deliveries ~3×) and bigger orders
(value per order about 2×). That fits "more clients" for Government, but a few clients ordering for many facilities would
look the same. The data cannot prove which without customer codes or a public award match.
