# Joint dated purchase capacity — 30 October 2026

The authenticated dated fixed-plan review and bounded quantity selector now
support optional snapshot `purchase_capacity_units` and `capacity_unit_label`.
All products must declare the same trimmed unit label. Capacity is an explicit
nonnegative numeric integer; zero is real, missing is uncapped, and null/string/
Boolean/fractional inputs reject. It counts full proposed pack units across all
products, not on-hand stock, released receipts, fulfilled units or physical space.
No unit conversion, observed storage capacity or procurement approval is inferred.

Fixed review reports a shared-capacity conflict when a candidate exceeds the cap.
Its `purchase_capacity` shows entered/used/remaining units; a rejected fixed plan
can have negative remaining capacity. Existing budget, supplier, reserve, complete
daily timeline, aggregate service minimum and FEFO expiry limits remain mandatory.

Selection filters individual options and every search branch by shared capacity.
Minimum feasible purchase quantities that cannot jointly fit prove infeasible.
Its incumbent and bound remain honest under the server node limit. Capacity is
included in final full-plan readback; no selected infeasible plan is returned.
Dominance pruning now requires no greater unit use as well as cost. The primary
objective remains entered-weighted fulfillment; secondary minimum spend is proved
only when search completes. The optimistic bound may relax capacity; that is an
enclosing upper bound rather than a claim that relaxed quantities are feasible.

## Evidence

`cases.json` and T9.4 retain **144 synthetic combinations**: six capacities, four
budgets, on-time/late/early-expiry arrivals and zero/50% minimum coverage. The
production selector agrees with independent enumeration on feasibility, primary
objective and secondary spend. `verify.py` uses Fraction arithmetic and separately
reconstructs daily consumption/expiry/end stock, checking **2,264 conditions**.
Five focused tests also exercise fixed review, explicit zero, legacy omission,
matching labels, minimum infeasibility, immutable input and a zero-node feasible
incumbent. Existing dated tests pass in the retained20-test focused run.

Five earlier ordinary/dated TypeScript/SciPy/PuLP proofs were freshly rerun under
current code in `legacy-proofs-current/` with exact45-check enumeration parity.
Old executions stay intact with their old hashes; integration selects this newest
versioned run. The new144-case capacity study is TypeScript versus independent
enumeration, **not** a new three-solver capacity/expiry parity claim.

```powershell
# From backend; a new output directory preserves prior evidence
$env:DATED_CAPACITY_EVIDENCE_DIRECTORY='../outputs/new_dated_capacity_capture'
node --import tsx --test tests/datedCapacity.test.ts

# From root; verify retained identities/arithmetic
python -X utf8 outputs/wp9_dated_capacity_20261030/verify.py
python -X utf8 outputs/wp9_solver_parity_20261030/verify.py --execution outputs/wp9_dated_capacity_20261030/legacy-proofs-current
```

`manifest.json` binds runtime/input/test/table identities. Existing capture paths
refuse overwrite. API is opt-in: the ordinary planning cap is never copied into
an imported dated snapshot. The existing JSON snapshot transport can carry these
fields, but dedicated template/help/result validation and compiled UI parity for
dated capacity remain next work. No new frontend native-review claim is made.

Browser binding to the user's open localhost tab again returned disabled access
in Work settings, so native verification could not proceed. Local services are
left running as authorized; no Next build, source/auth/model/warehouse write,
new dependency, actual operating finding or human acceptance occurred.
Next engineering integrates dated-capacity template/help/result safeguards and
tests; QA reviews native UI when control access is available. Reviewed operating
inputs and full WP9/original objectives remain open.
