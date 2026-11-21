# Weighted integer-pack allocation — 29 October 2026

Prescriptive Planning now offers **Weighted priority (integer packs)** alongside
the existing balanced greedy method. Enter revenue-contribution, demand-growth
and outbreak-risk weights adding to 100, then expand each product's **Weighted
priority scores** and enter normalized integer scores from 0 to 100 for active
criteria. Higher scores mean greater priority. A zero-weight criterion may remain
blank; blank outbreak risk is not zero observed risk. No scores or weights are
inferred from the historical shortlist or example buttons.

Calculate the scenario after reviewing assumptions. The result shows each
product's entered composite priority and the weighted fulfillment objective,
certified upper bound, absolute gap in percentage points and search effort.
The CSV appends 17 fields, including exact objective/bound fraction strings.
Drafts retain settings; legacy drafts reset them to balanced/blank, clear results
and require acknowledgment again. This is a scenario and does not execute purchases.

## Model and proof

For product `i`, integer purchase packs `p_i` and fulfilled units `f_i` satisfy:

```text
0 ≤ p_i ≤ entered supplier cap
0 ≤ f_i ≤ entered demand_i
f_i ≤ usable stock_i − protected reserve_i + pack units_i × p_i
f_i ≥ ceil(entered demand_i × minimum fulfillment / 100)
Σ(pack cost_i × p_i) ≤ entered budget
s_i = revenue weight × revenue score_i
    + growth weight × growth score_i + outbreak weight × outbreak score_i
Maximize Σ(s_i × f_i / demand_i) / Σ(s_i)
```

At least one product must have a positive composite score. Missing active scores,
invalid weights or an unknown method fail validation. In balanced mode, unused
weights/scores do not enter the model. The weighted method maximizes dimensionless
fulfillment fractions; it does not pool incompatible medicine units, maximize
revenue, minimize spending or establish clinical priority. There is no claimed
secondary cost optimum. EOQ/ROP remains a separate model review.

This is an integer-pack formulation with a linear objective and constraints.
[Google's MIP documentation](https://developers.google.com/optimization/mip/mip_example)
explains the distinction between continuous LP and integer-constrained models.
The implemented solver is a small TypeScript branch-and-bound routine, not
OR-Tools, Gurobi or request-time Python. No new dependency is installed.

The solver starts from minimum-feasible packs and a feasible marginal-value
incumbent, bounds unassigned products with a fractional marginal-pack relaxation,
and searches at most 25,000 nodes. Exact BigInt-scaled objective comparisons avoid
floating-point proof tolerances. `optimal` means all improving branches were
closed or a valid bound equals the feasible objective. At the node limit, a result
with a remaining gap is `feasible_bound`, retains its feasible purchase plan, and
explicitly says optimality is not proved. The bound/gap concept follows the
[incumbent/bound distinction](https://docs.gurobi.com/projects/optimizer/en/current/reference/parameters.html#parameter-MIPGap);
our displayed gap is **absolute percentage points**, not Gurobi's relative MIP gap.
Small positive displayed gaps use `<0.01`, preserving the unproved status.

All proof statements apply only to the entered objective and constraints.
Normalization, weights and outbreak scores remain user assumptions. Supplier,
stock, demand-unit, expiry and business-outcome evidence are not supplied by
solving this model. Operational and procurement approval flags remain false.

## Executed verification

- **29 backend tests pass:** nine new weighted-allocation tests and twenty
  EOQ/ROP/allocation regressions. A known expensive-pack greedy trap is solved
  optimally; node-limit bounds, zero/inactive criteria, pack overshoot, reserve,
  minimum fulfillment, supplier constraints and legacy default behavior pass.
  A decimal minimum-fulfillment rounding edge case is corrected with exact decimal
  ceiling arithmetic, avoiding a false extra-unit requirement at 0.07% of 10,000 units.
- [Exhaustive independent oracle](oracle-verification.json): 160 synthetic cases
  spanning one to five products, 11,455 integer-pack combinations, 82 feasible
  optima and 78 infeasible cases; 1,527 exact Fraction checks. Every reported
  optimum matches independent enumeration; deliberately zero-node runs retain
  a feasible incumbent and enclosing bound (or prove the bound already closed).
- [Live shortlist/gateway-function check](live-check.json): a fresh five-product
  Databricks shortlist is solved with explicitly synthetic stock, demand, costs
  and normalized scores. Unauthenticated actual HTTP solve returns 401. This is
  not an authenticated browser/HTTP business walkthrough.
- [Production-cap stress capture](stress-case.json) reaches 25,000 nodes and
  returns a feasible bounded result with a positive gap. Its inputs are synthetic.
  No runtime/service performance guarantee is inferred from one capture.
- [Compiled UI/CSV checks](frontend-check.json): weighted, balanced, infeasible
  and bounded-stress cases, small-gap wording, stale clearing, request collection
  and exports pass. [Legacy cases](legacy/frontend-check.json) also pass.
- [Independent exports](export-verification.json): three exports/15 rows and 259
  checks cover input weights/scores, unknown risk, exact objective/bound fractions,
  supplier/budget/reserve conservation and false procurement approval.
- [Draft validator](compiled-validation.json): seven valid and 77 invalid cases.
  [Isolated save/load events](draft-roundtrip.json) preserve weighted values,
  clear them on legacy import, retain blank risk and reject mismatched-source
  imports without changing inputs. Initial mock lacked DOM attributes/styles;
  the mock was completed and final event checks pass.
- Backend/frontend no-emit type checks and targeted frontend ESLint pass.
  Visual/responsive browser review remains unperformed; the last browser-access
  attempt was denied by Work settings. Engineering self-review is not client acceptance.

Earlier evidence packets are preserved. No warehouse/source/master/model/approval
writes, verified operating inputs, measured expiry reduction or objective-score
reassessment occurs. Paper remains deferred.

## Reproduce

From `backend/`:

```powershell
npx tsx --test tests/weightedPlanning.test.ts tests/planningScenario.test.ts tests/inventoryPolicyScenario.test.ts
npx tsc --noEmit -p tsconfig.json
npx tsx scripts/capture-weighted-planning-checks.ts
npx tsx scripts/verify-weighted-planning.ts
```

From the repository root:

```powershell
python outputs/weighted_allocation_20261029/verify_oracle.py
node frontend/e2e/planning-baseline-contracts.cjs outputs/weighted_allocation_20261029 outputs/weighted_allocation_20261029/scenarios.json outputs/weighted_allocation_20261029/stress-case.json
node frontend/e2e/planning-baseline-contracts.cjs outputs/weighted_allocation_20261029/legacy outputs/so4_baseline_review_20261029/scenarios.json
python outputs/weighted_allocation_20261029/verify_exports.py
node frontend/e2e/planning-draft-contracts.cjs outputs/weighted_allocation_20261029
node frontend/e2e/planning-draft-roundtrip.cjs outputs/weighted_allocation_20261029
```

From `frontend/`, type-check with `npx tsc --noEmit --incremental false` and run
`npx eslint services/api/prescriptive-planning-runtime.ts services/api/planning-drafts.ts`.

Next: expiry/lead-time feasibility and operating-input provenance, with required
source facts kept explicit; actual original-objective outcome evidence remains open.
