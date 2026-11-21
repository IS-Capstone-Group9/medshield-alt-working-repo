# SO1 original-source diagnostic integration — 27 October 2026

Adrian authorized the next SO1 implementation after the forecasting comparison.
Accountable Orchestrator, with sequential analyst/backend/database/frontend/QA
self-review. Applied repository product-management, architecture, analytics,
backend, database, frontend/UI, security and testing guidance; no delegated or
independent reviewer. This delivers the dedicated current-source recorded-sales
diagnostic consumer, not blanket SO1 or regional/business acceptance.

## What to open

Refresh **Sales Diagnostics → Territory baseline**. The dedicated panel now uses
the original Gold itemized source, with company plus 22 exact recorded-label strata.
Choose a label and year to view recorded monthly PHP, eligible/retained counts,
historical monthly trend, matching-month YoY and source coverage. Channel-like
labels remain separate; selecting one does not turn it into a verified territory.
Missing observations remain null and shorter histories get no borrowed company fit.

The new **Signed company change by recorded label** table/export uses company-common
recorded months, independently of the selected label. Every signed contribution
reconciles to recorded company change. Missing label-month observations contribute
no recorded amount to this accounting bridge; the missing periods are explicitly
exported and do not imply zero actual sales or complete reporting. Returns/credits
retain their financial sign and are not relabeled as physical returns.

Conditional daily/sensitivity views reuse the retained method. Recorded daily
amounts and missing masks stay separate from hypothetical zeros on no-entry days.
Whole missing months and ineligible-only dates stay unknown. Daily 365-period STL,
same-month aggregated components, 10% weekday-median missed-sales stress and
short-window versus full-history context checks are retrospective diagnostics.
They are not recovered sales, forecast-time features or forecast-accuracy results.
Changing year filters saved fits; it never refits or compresses missing calendars.

All controls remain all buyers, itemized only, independent of topbar/Financial
scope filters. Contracts, financial/model/unit approvals and geographic attribution
retain their separate gates. CSV metadata identifies candidate/source, source
version, selected label/year, missing/assumption status and false publication flags.

## Original-source extraction and analytical rebuild

The new read-only extractor uses the validated original Gold adapter explicitly
in itemized scope. It reads 4,954 daily date/label/provenance aggregates, 1,032 monthly
label controls, 10 annual controls and 22 exact labels. No customer/product records
or source CSV edits are copied. The actual candidate includes 40,171 retained
itemized rows, 39,286 net-eligible and PHP638,015,351.530000 signed net, matching the
original source receipt and key controls. Latest observed delivery is September 2026.

All labels have `recorded_source_label` classification only, null region/province/
city, unapproved geography and recorded-label-only evidence. This is display/group
scope, not a new geographic mapping. No aliases or incompatible locations are
merged. Unknown and channel labels remain in company conservation.

The offline job extends its original-source label selection without changing the
existing algorithm's diagnostic parameters or legacy territorial-selection behavior.
It produces 23 series over 117 calendar months (2,691 monthly slots), 361 qualifying
primary monthly component rows and six qualifying conditional daily windows:
company, Batangas, Government, Hospital and two Quezon segments. Other labels keep
monthly recorded evidence even when insufficient history prevents decomposition.
The known earlier ten internal gaps stay missing; no future 2026 quarter is filled.

Independent verification performs 411,497 scoped assertions across 41 groups: source/
query/protocol hashes, stable Delta pins, daily/monthly/annual money/count controls,
regular calendars, missing masks, signed observations, monthly/daily reconstruction,
stress values/aggregates and sensitivity summaries. This is separate calculation
verification, not a claim of 411,497 independent tests or source-completeness proof.
See [analysis verification](analysis/verification.json) and [analytical results](analysis/results.json).

## Candidate and gateway

A single immutable CTAS created
`workspace.medshield_original_gold_20261026.so1_d25cea62e59712b6_candidate`, Delta 0,
with 24 rows: one manifest plus 23 source-bound series. Each row has a payload hash;
the reconstructed full-package SHA is
`d25cea62e59712b6fdf5e635649c6bdd2430f364ac59a2278bc5e4fa59e1b865`.
The original fact/receipt/schema, prior candidates and operational models are not
overwritten. An identical retry made zero table writes. Preparation SQL, actual
create/readback and retry receipts are retained under [stage/](stage/).

`readSo1Diagnostics` selects this separate server-only hash under the original
adapter, verifies the actual original release/receipt/key/approval identity,
candidate Delta 0/version/row hashes, reconstructed package, protocol, component/
calendar limits and fresh 1,032 label-month controls before returning data.
Old-source conditional diagnostics remain guarded by their existing eligibility
policy. No old payload is rebound, guard simply removed, local JSON fallback,
Supabase analytics or runtime Python introduced. The authenticated SO1 endpoint
keeps area/year only; invalid scope returns 400 and required-source failure safe 503.

Six actual Databricks/gateway-module scopes were checked: company/all, company/2026,
Quezon/2026, Albay/all, Government/2026 and Hospital/2026. Exact source/view parity
passes. [Live verification](live-verification.json) and [actual returned views](actual-views.json)
retain the checked identity. The exhaustive `test-views.json` is a derived isolated
UI fixture, never a runtime analytical source.

## Verification and limits

- [23 backend tests](backend-tests.tap): new original source reader, immutable
  rows/protocol/source/mapping failures, company/label scopes, signed negative/missing
  hand cases and conservation, actual route auth/400/503, and legacy/STL regressions.
- [20 Python cases](python-tests.log): retained calendar/stress/baseline behavior.
- [Compiled UI checks](frontend-check.json): 46 label/year selections, 2,898 monthly
  rows, nine daily-window selections and 5,060 contribution export rows; chart/table/
  CSV/source/missing/false-approval agreement, stale clearing, reload and disposal.
- Backend source/scripts and frontend types, scoped frontend lint, running original
  adapter/frontend availability and unauthenticated SO1 denial pass.

Real signed-in visual/responsive review remains **unverified**. Compiled UI tests
use isolated DOM/Chart models; no browser/session bypass is performed. Source
completeness, geography and client/academic acceptance are not supplied by technical
passes. Neither this build nor a receipt automatically increases objective scores.

Reproduce from repository root:

```powershell
.venv-predictive/Scripts/python.exe outputs/original_so1_20261027/verify_analysis.py
.venv-predictive/Scripts/python.exe -m unittest services.tests.test_so1_policy services.tests.test_so1_baseline
node frontend/e2e/original-so1-contracts.cjs
```

From backend:

```powershell
node --import tsx scripts/verify-original-so1.ts
node --import tsx --test tests/originalSo1.test.ts tests/so1-diagnostics.test.ts tests/originalStl.test.ts
npm run typecheck:scripts
node node_modules/typescript/bin/tsc -p tsconfig.json --noEmit
```

From frontend: source noEmit and scoped lint for `services/api/so1-panel.ts` and
`services/api/so1-types.ts`. The source extraction/analysis/package paths and
controlled staging script remain retained for reproducibility; use new output
directories for regeneration rather than overwriting this evidence.

## SO1 clause progress and next owner

| SO1 work | This packet establishes | Remaining closure evidence |
|---|---|---|
| Eligible source/series | Original itemized source/receipt/keys, exact labels, per-metric net eligibility, explicit missing calendar and all-buyers scope | Complete reporting and permitted full-company/contract interpretation; other required supported financial measures retain their own populations |
| Performance/change | Recorded net baseline, matched-month label YoY, signed company-change bridge and exact consumer/export checks | Verified attribution across all retained regions; label/account evidence and actual interpretation acceptance |
| Historical decomposition | Original-source monthly qualifying segments and explicitly conditional daily/stress/context consumers | Daily zero/completeness assumptions remain conditional; stable pattern and causal claims are not established |
| Forecast linkage | Source-bound diagnostic identities preserved alongside current monetary research | Origin-safe target/quantity/territory/external contracts and useful accepted forecast performance under SO3; full-history STL cannot be reused directly |
| Integrated acceptance | Actual candidate/readback/source controls, route contracts and compiled consumers | Signed-in visual walkthrough, manuscript evidence integration and applicable client/academic acceptance |

Adrian next refreshes the dedicated panel. Frontend QA owns actual signed-in visual
review when available; analyst/source owners reconcile attributable regional scope
and document the remaining SO1 clause evidence. Independent ready SO2 current-source
priority/classification work can proceed without waiting for invented geographic
facts, while SO3 targets/external contracts and SO5 controls remain their own tasks.
There is no ingestion/notebook rerun or procurement authority created here.
