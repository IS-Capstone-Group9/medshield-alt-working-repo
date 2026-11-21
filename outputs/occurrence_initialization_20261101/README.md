# Elapsed-history initialization — 1 November 2026

**The initialization change sharply reduces the previous adapters' overforecasting, but none of these three paired recipes passes the existing development guard.** This is a separate, registered experiment; the previous outputs were preserved.

At the first positive observation, index i since January2020 now initializes interval=i+1 and probability=1/(i+1), with size equal to the positive amount. For example, a first positive₱100 in the tenth captured month initializes a₱10 monthly positive forecast. Subsequent recurrences, signed trailing6 negative corrections, source panel and evaluation cases are unchanged. Elapsed financial history is model exposure, not verified product availability or zero physical demand.

| Recipe | Development WAPE | Development bias | Audit WAPE | Inspected extension WAPE |
|---|---:|---:|---:|---:|
| Mean6 control |71.66%|+2.83%|58.23%|56.53%|
| TSB alpha.1/beta.1 |71.13%|+8.62%|58.72%|73.01%|
| TSB alpha.2/beta.1 |68.28%|+0.76%|60.30%|71.28%|
| SBA alpha.1 |126.46%|+96.11%|62.82%|53.53%|

The strongest qualifying-bias TSB recipe reduces development MAE by4.72%, below the fixed5% minimum. No recipe qualifies. Isolated extension improvement for SBA does not override its failed development result. The [separate four-rate follow-up](../occurrence_rates_20261101/README.md) was registered only after inspecting this result and is explicitly sequential development exploration.

[Plan](PLAN.md), [registration](study/registration.json), [all states/results](study/results.json), [CSV](study/metrics.csv), [selection](study/selection.json), [separate Decimal verification](verification.json), [commands](execution.json).

Eight tests pass before registration. The final combined initialization/rate/metric suite passes18 tests. Separate numerical self-review passes1,750,900 checks over247,686 product states,210 points and21 full model/stage groups, with zero forecast failures. Source reconstruction is reused from [the previous product study](../product_occurrence_20261101/README.md), with hashes checked; it is not a fresh warehouse read or independent source-custody attestation. Same19 development/7 inspected audit/4 inspected extension origins and one-month leads remain; later windows are not untouched tests.

From root: `python -X utf8 -m unittest services.tests.test_occurrence_initialization services.tests.test_occurrence_rates services.tests.test_report_forecast_metrics -v` and `python -X utf8 outputs/occurrence_initialization_20261101/verify.py`. Reproducing registration/execution requires a new empty output directory; completed/partial studies refuse overwrite. The verifier preserves its first receipt. Runtime, API/UI, source/model/default/publication, paper and original-objective scores are unchanged. Data Analyst accountable; sequential QA/writer self-review, no subagents. Applied/reused analytics/database/coding/testing/stack/documentation guidance; exact scopes and next decisions are in the linked follow-up.
