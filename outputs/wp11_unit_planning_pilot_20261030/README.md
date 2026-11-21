# BUPIRIGHT unit planning pilot — bounded actual-sales simulation

30 October 2026 · **Partial WP11 evidence; no operational approval**.

This executes the supported scoped cohort rather than inventing an 84-month
territorial history. Three retained artifacts under `inherited/` are exact-byte
copies from the preserved 27 October lineage packet. The source hash is
`17a9a717bcee77359ddcd1a43f223cfc9aeb5ddc76c02f3c62625ea1e4a7b98a`;
the direct user confirmation permits the two exact BUPIRIGHT 4 mL labels as one
ampoule/box-of-one **in HOSPITAL only** for offline research. It is not independent
invoice verification or a global unit/master/forecast approval. HOSPITAL is a
channel, not a verified delivery territory.

Observed quantities: April 2025–March 2026 training, 461 recorded ampoules;
April–September 2026 evaluation, 250 recorded ampoules. Repeated source rows are
preserved and monthly sums reconcile to the retained Gold source. Source records
describe fulfilled sales, not unconstrained market demand. Median eligible
training acquisition value per billed ampoule is **Derived ₱165.18**; no later
price enters initialization and no verified current supplier quote is inferred.

`execution/registration.json` was written before the completed simulation. It
binds the source/confirmation/register/code, seed 20261030, windows and sensitivity
grid. Initial stock, expiry, lead time, ordering/holding costs, service target,
Poisson daily dispersion and Dirichlet-multinomial daily allocation are explicit
assumptions. A7 sets opening stock to the ceiling of one training-mean month.
There is **no six-month inventory burn-in** in this short evaluated pilot;
initialization effects remain a limitation. The training year is not simulated
inventory burn-in and the evaluation is not an untouched prospective test.

| Policy | Exact meaning | Base mean simulated fill | Base annualized simulated turnover |
|---|---|---:|---:|
| P0 | Previous observed 30-day demand order, FIFO | 94.35% | 9.70 |
| P1 | Fixed training-year EOQ/ROP, FEFO | 97.28% | 4.82 |
| P2 | Origin-known mean-six research forecast, shelf-capped EOQ/ROP, FEFO | 97.61% | 4.73 |

P2 is **not** an accepted WP4 unit champion and has **no DII uplift**. It remains
an explicit research alternative. All three policies share identical sampled
demand and potential lead-time draws per replicate. The study runs 1,000
replicates per policy across 3 shelf lives (180/365/730 days) × 3 mean leads
(7/14/30 days): **27,000 policy runs**. Base inputs use 365-day shelf life and
14-day lead. Quantiles are simulated outcome distributions, not confidence
intervals for actual company performance.

Every sensitivity cell reports zero simulated expiry. Given six evaluated months
and long assumed shelf lives, this is not evidence of avoided real losses,
actual ≤5% company wastage or completing O4.03. Higher fill coincides with higher
inventory/lower turnover; no policy is declared universally better.
Stock and orders still present at the end of September are not observed to
expiry; their later wastage is outside this window. Zero recorded simulated
expiry cannot be generalized to the terminal stock or outstanding pipeline.
Total actual procurement cost/savings, historical stockouts and measured turnover
remain unavailable.

Artifacts: T11.0 exact recorded split; T11.1 base simulation distributions; T11.2
shelf/lead sweep; F11.1 sample trajectories; F11.2 zero-expiry distribution;
F11.3 sensitivity heatmap; `run-metrics.json` all run aggregates; `sample-ledgers.json`
replicate-zero lot/day ledgers. Lot/day/run conservation is enforced by the engine
in every execution. The separate verifier checks all stored metric/summary
arithmetic, source/month/policy invariants and exact sample ledger conservation.

```powershell
python -X utf8 outputs/wp11_unit_planning_pilot_20261030/verify.py
```

Regenerate into new output directories with
`python -m services.analytics_service.jobs.run_unit_planning_pilot --help`.
The first execution stopped on a metadata keyword collision; its registration
under `study/` is retained as an incomplete attempt. The collision was corrected,
a complete isolated roundtrip test passed, and `execution/` is the final run.
No failed attempt is counted as evidence of a completed study.

Review: self-review plus independently implemented source/metric arithmetic;
figures visually inspected. No dashboard, warehouse, auth, model pointer or
procurement state changed. Next analyst/source/model owners establish eligible
longer/territorial unit history, approved policy/external inputs and prospective
evidence; the adviser owns any proposed evaluation-scope amendment.
