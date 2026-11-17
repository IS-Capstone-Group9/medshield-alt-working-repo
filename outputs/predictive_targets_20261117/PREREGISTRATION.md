# Pre-registration — predictive targets P5 and P6 (17 November 2026)

Rules are the docstring of [run.py](run.py). Their SHA-256, recorded here and committed **before the first execution**:

`c6e61895f3b824c4c763c88682b4fa5c04f0ffab3a41e5887cf76cc7b109968e`

run.py refuses to run if its docstring hash differs from this value. Input snapshot: [input_manifest.json](input_manifest.json)
(pinned itemized Gold v0; 21,688 rows; total ₱638,015,351.53, equal to the fact total).

- P5: will a class-A product family sell next month? Candidate = share of the last six months with sales; baseline = sold last month.
- P6: routine sales by therapeutic group next month (PHP). Candidate = the group's 6-month mean; baselines = last value and top-down company mean × share.
