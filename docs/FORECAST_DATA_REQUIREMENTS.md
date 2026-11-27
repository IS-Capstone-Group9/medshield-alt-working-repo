# Forecast data requirements

What data would make MedShield's forecasts stronger. Written 27 November 2026. This is a future requirement, not a request that reopens the closed client list (decision 036), and not a request for confidential customer records.

## Why

Model work on the current sales ledger is exhausted for peso forecasting. Tested approaches include 23 model families, the split forecast and growth correction ([predictive_strengthening_20261127](../outputs/predictive_strengthening_20261127/README.md)), and none beats mean_6 at 49.7%. Most of the error comes from large orders (receipts of ₱500,000 or more, 44.6% of 2020–2026 value), whose timing follows no calendar (p = 0.134). The [perfect-pipeline bound](../outputs/pipeline_value_planning_20261123/README.md) shows that knowing their dated amounts would cut error to 20.7%; timing alone gives 45.7%.

## Requirements, in order of value

| Priority | Data | Minimum fields | Expected effect | Where it would enter |
|---|---|---|---|---|
| 1 | Open tenders, purchase orders or confirmed large orders | Buyer type (not name), expected delivery month, amount, status (bid / awarded / confirmed) | Most of the 49.7% → 20.7% gain on total pesos | Silver/Gold pipeline table → large-order component of the peso forecast |
| 2 | Monthly stock snapshot | Product, on-hand quantity, as-of date | Real stockouts and service; replaces assumed stock in planning | Planning stock review |
| 3 | Supplier receipts | Product, order date, receipt date, quantity, cost | Measured lead times and ordering cost for EOQ/ROP | Planning inputs (A2–A4) |
| 4 | Price-list changes | Product, effective date, price | Explains value-per-receipt movement | Value-per-receipt component |
| 5 | Monthly sales after September 2026 | Same ledger fields as Gold v0 | The only way to validate any forecast on unseen months | New-month refresh runbook → prospective scoring |

## Rules once the data exists

- Each source enters through Databricks Bronze → Silver → Gold with its own release identity, and no analytical fallback.
- Any forecast using it is pre-registered and must beat the current reference under decision 038 on months after the data starts.
- Pipeline amounts are planned demand, not recorded sales. They stay a separate, labelled evidence type.
