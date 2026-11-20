# Queued re-tests, registered 12 November 2026

Three retired models get one fair second chance on **months no study has seen** (after September 2026). The test plans
were frozen in `run.py` before any such month existed; `registration.sha256` holds the fingerprints. Do not edit `run.py`:
any change needs a new registration.

| Test | Model | Why it has a real chance | Pass rule |
|---|---|---|---|
| R1 | ETS (project's `stable_ets`, seasonal) on routine sales | Tied best on the total; routine sales are steadier | Standard win rule vs mean_6 |
| R2 | 80% ranges on routine sales | Ranges failed because large orders widened errors | Coverage 75–85% |
| R3 | TSB on approved families, discontinued families dropped | Families cut its bias from +77% to +18% | Standard win rule vs mean_6 |

Each needs **at least 12 new months** before it can be judged. Until then the runner reports `PENDING` and scores nothing
(checked on 12 Nov 2026: all three `PENDING (0/12 new months)`). A synthetic future series confirmed the scoring runs end
to end; that check is not evidence.

## When new data arrives

1. Load the new months through the Databricks intake, and confirm history through 2026-09 is unchanged.
2. Save the `GET /api/sales/sales-streams` response as JSON, and export family-month net PHP (`family,period,net_php`).
3. Run from the repository root:

```
python -X utf8 outputs/retest_queue_20261112/run.py --streams <streams.json> --families <families.csv>
```

4. Run the addenda the same way:
   `python -X utf8 outputs/retest_queue_20261112/addendum_r4_r5.py --streams <streams.json>` and
   `python -X utf8 outputs/retest_queue_20261112/addendum_r6.py --families <families.csv>`.
5. Record the outcome in `docs/MODEL_REGISTER.md`. A pass makes the model a candidate only; a failure is final.

## Addendum R6, registered 13 November 2026

| Test | Model | Why it has a real chance | Pass rule |
|---|---|---|---|
| R6 | Data-driven order-up-to policy for A-class families (mean_6 demand, class-based 95/90% targets, error-quantile safety stock, 14-day lead time) | Calibrated on inspected months (94.4% vs 91.1%) and 34–39% less stock than a uniform months-of-cover rule ([O4 study](../o4_prescriptive_policy_20261113/README.md)) | Service within ±5 points of target and at least 10% less stock than the best uniform rule in both halves |

Frozen in `addendum_r6.py`; fingerprints appended to `registration.sha256`. Checked on 13 Nov 2026: `PENDING (0/12
scored origins)`. A synthetic future (2025 months replayed as 2026-10 onward) confirmed the scoring runs end to end;
that check is not evidence.
