# Proposed scope and evaluation amendment

30 October 2026 · **Draft for adviser review — not approved**

To: Capstone adviser / panel  
From: MedShield researcher  
Subject: Sales-ledger and external-data evaluation where operating records are absent

The current internal evidence is a sales ledger. Verified physical stock,
batch/expiry balances, supplier lead-time observations, ordering/holding costs
and stable source account IDs are unavailable. Original objectives remain in
force. Engineering tests cannot approve an amendment or establish measured
inventory outcomes.

The researcher requests a recorded decision on these proposed evaluation scopes:

1. For O4.02–O4.05 and the applicable O5.02 outcome claims, evaluate scenario
   EOQ/ROP and simulated turnover/expiry using presentation-consistent recorded
   sales and reviewed acquisition values, with explicit [A1–A9 assumptions](ASSUMPTIONS_REGISTER.md).
   Report a seeded 1,000-run FEFO backtest only when eligible history, origin-safe
   policies and source-bound results exist. A simulated ≤5% expiry result would
   describe that scenario; it would not demonstrate actual company loss reduction.
2. For O2.02, O2.04 and O5.05, allow reviewed derived-account linkage and
   low-frequency sales candidates with ambiguity, unmatched share and noninflating
   totals reported. Generic channels cannot become source-recorded accounts.
   A recommendation evaluation requires a temporal holdout and popularity baselines.
3. For O5.04, allow retrospective DOH/PAGASA event evaluation, with explicit
   observed/provider-proxy separation, publication-lag assumptions and independent
   next-month demand events. Keep the live official-bulletin status unavailable
   until a verified connector exists. Historical detection is not an official alert.

The adviser may accept, reject or narrow each proposal. Approval must identify
the exact clauses, allowed claim wording, evaluation population, required evidence
and effective date. Existing original-objective scores remain unchanged until an
attributable decision and its evidence are retained in `outputs/` and linked from
the [objective register](OBJECTIVE_EVIDENCE_REGISTER.md). No approval is inferred
from this draft, a signature placeholder, implementation, or a passing test.

Decision: **not recorded**  
Reviewer / role: **not recorded**  
Decision date and evidence reference: **not recorded**  
Conditions and affected clauses: **not recorded**

## September-close evidence for adviser review — 17 November 2026

If further client records are unavailable by assessment, we propose evaluating the four tiers below using the evidence already retained. The North Star remains inventory optimization and loss reduction. The proposed assessment covers what the system can demonstrate with the existing sales ledger and planning scenarios. Please record a decision for each affected clause using the existing decision fields above and the [objective and evidence register](OBJECTIVE_EVIDENCE_REGISTER.md).

1. **Descriptive (O1, O2).** Demonstrate monthly sales, matched-period comparisons and product prioritization from the original itemized candidate, Delta 0, with contract summaries excluded. It contains ₱638,015,351.53 in eligible recorded net sales across 107 observed months from January 2017 through September 2026. The nine confirmed delivery labels cover 18.1% of eligible sales value. Show the unallocated share and missing months explicitly. Request a decision on assessed regional and account coverage and on which recorded-label rankings count toward O2. Physical SKU demand, inventory-based slow movers and predictive ABC each require separate evidence. [Warehouse reconciliation](../outputs/warehouse_audit_20261107/README.md) · [Objective and evidence register](OBJECTIVE_EVIDENCE_REGISTER.md)
2. **Diagnostic (O1, O3, O5).** Demonstrate how the ledger localizes a change using Quezon September 2025 versus September 2026, down ₱97,120.91 (31.39%). The delivery and product breakdowns reconcile the amount. Earlier recorded 2026 months in that file remain subject to source review. The exploratory DOH test found a 43.1% match rate after alerts versus a 45.6% base rate for the primary large-order comparison. A separate Tayabas rainfall and PAGASA cyclone-presence check for Quezon missed its exploratory acceptance rule (6 hits in 15 alerts, p = 0.375). Request a decision on assessing retrospective external-signal research with its coverage and mapping limits. Full regional weather-alert validation and live official-alert evaluation remain open. [Quezon evidence](../outputs/quezon_spike_diagnosis_20261110/README.md) · [Disease-alert evidence](../outputs/disease_alert_large_order_20261117/README.md) · [Weather-alert evidence](../outputs/wp14_quezon_weather_20261117/README.md)
3. **Predictive (O2, O3).** Demonstrate historical company recorded net-sales forecasts in pesos and separately show the BUPIRIGHT 4 mL Hospital-channel ampoule study. The one-month company six-month-mean baseline had 49.67% WAPE on 57 assessed cases. The ampoule seasonal-naive baseline had 31.60% and 30.00% WAPE on six and four cases at source-relative leads 1 and 3. The scorecard reports a missed below-15% research target. Request a decision on the acceptable retrospective target, leads, and error criteria for the assessment. Territory-wide SKU forecasting, prospective accuracy, and accepted future ABC or urgency classifications remain open. [Forecast scorecard](../outputs/model_scorecard_20261107/README.md)
4. **Prescriptive (O4, O5).** Demonstrate EOQ, reorder points, pack-constrained allocation and expiry checks using an entered-input case. Compare a feasible case with a case that misses a budget, receipt-date or shelf-life constraint. In the separate exploratory family stock-policy study, the assumed 14-day lead time gave 94.4% simulated cycle service versus a 91.1% target. The registered stock-value comparison and order-frequency robustness checks failed. Request a decision on assessing scenario feasibility and sensitivity while keeping actual purchase quantities and the ≤5% expiry-wastage outcome open pending physical stock, supplier and outcome records. [Scenario casebook](../outputs/system_first_20261102/planning/README.md) · [Stock-policy evidence](../outputs/o4_prescriptive_policy_20261113/README.md)

The [client acceptance walkthrough](CLIENT_ACCEPTANCE_WALKTHROUGH.md) provides the demonstration path for data scope, exports, forecasting and planning. Use the controlled Databricks intake evidence for the technical demonstration. A fresh client export and an attributable client review are needed for the corresponding acceptance claims. Record the adviser decision for each proposed substitution before applying it to the objective register.

### Forward issue and verification

The 17 November preflight found the next eligible issue window is **1–3 December 2026, Manila time**, with controlled history required through **November 2026**. No snapshot or dated order archive was supplied to the check. If the verified snapshot misses the window, record a missed issue under the [registered runbook](../outputs/forward_test_december_2026/README.md) and keep prospective accuracy pending. The registered re-tests also require eligible new months. [Re-test queue](../outputs/retest_queue_20261112/README.md)

Fresh local verification against working tree base `54ab85f` reproduced nine Quezon month pairs and their signed exports, passed 180 independent checks of counts, amounts and rates, and rebuilt 5,393 scorecard metrics from 5,123 paired prediction rows. Read-only checks also reconciled the geography totals, disease hit rate and stock-policy aggregates and matched all three re-test script hashes. These checks used retained evidence. Live warehouse and dashboard verification, new model fitting, and client or adviser acceptance were outside this verification.
