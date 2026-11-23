# Pre-registration: receipt forecast and decomposed peso range (23 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, recorded before the first execution:

`272081b0267f4e195dd32aebecb1e478d7e4d85867fb26fb9c89b6793daa75d7`

Receipt forecasts for October 2026 and 2026Q4 with 80% ranges (methods already chosen by the count-target and model
redirect studies), and one adoption test: does receipts × a value-per-receipt range give a better quarterly peso range
than the registered 3 × mean_6 range? One execution; `run.py` refuses to run if `results.json` exists.

Synthetic checks only, before freezing:
- 81 months, 27 quarters (2020Q1–2026Q3), 2026Q4 starts after the last month.
- A constant receipt series gives forecast, low and high equal to the constant.
- Percentile, WAPE and bias formulas.

No study result was viewed.

Disclosed limit: the test window was used by earlier rounds, so results are retrospective.
