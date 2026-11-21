# Area recommendations connected — 29 October 2026

The first slice of [system-first objective completion](../../docs/SYSTEM_COMPLETION_PLAN.md)
adds **Recommended next actions** to Area Prioritization. Up to three leading
positive-net delivery labels show the action, evidence, suggested owner and
follow-up. Year/region changes recalculate them; source failure clears them.
The existing export appends seven recommendation fields for every ranked label.

## Executed verification

- [Fresh source check](live-source.json): current Databricks reader returns the
  same 1,032 area-month controls as the tested capture; unauthenticated gateway
  request remains 401. No warehouse or source write.
- [Compiled model/DOM checks](compiled/frontend-check.json): 44 year/region views,
  198 area rows and 44 CSV exports, policy branches, six invalid contracts,
  source failure/recovery, keyboard activation and disposal race pass.
- [Independent export checks](export-verification.json): Python Decimal verifies
  all 198 decisions from exported amounts, counts and ABC class, retaining source,
  version, contract exclusion and false forecast-approval fields.
- Frontend `npx tsc --noEmit --incremental false` and targeted ESLint pass.
- Actual visual/browser verification was attempted; local browser use is disabled
  in Work settings. Isolated DOM checks are not browser or client acceptance.

## Current output examples

For January–September matching observed months, Batangas recorded a net-sales
decline of ₱1,182,385.71; its action is to investigate matched invoices and delivery
records and document supported causes. Quezon's observed A contribution leads to
a service/customer-requirements review. The cause of either change is not inferred.
Current requirements must be confirmed before committing stock.

## Reproduce

From `frontend/`, run type checking and targeted lint:

```powershell
npx tsc --noEmit --incremental false
npx eslint services/api/area-priority-model.ts services/api/area-priority-panel.ts
```

From the repository root, run the isolated captured-source checks and independent
CSV checks. Setting the output path preserves the previous sealed test packet:

```powershell
$env:MEDSHIELD_AREA_TEST_OUTPUT = Join-Path (Get-Location) 'outputs/system_recommendations_20261029/compiled'
node frontend/e2e/confirmed-area-contracts.cjs
python outputs/system_recommendations_20261029/verify_exports.py
```

From `backend/`, `npx tsx scripts/verify-area-recommendations.ts` checks the live
read-only source using configured server credentials without printing secrets.

This slice does not fulfill whole SO2, predictive ABC, customer-account identity,
verified inventory slow-mover detection or operational procurement. Original
objective scores remain unchanged. Next: product-specific decision outputs and
remaining SO1–SO5 requirements; paper work is deferred.
