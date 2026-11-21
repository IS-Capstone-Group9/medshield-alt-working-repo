# ABC priority-model evidence — 2 November 2026

The new fixed transition learner **does not improve class predictions over prior-year ABC persistence** in any of the three declared windows. Its new validation comparison gate fails. The existing frozen selection, dashboard binding, source and all publication/operational gates remain unchanged. This is stronger evidence about an accuracy limit, not a successful accuracy-improvement claim.

## What a client can conclude

ABC here measures **recorded product-label financial contribution** using positive eligible itemized sales and the existing crossing-inclusive 80%/95% rule. It helps commercial review; it does not establish physical medicine demand, verified SKU identities, stock urgency or an order quantity. Contract-only summaries are excluded. Existing descriptive ABC is a calculation about a selected historical period. Predicting next-period ABC is a different, uncertain task.

| Window | Method | Labels | Correct classes | Macro-F1 | A labels detected |
|---|---|---:|---:|---:|---:|
| 2024 validation | Persistence / new transition learner | 83 | 60.24% | 0.5367 | 6/11 = 54.55% |
| 2025 | Majority | 140 | 59.29% | 0.2481 | 0/19 = 0% |
| 2025 | Persistence / new transition learner | 140 | 60.71% | 0.4379 | 8/19 = 42.11% |
| 2025 | Existing XGBoost depth2 | 140 | 63.57% | 0.4496 | 6/19 = 31.58% |
| 2025 | Existing XGBoost depth3 | 140 | 62.86% | 0.4348 | 6/19 = 31.58% |
| January–September2026 | Majority | 210 | 66.67% | 0.2667 | 0/25 = 0% |
| January–September2026 | Persistence / new learner / existing XGBoost recipes | 210 | 67.62% | 0.3664 | 4/25 = 16% |

“67.62% correct” therefore does not mean reliable detection of valuable A labels: **21 of25 actual A labels are missed** in that partial2026 cohort. Macro-F1 gives each defined class equal weight, so a large C majority cannot conceal weak A/B performance. The separate [CSV](model-comparison.csv) includes every method/window, raw accuracy, macro-F1, balanced accuracy, A support, recall and precision. Full [results](results.json) preserve all75 method/window/history-cohort summaries and confusion matrices; unsupported rates remain null.

The no-prior-observation cohort is97/140 labels in2025 and190/210 in partial2026. Persistence and the new method classify those labels as C; they detect0/6 and0/20 actual A labels respectively. This is a limitation of the exact-label historical information available to this experiment. It does not prove those were genuinely new products: spelling/alias changes, catalog identity and target-observed cohort membership remain unresolved. Do not collapse missing history into zero sales or describe this as verified catalog cold-start performance.

The A-recall Wilson95% intervals for persistence/new learner are23.14–63.72% in2025 and6.40–34.65% in partial2026. These are conditional observed-case proportion summaries. Yearly ABC ranks depend on the common portfolio, labels can be related and outcomes were already inspected; these intervals do not establish future/generalization confidence. The paired2000-resample intervals for the new learner minus persistence are[0,0] because their class predictions are identical, not because future error is known without uncertainty.

## Fixed experiment and boundaries

[Registration](registration.json) and [SHA256](registration.sha256) were written before fitting. One method was declared: Jeffreys0.5-smoothed prior-ABC transition counts; prior-ABC/history cells shrink toward their parent with fixed strength10. Decisions multiply smoothed probabilities by inverse-square-root **training-only** class frequency. There is no grid, threshold tuning, outcome-driven alternate method or post-failure retry. Probabilities are uncalibrated; weighted decision scores are not probabilities.

The original exact-label hash partitions and eligible cases are retained. Development training uses train-label targets2021–2023; validation uses separate validation labels in2024. A separate fixed refit uses train-label targets2021–2024 for test-label2025 and the separate partial2026 extension. Predictor features come only from each prior year. The new comparison gate requires2024 macro-F1 improvement of at least0.02 over the best majority/persistence baseline with no lower A recall. It fails because predictions equal persistence. This gate never modifies the original `prior_abc` selection or automatically promotes a model. Retained XGBoost cases are inherited saved-fit comparators; this experiment trains only two new transition count models.

This is inspected retrospective evidence, not a blind final test or a prospective forecast. No new source ingestion, warehouse call/write, runtime/UI publication, physical-unit approval, prescription, procurement action, operational benefit or academic acceptance is claimed. New predictions contain hashed label identifiers, not raw business records.

## Verification actually performed

- First focused execution:27 tests pass in14.587s, covering the10 new tests plus original protocol/evaluation tests.
- [Retained full focused log](tests.log): **31 tests pass in17.307s**, comprising10 new tests plus original protocol/evaluation/comparator tests. Tests cover hand-computed smoothing/weights, future target mutation, training cutoff/partition/duplicate rejection, missing history, issue-time features, later-score selection denial, Wilson boundaries, paired bootstrap identities and exclusive output preservation.
- [Independent verifier](verify_independent.py), with no application metric/model imports: **30,764 checks pass** over2,165 combined cases,433 new transition cases,75 score rows and both independently reconstructed training count tables. Fraction arithmetic reconciles class posteriors, weighted predictions, confusion/per-class/aggregate metrics, Wilson intervals, exact inherited comparators, source/code hashes and CSV values. Metric tolerance is1e-12. [Receipt](independent-verification.json) binds result/verifier hashes and Manila execution time.
- The independent verifier's first attempt failed on its own missing-prior-class container check. The [failed-attempt record](verification-attempt-1.json) is retained; its tuple correction changed neither the model code nor results. The corrected verifier passes.
- The runner refuses altered registration/source/code and any existing or partial execution. Retries must verify saved results or register a distinct directory; they cannot silently replace this failed-improvement result.

Commands from the repository root:

```powershell
python -X utf8 -m services.analytics_service.jobs.run_abc_accuracy_evidence --mode register --output outputs/client_model_evidence_20261102/abc
python -X utf8 -m services.analytics_service.jobs.run_abc_accuracy_evidence --mode execute --output outputs/client_model_evidence_20261102/abc
python -X utf8 -m unittest services.tests.test_abc_accuracy_evidence services.tests.test_abc_protocol services.tests.test_abc_evaluation services.tests.test_abc_comparator_extension -v
python -X utf8 outputs/client_model_evidence_20261102/abc/verify_independent.py
```

Registration/execution commands above describe the completed run; repeating them against the completed directory intentionally rejects overwrite. Tests and the independent verifier are safe rechecks of retained evidence. No build/browser/live integration was run for this offline-only module.

Applied skills: Data Analyst analytics-frameworks for same-population baseline comparisons, temporal leakage guards and negative findings; database-standards for source/grain/identity; business-analysis-frameworks for the client's commercial decision and readable metric meaning; coding/testing/technology-stack for bounded offline implementation, exclusive artifacts and focused risk checks; security-standards for no secrets/raw-record copies or runtime fallback. Canonical business definitions and current source/model gates remain controlling.

Next owner: source/catalog owner provides reviewed permitted label/SKU alias identity and legitimate origin-known information; model owner registers any distinct future experiment and evaluates untouched/prospective cases before claiming reliable improvement. Frontend/BI may use this packet's plain-language explanation after a separately authorized source-bound publication path; these local files never feed dashboard measures.
