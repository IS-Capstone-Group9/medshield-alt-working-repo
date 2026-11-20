# SO1 supported financial scope and regional audit — 27 October 2026

Adrian authorized gross profit/same-population margin, regional evidence review,
visual checks and paper integration. Accountable Orchestrator; sequential analyst,
backend/frontend/QA/writer self-review. Applied repository product-management,
architecture, analytics, database, backend, frontend/UI, security, testing and
documentation guidance. Spreadsheet guidance informed read-only CSV analysis;
no workbook was authored. No separate reviewer or objective approval is claimed.

## Delivered baseline

Refresh **Sales Diagnostics → Territory baseline**. Selected label/year views now
include supported gross profit, matching margin revenue, gross margin and supported
record counts/coverage. Monthly table/CSV and matching-margin-month YoY table/
**Export matched profit comparisons** use the same populations. All buyers and
contracts-excluded scope remain independent of topbar/Financial scope filters.

| Full original itemized scope, 2017–September 2026 | Verified value |
|---|---:|
| Retained / net-eligible records | 40,171 / 39,286 |
| Technically eligible signed net sales | PHP638,015,351.53 |
| Margin-eligible records | 36,798 |
| Supported gross profit | PHP334,666,271.55 |
| Net sales from those same margin-eligible records | PHP566,954,921.92 |
| Weighted gross margin | 59.0287267313% |
| Margin record coverage | 91.6033954843% |

Margin is `100 × SUM(gross_margin_amount on margin-eligible rows) /
SUM(net_sales on the same margin-eligible rows)`. It never averages transaction/
month rates or divides by all independently eligible net sales. Gross profit is
before operating expenses, not company net profit. Coverage means margin-supported
records / retained records, not completeness probability or revenue coverage.

No margin support yields null amounts/rate. A zero or negative matching basis
keeps signed amounts and makes the percentage unavailable. Aggregate-period rates
sum paired amounts first; supported zero remains zero. Matching-profit YoY uses
only months with margin support in both years, which can differ from net-sales
comparison months. No unsupported costs or margins are filled.

The saved SO1 decomposition candidate/fits remain unchanged. An additional read-only
Gold query groups the same original itemized source by exact label/month and
reconciles every 1,032 baseline count/net control, plus full-source profit, paired
basis and supported-record controls. Required financial mismatch/failure makes
the diagnostic unavailable; no stale/local/partial substitute is served.
`source.financial` and CSV metadata preserve the metric policy, SQL/row hashes,
source table/version and false approval flags separately from decomposition identity.

## Regional evidence audit

[GEOGRAPHY_AUDIT.md](GEOGRAPHY_AUDIT.md) and [geography-audit.json](geography-audit.json)
compare all 22 original labels with the existing area-reference CSV using exact
case-insensitive raw-label matching. No fuzzy match, alias merge or mapping update.

- 12 channel/nonterritorial reference matches.
- 5 proposed territorial matches without owner approval.
- 5 inherited matches with owner approval not revalidated.
- 0 current original-source geographic/external approvals added.

Inherited `approved` reference text is qualified by
`LEGACY_APPROVAL_NOT_REVALIDATED`; it does not approve original-source attribution.
Proposed locations remain suggestions. Generated/default client templates do not
independently substantiate deliveries. Company/exact-label comparisons remain
available; approved CALABARZON/MIMAROPA/Bicol sales totals cannot be established
from this mapping state alone. This audit identifies missing evidence, not proof
that geography can never be substantiated. All recorded net amounts conserve
across the 22 labels. Reference bytes/hash and individual audit statuses are retained.

## Paper and visual review

The working [Chapters 4–5 Markdown](../../docs/chapters/MedShield_Chapter_4_5_Revised_20261016.md)
now contains Sections 4.0/5.0 and references E19/E20. Current40,171-row original
results are distinguished from the older corrected 40,160-row subset. Financial
method/coverage, regional limitations, conditional diagnostics and remaining
acceptance gates are explicit. Earlier dated evidence is preserved. **Formatted
DOCX/PDF versions were not regenerated**; working-text integration is not final
formatting review or academic acceptance.

The supported browser tool returned `Local browser use is disabled in Work
settings`. **Signed-in visual/responsive review remains unverified.** No permission
change or native-window/session method was used to bypass that setting. Compiled
DOM/Chart checks and running-service probes are distinct from visual acceptance.

## Actual checks and reproduction

[Live financial checks](live-verification.json) read actual Gold and five company/
label/year views. [Independent Decimal verification](independent-verification.json)
passes 1,540 monetary assertions on monthly/selected/matched-period amounts,
denominators, support counts and rates; this is not independent test-case count.
[27 backend tests](backend-tests.tap) cover hand-calculated weighted rates, unsupported/
nonpositive bases, source tampering, original route and legacy/STL regression.
[Compiled UI](frontend-check.json) checks 46 scopes, 2,898 monthly rows, matching-profit
exports, nine daily-window selections and signed contributions, with missing data,
provenance, stale clearing/recovery and disposal. Types and scoped lint pass.
Source-manifest and final verification bind checked code and actual limitations.

Runtime source is original itemized Gold
`workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates`
at Delta 0, dataset `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`.
Financial row SHA: `ac18ce659ef171141772fda080cbf7c0d7db13a826c4990b96bc00f2eaa233ae`.
Policy: `so1_same_population_gross_margin_v1`. Offline snapshots/test matrices never
supply runtime fallback measures. No warehouse writes or model fits occurred.

From backend:

```powershell
node --import tsx scripts/verify-so1-financial.ts
node --import tsx --test tests/so1Financial.test.ts tests/originalSo1.test.ts tests/so1-diagnostics.test.ts tests/originalStl.test.ts
npm run typecheck:scripts
node node_modules/typescript/bin/tsc -p tsconfig.json --noEmit
```

The financial contract test generates `test-views.json` for isolated UI checks.
From root: `node frontend/e2e/so1-financial-contracts.cjs`. From frontend: source
noEmit and scoped lint for the SO1 panel/types. Run `audit_sources.py` using the
bundled Python runtime returned by workspace dependency discovery; it uses only
JSON/CSV/Decimal, reads the reference and writes audit JSON/Markdown.

## Remaining SO1 gates

Supported financial-baseline implementation, available-reference audit and working
paper integration are complete in scope. Accepted regional attribution/completeness,
origin-safe SO3 linkage, actual visual review and scoped client/academic acceptance
remain open. Formatted paper assembly is separate. Source-owner/analyst owns
attribution/reporting evidence, QA the visual walkthrough when access is available,
and writer later manuscript assembly. Ready independent SO2 work can proceed with
its own identity/scope limits. No changed geographic/financial/model approvals,
source CSVs/Gold, diagnostic candidate content or operational models.
