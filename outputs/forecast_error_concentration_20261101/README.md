# Step 1: forecast-error concentration audit

1 November 2026, Asia/Manila. Offline diagnostic of the frozen company-PHP mean-six research baseline. No source rows removed, mappings approved, model changed or runtime publication performed.

## Findings

All 30 one-month cases are retained: 19 development, 7 retrospective audit and 4 already-inspected extension. Five months account for **42.19%** of company absolute error across those cases: April 2026, February 2026, February 2023, May 2023 and June 2025. All five are underforecasts. Their recorded sales are approximately 19.16m, 17.87m, 13.79m, 14.54m and 12.50m PHP respectively. This ranking is diagnostic; it is not an untouched evaluation or a reason to exclude months.

| Window | Cases | Top 3 error share | Top 5 error share |
|---|---:|---:|---:|
| Development | 19 | 41.77% | 57.20% |
| Retrospective audit | 7 | 75.43% | 93.09% |
| Inspected extension | 4 | 94.42% | 100% |

The raw GOVERNMENT and HOSPITAL labels have the largest gross absolute component totals. Component errors can cancel: their denominator is the sum of absolute group components, **not** company absolute error. These are recorded buyer/channel labels, not approved geography or product categories. Signed group errors reconcile to each company error. Source line-concentration and negative amounts are retained in cases.csv; these associations do not establish why sales changed. Four of the five largest-error months have no negative eligible sales, so deleting returns cannot resolve those misses.

## Contract and acceptance

- Target: original-itemized eligible signed net sales in PHP; Contracts excluded. Forecast = arithmetic mean of the six completed company months through each frozen origin. Error sign = prediction minus actual. WAPE is not a per-month accuracy percentage.
- Source-bound SHA-256 values are in results.json. Recorded area/channel sums reconcile exactly to company net for all 81 months from January 2020 through September 2026. Thirty case predictions and actuals match retained tournament values within 0.000001 PHP; signed group contributions reconcile within the same tolerance.
- An absent area cell contributes the empty eligible financial row-set sum only within a captured company month. This does not assert zero demand, complete market coverage or an approved territorial mapping. Missing company months fail rather than being imputed.
- Three focused unit tests pass (absolute share versus signed bias, zero-error and empty denominators). Independent CSV recomputation passes 94 checks using separately summed signed contributions, arithmetic errors and re-sorted concentration shares; see verification.json. No warehouse query was performed.

## Reproduction and ownership

From repository root:

```powershell
python services/analytics_service/jobs/audit_forecast_error_concentration.py
$env:PYTHONPATH='services'
python -m unittest services.tests.test_forecast_error_concentration -v
```

Data Analyst owns this implementation, cases.csv, area_contributions.csv and results.json. Applied/reused analytics-frameworks (signed contribution reconciliation and causal limits), database-standards (same-population source checks), coding-standards, testing-standards and technology-stack (offline Python boundary). Self-review plus separate arithmetic recomputation; no business acceptance implied.

Next action: analyst/model owner uses the preregistered grouped experiment to test a distinct hypothesis. Source/business owner investigates dated order/tender/customer events in the high-error months and verifies product identity/pack/unit evidence. Such future explanatory inputs need availability dates before they can enter historical prediction. The identical 2026 price list supplies no historical order timing.
