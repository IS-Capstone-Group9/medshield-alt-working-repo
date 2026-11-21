# Product-occurrence continuation — 1 November 2026

**Three new occurrence-based recipes were executed and rejected. The retained one-month company mean6 baseline is unchanged. The requested below10%/5% WAPE remains unmet.**

Accountable Data Analyst; QA and documentation performed sequentially as self-review. [Plan](PLAN.md), [registered inputs/code](study/registration.json), [full states and results](study/results.json), [metrics CSV](study/metrics.csv), [frozen development choice](study/selection.json), [separate numerical verification](verification.json), [state diagnostics](state-diagnostics.json), [actual commands](execution.json).

## New hypothesis and result

Previous company ensembles, signed-component models, category forecasts and raw-label selectors have already been tested. This continuation instead forecasts each exact recorded product label's positive PHP occurrence and positive amount separately, sums the contributions and adds company trailing-six-month signed negative corrections. It does not use fabricated orders,2026 prices as historical features, product-category joins or physical units.

| Model | Development WAPE | Development normalized bias | Retrospective audit WAPE | Inspected extension WAPE |
|---|---:|---:|---:|---:|
| Retained mean6 | 71.66% | +2.83% | 58.23% | 56.53% |
| TSB-style alpha .1 / beta .1 | 348.27% | +348.27% | 116.13% | 101.38% |
| TSB-style alpha .2 / beta .1 | 336.20% | +336.20% | 117.10% | 107.17% |
| SBA-style alpha .1 | 1,293.21% | +1,293.21% | 1,110.93% | 681.33% |

All90 challenger forecasts and120 matched baseline points completed:210 points,21 complete model/stage groups, zero failures. All new recipes overpredict every evaluated company target. WAPE can exceed100%; this is an observed consequence of large absolute overforecasts, not an accuracy-percentage interpretation or a reason to cap the metric.

The original19 development,7 retrospective audit and4 inspected extension origins and actual one-calendar-month leads are unchanged. Selection remains development-only: at least5% MAE improvement versus the strongest of four complete baselines AND absolute normalized bias≤5%. No candidate qualifies, so mean6 stays selected. All historical outcomes had already been inspected; no prospective or untouched-test claim follows.

## Method and initialization limits

The [Teunter–Syntetos–Babai paper](https://doi.org/10.1016/j.ejor.2011.05.018) motivates separate positive occurrence and size updates; SBA uses size and inter-occurrence intervals. This study adapts those recurrences to recorded positive financial amounts, not verified unconstrained demand. It is not a claim that published inventory results transfer to MedShield.

The fixed initialization is explicit and consequential: the first positive month initializes size to its amount, probability to1 and interval to1. TSB then smooths occurrence probability every subsequent captured month and size on positive observations. SBA smooths size/elapsed interval only when another positive observation appears, with forecast `(1-alpha/2)*size/interval`. Its single-positive labels therefore retain high forecasts. This initialization was registered before execution; it is not asserted to be a universally preferred package default.

Separate state reconstruction confirms the saved forecasts. In development, labels with exactly one prior positive month contribute56.16%/57.71% of the two TSB positive forecast totals and64.08% of SBA's. Labels with no positive observation in the preceding12 captured months contribute20.57%/20.68%/60.88%, respectively. These are mathematical forecast-contribution diagnostics under the fixed initialization. They do not establish actual obsolescence, discontinued medicines, true zero demand or a business cause for observed sales.

This rejects the three registered adapters as implemented. It does not establish that every initialization, intermittent method, reconciled SKU grouping or future information set must fail. No recipe was retuned after inspecting these results; the unsuccessful states remain available for review.

## Source and financial accounting

The original local CSVs and reviewed original-layer parser reconstruct4,789 exact product keys with eligible positive/zero financial history. All81 company months from January2020 through September2026 pass405 exact source controls: retained counts, eligible counts, positive-plus-negative net PHP, and positive/negative parity against retained SO2 Gold aggregates. Input/parser/category-package/source hashes are retained in [the sparse source](source.json). Product names, customer identities and raw sales records are not exported into this study; keys remain exact recorded-label financial identifiers, not approved canonical SKUs.

An absent product cell contributes the empty eligible positive financial row-set sum only within an observed, captured company month. It is not a verified zero-demand or inventory observation. Whole missing company months fail. Labels with no eligible positive/zero history through an origin do not enter that origin's vocabulary. All actual target sales remain in the company denominator, including labels without a forecast contribution. Signed negative corrections are preserved separately and added back; no returns, spikes, targets or hard cases were removed.

[The post-selection label-history diagnostic](unseen-label-diagnostic.json) reports the financial contribution from labels lacking prior eligible positive/zero history:34.87% of development target positive PHP,27.75% audit and37.28% extension. This describes the source/model vocabulary, not authenticated new product launches, inventory availability or an irreducible forecast-error bound. It was not used for model selection.

This is explicit offline retained-source research. The previous HTTP400 warehouse failure is inherited; no fresh provider call, source/custody validation or historical-availability attestation occurred here. Current source/model/publication decisions are unchanged. Exact source reconstruction does not approve complete-company coverage, medicine units or runtime use.

## Actual checks and reproduction

- Eight focused tests passed before registration/forecast execution;11 product/metric tests pass afterward.
- Tests cover hand-computable probability/size/interval updates, zero/one-positive histories, sign/scaling, future-only labels and future mutations, missing company calendar, bias/strongest-baseline gates, registration drift and partial-output refusal.
- Separate stdlib/Decimal verification imports no project model code and passes1,750,900 checks over exact sources/hashes,247,686 saved product states, origin vocabulary, signed predictions,210 points,21 score groups, selection and CSV parity. It confirms numerical implementation, not independent business or source acceptance.

From repository root:

```powershell
python -X utf8 -m unittest services.tests.test_product_occurrence services.tests.test_report_forecast_metrics -v
python -X utf8 outputs/product_occurrence_20261101/verify.py
```

The verifier preserves the first dated receipt and prints fresh results on later runs. Registration/execute commands in [execution.json](execution.json) already ran; reproductions require a new empty output directory. Executed or partial studies refuse overwrite; input/code/environment drift rejects execution. Retained source and prior selection artifacts are unchanged. No application build/browser suite was needed because this work changes only offline research files and evidence links; running Next/gateway processes were left alone. CIM was available; `manage_task` was unavailable.

## Handoff

Analyst/model owner retains mean6 and these failed adapters. The next defensible improvement work is a separately specified hypothesis with prediction-time evidence or reviewed product identity, followed by a real prospective comparison. Verified order/customer/tender timing remains unavailable in inspected sources; it must not be invented. This work does not request restricted contract itemization, change the target/aggregation to obtain a smaller number, publish a model, authorize procurement, change the paper or close original-objective gates.

Applied/reused `.skills/analytics-frameworks.md` for target/cohort/as-of/claim semantics; `database-standards.md` for exact partition/source identity; `coding-standards.md`, `testing-standards.md`, `technology-stack.md` for isolated offline implementation and meaningful failure probes; `documentation-standards.md` for canonical evidence/handoff. Repository roles and canonical business/predictive/testing contracts were consulted. No subagents or external human reviewer participated.
