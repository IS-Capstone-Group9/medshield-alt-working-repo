# BUPIRIGHT identity and billed-unit investigation

27 October 2026, Asia/Manila. Accountable Data Analyst; sequential QA and
documentation self-review. No separate human review or delegated worker.

## Decision and useful finding

**Adrian confirmed that the two exact recent labels are the same 4 mL product,
with quantity billed as one ampoule / box of one.** The dated
[user confirmation](user-confirmation.json) supports a scoped offline research
interpretation; global Gold/master approval flags remain unchanged. The earlier
`review.json` preserves the investigation before this confirmation.

`unit-candidate.json` links only these labels for HOSPITAL: 50 source records,
35 observed months and 1,526 signed recorded ampoules across the full selected
history. The recent research window has 18 contiguous observed months. Thirteen
records retain unreviewed-export status. No other historical pack/label or delivery
geography is confirmed by this answer.

| Exact recorded label, HOSPITAL only | Records | First date | Last date |
|---|---:|---|---|
| BUPIRIGHT 5MG/ML 0.5% IN 8% 4ML | 43 | 2023-07-22 | 2026-03-27 |
| BUPIRIGHT | 7 | 2026-04-21 | 2026-09-11 |

Their confirmed-scope research series has **18 consecutive months containing positive recorded
quantity observations, April 2025–September 2026**. The exact short label alone
has six. There are 35 observed positive-quantity months overall, with earlier
gaps retained. The initial presence sensitivity is now accompanied by a source-conserving
recorded-ampoule research candidate. Historical company/source completeness and
operational publication remain separate from the confirmed identity/billing basis.

Both labels have records at gross/acquisition per recorded count of PHP620/185
and PHP555/165.18. Matching prices support investigation but do not establish
product, pack or billing equivalence. The March/April transition is also a lead,
not proof. Source export status remains unchanged.

The existing company extraction PL2026-P2-T2-R7 lists BUPIRIGHT/BUPILON,
4 mL, ampoules, box of one, and CP/unit PHP647.50. The stored CP cell is
`6 47.50`; analysis uses the separate clean CP/unit cell and preserves both.
None of the 17 positive gross-eligible records under the exact BUPIRIGHT label
matches PHP647.50 per recorded count within PHP0.01. This cross-year comparison
neither validates nor disproves identity: recorded selling prices vary.
A one-unit box also cannot distinguish box billing from ampoule billing by price.
No new PDF/regulatory verification is claimed for the inherited extraction.

## Scope and reconciliation

Fresh bounded SELECTs from original Gold Delta 0, dataset
`e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`:

- 405 retained source records; 53 exact label/category/raw-area/year controls.
- Six discovery labels, 30 label/raw-area series, 203 monthly groups.
- Eligible recorded net PHP12,511,821.70 across the discovery population.
- Every medicine monthly count and eligible net reconciles to the hash-pinned
  earlier complete medicine capture; release identity checked before/after reads.

Discovery roots BUPIR/BUPIL/BUPIV are search criteria, **not identity rules**.
All returned categories are retained. BUPIRICAINE, BUPIRIGHT 1'S VIALS,
BUPIRIGHT 5MG/ML and BUPIRIGHT AMPULE remain distinct. A label saying VIALS
cannot be reconciled with the printed ampoule merely by a shared brand root.
Older price strata are retained and no five-pack conversion is inferred.
Repeated source records remain; uniqueness uses source identity, not content.

`source.json` retains query/source-row provenance and original quality status.
`review.json` contains all label/area summaries, eligible price-pair frequencies,
the unapproved pair, missing multipliers and explicit review question.
No raw business records are copied into project memory.

## Executed conditional retrospective baseline comparison

The protocol was written and hash-bound to the confirmed candidate **before**
calculating baselines. Four fixed methods use at least 12 prior contiguous months:
last value, three-month mean, six-month mean and twelve-month seasonal naive.
There is no hyperparameter search or method selection. Only the 18-month recent
window is used; earlier gaps are not filled. At each origin, predictions use
observations through that origin, with actual calendar leads one and three.

| Method | Lead 1 WAPE; 6 targets | Lead 3 WAPE; 4 targets |
|---|---:|---:|
| Last value | 52.00% | 53.85% |
| Three-month mean | 40.00% | 41.03% |
| Six-month mean | 37.33% | 32.05% |
| Seasonal naive, 12 months | 31.60% | 30.00% |

WAPE is 100 × sum absolute errors / sum absolute actual recorded ampoules, on
identical target months for each lead. MAE/RMSE are in ampoules; signed bias is
prediction minus actual. All 40 predictions and eight metric groups are retained
in `baseline-results.json`; no future predictions are generated.

Seasonal naive has the lowest observed WAPE here, but this tiny retrospective
comparison does not establish a seasonal effect or select an operational model.
Errors remain material. Historical source-revision availability was not
reconstructed, so this is conditional retrospective evidence, not an as-of replay
or an untouched final holdout. No source month is inferred complete solely from
presence. HOSPITAL is a channel, not a verified delivery territory; original
territorial SO3 and stockout-adjusted demand remain unfulfilled.

## Next action

Engineering can expose this source-bound, confirmed-unit **research comparison**
in the Forecast review flow through the controlled candidate/Gold contract.
Keep the channel scope, source quality, short evaluation and actual errors visible;
no future stock/reorder quantities or automatic model promotion. Further medicine
mappings and independent later observations should test whether these findings
persist. Reuse Adrian's confirmation rather than asking it again. Other old
labels/packs and delivery geography remain outside this confirmed scope.

## Assignment, plan and actual verification

Objective: determine whether apparent short history could be label fragmentation
and make a concrete source review possible. Scope: read-only extractor, offline
analysis/tests and this evidence packet; no runtime/schema/auth change.
Plan executed: source-bound discovery and detail capture → independent controls →
exact-label dates/prices/presentation comparison → presence-only sensitivity → user-confirmed scoped unit candidate → frozen
retrospective baseline comparison → focused tests and separate calculation → handoff.

Applied repository skills: `.skills/analytics-frameworks.md` for same-population
metrics, observation/hypothesis separation and forecast readiness;
`database-standards.md` for versioned lineage, uniqueness and conservation;
`business-analysis-frameworks.md` for a specific evidence question;
`coding-standards.md`, `testing-standards.md`, `technology-stack.md` and
`security-standards.md` for bounded reads, existing offline stack, failure checks
and secret-free evidence. Existing canonical memory, definitions, database,
security and testing contracts informed scope. Review mode is self-review with
a separate calculation, not independent human acceptance.

Acceptance checks passed:

1. Source identity, source/evidence byte hashes and all 53 independent controls.
2. All 203 monthly groups reconcile to the inherited source screen.
3. Fourteen tests: source/control/key/duplicate/approval mutations, signed/zero/null
   quantity, half-cent rounding, gap handling, scoped confirmation/multiplier,
   fractional-unit rejection and origin-local/no-selection baseline behavior.
4. Separate JavaScript BigInt/date-set reconstruction of 405 rows, all 30
   label/area summaries, control money, price histograms and presence tails;
   source-conserving confirmed monthly ampoules; 40 baseline predictions and eight
   MAE/RMSE/WAPE/bias groups (absolute numerical tolerance 1e-9).
5. Backend script TypeScript check and scoped whitespace/link review.

From root:

    .venv-predictive/Scripts/python.exe -m services.analytics_service.bupiright_lineage
    .venv-predictive/Scripts/python.exe -m unittest services.tests.test_bupiright_lineage -v
    .venv-predictive/Scripts/python.exe -m services.analytics_service.bupiright_unit_candidate
    .venv-predictive/Scripts/python.exe -m services.analytics_service.bupiright_baselines
    node outputs/bupiright_lineage_20261027/verify.mjs

From backend/:

    npm run typecheck:scripts

Fresh extractor: `node --import tsx scripts/extract-bupiright-lineage.ts` from
backend/. The capture uses exclusive writes; do not overwrite this dated evidence.
Numerical output/verification retain source and checked-code hashes.

No warehouse/source/master/runtime write, global alias merge, global unit approval,
learned-model fit, model publication or procurement decision. The two-label unit
interpretation is explicitly user-confirmed for the scoped research candidate. Existing dev services preserved. No UI
change/build/browser test or manuscript regeneration was needed or claimed.
Original objective scores and prior scoped acceptance remain unchanged.
