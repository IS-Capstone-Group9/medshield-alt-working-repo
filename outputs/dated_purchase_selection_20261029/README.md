# Dated purchase-quantity selection — 29 October 2026

Planning's operating snapshot panel now offers **Select dated purchase quantities**.
This authenticated gateway action selects integer pack counts under the dated
constraints, rather than only checking an entered fixed plan. It leaves local
inputs unchanged. The review export retains the selected snapshot and the full
server result for inspection/reimport; no order is executed or source data changed.

## Explicit search domain and inputs

Use the complete [dated fixed-plan snapshot contract](../backend_dated_plan_20261029/README.md),
with one proposed receipt slot per shortlisted product. The prototype receipt's
arrival and expiry dates are fixed, and its positive whole-pack quantity is
validated but replaced during selection. Add two fields inside each product's
`purchase_constraints`:

```json
{
  "selection_max_packs": 3,
  "selection_weight": 75
}
```

`selection_max_packs` is an explicit integer0–20, must fit the supplier cap and
one-billion-unit quantity limit, and is a **search constraint**, not a hidden
solver default. Zero allows no new packs. `selection_weight` is an entered integer
0–100; weights need not sum to100 because the objective normalizes them. At least
one positive-demand product must have a positive weight. Zero-demand products
do not enter the normalized objective, but all products retain their hard
constraints. Dates, suppliers, packs, prices, demand and weights are not learned,
inferred or verified by this action. Multiple arrival slots are not optimized by
this first bounded formulation; use the separate fixed-plan review for them.

The current20-pack bound and one slot must be adequate for the intended scenario
before its result is used. An optimum is not a statement about quantities, dates
or suppliers outside that entered domain. No physical-unit conversions are supplied.

## Objective, constraints and proof

Primary objective: maximize the normalized sum of entered product weight times
fulfilled demand fraction over positive-demand/positive-weight products.
Secondary objective: minimize entered purchase spend among primary-objective ties.
Units are not pooled. Projected expiry is a **hard entered unit limit**, not a
separate minimized objective or measured wastage percentage.

For each possible product quantity, the server recomputes dated FEFO fulfillment
and expiry, enforcing minimum aggregate fulfillment and absolute projected-expiry
limits. Whole packs, supplier cap, shared budget, reserve and source/scope rules
remain hard constraints. Product options strictly dominated in objective/cost
are removed. A bounded depth-first search combines nondominated options using
exact BigInt-scaled objective and currency comparisons, with independent-product
objective upper bounds and minimum feasible cost lower bounds.

The server explores at most25,000 combination nodes, not request-configurable.
It starts from a feasible cheapest combination when one exists. `optimal` proves
both the primary and secondary objective within the stated domain. `feasible_bound`
retains a feasible complete selection, a certified primary upper bound/gap and
`secondary_minimum_spend_proved:false`. A zero primary gap alone does not prove the
secondary spend optimum if search was stopped. A proven infeasible domain returns
no selected rows. The selected **full** plan is recomputed through fixed-plan
validation before a result is returned; partial candidates are not exported as
successful selections.

## Endpoint and output

`POST /api/sales/planning-dated-select` uses the existing authenticated snapshot
request, current Databricks shortlist and post-calculation source recheck. It
returns `DATED_SELECTION_RESULT` or `DATED_SELECTION_INFEASIBLE` under policy
`dated_finite_pack_selection_v1`. Results preserve scope/date/quantity-domain,
exact objective/upper-bound numerator and denominator strings, percentage gap,
node count, selected per-product packs and dated controls, exact spend/budget,
secondary proof status and `selected_snapshot`.
`prototype_snapshot` preserves the original dated-slot inputs for repeat selection.
Zero selected packs are represented by an empty proposed-receipt array in the
selected fixed-plan snapshot; use the original prototype for another search.

Input/source/procurement/outcome flags stay false. The client validates basic
status/source/row/metric contracts, displays quantity/proof status and exports it
separately from fixed-plan/local comparisons. On source/input failure it clears
old selections without fallback. No server snapshot persistence, model training,
verified supplier terms, inventory-source validation or procurement approval.

## Actual verification

- **50 backend tests pass:** seven new selection tests plus43 fixed-plan/inventory/
  weighted regressions. Weighted selection, exact cost tie-break, domain bounds,
  infeasibility, late supply, node-limit incumbent/bounds and nonmutation pass.
- [Independent exhaustive oracle](independent-checks.json):80 synthetic cases,
  4,060 quantity combinations and1,445 checks. Independent individual-unit FEFO,
  Fraction objectives, Decimal costs and exhaustive quantities match optimal
  results and minimum-spend ties; zero-node incumbents/bounds are verified.
- [Production-cap stress](stress-case.json) reaches25,000 nodes and returns
  `feasible_bound`, enclosing an independently known50% primary optimum. One
  timing capture is not a runtime/service guarantee.
- [Live gateway-function check](live-check.json): fresh five-product Databricks
  shortlist with synthetic demand/stock/prices/weights gives an optimal bounded
  selection and passes full-plan readback. Actual unauthenticated endpoint is401;
  authenticated HTTP/browser business execution is unperformed.
- [Compiled isolated UI](checks.json) covers optimal/bounded wording, small positive
  gap display, request/result export and failure clearing, plus24 prior structural
  rejections and local source/file/disposal cases. No previous selection substitutes
  for server failure. Frontend/backend no-emit typechecks and module/hook lint pass.

All datasets for arithmetic are synthetic assumptions. No actual client acceptance,
real operating-input/unit verification, source/warehouse/model/approval write,
measured expiry/turnover benefit or original-objective score reassessment. Paper
remains deferred. The original SO3 forecasting/urgency and SO5 warning/matching
requirements are not satisfied by planning method tests.

## Reproduce

From `backend/`:

```powershell
npx tsx --test tests/datedPlanSelection.test.ts tests/datedPlanReview.test.ts tests/inventoryFeasibility.test.ts tests/weightedPlanning.test.ts tests/planningScenario.test.ts tests/inventoryPolicyScenario.test.ts
npx tsc --noEmit -p tsconfig.json
npx tsx scripts/capture-dated-selection-oracle.ts
npx tsx scripts/verify-dated-selection.ts
```

From repository root:

```powershell
node frontend/e2e/operating-input-contracts.cjs outputs/dated_purchase_selection_20261029
python outputs/dated_purchase_selection_20261029/verify_independent.py
```

From `frontend/`, run no-emit typecheck and
`npx eslint services/api/operating-input-review.ts hooks/use-dashboard-runtime.ts`.

Next: end-to-end planning verification and a fresh original-objective gap review,
without treating synthetic method checks as operating outcomes. Real batch/unit/
demand/supplier evidence and measured outcomes retain their separate owners.
