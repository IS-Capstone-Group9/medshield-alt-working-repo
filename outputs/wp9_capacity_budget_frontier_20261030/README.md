# WP9 shared-capacity budget frontier — 30 October 2026

**Scenario evidence, not an operating allocation or measured savings study.**
Actual gateway weighted and balanced allocators now honor optional common-unit
purchase capacity alongside integer cents/packs, supplier limits, stock/reserve
and minimum service. Existing stock does not consume this entered purchase cap;
physical storage remains unverified.

`execution/synthetic/` contains 21 mixed-pack hand cases including zero capacity
and infeasible minimum service; `execution/unit-pilot/` contains 21 source-bound
single-product scenarios. Exact Fraction enumeration, gateway TypeScript, SciPy
MILP and PuLP/HiGHS agree on feasibility/optimal primary weighted objective for
all42 cases. Primary ties may have different vectors/spend; no secondary cost
optimum is claimed. SciPy/PuLP are separate model APIs in the HiGHS family.

`legacy-proofs-current/` freshly reruns all five earlier ordinary/dated proofs
against current code, preserving exact vector/objective parity. The older
packet's original `verified/` remains untouched. Its verifier now accepts an
explicit `--execution` directory and checks that run's code identities. No
historical hash is replaced or bypassed. Root `synthetic/` and `unit-pilot/` are
intermediate pre-final provenance executions; final findings use `execution/`
and the explicitly named legacy rerun.

## Bounded actual-source scenario

Exact retained original Gold capture and existing user confirmation scope this
to the two BUPIRIGHT4mL labels/HOSPITAL/ampoules. Training April2025–March2026
contains461 recorded ampoules. Origin is1April2026. Later quantities/costs cannot
affect the prepared cases, as a temporal-isolation test verifies.

| Input | Value and evidence |
|---|---|
| Scenario target |40 ampoules: ceiling of prior-six recorded-month mean; unselected recipe, not approved forecast/unmet demand |
| Unit acquisition valuation |₱165.18: median positive eligible training acquisition per recorded ampoule; not supplier quote |
| Monthly acquisition basis |₱6,957.265: signed eligible training acquisition/12; not procurement spend/budget |
| Budget ratios |.50/.70/.85/1/1.15/1.30/1.50: registered A8 plus explicitly added plan endpoints; register unchanged |
| Purchase caps |49/66/82 ampoules: floor of training p95≈66.25 × A9 .75/1/1.25; throughput proxies, not measured storage |
| Other assumptions |Stock/reserve0, pack1, minimum service0, supplier limit40, uniform priority; no verified operating inputs |

At50% budget21 ampoules are bought (52.5% scenario fulfillment); at70%,29 (72.5%);
at85%,35 (87.5%); at100%+,40 (100%). All capacity proxies exceed the40-unit target
and **do not bind**. Weighted and balanced results agree for this single product;
no multi-product allocation improvement is established. The synthetic panel
separately demonstrates binding shared capacity. HOSPITAL is a channel, not
verified delivery geography. Source quality/unit/model/publication gates remain.

T9.3 records discrete finite-interval gains per₱10,000; first/infeasible intervals
are null. These are not LP dual prices, causal effects or performance interpolated
at untested budgets. Figure joining lines guide the eye between sampled budgets.
No measured stockout, expiry, turnover or financial benefit is inferred.

## Reproduce and verify

From the root, use new output directories:

```powershell
python -X utf8 -m services.analytics_service.jobs.run_milp_frontier_and_hand_checks --input outputs/wp9_capacity_budget_frontier_20261030/synthetic-input.json --output outputs/new_capacity_hand_cases
python -X utf8 -m services.analytics_service.jobs.run_milp_frontier_and_hand_checks --unit-source-directory outputs/wp11_unit_planning_pilot_20261030/inherited --output outputs/new_unit_frontier
python -X utf8 outputs/wp9_capacity_budget_frontier_20261030/verify.py
python -X utf8 outputs/wp9_solver_parity_20261030/verify.py --execution outputs/wp9_capacity_budget_frontier_20261030/legacy-proofs-current
```

`--input` accepts synthetic fixtures only; retained-source mode checks exact
source/confirmation identities. JSON retains source/code/register/environment,
solver vectors/status and assumptions. CSV carries dataset/policy/scope/input
hash and Simulated/false-approval labels. Existing outputs are not overwritten.
No local artifact becomes a dashboard analytical fallback.

The independent verifier imports no solver/job calculation and checks675
conditions across42 cases: feasible domains, budget/capacity/minimum service,
objectives, greedy feasibility, interval gains, training source records,
median/monthly acquisition, p95, CSV/code identities. Five backend tests include
24 exhaustive stock/minimum/capacity cells; four Python tests cover model APIs,
temporal isolation, invalid inputs and gateway roundtrip/overwrite protection.
An initial test wrongly rejected integer text accepted by the existing numeric
parser; it was corrected to reject malformed text without changing that parser.
Figure layout was visually inspected. No native UI or fresh warehouse read/write.

Next engineering integrates adopted capacity inputs into UI/export and joint
dated-capacity scenarios (not implemented by this ordinary allocator); analyst/
source owner extends reviewed compatible-unit multi-product and verified
operating evidence. Full WP9, procurement and business acceptance remain open.
