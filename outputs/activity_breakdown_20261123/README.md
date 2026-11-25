# Activity breakdown forecasts — 23 November 2026

Pre-registered ([rules](PREREGISTRATION.md), SHA-256 `24cc63e0…`, hashed before extraction and checked by `run.py`),
run once on the approved sales view (pinned Gold v0, decision 030). Data: 2020-01–2026-09, 25,820 eligible lines,
₱513,642,188.42 ([extract receipt](extract_receipt.json)). Results: [results.json](results.json),
[console](run_output.txt). Retrospective; nothing is approved and decision 017 is unchanged.

Reproduce: from `backend/`, `npx tsx ../outputs/activity_breakdown_20261123/extract.ts`; then from the repo root,
`python -X utf8 outputs/activity_breakdown_20261123/run.py`.

## Result: one new usable forecast; the rest failed their rules

**Usable** means error ≤ 15% (margin: ≤ 3.0 points) and 80% range coverage of 70–90% on the test window. A challenger
**wins** only if it beats the simple reference in both halves of the test window with bias ≤ 5%. **No challenger won on any target.**

| ID | Target | Reference error (test window) | 80% range coverage | Usable | Best observed |
|---|---|---|---|---|---|
| T1a | Routine receipts, **private accounts**, quarterly | **9.7% WAPE**, bias +6.2% | 81.8% | **Yes** | reference |
| T1a | Routine receipts, government | 56.7% | 90.9% | No | last quarter 49.3% (no win) |
| T1a | Routine receipts, hospital | 27.5% | 63.6% | No | same quarter last year 21.9% (no win) |
| T1a | Routine receipts, house accounts | 28.2% | 81.8% | No | reference |
| T1b | Routine receipts, QUEZON | 15.6% | 81.8% | No (just over 15%) | reference |
| T1b | Routine receipts, BATANGAS | 18.8% | 81.8% | No | last quarter 16.8% (no win) |
| T1b | Routine receipts, MARINDUQUE | 80.0% | 36.4% | No | last quarter 70.7% |
| T1b | CAM SUR, CAM NORTE, CAVITE | — | — | Too sparse (< 8 active test quarters) | — |
| T2a | Lines per receipt, monthly | 21.1% | 84.8% | No | reference |
| T2b | Distinct products sold, monthly | 28.8% | 81.8% | No | reference |
| T4 | Gross margin %, quarterly | 4.8 pts MAE, mean error +2.0 pts | 72.7% | No | reference |

Test windows: 2024Q1–2026Q3 (11 quarters) for quarterly targets; 2024-01–2026-09 (33 months) for monthly ones.

### Large-order chance by buyer type (T3)

| Buyer type | Brier (long-run share) | Last-month rule | Predicted vs observed | Pass |
|---|---|---|---|---|
| Government | 0.261 | 0.212 | 54.6% vs 51.5% | No (worse than a coin flip, 0.25) |
| Hospital | 0.329 | 0.212 | 24.0% vs 57.6% | No (hospital large orders rose sharply) |
| Private accounts | 0.007 | 0.000 | 8.0% vs 0.0% | No (no large orders in the test window; nothing to forecast) |
| House accounts | 0.000 | 0.000 | 0% vs 0% | No (never any large orders) |

Large-order timing by buyer is not forecastable with the registered rule, as expected (no calendar pattern, p = 0.134). The
last-month rule scored better for government and hospital (0.212), but it was a comparator, not the registered method,
so it is reported as best observed only.

## What it means

- **Private-account routine receipts** are the second activity target to forecast well. They make up 56% of routine
  receipts in the test window (1,739 of 3,104 across the four buyer types). Q4 2026, by the registered method (mean of the
  last two quarters; range from 25 earlier ratio errors): **135.5 receipts (80% range 109–158)**. Planning figure only.
- **Government and hospital activity does not forecast well quarter to quarter**, even counting only routine receipts.
  That is where the company total gets its variability, and why the total (9.99%) beats each piece except private accounts.
- **Areas:** QUEZON (15.6%) narrowly misses the 15% bar; BATANGAS is 18.8%; the smaller labels are too sparse or volatile.
- **Lines per receipt and distinct products** vary too much month to month (21–29%) to forecast usefully.
- **Gross margin %** moves 45–68% between quarters; the two-quarter mean misses by 4.8 points on average.

## Limits

2024–2025 company itemization is partial. Area labels are recorded labels, and only part are client-confirmed places.
Receipts count documents, not customers. There are no months after September 2026, so nothing here is tested on unseen
data. `categories.ts` (the one pre-run query, listing category names and line counts only) was deleted after use; its
output is quoted in the turn record.
