# BUPIRIGHT comparison connected to Forecast review

27 October 2026, Asia/Manila. Accountable Orchestrator; sequential backend,
database, frontend, analytical, QA and documentation self-review. No delegated
agent or independent human approval is claimed.

## Delivered behavior

Open **Forecast → BUPIRIGHT unit research · HOSPITAL channel** after refreshing
the dashboard. The panel shows four baseline methods, matched scored months,
MAE/RMSE/bias in ampoules and WAPE percent. Choose the actual one- or three-month
lead. Expand exact historical predictions/errors or export the selected lead's
complete comparison. All 40 saved predictions remain available across both leads.
No future option, selected model or procurement instruction is offered.

HOSPITAL is explicitly a recorded channel, not a verified delivery territory.
The user-confirmed two-label, 4 mL, one-ampoule/box-of-one interpretation is retained.
Contracts are excluded. Analysis filters do not alter this fixed research cohort.
The panel displays 18 recent contiguous months and the small six/four target-month
evaluations; 13 records retain unreviewed-export status. Errors, scope, research
display authorization and false operational approval remain visible/exported.

The lowest observed WAPE is seasonal naive: 31.6% at lead one and 30.0% at lead
three. This does not select an operational model, establish a seasonal effect or
prove an acceptable business miss. Historical source-revision availability was
not reconstructed; it is a conditional retrospective comparison.

## Warehouse, gateway and UI contract

One immutable row was inserted into existing Gold
`workspace.medshield_gold.fact_forecast_run_candidate`, keyed by
`unit_baseline_3cc6a939806a84fbd2552ba1b210ed98edefff62f0c34d41057641af41f7a3e4`.
Artifact SHA-256 is the suffix of that identity. Preparation, actual insert,
exact payload readback and an identical zero-insert verification are retained.
Source Gold, CSVs, schemas, product master and operational model pointers are
unchanged. The analytical origin is August 2026 at its latest; September is the
latest observed target, not a training origin for the reported evaluation.

The new authenticated `GET /api/sales/unit-baseline-research` takes no query
filters. Unknown filters return 400; missing/inconsistent warehouse evidence
returns safe 503 without substitute values. Reader checks current original
release/receipt/keys/policy/master, exact saved artifact bytes, all 50 current
source records, monthly signed counts, 18-month continuity, all 40 origin-local
predictions and eight score groups. API omits raw source-row identifiers.

Frontend uses this route only. It does not read the local evidence JSON, train
Python, use Supabase analytics or share PHP experiment state. Independent DOM,
lead control, request/disposal state and CSV metadata retain the unit/channel
scope. Loading/errors clear stale values and disable export; retry recovers.
No inline global handler or extra credentials are introduced.

## What approval means here

| Decision | Current position | Required action/owner |
|---|---|---|
| Display this comparison as research | Authorized by Adrian's explicit connection request; technical integration checked | Retain the scope, actual errors and limitations |
| Accept it as thesis evidence | Reproducible bounded evidence available; no academic signature inferred | Team/adviser assesses the supported claim; original territorial SO3 remains open |
| Use it for operational forecasting | Not approved; no model selected or future output released | Client CEO decides an exact use after source/data and model acceptance below |
| Use it for reorder/procurement | Not approved | Also needs verified inventory, supplier, lead-time, expiry and decision inputs |

The [prepared operational review draft](operational-review-draft.json) pins this
artifact and leaves actual error limits, named decision and release fields open.
It records no approval. To prepare an operational decision:

1. **Source scope:** source owners resolve reporting completeness and retained
   unreviewed-source facts for the intended channel/product/period. Reuse the unit
   confirmation already supplied. Delivery geography is required if a territory
   claim is intended; this channel pilot cannot silently become that claim.
2. **Error policy:** analyst and client CEO specify maximum MAE in **ampoules**
   and WAPE percent for each required actual forecast lead, acceptable under/over
   forecasting consequences and intended use. A null limit is not a pass. There
   is no universal acceptable WAPE; current errors must not become automatic limits.
3. **Model evidence:** freeze method/selection and error policy before later
   unseen evaluation or prospective shadow review. Use accepted actuals, realistic
   issue dates and only information available at each origin. Compare on matching
   targets/leads; preserve uncertainty and source-revision limitations. Six/four
   inspected targets cannot be presented as a new untouched holdout.
4. **Release decision:** record the client CEO's attributable scoped decision,
   source/model/artifact versions, supported leads, evidence and agreed limits,
   use restrictions, monitoring/review triggers and rollback. Engineers then
   validate the separate operational publication path. Research-display permission
   is not that release decision.

These steps explain the existing source/model/operating gates in canonical
Predictive Operations and the Objective Evidence Register. They add no permission
checkpoint to ordinary research work. No COO/CEO identity, signature, error limit
or academic acceptance is invented.

## Actual verification

- `stage-plan.json`, `stage-receipt.json`, `stage-verification.json`: real Gold
  preparation, one insert, exact readback and identical zero-insert verification.
- `live-verification.json`: actual gateway reader against current source/candidate;
  local health/frontend 200 and unauthenticated new endpoint 401.
- Nine new backend tests plus 20 prior fixed/rolling reader/route regressions:
  29 pass. Source/hash/version/approval/duplicate/missing/warehouse failures,
  actual route auth, 400 scope rejection and safe 503 are covered.
- `frontend-check.json`: actual compiled panel with isolated DOM models; all 40
  points across two lead views agree with table/CSV, invalid contracts rejected,
  loading/failure/retry/disposal checked. Existing fixed/rolling compiled panel
  regressions also pass, preserving 441/882 case populations.
- Backend source/script and frontend TypeScript plus scoped ESLint pass.
  Scoped links/diff checks pass. No Next build runs alongside dev.

**Signed-in visual/responsive review remains unverified.** Isolated DOM tests and
HTTP availability do not establish real browser layout or completed user review.
No browser/session permission bypass was attempted. No learned-model training,
source alteration, operational release, objective closure or measured benefit.

Reproduce from backend/:

    node --import tsx scripts/stage-unit-research.ts --verify
    node --import tsx scripts/verify-unit-research.ts
    node --import tsx --test tests/unitBaselineResearch.test.ts tests/rollingResearch.test.ts tests/originalResearch.test.ts
    npm run typecheck:scripts
    node node_modules/typescript/bin/tsc -p tsconfig.json --noEmit

From root:

    node frontend/e2e/unit-research-contracts.cjs

Staging uses the existing prepare/apply/verify path with insert-only MERGE and
byte-preserving SQL literals. The [original offline evidence](../bupiright_lineage_20261027/README.md) remains preserved; local artifacts are audit/publication
inputs, never runtime analytical fallbacks.

Skills applied: repository product-management/business-analysis/architecture for
scope and approval separation; backend/database/security for bounded source-bound
reads and immutable publication; frontend/UI/analytics for units, error meaning
and safe states; coding/testing/stack/documentation for implementation, scoped
verification and handoff. Prior unchanged guidance was reused where applicable.
