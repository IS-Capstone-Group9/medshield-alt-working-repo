# Pre-registration — temperature and humidity → disease follow-up (18 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, recorded here and committed **before the first execution**:

`ef28c306edd61a1285a318a7af46bf31053caa3b7e3a0d99b38e05159f13e9bc`

run.py refuses to run if its docstring hash differs. Inputs: [input_manifest.json](input_manifest.json) (NASA POWER monthly,
7 territories, 2017-01 to 2026-10) plus the committed DOH cases and population of ../rain_disease_test_20261118.

- Primary: humidity and temperature (month t) vs dengue DII (t+1, t+2), within territory and year; Holm over 4.
- Beyond rainfall: the same after removing the rainfall-linked part of each series. Decision 017 applies.
