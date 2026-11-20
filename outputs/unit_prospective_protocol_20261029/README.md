# Prospective recorded-unit evaluation design — 29 October 2026

The next evaluation is locally registered before its planned future issue window.
This package freezes a design and blank case calendar. **No forecast has been
issued, no new actuals accessed, and no prospective accuracy measured.** It is
not operational approval or an independently timestamped external registration.

Accountable Data Analyst, with sequential documentation/QA self-review. Applied
repository analytics, business-analysis, database, coding, testing, technology
and documentation skills. No delegated or independent human review.

## Decision and scope

Question: how do four simple baselines compare on later recorded fulfilled
ampoules for the already confirmed BUPIRIGHT 4 mL / HOSPITAL channel scope?
This measures recorded fulfilment, not unconstrained demand, verified territory
sales, disease urgency or procurement benefit. Contracts remain excluded.

The [registered protocol](protocol.json) fixes Last value, three-month mean,
six-month mean and seasonal naive (target month minus 12), equal absolute-error
weighting, MAE/RMSE/WAPE/bias, paired comparisons against both Last value and
seasonal naive, missingness/revision policies and source/as-of controls.
There is no automatic winner or operating threshold. Client-owned maximum
MAE in ampoules and WAPE remain unset: unset limits cannot pass business acceptance.
No numeric business limit is invented from the previously inspected errors.

## Calendar and source timing

| Planned issue month | Required history through | Lead from issue month | Target | Lead from source end |
|---|---|---:|---|---:|
| November 2026 | October 2026 | 1 | December 2026 | 2 |
| November 2026 | October 2026 | 3 | February 2027 | 4 |
| October 2027 | September 2027 | 1 | November 2027 | 2 |
| October 2027 | September 2027 | 3 | January 2028 | 4 |

The plan fixes 12 monthly issues, November 2026–October 2027, with two leads
and all four methods: [96 planned rows](planned-cases.csv), **all unissued**.
Twelve paired observed targets per lead are required for the complete annual
research report. Missing issues/actuals remain visible and make that report
incomplete; do not extend or replace cases after inspecting performance.
Interim results can be described without tuning or selecting a winner.
Overlapping cases do not support independent-observation significance claims.

Issue time must fall within the named issue month and strictly before its next
month starts in Asia/Manila. Inputs stop at the preceding month. For example,
a November issue uses October history and predicts December and February. The
one-month reporting gap makes these source-relative leads 2/4; do not label them
as the earlier retrospective artifact's source-relative leads 1/3 or compare
their accuracy as if the designs were identical. Record actual extraction and
issue timestamps; never backdate an issue. A missed deadline stays unissued.

The retained source evidence currently ends **September 2026**. October history
has not been supplied or accepted by this registration. An absent month is not
zero. Each future issue requires a fresh, controlled Gold snapshot with the
same confirmed scope/units, monthly eligibility and pinned lineage, at least
12 contiguous observed months, source quality flags and reconciliation of
controlled successor versions. Existing historical unit confirmation is reused.
It does not establish future reporting completeness or global SKU approval.

## As-of and scoring contract

Before accessing target actuals, retain an append-only issue artifact containing
the protocol hash, actual issuance timestamp, source table/version/receipt,
training-value hash, code/runtime, calendar distances and all four predictions.
All four methods share the same input calendar and target at each lead. A
missing method invalidates that issue/lead cohort for every method. No imputation,
integer prediction rounding, clipping, deduplication, full-series STL or future
features. The protocol lists the exact ledger fields and baseline recipes.

Later actuals use the same controlled Gold scope after target-month close.
Pin the first eligible actual snapshot and never rewrite it: revisions receive
a separately hashed restatement. Missing actuals remain unscored with a reason.
WAPE uses sum of absolute actuals; zero denominators return unavailable. Signed
error is prediction minus actual. Compute at full precision and display two
decimals. Report each lead separately with paired counts, missing/unissued
cases, direction and largest misses. Local timestamps do not prove what humans
have previously seen; an untouched-outcome claim needs attributable evidence.

## Verification and next executable step

[Registration](registration.json) pins protocol, schedule and registration-code
SHA256 hashes. The registrar refuses existing output files. It has no source
connection, forecasting, scoring, runtime publication or scheduling function.
[Verification](verification.json) checks the sealed hashes, scope, all calendar
distances, boundary dates, four-method cohorts, blank values and false approvals.
Run the check with the existing Python runtime:

```powershell
python -X utf8 outputs/unit_prospective_protocol_20261029/verify.py
```

**Next engineering action:** implement a separate offline issue writer and
validator against this frozen contract, with synthetic tests for stale/missing
history, wrong lead, late issue, partial-method cohort, source failure and
overwrite rejection. Do not connect it to serving. Then the analyst/model owner
can issue the first research cohort during November, if controlled October
history is available and verified before the deadline. No background monitor
or automation has been created; this requires a future explicit execution.

Business/model owners must separately record intended use, both error limits
and the applicable data/model release decisions. Stock, supplier, lead-time and
expiry evidence remains necessary for operational replenishment. The annual
prospective study is not a reason to delay completion of the supported system,
honest manuscript limitations or the existing client acceptance walkthrough.
Original SO3 remains 2/8 (25%); this package is a design, not a new result.
