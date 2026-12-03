## Chapter 4 evidence

The pre-registered activity breakdown study used eligible recorded sales from January 2020 through September 2026
on pinned Gold v0. It tested the mean of the previous two quarters for routine delivery receipts and calibrated an
80% range from earlier forecast errors. The quarterly evaluation covered 11 quarters from 2024 Q1 through 2026 Q3.
Private accounts met the original 15% WAPE ceiling at 9.7%. Quezon and Batangas exceeded it at 15.6% and 18.8%.
All three ranges covered 9 of 11 quarters (81.8%). No challenger met the registered win rule.
[Activity breakdown study](../activity_breakdown_20261123/README.md)

Decision 035 authorized use of these three segments for workload, staffing and delivery planning while backtest
WAPE stays below 20%. The decision applied the 20% threshold after the study results were available. The
pre-registered verdict remains one passing segment. The Q4 2026 estimates were 135.5 receipts (109–158) for
private accounts, 95.5 (81–125) for Quezon and 40.0 (28–60) for Batangas. Receipt counts describe delivery
documents. The decision grants planning-use approval only and authorizes no purchase quantities.
[Decision 035](../../docs/DECISIONS.md#035-segment-receipt-forecasts-approved-for-planning-under-a-20-error-bar)

The E14 closeout reconciled the approved recorded-sales release at 40,171 lines and ₱638,015,351.53 in eligible
net sales. Gold recorded nine comparison months in each year and Jan–Sep net sales rose 117.36% for the company
and 45.55% for QUEZON. The registered Q4 2026 routine-sales range is ₱15.61M–₱36.83M using 2017-start ratio
errors. The 2020-start pipeline uses a shorter calibration history. On one isolated build, the signed-in dashboard,
gateway and exports agreed for the company and QUEZON comparison months. The Forecast section reproduced all
three decision 035 segment ranges and their usage limits. Controlled browser 503s showed explicit unavailability
and recovered against the real gateway on retry.
[E14 receipt](../analytical_closeout_20261123/receipt.json)

### Growth Scenario (SO4)

The Growth Scenario supports decisions under uncertainty. Management enters a growth percentage,
selects buyer segments and chooses cash-first, full-stock or staged preparation. The DSS uses the
recorded sales mix to scale routine delivery workload, routine sales value and a readiness proxy.
It quantifies the costs of being wrong in both directions. Excess preparation can tie up cash or
incur holding and simulated expiry costs, while insufficient preparation can leave a workload or
sales-value gap. Management decides which trade-off to accept. The scenario authorizes no purchase.
[Decision 037](../../docs/DECISIONS.md#037-growth-scenario-supports-so4-what-if-planning)

## Chapter 5 evidence

The activity breakdown supports quarterly private-account workload planning at the original study threshold.
Quezon and Batangas can also inform workload planning under the later decision 035 threshold. The three estimates
are retrospective. The company-wide monthly sales reference remains mean_6. Disease and weather inform
preparedness and the scenario calendar under decision 017.
[Activity breakdown study](../activity_breakdown_20261123/README.md) · [Decision 035](../../docs/DECISIONS.md#035-segment-receipt-forecasts-approved-for-planning-under-a-20-error-bar)

E14 supports conclusions about the observed sales and verified software behavior. Four gates remain separate.
Prospective forecast testing requires newly observed periods after September 2026. Measured inventory outcomes
require operational inputs and outcome records. The Medicine Outlook is a labelled planning aid and needs no clinical review (decision 071). Client
acceptance requires client review and recorded feedback.
[E14 evidence](../analytical_closeout_20261123/README.md)

### Growth Scenario limitations and customer records recommendation

Growth is a management-entered assumption. The calculation carries the historical segment mix forward,
uses a sales-value proxy for cash or credit exposure, and applies assumed holding and shelf-life values
and a simulated expiry rate. Observed inventory costs, expiry losses and supplier credit terms require
operating records. [Decision 019](../../docs/DECISIONS.md#019-client-operating-inputs-unavailable-so4-runs-on-recorded-data-plus-cited-assumption-ranges) · [Decision 037](../../docs/DECISIONS.md#037-growth-scenario-supports-so4-what-if-planning)

Customer identification (O2.02) is limited by source confidentiality. Delivery receipt numbers identify
documents. The recorded sales contain no customer field or available coded identifier, and the lookup is
confidential. The recorded increase cannot distinguish customer acquisition from increased ordering by
existing customers. Future sales records should include a stable coded customer ID per receipt, with the
identity lookup kept under company access controls. [Decision 036](../../docs/DECISIONS.md#036-customer-level-analysis-is-limited-by-source-confidentiality)
