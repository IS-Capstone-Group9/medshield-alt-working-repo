# Draft: clause-by-clause decision request on the proposed objectives

6 November 2026 · **DRAFT prepared by the analyst — not sent, not approved.** Extends the [30 Oct amendment memo](../../docs/ADVISER_AMENDMENT_MEMO_20261030.md) (decision still "not recorded"). Original objectives stay in force until an attributable decision is retained in `outputs/` and linked from the [objective register](../../docs/OBJECTIVE_EVIDENCE_REGISTER.md).

To: Capstone adviser / panel. From: MedShield researcher.

## What is being asked

Please accept, reject or narrow each row below. For each accepted row, please record the clause wording, allowed claim wording, evaluation population, required evidence and effective date. Analyst-defined delivery credit (25/25) is not an adviser grade; the formal original-objective coverage remains 12.5/33 = 37.9% ([assessment](../objective_progress_20261030/README.md)).

| Proposed objective | Analyst's recommended request | Evidence delivered (dated) | Allowed claim wording | Claims the evidence does not support |
|---|---|---|---|---|
| **SO1** Sales analysis | Accept as worded, with a source-coverage caveat | Reconciled to ₱638,015,351.53; matched YoY; nine delivery labels; area STL; 107 of 117 months observed, 10 absent months and 3 near-empty months disclosed ([limitation](../../docs/DESCRIPTIVE_ANALYTICS_LOGIC.md)); no stable seasonal pattern found ([evidence](seasonality_diagnostics.json)) | "Recorded sales show these trends; no stable seasonal pattern was detected in 2020–2026." | Causes of changes; seasonality; completeness before 2020 |
| **SO2** Product and area review | Accept as a comparative evaluation with a negative finding | Descriptive ABC/Pareto; baseline vs XGBoost: 2025 accuracy 63.6% vs 60.7% (difference not distinguishable from chance, exact p = 0.34), A-class recall 6/19 vs 8/19 ([analysis](README.md#6-follow-up-error-and-accuracy-uncertainty-same-day)) | "XGBoost did not show a reliable gain over prior-year persistence." | That XGBoost improves classification; verified SKU identity |
| **SO3** Forecast evaluation | Accept as an evaluation only, with poor accuracy stated | Company PHP WAPE about 51–74% pooled, 1–6 of 30 cases within 10%; CALABARZON about 20–33%; no selected model's gain over seasonal naive is distinguishable from noise (all 95% CIs include zero); Prophet scored only in the 24 Oct run, none qualified | "Baselines were established; no model showed durable improvement; accuracy is insufficient for planning." | Any forecasting-capability, December 2026 demand or external-variable (DII/RSI) claim |
| **SO4** Procurement scenarios | **Do not accept as an evaluation of procurement.** Request acceptance as a method demonstration, using the retitled wording below | EOQ/ROP, whole-pack allocation, dated expiry checks on entered or synthetic inputs; 44-case casebook; 24 targeted backend tests pass on current code ([receipt](rebinding-20261106.json)) | "The methods compute feasible plans under stated assumptions." | Procurement optimization, expiry-loss reduction, ≤5% wastage, turnover improvement |
| **SO5** Integrated dashboard | Accept after a recorded user walkthrough | Five modules, provenance, availability notices, exports; local scope; 5 Nov integration recheck found and repaired a CSV defect | "A local decision-support dashboard integrates the five analyses." | Client acceptance or understanding; hosted release |

**Proposed retitle for SO4:** "To demonstrate and test procurement-planning methods (EOQ, reorder point, weighted integer-pack allocation, dated supply feasibility) on explicitly entered assumptions, and compare budget use, demand coverage and potential expiry exposure within those scenarios."

**Proposed qualifier for SO3:** add "and to report error, bias and limitations, without claiming forecasting capability."

## Original clauses with no replacement

These stay at zero unless the adviser narrows scope: client-account identification (O2.02), weighted urgency scoring (O3.03), DII and RSI regressors (O3.05, O3.06), XGBoost urgency model (O3.07), expiry-loss reduction and ≤5% wastage (O4.02, O4.03), PAGASA Signal-2 alerts (O5.04), collaborative filtering (O5.05). The adviser may accept a written exclusion with reasons (for example, no inventory, account or external-join records were supplied).

## Decision record (to be completed by the adviser)

Decision per row: **not recorded** · Reviewer / role: **not recorded** · Date and evidence reference: **not recorded** · Conditions and affected clauses: **not recorded**

Limits of this draft: written by the analyst from retained evidence; no new model run, live read or approval is implied; figures are inherited from the dated packets linked above.
