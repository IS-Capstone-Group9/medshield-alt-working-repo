# WP10 offline AHP/MCDA execution — 30 October 2026

**Synthetic method execution; no verified company ranking or clinical result.**
The implemented job normalizes explicit same-population criteria, validates a
three-criterion reciprocal AHP matrix, rejects CR ≥0.10, and executes six
one-at-a-time ±20% weight probes plus a separately labeled 25-point two-axis grid.
It never fills missing disease linkage with zero or selects business weights.

The 15-item synthetic fixture has eigenvector weights 4/7, 2/7 and 1/7; CR is
numerically zero. Across all 31 probes, minimum Spearman rho is **0.9607143** and
minimum Top-10 overlap is **90%**. The figure shows the six one-at-a-time probes;
T10.3 retains the full grid. Passing the specified rho≥.85 gate for this fixture
does not establish actual company rank stability or close WP10 acceptance.

## Criterion contract

- C1: log positive eligible recorded net over twelve closed calendar months,
  min-max normalized to 0–100 over the common comparable product population.
- C2: recorded matched-month net-sales YoY growth, winsorized at the population's
  linearly interpolated fifth/95th percentiles, then min-max normalized. This is
  financial growth, not observed unconstrained physical demand. Every product
  uses the same explicit month numbers and consecutive comparison years.
- C3: reviewed linked DII / explicit positive `dii_scale_ceiling`, clipped at
  100. The ceiling is an input judgment, not a clinical standard. Only explicitly
  reviewed **nonlinked** items can receive zero without DII. Pending/missing
  linkage or linked missing DII rejects instead of fabricating a score.

Nonpositive log-revenue or growth denominators are reported as excluded with
their original signed values. Constant observed criteria explicitly score zero
with a constant-range flag; constant ranking correlations remain null and fail
the stability gate. Ties use average score ranks; product-key ordering resolves
display/Top-10 ties. Weights stay explicit scenario judgments.

## Reproduce

Run from the repository root into new output directories:

```powershell
python -X utf8 -m services.analytics_service.jobs.run_ahp_mcda_sensitivity --input outputs/wp10_ahp_mcda_sensitivity_20261030/synthetic-input.json --output outputs/new_wp10_fixture
python -X utf8 -m services.analytics_service.jobs.run_ahp_mcda_sensitivity --readiness-source outputs/original_so2_20261027/source.json --output outputs/new_wp10_readiness
python -X utf8 outputs/wp10_ahp_mcda_sensitivity_20261030/verify.py
```

`synthetic-input.json` is a complete schema example; its values and disease-link
states are fabricated solely to test the method. Never relabel that dataset as
company evidence. The reviewed-candidate input mode requires explicit true
criteria/linkage/join/availability declarations and hash-verified source bindings
with distinct `criteria`, `disease_mapping`, `external_availability` and `review`
roles. Each binding contains `path` (relative to input), `sha256` and `role`.
These are caller-supplied declarations and retained evidence references, not new
approval decisions issued by the job. All output approvals remain false.

The job rejects existing output directories and retains input/job/shared-method
hashes. `first-fixture/`, `first-readiness/`, `second-fixture/` and `second-readiness/`
retain intermediate executions before final source-binding/CSV provenance
metadata was added; only `fixture/` and
`real-readiness/` are the reported final executions.

## Actual-source readiness and limits

`real-readiness/results.json` assesses exactly the existing original-itemized
Gold financial capture: **5,693 recorded labels**, exact retained source hash,
Delta 0 and candidate policy. It does not query the warehouse or assert that
all future review contracts are absent. That capture does not bind the reviewed
therapeutic/territory DII and availability contract, closed-window/common-month
criterion population or explicit AHP judgments/review required here. Company
`rankings`, `weights`, `disease_score` remain null; no stability is measured.

The independent verifier uses pure-Python percentile interpolation, power
iteration, average ranks and Pearson-on-ranks rather than importing job/Numpy/
SciPy calculation functions. Its 177 checks reconcile normalized scores, AHP,
all probe weights/rho/Top-10 overlaps, CSV counts, code/source identity and the
actual-source unavailable state. Five tests cover normalization, signed/constant
cases, missing linkage, inconsistent matrices, temporal/month population errors,
duplicate IDs, nonfinite inputs, evidence hashes and overwrite protection. Figure
layout was visually inspected after correcting criterion labels to C1–C3.

Browser inventory reported local browser use disabled in Work settings. No
native signed-in UI review, server startup, warehouse write, model activation,
procurement authorization or client/adviser acceptance occurred.

Next analyst/source owner binds reviewed criteria/clinical/availability evidence
and explicit judgments, executes the real candidate and reports its actual
stability (including failures), then obtains the applicable business review.
