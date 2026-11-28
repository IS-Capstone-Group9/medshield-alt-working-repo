# PhilGEPS lead test — results (29 November 2026)

Rules: [PREREGISTRATION.md](PREREGISTRATION.md) (SHA-256 `21c3964d…`) and [run.py](run.py) (`66639476…`), committed in
`bad5dce` **before** the single run. Results: [results.json](results.json). Decisions 017, 026, 036 and 040 apply.
Reproduce from the repository root: `python -X utf8 outputs/philgeps_lead_test_20261129/run.py`.

## Result: FAIL at every lag. Public tender awards do not come before MedShield's large orders.

54 target months (2022-04 to 2026-09). Outcome: MedShield large-order value, ₱168.2M across those months. Signal: public
Drugs and Medicines awards in the eight delivery provinces, ₱10.77B, counted by the month each award was published.
The loader self-check passed (eligible net ₱638,015,351.53, 81 months).

| Lag | ρ (within year) | p (raw) | p (Holm) | ρ first half | ρ second half | Pass |
|---|---|---|---|---|---|---|
| 1 month | −0.07 | 0.68 | 1.00 | −0.06 | −0.05 | No |
| 2 months | +0.15 | 0.15 | 0.45 | −0.10 | +0.50 | No |
| 3 months | −0.05 | 0.63 | 1.00 | −0.08 | +0.07 | No |

The secondary "tender-active" flag was not computed, because it runs only after a pass.

**Descriptive only (not tests):**
- Medical Supplies awards vs large orders: ρ = +0.08, +0.29 and +0.01 at lags 1–3.
- Drugs awards vs all MedShield sales: ρ = −0.11, +0.04 and −0.18.

## What this means (plain language)

- Months with more public medicine awards in our provinces are **not** followed by bigger MedShield large orders
  1–3 months later. The signal is about zero and the sign flips between periods.
- Lag 2 looks strong in the second half (+0.50), but it is **negative** in the first half. That is the pattern of
  chance in a short series, not a reliable lead. Under the pre-registered rules this is a fail, and the same data is
  not re-tested with other lags, categories or provinces.
- Likely reasons, none tested: awards include other suppliers (market activity, not our share); delivery is staggered
  after award; and MedShield's large orders come from a small number of buyers, whose timing a province-wide total
  cannot see.

## Consequence

- PhilGEPS stays **read-only market context** under decision 040 (Regional Health Market panel). It is not a planning
  alert and not a forecast input. mean_6 stays the reference (decision 017).
- The [perfect-pipeline bound](../pipeline_value_planning_20261123/README.md) still holds: knowing the client's **own**
  dated large orders (tender wins, purchase orders with amount and delivery month) would cut peso error from 49.7% to
  20.7%. That is the data to ask the client for. Public totals are not a substitute.

## For the defense

"We pre-registered a test of whether public tender data gives early warning of our large orders, and it failed at
every lag. So we use PhilGEPS only as market context. The real fix for peso error is the client recording its own
large orders when they are won."

## Limits

- 54 months is short, so a weak lead could be missed. September 2026 is the final client month, so no new months will
  arrive to re-test.
- No matching to MedShield buyers or contracts was done (decisions 026, 036).
- A fail is a candidate finding under the gates. It is not business approval of any decision.
