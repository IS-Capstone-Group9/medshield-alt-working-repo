# EOQ sensitivity with client inputs (post-hoc, 2 Dec 2026)

Scenario only. 192 medicine ingredients with routine demand Oct 2025–Sep 2026 (₱21.0M a year at cost, 41% of sales).
Holding rate 12% / 15% = client storage ₱600k/yr ÷ simulated average stock (2.3–4.9%) + an assumed 10% cost of money.
Ordering cost per order was **not given by the client**, so it is swept.

| Holding | Cost per order | Median orders/yr per ingredient | Total orders/yr | Avg cycle stock | Order + holding cost/yr |
|---|---|---|---|---|---|
| 12% | ₱500 | 1.7 | 481 | ₱2.00M | ₱0.48M |
| **12%** | **₱1,000 (researcher's estimate)** | **1.2** | **340** | **₱2.83M** | **₱0.68M** |
| 12% | ₱2,000 | 0.9 | 240 | ₱4.01M | ₱0.96M |
| 12% | ₱5,000 | 0.6 | 152 | ₱6.34M | ₱1.52M |
| 15% | ₱500 | 1.9 | 538 | ₱1.79M | ₱0.54M |
| **15%** | **₱1,000 (researcher's estimate)** | **1.4** | **380** | **₱2.53M** | **₱0.76M** |
| 15% | ₱2,000 | 1.0 | 269 | ₱3.58M | ₱1.08M |
| 15% | ₱5,000 | 0.6 | 170 | ₱5.67M | ₱1.70M |

Reading: for most ingredients the cost-optimal rhythm is one or two orders a year, which a 2–3 year shelf life allows.
Under contract-driven buying (client Q8), EOQ is a guide for the non-contract top-up stock only. The ordering cost is
the single missing input; one client number picks the row.

**Researcher's estimate (approved by Adrian, 2 Dec 2026): ₱1,000 per order** (likely range ₱500–₱2,500): about 4–5 staff
hours to check stock, get quotes, prepare and approve the PO, receive and check delivery, and process payment, at
₱100–₱150 an hour, plus calls and printing; delivery fee excluded (often paid by the supplier). That is about 1–2% of
a typical order at cost. It is an estimate, not client data; a client figure replaces it.
