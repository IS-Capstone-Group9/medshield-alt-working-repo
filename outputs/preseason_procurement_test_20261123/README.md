# Seasonal timing of infection-medicine sales — results (23 November 2026)

Rules: docstring of [run.py](run.py), SHA-256 `0ca823c7b8ce…`, committed in [PREREGISTRATION.md](PREREGISTRATION.md) (`6d49b80`)
before the single execution. 81 recorded months, 2020-01 to 2026-09. Results: [results.json](results.json). Decision 017 applies.
Run with `C:\Python313\python.exe` (the `.venv-predictive` interpreter lacks openpyxl); no rule or input changed.

## Result: both hypotheses FAILED. Infection-medicine sales show no reliable seasonal timing.

| | H1 pre-season (Apr–Jun) | H2 in-season (Jul–Oct) |
|---|---|---|
| Window vs rest of year (infection, total sales) | **1.16×** | **0.99×** |
| (a) p, Holm-corrected | 0.44 — fail | 0.54 — fail |
| (b) both halves higher (2020–22 / 2023–26) | yes (+0.03 / +0.24) — pass | no (−0.25 / +0.16) — fail |
| (c) beats chronic control, Holm-corrected p | 0.066 — fail (raw 0.033) | 0.69 — fail |
| Verdict | **FAIL** | **FAIL** |

**Secondary (14 tests, Holm):** none supported. Smallest raw p: antivirals higher in Jul–Oct (3.7×, p 0.029, Holm 0.40)
and respiratory higher in Apr–Jun (2.0×, p 0.036, Holm 0.47). Antibiotics, the largest line (₱73.4M): 1.24× in Apr–Jun
(Holm 1.00), 0.90× in Jul–Oct. Fever/pain: 0.78× Apr–Jun, 1.02× Jul–Oct.

**Descriptive (not tests):** infection sales leading disease by 1–3 months, ρ between −0.21 and +0.23; no pattern.

## What this means (plain language)
- MedShield's infection medicines do **not** sell more during the July–October disease peak (H2). The retail rainy-season
  pattern does not show up in MedShield's sales.
- There is a **weak lean toward April–June** (about 16% higher, both halves positive, and chronic medicines go the other
  way), but it is not strong enough to rule out chance after correction. It is a lead worth watching as more years arrive,
  not a finding, and it must not be described as "buyers stock up before the season".
- Together with earlier results (0 of 64 disease–category pairs; Quezon test failed; no category seasonality), the evidence
  consistently points to budget and tender cycles, not disease seasons, as what sets MedShield's sales timing.
- Planning use is unchanged: the July–November risk calendar and rain early warning stay as preparedness tools with a
  planner-chosen buffer. Authorizes no purchase.

## Limits
Seven years of data (a few seasons per window); category mapping is an AI-inferred candidate (top 200 families, H/M);
H2 was added after the exploratory rainy-vs-dry charts were seen (disclosed in the pre-registration).
