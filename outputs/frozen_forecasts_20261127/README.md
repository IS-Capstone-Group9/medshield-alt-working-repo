# Frozen forecasts from the September 2026 cutoff

Frozen 27 November 2026 (Asia/Manila) from the gateway’s September 2026 Gold cutoff. The freeze was recorded after October ended. Scoring against later-loaded actuals tests the fixed September-cutoff predictions and preserves the original forecast vintage.

[forecasts.json](forecasts.json) · SHA-256 in [forecasts.sha256](forecasts.sha256). Committing both timestamps the freeze in git history. **Do not edit `forecasts.json`**: any change breaks the hash and voids the prospective test.

## What is frozen

| Forecast | Target | Point (80% range) |
|---|---|---|
| Routine receipts, month (mean_6, decision 031) | Oct 2026 | 109.5 (83–140) |
| Routine receipts, quarter (mean_2, decision 032) | 2026 Q4 | 328.5 (278–378) |
| Routine pesos, quarter (registered range) | 2026 Q4 | ₱22.3M (₱15.6M–₱36.8M) |
| Total pesos, quarter (registered range) | 2026 Q4 | in `forecasts.json` |
| Segment routine receipts (3 approved segments) | 2026 Q4 | in `forecasts.json` |
| Government large-order readiness range | Oct 2026 | P10–P90 in `forecasts.json` |
| Disease cases per province (dengue case model; leptospirosis and typhoid calendar scenarios) | Oct 2026 | 21 province × disease rows |

## How to score it if October–December 2026 sales ever arrive

1. Load the new months through the Databricks refresh runbook (`docs/NEW_MONTH_REFRESH_RUNBOOK.md`); never edit this folder.
2. Check `sha256sum forecasts.json` against `forecasts.sha256`.
3. Run `python scripts/score_frozen_forecasts.py --actuals <actuals.json> --out <report.json>` (it re-checks the hash and refuses on mismatch). For each target it records the actual value, absolute error, and whether it fell inside the 80% range. Report every target, including misses.
4. Three months is too few to declare accuracy. Report these as the first prospective observations, not a validation. The registered retests (R1–R6) still need 12 new months.

These are planning figures, not approved forecasts or purchase quantities (`forecast_approved: false`, `procurement_approved: false`).
