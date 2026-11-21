# Unit forecast error scale translation — partial WP4

This reports all four methods in the existing frozen BUPIRIGHT HOSPITAL unit
baseline protocol at calendar leads 1/3. No model is selected, refitted or
activated. The retained source/user-confirmed presentation scope is the same
as the [bounded planning pilot](../wp11_unit_planning_pilot_20261030/README.md).

T4.3 translates each MAE in ampoules into equivalent days at the fixed initial
training-year mean rate and acquisition value at the Derived training-only median
₱165.18/ampoule. Mean monthly reference = 461/12 ampoules; daily reference =
monthly mean/30.44. Using a single origin-known reference population keeps all
lead/method translations comparable without using future values to set cost or
daily demand. All eight rows retain dataset, policy, unit scope and provenance.

These are error scale translations, **not** actual stockout days, procurement
costs, avoided losses, inventory deficits or accepted operational error limits.
Only six lead-one/four lead-three targets exist; no lead-six unit evaluation,
untouched holdout or verified territory is supplied. The HOSPITAL channel remains
non-geographic. Original publication and acceptance gates remain unchanged.

Run `python -X utf8 outputs/wp4_unit_error_consequences_20261030/verify.py` from
the repository root for independent baseline/error/translation and CSV checks.
Next analyst/model owner obtains sufficient eligible unit/territory history and
the applicable acceptance policy before operational interpretation.
