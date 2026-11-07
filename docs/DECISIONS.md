# Architectural Decisions

## 001. Use a TypeScript API gateway

**Decision:** Keep authentication checks, request validation, bounded Databricks queries, caching, NASA POWER refresh orchestration, and response contracts in `backend/`.

**Consequence:** The frontend has one server boundary. Warehouse and provider credentials never enter browser code.

## 002. Use Databricks as the analytical system of record

**Decision:** Serve every dashboard analytical value from Databricks Gold or from a gateway calculation whose inputs came from Databricks Gold.

**Consequence:** Supabase analytical tables, local files, generated outputs, and Python snapshots cannot silently replace a failed warehouse query.

## 003. Keep Supabase for identity and audit

**Decision:** Use Supabase Auth for production sessions and linked application roles. Use Supabase for audit persistence when configured.

**Consequence:** Supabase remains operationally important but is not the source of dashboard KPIs. Local audit fallback is permitted only for audit events.

## 004. Fail closed for analytical data

**Decision:** Return a Databricks error and show an unavailable UI state when a required source cannot be loaded.

**Consequence:** The dashboard does not remain visually populated with stale, mock, seeded, or bundled values during a source outage.

## 005. Publish through candidate gates

**Decision:** Bronze, Silver, Gold, bridge, and API contracts retain dataset IDs, policy versions, quality status, and candidate labels until named approval.

**Consequence:** `PASS_CANDIDATE` proves technical checks only. Business, finance, SKU, geography, external-join, and model approvals remain separate decisions.

## 006. Separate observed, derived, proxy, forecast, and scenario evidence

**Decision:** Preserve visible provenance for contract allocations, buyer/geography mappings, NASA POWER observations, forecast baselines, and planning assumptions.

**Consequence:** The UI and paper can use these outputs without presenting derived evidence as source-recorded fact.

## 007. Keep Python analytics offline until publication

**Decision:** Python jobs under `services/` may prepare and evaluate models, but the dashboard reads only published Databricks contracts.

**Consequence:** Dashboard requests never train models synchronously and do not depend on Flask services.

## 008. Consolidate current local Databricks work in databricks_updated_2

**Decision (26 October 2026, Adrian):** Use `databricks_updated_2/` for current
workspace source, sales/reference files, releases and local checks. Retain
`databricks_updated/` and `databricks/` as historical evidence. Remote
`/Workspace/medshield/` destinations remain unchanged.

**Consequence:** Local preparation tools resolve the new workspace; immutable
historical receipt paths keep their evidence identities. Transfer does not make
historical adjusted 01–03 suitable for restored originals, execute a pipeline,
activate categories or publish contract-inclusive finance. See the
[current run order](../databricks_updated_2/README.md) and
[migration evidence](../outputs/workspace_migration_20261026/README.md).

## 009. Unify financial scope while preserving evidence grain

**Decision (27 October 2026, Adrian authorized implementation):** The main financial
dashboard offers Exclude Contracts by default, Contracts Only and Include Contracts
— unreconciled. Use validated immutable Gold partitions and an explicit per-request
scope for eligible financial KPIs, trends, ledger and exports. Keep itemized product,
area, diagnostic contribution, unit and model contracts independent.

**Consequence:** Scope caches and responses cannot mix users/populations; unsupported
contract dimensions fail explicitly. The combined value is a recorded arithmetic
sum with unverified economic additivity. UI authorization does not establish no
overlap or financial release approval. Separate review pages remain optional.
See [actual implementation and evidence](../outputs/unified_sales_scope_20261027/README.md).

## 011. Show primary dashboard evidence first

Keep the question, decision limits and primary output visible on entry.
Use native disclosures for supporting charts and research. Keep evidence
status next to the applicable result and retain access to source exports.
Use the existing gateway data, publication gates and planning acknowledgement.
See [dashboard output contracts](ANALYTICS_TAB_OUTPUTS.md).

## 012. Accept the remaining dashboard reading targets

Accept the measured results of the dashboard simplification without further
trimming. Six pages stay above the per-page 50% word cut, charts start at 789px
on Sales and 696px on Products, and View Sales Data's first KPI starts at 658px.
Further cuts would risk evidence labels or remove controls. The user accepted
this on 7 November 2026. See the
[verification packet](../outputs/ui_simplification_20261107/README.md).
