# Pre-registration — rain → disease test (18 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, recorded here and committed **before the first execution**:

`88d305c166a5cceaa2d10739b04b78760c449fe4c6dff4d46e3fcc09b211b7b2`

run.py refuses to run if its docstring hash differs. Inputs: [input_manifest.json](input_manifest.json) (warehouse release
5df98130b9ec13ef RSI and station rainfall; DOH Silver cases under the decision-020 mapping; PSA population).

- Primary: RSI (month t) vs dengue and leptospirosis DII (month t+1, t+2), within territory and year; Holm over 4 tests.
- Stricter: the same on anomalies (usual month-of-year level removed). Confirmation: observed station rainfall.
- Decision 017 applies: a pass makes rainfall a planning early warning only, never a sales forecast input.
