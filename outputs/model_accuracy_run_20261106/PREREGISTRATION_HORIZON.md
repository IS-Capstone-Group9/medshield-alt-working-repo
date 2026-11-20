# Pre-registration — coarser-horizon error test (6 November 2026), written before running

Question: does forecast error fall below 10–15% when the target is a multi-month TOTAL instead of one month? Retrospective development evidence (all outcomes inspected before); no approval or activation.

Source/series/origins as in PREREGISTRATION.md (company, BATANGAS, HOSPITAL, QUEZON; contiguous runs ending 2026-09; origins with ≥24 months history). Targets: total of the next h months (months o+1..o+h), h ∈ {3, 6, 12}; only origins whose full target window ≤ 2026-09.
Forecasts (fixed, parameter-free, origin-safe): trailing_sum = sum of the last h months; same_window_last_year = sum of months o+1−12..o+h−12 (needs 12+h−... available history); blend = average of the two.
Metrics: WAPE over all origins (sum|e|/sum|actual|), signed normalized bias, share of cases with absolute percentage error ≤10% and ≤15%. Origins overlap heavily, so cases are not independent: no significance claim is made; results describe inspected history only.
Reading rule: an error band is "reachable in inspected history" only if WAPE ≤15% AND bias within ±5% for that series/horizon. Otherwise not reachable. Report all cells.
