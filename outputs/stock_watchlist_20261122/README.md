# Next-month stock-preparation watchlist and unit replay

22 November 2026 · Historical evaluation

The watchlist uses the existing P5 rule with a medicine-only filter from catalog v2. For each issue month, it ranks families that make up the top 80% of the preceding 12 months' positive monthly net sales. It ranks those families by how many of the preceding six months had positive net sales. The comparison ranks that same eligible set by whether it sold last month or by trailing sales value alone. All rules break ties by trailing value and family name and have the same number of review slots. The test covers 32 target months from February 2024 to September 2026. Recorded positive net sales are the outcome. An absent family record contributes zero to recorded net sales in a company month with itemized evidence. Actual market demand and complete product-month coverage remain unknown.

- **10 review slots.** The six-month rule identified 301 of 320 selected family-months with a next-month sale (94.1%), compared with 229 (71.6%) for last-month activity and 157 (49.1%) for trailing value. It caught 29.2% of the 1,030 eligible selling family-months.
- **20 review slots.** The six-month rule identified 572 of 640 selections (89.4%), compared with 472 (73.8%) and 340 (53.1%). It caught 55.5% of eligible sellers. The six-month rule led in both chronological halves at both capacities.

The retained BUPIRIGHT 4 mL Hospital series permits a separate ampoule replay. The signed recorded quantity scope is two confirmed aliases and an 18-month contiguous window. The six-month average had 37.33% one-month WAPE versus 52.00% for last value and 31.60% for the same-month-last-year method, based on six common target months. The three-month lead has four target months. These are too few to select a purchasing model. The unit replay does not establish the actual supplier lead time. The sales history ends September 2026, and neither evaluation changes model approvals or provides a live watchlist, procurement recommendation, or verified stock availability.

## Reproduce and inspect

- [Watchlist selections](watchlist-cases.csv), [monthly scores](monthly-watchlist-scores.csv), [unit replay](bupiright-unit-scores.csv), and [results and provenance](results.json).
- Run `python -B -X utf8 outputs/stock_watchlist_20261122/run.py`. The runner checks the prior capture and mapping hashes, totals, dates and the eight archived unit scores. The initial run used incorrect unit field names and stopped before export. The corrected run uses the exact archived month and net ampoule fields.
