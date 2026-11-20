# Five synthetic solver proof cases

The newest current-code rerun is `outputs/wp9_dated_capacity_20261030/legacy-proofs-current`;
pass that directory to `--execution` for the dated-capacity gateway version.
Earlier versioned runs below remain historical and require their recorded code.

Later capacity work has a [fresh versioned re-execution](../wp9_capacity_budget_frontier_20261030/README.md).
Original `verified/` hashes/bytes remain historical. For the current-code run,
invoke this packet's `verify.py --execution outputs/wp9_capacity_budget_frontier_20261030/legacy-proofs-current`
from the root. The default historical check requires its original recorded code.

`verified/results.json` and T9.2 record actual gateway TypeScript execution,
SciPy MILP and PuLP/HiGHS model results against a separate exact Fraction
enumeration oracle: exact fill, binding budget/pack trap, supplier cap,
infeasible minimum and dated expiry rejection. All five agree on status,
unique-optimum pack vector and exact weighted objective. Dated Python models
use independently constructed feasible pack domains, preserving expiry constraints.

Run into a new empty directory:

```powershell
python -X utf8 -m services.analytics_service.jobs.run_solver_parity outputs/wp9_solver_parity_new
```

The local environment uses PuLP 3.3.0 and highspy 1.15.1. PuLP 4.2 changed its
variable API; the initial run failed before comparisons and the compatible 3.3.0
version was installed (within declared `pulp>=2.8.0`). SciPy and PuLP are separate
model APIs using HiGHS-family engines, not three unrelated optimization algorithms.
No dependency manifest, cloud service or production setting changed.

This verifies synthetic method parity. It is not a real company allocation,
budget-frontier study, LP dual-price result, purchasing authority or full WP9
acceptance. Source/code hashes and solver versions are in the result.
