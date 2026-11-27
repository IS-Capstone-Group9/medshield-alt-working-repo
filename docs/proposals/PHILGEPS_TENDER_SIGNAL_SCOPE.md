# Scope: public tender signal for government large orders (PhilGEPS)

**Status:** scoping only, 28 November 2026. No data collected and no test run.

## Why

Large orders (receipts of ₱500,000 or more, 44.6% of 2020–2026 value) drive peso forecast error. Knowing dated large-order amounts in advance would cut total-peso error from 49.7% to 20.7% ([perfect-pipeline bound](../../outputs/pipeline_value_planning_20261123/README.md)). MedShield does not hold tender or purchase-order data, but government procurement is published on PhilGEPS.

## Question to pre-register

Does the monthly count or value of **public pharmaceutical tender awards** for hospitals and LGUs in MedShield's provinces come before MedShield's **government** large-order value 1–3 months later?

## Data needed

| Item | Detail |
|---|---|
| Source | PhilGEPS public notices and awards (bid notices, notices of award), 2020–2026 |
| Filter | Procuring entities in Batangas, Cavite, Laguna, Quezon, Camarines Norte, Camarines Sur, Marinduque; drug and medical-supply categories |
| Fields | Notice date, award date, approved budget or contract amount, entity type (hospital, LGU), category |
| Aggregation | Monthly counts and values by province and category only |

## Rules (non-negotiable)

- **No matching to MedShield's buyers or contracts.** Aggregate public totals only (decision 036: customer identity is confidential; decision 026: contracts are excluded).
- Collect through a controlled Databricks Bronze → Silver intake with its own release identity; record terms of use and collection method.
- Pre-register the test (lags 1–3, rank correlation within year, Holm correction, and a forecast-skill check against the current readiness range) before looking at the joined data.
- A pass makes it **planning context** (like disease and weather under decision 017) until a separate pre-registered forecast test shows skill on held-out quarters.

## Effort and risks

- Collection is the main effort. PhilGEPS search exports are limited, so this may need manual or semi-automated retrieval over six years and seven provinces.
- Awards to other suppliers are included, so the signal measures market activity, not MedShield's share.
- Timing between award and delivery varies (staggered deliveries under RA 12009), which may blur the lead.

## Decision needed

Approve collecting PhilGEPS aggregates for the seven provinces (2020–2026). If approved, the next step is a pre-registration and a small pilot (one province, one year) to check data quality before full collection.
