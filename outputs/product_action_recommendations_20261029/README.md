# Product recommendations connected — 29 October 2026

Product Prioritization → **Commercial review → Recommended next actions** now
shows up to three leading source labels in the selected review focus. Each entry
shows an action and its financial evidence. Expand **Why this action and what to
check** for the reason, suggested owner and follow-up. The selected period,
category and review focus apply; Top % is a display filter and does not redefine
this commercial population. Contracts and estimates remain excluded.

The existing **Export review rows** appends seven action fields for every label
in the focused queue, alongside existing amounts, comparison bounds/months,
source/version/policy/receipt identity and false publication flag. Source failure
removes stale actions and export controls. **Inspect records** remains connected
to the source drilldown.

## Recommendation policy

`observed_product_follow_up_v1` evaluates these conditions in order:

| Evidence | Action / suggested owner |
| --- | --- |
| Net sales unavailable | Confirm recorded sales evidence / sales and source owner |
| Nonpositive signed net | Reconcile invoices and adjustments / finance and sales |
| Negative supported gross profit | Review acquisition costs, discounts and credits / finance and purchasing |
| Negative comparable-period sales change | Investigate matched invoices, label/pack changes and deliveries / sales |
| Paired profit/revenue or record coverage unavailable | Confirm cost and margin evidence / finance and source owner |
| Known margin-record coverage below 100% | Reconcile unsupported records / finance and source owner |
| Positive net with paired margin-record support | Confirm current requirements and service availability / sales and inventory |

This is a review policy, not a clinical, forecast, stock-reduction or purchase
instruction. A negative amount does not establish physical returns; a decline
does not establish falling demand or its cause. Paired margin support is not
reporting completeness. Recorded revenue and profit are not physical SKU units.
No threshold, learned model or presumed future demand is introduced. Suggested
owners do not create task assignments. Actual benefits remain unmeasured.

## Executed verification

- [Fresh Databricks check](live-source.json): all 40,171 projected source records
  exactly match the tested capture; dataset/table/version/policy and release
  stability checks pass. No warehouse writes or model/approval changes.
- [Compiled execution checks](compiled-ui-verification.json): 80 period/category/
  focus combinations, 24,164 CSV rows, 68 inspect-record paths and twelve policy
  boundary/precedence cases pass. First-three display and every exported action
  match; source failure clears stale actions, recovery and full engine syntax pass.
- [Independent Python Decimal checks](independent-exports.json): all 68 exports
  and 24,164 recommendation decisions reconcile with their exported evidence;
  matched-change arithmetic and source/false-approval fields pass. Queues overlap;
  these are not unique product counts.
- Frontend `npx tsc --noEmit --incremental false` and targeted ESLint pass. No build
  was run while the development server was active.
- Visual/responsive browser review is unperformed. The previous browser attempt
  was denied by Work settings; isolated DOM checks do not establish client acceptance.

The first isolated run lacked a DOM `style` mock for an inline padding assignment.
Padding was moved into the scoped stylesheet; subsequent final checks pass. Earlier
sealed commercial and area captures are preserved; new outputs use this directory.

## Reproduce

From the repository root:

```powershell
node frontend/e2e/product-commercial-contracts.cjs outputs/product_action_recommendations_20261029 outputs/product_commercial_review_20261027/live-input.json outputs/commercial_case_review_20261027/test-views.json
python outputs/product_action_recommendations_20261029/verify_exports.py
```

From `backend/`, run `npx tsx scripts/verify-product-recommendations.ts` for the
read-only source check using existing server configuration. From `frontend/`, run
type checking and `npx eslint services/api/product-commercial-review.ts services/api/product-commercial-runtime.ts`.

The [system completion plan](../../docs/SYSTEM_COMPLETION_PLAN.md) retains the
original objective gaps and scores. These product/area actions are usable review
outputs, not fulfillment of predictive ABC, account/SKU identity, EOQ/ROP, optimal
allocation or measured expiry reduction. Paper work remains deferred.
