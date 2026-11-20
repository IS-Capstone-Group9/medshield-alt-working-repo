# Original-source ABC research evaluation

27 October 2026, Asia/Manila. Accountable Data Analyst; sequential implementation,
verification and documentation self-review. Applied analytics/database guidance
for source, target, cohort and metric semantics, coding/testing/stack guidance for
the offline runner, and documentation guidance for canonical/paper traceability.

**Prior-year ABC persistence wins the frozen validation comparison. Neither
XGBoost challenger qualifies.** This is a negative model-selection finding,
not evidence that XGBoost can never work or that the baseline is operationally
adequate. The current dashboard's observed ABC is unchanged.

## Executed design

The [frozen protocol](../original_abc_protocol_20261027/README.md) binds original
itemized Gold Delta 0 and the saved [source extract](../original_so2_20261027/README.md).
This run used those saved research aggregates, without new warehouse execution.
Contracts are excluded. Exact recorded-label groups remain disjoint across
train/validation/test. Six prior-year inputs feed training-only median imputation
and six explicit missingness indicators; no label name/key, target-year revenue,
target-year ABC or category enters the model matrix.

[Registration](registration.json) was saved before fitting. It pins the runner,
protocol, Python/package versions, explicit and library-resolved XGBoost settings,
preprocessing, metric definitions and evaluation policy. It passed the current
source/protocol/implementation identity checks. Two XGBoost models were fitted
on the 2,314 eligible 2021–2023 train-partition examples. Selection used only 83
validation-partition 2024 labels. [The choice](selection.json) was saved before
scoring 2025 and the separate January–September 2026 extension. No search or
test-driven retuning followed the results.

The baseline is each label's prior-year full-portfolio ABC, falling back to the
training-only majority C class if no supported prior ABC exists. Evaluation
baseline majority uses the train partition through 2024, also C. Neither
challenger qualified, so no refit occurred and no unselected challenger was scored
on the later test windows. Saved development models are audit artifacts only.

## Validation choice

| Model | Macro-F1 | A recall | Selected |
|---|---:|---:|---|
| Training majority | 0.2310 | 0.0000 | No |
| Prior-year ABC persistence | 0.5367 | 0.5455 | Yes |
| XGBoost depth 2 | 0.4321 | 0.3636 | No |
| XGBoost depth 3 | 0.4347 | 0.3636 | No |

A challenger needed at least 0.02 absolute macro-F1 improvement over the best
baseline and no reduction in A recall. Both challengers performed worse on both
criteria. No baseline prediction is presented as an observed future ABC fact.

## Retrospective evaluation

| Window / model | Labels | Macro-F1 | Balanced accuracy | Accuracy | A recall | B recall |
|---|---:|---:|---:|---:|---:|---:|
| Full-year 2025 / majority | 140 | 0.2481 | 0.3333 | 0.5929 | 0.0000 | 0.0000 |
| Full-year 2025 / persistence | 140 | 0.4379 | 0.4591 | 0.6071 | 0.4211 | 0.0526 |
| January–September 2026 / majority | 210 | 0.2667 | 0.3333 | 0.6667 | 0.0000 | 0.0000 |
| January–September 2026 / persistence | 210 | 0.3664 | 0.3869 | 0.6762 | 0.1600 | 0.0222 |

Persistence found 8 of 19 A labels in 2025 and 4 of 25 in the extension. It found
only 2 of 38 B labels and 1 of 45 respectively. Overall accuracy would hide this
weak minority-class performance; the baseline does not justify automatic buying,
stopping purchases or prioritizing unverified medicine units.

## Coverage and exclusions

Of the 140 test labels in 2025, 97 have no prior-year observations; 190 of 210
extension labels have no prior-year observations. Both baselines predict C for
these missing-history labels. Their A and B recall is zero in both windows.
The model has no product-specific evidence with which to distinguish those labels;
missing history is not zero demand. Results for 1–6 and more-than-6 prior observed
months are separate in [results](results.json), with small cohort sizes disclosed.
Prior ineligible-only cohorts are empty in these windows and their metrics are null.

Three-class fitting excludes 107 Unclassified development-training rows; 2 more
Unclassified rows are excluded from the 2025 test. Validation/refit/extension have
no Unclassified exclusions. Every retained protocol row and exclusion remains
traceable; no raw transaction, alias merge or stock interpretation is invented.

Per-class precision is null if no label was predicted; recall is null with no
actual support. F1 is null only when its confusion-count denominator is zero.
Macro-F1 averages defined class F1 values; balanced accuracy averages recalls
with actual support. Defined-class coverage, supports and confusion matrices are
reported for all 40 model/stage/cohort groups, including empty cohorts. The full
validation and evaluation groups each support all three classes.

## Verification and limitations

Seventeen targeted tests pass across protocol and runner. They cover source and
registration mutation, forbidden dates/inputs, group isolation, training-only
imputation, hand confusion metrics, selection gain/recall/ties, missing histories,
and refusing accidental refits. [Separate verification](verification.json) checks
1,032 prediction cases and all 40 score groups, reconstructs metrics with exact
fractions, reloads both saved models and checks 498 raw probability values without
refitting. Artifact and source/protocol/runner/environment identities agree.
No independent human reviewer participated; these are separate calculations by
the implementer. Raw probabilities are not calibrated confidence.

Outcomes and source rankings were inspected before the design: this is not an
untouched or blind final test. Exact labels are not verified SKU families and
aliases may cross partitions. Retrospectively observed portfolio membership
does not establish the catalog known at a historical cutoff; restored source
dates do not prove publication availability. Original/unreviewed export provenance,
unapproved units/geography, reporting completeness and stock availability remain
independent limits. This is not verified cold-start medicine prediction, accepted
financial/model publication, all-catalog future-SKU ABC or full SO2 completion.

## Reproduction and next owner

From repository root, inspect an existing run without fitting:

```powershell
.venv-predictive/Scripts/python.exe -m unittest services.tests.test_abc_evaluation services.tests.test_abc_protocol -v
.venv-predictive/Scripts/python.exe outputs/original_abc_evaluation_20261027/verify.py
```

The actual preparation/execution commands were:

```powershell
.venv-predictive/Scripts/python.exe -m services.analytics_service.abc_evaluation --protocol outputs/original_abc_protocol_20261027/protocol.json --source outputs/original_so2_20261027/source.json --output outputs/original_abc_evaluation_20261027 --mode register
.venv-predictive/Scripts/python.exe -m services.analytics_service.abc_evaluation --protocol outputs/original_abc_protocol_20261027/protocol.json --source outputs/original_so2_20261027/source.json --output outputs/original_abc_evaluation_20261027 --mode execute
```

Existing results refuse refitting. A different experiment needs a new registration
and output directory; do not tune these retrospective outcomes into a claimed
final win. No package installation, warehouse/source/runtime change or operational
pointer/approval update occurred. Working Chapters 4–5 record this bounded result;
formatted DOCX/PDF was not regenerated.

Next engineering owner can connect this evaluated packet as a source-checked SO2
research comparison, retaining observed deterministic ABC as the primary ranking.
Source/catalog owners need identity and historical catalog/coverage evidence
before stronger cold-start claims. Further hyperparameter search on these same
outcomes is not the next priority. Business/academic acceptance and original
objective scores remain separate.
