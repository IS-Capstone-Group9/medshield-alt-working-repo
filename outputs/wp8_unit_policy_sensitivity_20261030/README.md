# Bounded unit EOQ/ROP sensitivity — partial WP8

30 October 2026. This study uses the same retained source/confirmation and
training-only unit/cost derivation as the [unit planning pilot](../wp11_unit_planning_pilot_20261030/README.md).
The 12-month training cohort records 461 ampoules; median eligible acquisition
value per billed ampoule is Derived ₱165.18. No future evaluation observations
enter these two inputs. All operating costs, lead times and service/dispersion
parameters remain Assumed.

The A1–A5 Cartesian sweep executes **2,500** explicit scenarios, retaining real
source identity and assumption IDs in every output row. Base scenario EOQ is
183 ampoules and ROP 28 ampoules, with modeled annual ordering-plus-cycle-holding
cost ₱7,557.18. These are conditional formula outputs, not recommended purchase
quantities or measured company expenses/savings. Shelf-life guard is reported
separately from the unconstrained formula optimum.

F8.1 shows one-at-a-time EOQ/ROP ranges; F8.2 shows modeled cost over lead and
holding assumptions. The cost is flat across lead because this cost formula
excludes shortage, safety-stock carrying and lead-time costs. That flatness must
not be interpreted as lead time having no real operating consequence.

The retained capture lacks DR identifiers/verified purchase orders for historical
procurement-frequency comparison. `T8.2` records unavailability; source row count
is never substituted for purchase-order frequency. No source-recorded supplier
ordering/holding costs or physical lot expiry facts are supplied.

```powershell
python -X utf8 outputs/wp8_unit_policy_sensitivity_20261030/verify.py
```

The independent verifier checks pack cost minimization, safety stock, ROP,
shelf feasibility and CSV parity over every scenario. Review is self-review plus
separate arithmetic; both figures were visually inspected. Full WP8 acceptance,
the longer multi-product study, verified operating costs and UI/publication remain
open. Analyst/source owner supplies those inputs; adviser/client retain acceptance.
