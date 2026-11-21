# Addendum — interval recalibration (6 November 2026), written before running

Parent: PREREGISTRATION.md (sha256 1360a832…db1fb). Same series, leads, origins, reference model per cell (taken from results.json). Retrospective development evidence only.

Observed before this addendum: the parent's empirical 80% interval covered 70.4% on average (50–85%). Methods compared, fixed now, one parameter each:
- A (parent): 10th/90th percentile of all past relative errors (actual/forecast − 1), needs ≥12.
- B split-conformal absolute: half-width = the ceil((n+1)*0.8)-th smallest |actual/forecast − 1| among past errors, symmetric around forecast, lower bound floored at 0, needs ≥12.
- C recent-window conformal: as B but using only the last 24 past errors (adapts to changing volatility).
- D scaled conformal: B with a 90% level (conservative buffer), reported honestly as a different nominal level.

Past errors only include origins whose target ≤ current origin.
Success rule per method: mean coverage across 15 cells within 75–85% for nominal 80% (D: 85–95% for nominal 90% is NOT claimed; D is reported against 80% to show the cost), AND at least 12 of 15 cells within 70–90%. Report mean relative width. No method is chosen by looking at which scores best on other metrics; if none meets the rule, the outcome is "not calibrated".
