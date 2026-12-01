# SO4 prescriptive stock policy — rerun on Gold v2 (corrected categories)

30 November 2026 · decisions 064–066 · same rules as the [13 November study](../o4_prescriptive_policy_20261113/README.md)
(rules in [run.py](run.py); hash in [results.json](results.json)). Exploratory and retrospective. Candidate results do not
authorize procurement.

**What changed:** lines whose v2 corrected category is non-medical (₱31,932,342.36) are left out before families are
built, so nothing like rice or jackets gets a stock prescription. Each family is tagged with its main v2 business category.
Planning grain, forecast (mean_6), service targets, safety stock and cost assumptions are unchanged.

| Test | 13 Nov (mapping v1, all items) | 30 Nov (Gold v2, medical only) | Outcome |
|---|---|---|---|
| T1 calibration: service vs target 91.2% (7 / 14 / 30 days) | 94.2–94.6% | 94.5% / 94.2% / 94.0% | **Pass** |
| T2 stock vs best single months-of-cover rule | 34.1% less; first half not reachable within 6 months | 34.4% less; second half 38.2%; first half not reachable within 6 months | Fail as written |
| T2 supplementary, search widened to 24 months (post hoc) | 34–39% less | 34.4% / 35.1% / 38.2% less | Favours policy |
| T3 order-frequency stable in ≥6 of 9 cost combinations for ≥70% | 55% | 54.7% (35 of 64) | **Fail** |

Fill rate at 14 days: steady 97.2%, variable 90.5%, erratic 64.0%. Erratic families still need advance notice for large
orders, not more safety stock.

## Current prescription (September 2026, 14-day lead time)

[prescription_2026_09.csv](prescription_2026_09.csv): 64 A-class medical families (was 65). Business categories:
49 medicines, 5 medical and surgical supplies, 4 vitamins and minerals, 3 IV fluids, 2 vaccines, 1 equipment.

| Total | Value |
|---|---|
| Expected monthly demand | ₱6.33M |
| Safety stock | ₱7.80M |
| Order-up-to level (sales value) | ₱17.08M |

Conclusion: the 13 November findings carry over to the corrected categories with almost no change.

Next: T2R is pre-registered for a forward hold-out (October 2026 onward) in
[prereg_t2r/PREREGISTRATION.md](prereg_t2r/PREREGISTRATION.md). Client ordering cost, holding rate and lead time were
requested (second section of the [client letter](../client_requests_20261130/UNPRICED_RECEIPTS_REQUEST.md)).

Reproduce: `python -B -X utf8 outputs/prescriptive_v2_20261130/run.py`
