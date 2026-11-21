# Continued occurrence-model research — 1 November 2026

**One new recipe passes the development selection rule, but later errors worsen. It is retained as an exploratory research candidate; the runtime baseline remains unchanged. Neither below10% nor below5% WAPE is achieved.**

Accountable Data Analyst, sequential QA and Technical Writer self-review. [Pre-execution plan](PLAN.md), [registration](study/registration.json), [full retained states/results](study/results.json), [metrics CSV](study/metrics.csv), [frozen development selection](study/selection.json), [separate numerical check](verification.json), [commands](execution.json), [initialization experiment](../occurrence_initialization_20261101/README.md).

## What changed and what was observed

The prior probability1/interval1 initialization overforecast heavily. A paired elapsed-history experiment initialized first-positive probability as1/(i+1) and interval as i+1, where i is its financial month index from January2020. Its strongest bias-compliant result reached68.28% development WAPE with0.76% bias, but4.72% MAE improvement missed the fixed5% requirement.

This motivated a separately registered four-recipe TSB-style rate follow-up: alpha.3/.5 crossed with beta.1/.2. These choices and the guard were fixed before this study executed. The recurrences, elapsed-history initialization and signed correction policy did not change. This is sequential exploration of already-inspected historical data, not an untouched confirmation or a newly proven forecasting theory.

| Recipe | Development WAPE | Development normalized bias | Audit WAPE | Inspected extension WAPE |
|---|---:|---:|---:|---:|
| Retained company mean6 |71.66%|+2.83%|58.23%|56.53%|
| **TSB alpha.3/beta.1** |**67.11%**|**−2.84%**|**60.17%**|**70.02%**|
| TSB alpha.5/beta.1 |66.25%|−6.01%|59.81%|68.71%|
| TSB alpha.3/beta.2 |61.91%|−17.27%|61.82%|69.64%|
| TSB alpha.5/beta.2 |61.35%|−19.72%|62.47%|68.07%|

Alpha.3/beta.1 reduces development MAE from₱3,015,883.72 to₱2,824,508.35: **6.3456%**, or₱191,375.37 per scored month. Absolute normalized bias2.84% passes the≤5% rule, so this study freezes it as the development research choice before later scoring. Lower-WAPE alternatives fail the bias guard and are all retained.

However, the selected candidate's audit WAPE rises from58.23% to60.17%, and extension WAPE from56.53% to70.02%. Its later bias is−57.17% and−61.04%. **A development guard pass does not establish a reliable replacement, lower future error or operational acceptability.** This packet does not promote it, overwrite prior research selections or amend original objectives. Neither10%/5% target passes.

## Same source, target and timing boundaries

Both studies reuse the exact retained product panel from [the original occurrence study](../product_occurrence_20261101/README.md). Its offline reconstruction previously reconciled81 company months with405 exact amount/count/positive/negative controls. Those checks are inherited; current runs freshly check source/parser/input hashes, financial panel sums and forecasts. No new warehouse/source-custody verification occurred. The previous HTTP400 provider failure is inherited and was not retried.

Only recorded eligible positive PHP is modeled by exact label key; negative financial corrections use company trailing6 mean and remain signed. Empty financial subsets in captured company months contribute no eligible positive sales. They are not verified zero demand, catalog availability or inventory observations. Starting the financial exposure clock in2020 is an explicit modeling convention, not a known product introduction date. Product labels are not certified SKU aliases or physical units.

Origin vocabularies and states use history only through each issue origin. Future-only labels and target sales are excluded from prediction inputs but remain in full company actuals/error. Every study retains the same19 development,7 already-inspected audit and4 inspected extension cases and one-calendar-month lead. No difficult case, return or spike was removed; no target/aggregation was changed to report smaller error. Historical availability and source completeness remain unverified. Advance orders/tenders/customer timing were not invented.

## Verification and actual scope

- Eight initialization tests and seven rate tests pass before their respective registrations. The final combined initialization/rate/existing-metric suite passes18 tests, with zero skips.
- Initialization execution:90 new forecasts plus120 matched baseline points;210 total points/21 complete groups, no failures. Separate Decimal verification passes1,750,900 checks and reconstructs247,686 product states.
- Rate execution:120 new forecasts plus120 matched baseline points;240 total points/24 complete groups, no failures. Separate Decimal verification passes2,329,098 checks and reconstructs330,248 product states.
- Numerical verification imports no project model code and independently checks source/code hashes, vocabulary, initialization/updates, predictions, calendar leads, exact cohorts, metrics, CSV parity and development selection. This is separate arithmetic self-review by the same accountable agent, not an independent human/model acceptance. The30 origins are reused across experiments;450 study points are not450 independent targets.

From the migration root:

```powershell
python -X utf8 -m unittest services.tests.test_occurrence_initialization services.tests.test_occurrence_rates services.tests.test_report_forecast_metrics -v
python -X utf8 outputs/occurrence_initialization_20261101/verify.py
python -X utf8 outputs/occurrence_rates_20261101/verify.py
```

The verifiers preserve first dated receipts. Register/execute commands in [execution.json](execution.json) already ran; reproductions need a new empty output directory. Input/code/environment drift and partial/completed output reuse reject. Earlier registered implementations remain unchanged; new isolated variants preserve their evidence rather than retroactively correcting their results.

No new dependency, provider/service configuration, source table, model/default pointer, API/UI, authentication, release, manuscript or original-objective score changed. No build/browser test was needed for offline-only changes. Existing dirty-tree work and running Next/gateway were preserved; CIM inspected processes because `manage_task` was unavailable.

## Next owner and decision

Analyst/model owner retains alpha.3/beta.1 as an exploratory candidate and mean6 as the unchanged baseline. Later regressions must remain visible. A genuinely future comparison needs the reviewed source snapshot/product history, verified issue timing and existing operational/publication gates; this packet issues no forecast. Any further tuning is additional exploration, not independent evidence. Source/business owners retain legitimate timing/custody and reviewed identity decisions. No restricted contract itemization is requested.

Applied/reused `.skills/analytics-frameworks.md` for same-population/as-of/guard/claim semantics; `database-standards.md` for financial partition/identity; `coding-standards.md`, `testing-standards.md` and `technology-stack.md` for isolated experiment safety and hand/failure tests; `documentation-standards.md` for canonical evidence. Repository Data Analyst/QA/writer and current predictive/testing/business contracts informed the work. No subagents or external human reviewer participated.
