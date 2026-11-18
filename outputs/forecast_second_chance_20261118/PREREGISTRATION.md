# Pre-registration — second-chance forecast study A and B (18 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, recorded here and committed **before the first execution**:

`1ff17d094245ece44c799f815d3c33f61f03801cc36cd7825384d10fd85ff92b`

run.py refuses to run if its docstring hash differs. Input: [input_manifest.json](input_manifest.json) (pinned itemized Gold v0,
2017-01 to 2026-09; 21,688 rows; total ₱638,015,351.53, equal to the fact total).

- A: company routine sales (PHP), 2017–2026 with missing months kept missing. Seasonal naive, SARIMA, Ridge and HistGBDT vs the 6-month mean.
- B: units per product for products with consistent units (selected on 2020–2023 data only). Same four models vs the 6-month mean.

Why this is a legitimate new test and not re-tuning: it adds 2017–2019 history and a units target that the earlier tests did not use; all specifications are fixed above and run once.
