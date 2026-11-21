# Pre-registration — Quezon disease → sales test (18 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, recorded here and committed **before the first execution**:

`d6911bc505b949b9824dbbd3c73c4b2d43e1efb47fb9ed216da0500aadc4654c`

run.py refuses to run if its docstring hash differs. Inputs: [input_manifest.json](input_manifest.json) (decision-021 classified
sales, Quezon ₱512.6M of ₱638.0M) plus committed DOH, population and NASA POWER files from the two earlier tests.

- Primary: Quezon dengue DII → Quezon routine sales of pain/fever and critical-care products (lags 0, 1); Quezon
  leptospirosis DII → Quezon routine antibacterial sales (lags 0, 1); within-year; Holm over 4.
- Secondary: the same with all sales including big orders. Decision 017 stands unless the primary passes.
