# WP4 retained forecast metrics — 30 October 2026

Status: **verified retained-evidence extension; WP4 remains partial**. This packet recomputes MASE and exploratory HLN-adjusted DM tests from retained, source-bound predictions. No training, forecast issuance, warehouse query/write, model selection change, publication, or dashboard change occurred.

The original 27 October monthly-origin research contains 1,722 predictions across 21 methods at leads 1 and 3. Each model/lead has 20 development targets, 12 retrospective 2025 targets and nine retrospective 2026 targets through September. All retained predictions are available, so within-stage/lead common-key cohorts equal those counts. The original frozen selection remains `mean_6`; new WP4 promotion criteria were not applied retroactively.

Inputs were read from the preserved original workspace `C:/Users/Adrian/projects/medshield1/medshield/outputs/original_rolling_evaluation_20261027`. Byte-identical copies are retained here as `source.json`, `evaluation.json`, and `registration.json`, checked against their original SHA-256 sidecars and cross-file bindings. `results.json` records their hashes, original run identity, extraction time, candidate dataset/policy and current report/metric code hashes. This is inherited warehouse capture, **not a fresh Databricks query**. No transaction-level records or credentials are included.

- T4.1: MAE, RMSE, WAPE, normalized bias and MASE by stage/model/lead; explicit lead-six and interval unavailability.
- T4.2: absolute-loss paired DM versus `seasonal_naive`, Bartlett HAC through lead minus one, HLN small-sample adjustment and Student-t two-sided p-values. Negative statistics favor the challenger. Results are exploratory and unadjusted for multiple comparisons.
- T4.3: PHP MAE retained; unit demand days and TP exposure explicitly unavailable.
- F4.1: recomputed MASE for frozen `mean_6` and seasonal naive. F4.2: actual versus retained `mean_6`, with no invented fan intervals.
- `PAPER_INSERT.md`: bounded Chapter 4 draft with exact table/figure references.

MASE is the average of each absolute error divided by its **own origin-local** training seasonal-naive MAE. Training begins January 2020. No future observation enters the scale. MASE below one does not replace comparison against the same-holdout baseline. Original inspected retrospective windows do not become untouched holdouts through this reporting step.

Executed checks and final artifact hashes are recorded in `verification.json` and `artifact-hashes.json`. Re-run:

```powershell
python -X utf8 outputs/wp4_forecast_tournament_20261030/verify.py
python -X utf8 -m unittest services.tests.test_report_forecast_metrics -v
```

The verifier independently reconstructs training scales, MAE/RMSE/WAPE/bias, DM covariance/HLN arithmetic and CSV parity without importing project implementation functions. It checks source/code/artifact hashes and unchanged selection/approval flags. Fixtures separately test hand arithmetic, future-source mutation, duplicate predictions and identity/actual mismatches.

Remaining WP4 work: genuine compatible unit cohorts and lead six, required additional model evaluation where not present, supported intervals, decision consequences using verified unit/TP inputs, and any reviewed new protocol/model release. API/UI/CSV parity is not applicable to this offline-only extension and was not tested. No objective score is upgraded. Next owner: analyst/model owner, coordinated with engineering for any later accepted Gold publication and gateway/UI integration; business/adviser approvals remain with their named owners.
