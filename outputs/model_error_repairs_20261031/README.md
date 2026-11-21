# PDF model-error review and ETS repair — 31 October 2026

**A reproduced ETS numerical-integrity defect is repaired in a new versioned offline recipe. Overall forecast accuracy is not solved; historical/default selections are unchanged.**

Accountable Data Analyst; QA/documentation responsibilities sequentially, self-review. User asked to fix model errors based on the12-page downloaded audit. The PDF is user-provided evidence, not a replacement for canonical definitions, approvals or source truth. Text was extracted from all12 pages; critical pages2–3 were rendered with Poppler and visually inspected. Original PDF unchanged. [Plan](PLAN.md), [startup identity](startup.json), [before reproduction](before-reproduction.json), [study registration](study/registration.json), [actual execution](study/results.json), [metrics](study/metrics.csv), [before/after](before-after.csv), [PDF findings](pdf-findings.json), [ABC evidence](abc-evidence.json), [independent verification](verification.json) and [commands](commands.json) retain exact scope. Browser FINAL QA and paper edits stay deferred.

## Implemented correction

`services/analytics_service/predictive/stable_ets.py` adds `scale_conditioned_ets_v1`. The old frozen adapter fitted large PHP magnitudes directly and returned finite predictions without checking optimizer success. On a synthetic60-month series, merely multiplying currency by1,000,000 changed restored damped predictions from141.444/162.434/193.923 to143.576/161.993/196.628 at leads1/3/6, and still returned them after an explicit convergence warning. This is a numerical defect, not evidence that every historic fit failed.

The new recipe divides only origin-known values by their maximum absolute magnitude (positive scale1 for all-zero input), fits the same additive seasonal/trend family with a declared optimizer budget, then reverses the scale. It preserves signed values and missing-month rejection; no clipping, logging, future data or imputation. Failed or absent optimizer success and convergence warnings return unavailable predictions. Explicit finite-data/contiguous-history and distinct integer lead1–12 checks protect this recipe.

The new `services/analytics_service/jobs/run_stable_ets_review.py` registers input/code/environment before execution, verifies source/reference binding and compares two corrected recipes against six exact inherited methods on the same30 origins and leads1/3/6. No default/frozen adapter was rewritten, historical registration bypassed, Gold candidate staged, model activated or Python job added to dashboard requests. These are new candidate recipe IDs, not silently revised old-model results. Local optimizer success is not proof of a global optimum or forecasting skill.

## Actual numerical outcome

60/60 corrected fits converge, producing180 new predictions;540 inherited reference predictions produce720 total comparison points. Stage/lead cohorts match exactly:19 development,7 retrospective audit and4 inspected extension points per recipe/lead. All historical outcomes were already inspected; there is no untouched or prospective test claim. Selection uses development only; the original unconditioned ETS recipes are comparison-only. Mean6 remains selected at lead1; seasonal naive is retained at leads3/6. Neither corrected ETS passes the development selection guard. No deployment/default selection change.

| Damped ETS WAPE | Original | Corrected | Interpretation |
|---|---:|---:|---|
| Development,lead1,n19 |84.46%|83.95%|Small improvement|
| Development,lead3,n19 |93.88%|92.36%|Improvement|
| Development,lead6,n19 |111.12%|111.72%|Worse|
| Retrospective audit,lead1,n7 |40.39%|44.78%|Worse|
| Inspected extension,lead6,n4 |54.13%|53.43%|Small improvement|

`before-after.csv` retains all18 comparisons, including both ETS variants and all stages/leads. The remaining cells are not suppressed. Better numerical fitting does not guarantee lower forecast error. The compared target is recorded original-itemized all-buyer PHP, not medicine-unit demand or unconstrained market demand.

## Corrections to the PDF

1. The PDF's33.80%/41.34% mean6 WAPE is not supported by the two checked source-bound tournaments. The original21-method lead1 report is71.7982% development(n20),45.3133% retrospective2025(n12),39.4856% partial2026(n9). The22-recipe lead1 study is71.6609%(n19),58.2291%(n7),56.5296%(n4). Different origin schedules must remain separate.
2. ABC persistence100% for established labels is only2/2 validation cases. The corresponding later cohorts are4/9 in2025 and3/8 in partial2026. The quoted XGBoost59.04% accuracy is validation49/83,not held-out audit performance; neither challenger was evaluated on those held-out stages. In the no-prior validation cohort,both challengers correctly predict23/41,all asC; A/B recall is0 but C recall is1. There is no overall0% cold-start accuracy. Identical missing prior-feature vectors contain no information to distinguish different new products; do not add target-period features to inflate accuracy.
3. WP5's external ablation is explicitly synthetic fixture method evidence,not a company clinical/territorial holdout or demonstrated commercial uplift. Its historical publication vintages are unverified. No causal disease/weather contribution or operational early-warning benefit is established.
4. WP10's zeroCR/90% Top10 overlap concern a15-item synthetic fixture/31probes,not a company clinical ranking. WP11's97.61% fill/zero simulated expiry concern an assumed-inventory six-month pilot with no burn-in or terminal expiry follow-up.27000 policy runs cover all three policies/nine cells,not27000 runs of one winning base policy. P2 has no DII uplift and was not declared a universally better policy.
5. WAPE,bias,unfulfilled-unit share,stockout-event incidence,expiry wastage,solver gap and AHP consistency have different definitions. None substitutes for another acceptance target. Example:actual100/100,forecasts50/150 gives0% signed bias but50% WAPE. The original≤5% expiry objective does not turn into a≤5% forecast target through a report label.
6. The PDF supplies no primary support for a universal25–45% pharma benchmark,mathematical impossibility of<5% WAPE,automatic exponential error growth or an approved dual-track architecture. Exact predictions are a mathematical counterexample to impossibility. No universal error threshold is certified here.

The PDF is retained as input; it was not edited or endorsed as authoritative. `pdf-findings.json` maps ten grouped findings to its pages and retained evidence. Source-bound cohort and provenance findings matter before another tuning sweep. Unverified5693 recorded labels cannot be relabeled5693 distinct verified SKUs,and sales data cannot invent account IDs,clinical mappings,operating stocks or supplier/batch records.

## Verification, failures and limitations

-18 focused tests pass: new scale/future/lead/signed/zero/convergence tests,new source-binding/retained-case/selection-isolation tests,existing tournament and ABC metric/selection regressions. `focused-tests.log`. First run had17 passes and one test-fixture MASE metadata mismatch after future-source mutation; correct origin-local fixture scales fixed the harness. `focused-tests-first-failure.log` is retained. This was not a failed real-source study.
-Independent stdlib verification passes4597 assertions over source/code identities,720 keys/targets/calendar alignment,origin-local scales,MAE/RMSE/WAPE/bias/MASE,development selection,all CSV values,ABC counts and preserved existing source/test/chapter hashes. It imports no project calculation/model function. This verifies arithmetic and evidence consistency,not a new fit or business acceptance.
-All pre-existing files in the startup analytical/test/protected hash map are unchanged; additional new files are explicit. PDF,upstream source/reference and frozen research bytes remain unchanged. No source/model/publication pointer,account,role,CORS,warehouse,original checkout,score,chapter,commit,push,build or deployment change. Existing migration dev/gateway services remain running.
-Prophet was not installed in the current interpreter and was not refitted; its inherited results remain historical. XGBoost preprocessing/metrics were checked,but no new XGBoost fit or hold-out score was manufactured. Missing verified targets/clinical/accounts/as-of/operating evidence remains a data limitation,not a software patch or new approval. Dataset/source is inherited Gold capture,not a fresh warehouse query.

Primary method guidance: [statsmodels optimizer/convergence pitfalls](https://www.statsmodels.org/stable/pitfalls.html) and [ETS fitting options](https://www.statsmodels.org/stable/generated/statsmodels.tsa.holtwinters.ExponentialSmoothing.fit.html); [forecast evaluation and scale-dependent versus scaled errors](https://otexts.com/fpp3/toolbox.html). These support diagnostic/evaluation method,not the PDF's claimed industry averages or MedShield approval.

## Next ownership

Analyst/model owner: address a concrete target/horizon and compare any further Prophet/XGBoost/new-feature candidate in a separately registered development-only design,reporting all consumed-history limitations. Do not repeatedly tune on these inspected audit outcomes and call them new tests. Source/domain owners retain target/unit/clinical/account/as-of evidence; unavailable operating records remain unavailable without repeated requests. A real forward evaluation requires newly available controlled history and the existing prospective protocol; no future observation may be invented. Any runtime candidate integration must retain Gold/gateway contracts and its own authorized publication gate. Current accuracy limitations remain open; this correction does not meet all original SO3/ABC objectives. FINAL QA is still deferred.
