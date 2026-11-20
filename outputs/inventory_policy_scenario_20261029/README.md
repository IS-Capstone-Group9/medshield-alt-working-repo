# EOQ and reorder-point scenario review — 29 October 2026

Prescriptive Planning now has **Optional model inputs** for each shortlisted
product. Enter all six fields—annual demand, cost per order, annual holding cost
per unit, calendar lead time, inbound within lead time and backorders—or leave all
six blank. Existing stock, safety reserve and pack fields are reused. Example-fill
buttons do not populate the new policy fields. Review and acknowledge assumptions,
then calculate the scenario. Open **EOQ and reorder-point review** for results.

The [API contract](../../docs/API.md) defines bounds, units and missing/zero behavior.
Optional fields are retained in input drafts, and legacy drafts clear them to
blank. The scenario CSV appends 19 input/method/result fields. Source/assumption
changes clear policy results and disable stale exports.

## Method and decisions

The classical EOQ is `sqrt(2 × annual demand × order cost / annual unit holding cost)`.
For indivisible packs, the implementation compares ordering/cycle-holding cost at
the adjacent positive pack counts around that quantity and chooses the lower-cost
lot (smaller on a tie). The classical constant-demand assumptions and formula are
documented by [Instituto Superior Técnico](https://web.tecnico.ulisboa.pt/~mcasquilho/compute/or/Fx-eoq.php).

The model uses a fixed 365-day year. Reorder point is the integer ceiling of
lead-time demand plus the entered safety reserve. Entered position is usable stock
plus the entered lead-time inbound minus backorders. Reserve is included in usable
stock and added once to the reorder point. Safety stock is an entered assumption;
lead-time/demand variability and service probabilities are not estimated. See
[NC State's reorder-point discussion](https://scm.ncsu.edu/scm-articles/article/reorder-point-formula-inventory-management-models-a-tutorial)
for the distinction between lead-time uncertainty, cycle service and fill rate.

At or below the reorder point, the result asks for replenishment review. EOQ model
lot warnings identify when one lot exceeds total budget or supplier cap; fitting
one lot does not reserve money across products. The existing bounded greedy
allocator remains separate and unchanged in method. Its horizon-demand purchases
do not use optional inbound/backorder values. No global LP/MILP optimum, measured
procurement saving, verified forecast demand or expiry benefit is claimed.

## Actual verification

- **20 backend tests pass:** nine new policy tests plus eleven existing scenario
  regressions. Known EOQ/cost, pack-size choice, exact threshold, reserve handling,
  single-lot warnings, missing/invalid/precision/bounds and unchanged allocation pass.
- [Fresh gateway-function check](live-check.json) reads a current Databricks-ranked
  five-product shortlist, then solves with explicitly synthetic inputs. The real
  unauthenticated solve endpoint returns 401. Source reads are real; entered
  demand/stock/costs are QA assumptions. No warehouse write or model approval.
- [Compiled UI/export checks](frontend-check.json) pass policy-present, policy-absent
  and infeasible cases, request collection with explicit zero values, clearing,
  recovery, chart behavior and CSV generation. [Earlier allocation regressions](legacy/frontend-check.json)
  also pass without modifying their original evidence packet.
- [Draft validation](compiled-validation.json) passes five valid cases and rejects
  46 invalid ones, including policy fields; legacy schema-1 drafts stay supported.
- [Independent arithmetic](independent-checks.json): 496 checks across 48 synthetic
  grid cases, exhaustive Decimal lot-cost comparison over 3,000 positive pack
  counts per case, exact integer ROP, allocation conservation and exported results.
- Backend/frontend type checking and targeted frontend ESLint pass. Development
  services remain running; no simultaneous Next production build.

The first live-check script used an incorrect HTTP path and received 404 after
the direct calculation passed. It was corrected to `/api/sales/planning-solve`;
the final fresh check passes with 401. Visual/responsive browser review remains
unperformed; the last browser-access attempt was disabled by Work settings. These
checks are engineering self-review, not client acceptance or operational approval.

## Reproduce

From `backend/`:

```powershell
npx tsx --test tests/planningScenario.test.ts tests/inventoryPolicyScenario.test.ts
npx tsc --noEmit -p tsconfig.json
npx tsx scripts/verify-inventory-policy-scenario.ts
npx tsx scripts/capture-inventory-policy-checks.ts
```

From the repository root:

```powershell
node frontend/e2e/planning-baseline-contracts.cjs outputs/inventory_policy_scenario_20261029
node frontend/e2e/planning-baseline-contracts.cjs outputs/inventory_policy_scenario_20261029/legacy outputs/so4_baseline_review_20261029/scenarios.json
node frontend/e2e/planning-draft-contracts.cjs outputs/inventory_policy_scenario_20261029
python outputs/inventory_policy_scenario_20261029/verify_independent.py
```

From `frontend/`, type-check with `npx tsc --noEmit --incremental false` and lint
`npx eslint services/api/prescriptive-planning-runtime.ts services/api/planning-drafts.ts`.

Next: weighted allocation-method work with feasibility/optimality evidence, keeping
entered weights and outbreak assumptions explicit. Verified operating inputs and
actual expiry/turnover outcomes remain separate original-objective requirements.
Original scores are unchanged pending a clause-level reassessment; paper remains deferred.
