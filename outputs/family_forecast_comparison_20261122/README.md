# Direct and rolled-up medicine-family forecasts

22 November 2026 · MedShield · Historical one-month-ahead recorded peso sales

This comparison uses the same family sales actuals for both forecasting methods. The direct version forecasts each ingredient family’s total. The rollup forecasts the two highest-value provisional presentations separately, plus a combined remainder where applicable, and adds the resulting estimates. The two named components were selected by 2020–2023 routine itemized sales. The comparison preserves every eligible member of the selected families. [Protocol](PROTOCOL.md)

The primary run uses the 49 settings from the previous monthly retest, including statistical models, tree models, pooled learners, and transformations. The six supplemental settings are pooled LightGBM with an absolute-error objective, N-BEATS-style, DeepAR-style, Chronos, TimesFM, and a median ensemble. ABC classification, association tests, forecast intervals and reorder simulations have different outcomes and retain their previous evidence. Failed estimates remain marked unavailable.

## Results

The five ingredient families are carboprost, cefuroxime, ceftriaxone, omeprazole and rabies vaccine. There are 14 component series. Of the 55 settings, 39 have all 165 paired family-months; 16 have incomplete coverage, including seven with no paired score. Among complete settings, 15 had lower direct WAPE, 14 lower rollup WAPE, and 10 tied within 0.0000001 percentage points. No setting passed the full historical rule for a winning grain.

- **Mean-6.** WAPE was 85.69% either way. With matching calendar windows, averaging and summing commute.
- **Lowest complete-case error.** Capped-history Theta scored 77.81% WAPE direct and 79.05% rolled up. Both underforecast substantially (bias −44.43% and −48.68%, respectively).
- **Other complete models.** TimesFM scored 78.55% direct and 80.84% rolled up. SARIMA scored 92.87% direct and 91.52% rolled up. The lower-error approach varies by model.
- **Recorded coverage sensitivity.** Zero assessment cases had every component observed throughout all six preceding months. The scores apply to the recorded-sales accounting target under the stated zero-transaction convention. Underlying demand accuracy and operational reliability remain unverified.

## Scoring and scope

- Forecast origins end before the target month. Assessment covers January 2024 through September 2026 on five medicine families. Pooled and deep learners are fitted separately for the two grains. Foundation models use each historical context and their existing weights.
- All actuals are signed recorded sales in pesos from retained itemized Gold v0. A component without a transaction contributes zero to this recorded-sales total during an observed company month. That convention leaves customer demand and item-level coverage unknown. A flag marks cases where each component had observed transactions in the preceding six months. Company itemization is partial in 2024–2025. The catalog and candidate aliases are retrospective.
- Model scores use only cases available on both sides. WAPE, MAE in pesos and signed bias use the same family actuals, with direct mean-6 scored on those same cases. Complete comparisons have all 165 family-months. Accuracy and bias by month are inspectable in the case CSVs. Candidate grouping and six-month reference decisions remain unchanged. Physical quantities require verified billing units and inventory inputs.

## Reproduce and inspect

- [Main cases](forecast-cases.csv) and [main results](results.json) contain each forecast, paired metrics, fit failures and warnings.
- [Supplement cases](supplement-cases.csv) and [supplement results](supplement-results.json) contain the additional point-forecast comparisons and availability notes.
- [Model scores](model-scores.csv), [family scores](by-family-scores.csv), and [component membership](component-members.csv) provide readable summaries and traceability.
- From the repository root use `.venv-predictive/Scripts/python.exe -B -X utf8 outputs/family_forecast_comparison_20261122/run.py` and the same interpreter for `extended.py`. The foundation run uses locally available model weights. Run `python -B -X utf8 outputs/family_forecast_comparison_20261122/verify.py` to independently reconstruct and score the exported cases.

The independent verifier reconciled the five family ledgers and 9,075 exported comparison rows. The initial metadata preflight retained rabies as an explicit sparse example before fitting. The first verifier invocation used the wrong supplemental filename and succeeded after the path was corrected.
