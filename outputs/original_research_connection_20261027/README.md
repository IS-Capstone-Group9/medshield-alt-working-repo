# Original-itemized forecast research connection — 27 October 2026

Adrian authorized connecting the [evaluated original-source run](../original_forecast_evaluation_20261027/README.md)
to a research-only dashboard comparison. Accountable Orchestrator; sequential
Backend/Database/Frontend/QA self-review, no delegated or independent reviewer.
Applied product-management, architecture-pattern, backend, database, frontend,
security, analytics and testing skills, plus repository UI rules.

## Delivered behavior

Refresh the dashboard, open **Forecast**, and find **Itemized sales forecast
research · Unpublished**. Select any of 21 frozen configurations and either the
2025 audit or January–September 2026 audit. The plot, exact monthly table, MAE,
WAPE and signed bias use the same selected cases. Compare-all shows both audit
windows together. CSV exports the same selected model/window with source and
approval identity. Existing CSV columns retain their order; metadata is appended.

The default is development-selected `last_value` and the 2026 audit. Its WAPE is
47.85%; 2025 WAPE is 57.47%. The panel explicitly states that errors are substantial
and that reference retention does not establish accepted operational accuracy.
WAPE measures error, not percentage accuracy. Development selected the reference
before fitting either audit; later rankings cannot change it.

Scope is recorded itemized monthly PHP, all buyers, contracts excluded. Financial
scope/date/product/area filters do not change this fixed experiment. Full company
coverage is unknown; quantities, medicine demand and procurement instructions are
unsupported. No future projection or supported interval exists in this run, so
the original-source panel offers no future window. Prior-source behavior stays
guarded and separate; historical artifacts are not relabeled as current evidence.

## Databricks candidate and reader

One new row was inserted into existing
`workspace.medshield_gold.fact_forecast_run_candidate`. Its key is
`original_ee42ea80960c9954c9ba9e8e84c58e023206d241f0e906ccafd053232d5b8bf5`.
No schema, source CSV/Gold table, release pointer, approval or operational model
was changed. This is immutable **research-candidate reporting**, not business
model publication or forecast activation.

- Artifact byte SHA: `ee42ea80960c9954c9ba9e8e84c58e023206d241f0e906ccafd053232d5b8bf5`.
- Registration/run: `a40d4493b69a5f2ed99432269b49fd2e091fc971538e2fa3653c3756c2f67e63`.
- Input SHA: `9cb44b4b031f172844f616c55b37df9ebb9851df1c6a5060370e8b2842956da0`.
- Dataset: `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`.
- Original itemized Gold: `workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates`, Delta0.
- Monthly logical SHA: `9d087afd9dce2ee41da1701d34cbb0083d92d5b5b24dc8aac6471d83e5ed8d0e`.

The authenticated existing `GET /api/sales/current-source-research` selects
`readOriginalResearch` only under `original_itemized_v1`. Each request validates
the actual original release/receipt/keys and independent false approval flags,
reads exactly one candidate row with the fixed key/hash, checks fresh Gold
monthly history, verifies all 1,701 original evaluation cases against observed
targets and recomputes development/audit metrics. It returns the 441 audit cases
and all 21 comparisons. Stored development scores remain in the original artifact.

Candidate row hash, rather than latest version of the shared appendable run
table, is the immutable research binding. Duplicate keys, changed bytes, source
version/receipt/category mismatch, monthly changes and unavailable warehouse
fail closed. The route rejects any query filters with 400, retains authentication,
and returns safe 503 without private diagnostics or substitute values on failure.
No runtime Python, local artifact, browser fixture or Supabase analytics supplies
research measures. Chart/table/source data clear on reload/error, exports disable,
and disposed requests cannot restore removed values.

## Actual staging and verification

[Prepared plan](stage-plan.json), [first successful insert/readback](stage-receipt.json),
[separate verify](stage-verification.json), and the dated `stage-retry-*.json`
retain actual cloud receipts. The retry observed an identical existing row and
made zero table writes. The first named-parameter attempt failed with Databricks
HTTP400 because combined parameters exceeded 1,048,576 characters. The final code
uses the existing byte-preserving `decode(unhex(...),'UTF-8')` publication helper
for the large artifact and named parameters for small metadata. Exact readback
still must match the original registered bytes. Failed attempts created no
candidate row or model activation.

[Independent live reader and gateway-selector parity](live-verification.json)
checks the staged payload and fresh Gold, and retains [actual API-shaped data](actual-response.json).
[Backend tests](backend-tests.tap): 22 passing cases across new research, historical
research and original STL, including actual route code in an isolated Express
server. [Compiled frontend check](frontend-check.json): all 441 original audit
cases agree in 42 model/window chart/table/CSV selections, metadata and legacy
column compatibility pass, errors clear stale values, unsupported future results
are refused, and previous-source/null-future behavior remains compatible.

Backend source/scripts and frontend TypeScript, scoped frontend lint, diff/link
checks and running-service probes pass as retained in `verification.json`.
Real signed-in visual/responsive behavior remains **unverified**; the frontend
contract check uses isolated DOM/Chart models, not a browser. No user session was
accessed through an alternative mechanism.

## Reproduce

From `backend/`:

```powershell
node --import tsx scripts/stage-original-research.ts ../outputs/original_forecast_evaluation_20261027/run/evaluation.json ../outputs/original_research_connection_20261027 --verify
node --import tsx scripts/verify-original-research.ts
node --import tsx --test tests/originalResearch.test.ts tests/extension-research.test.ts tests/originalStl.test.ts
npm run typecheck:scripts
node node_modules/typescript/bin/tsc -p tsconfig.json --noEmit
```

From repository root: `node frontend/e2e/original-research-contracts.cjs`.
From `frontend/`: `node node_modules/typescript/bin/tsc --noEmit` and
`node node_modules/eslint/bin/eslint.js services/api/current-research-panel.ts`.

Staging requires `--prepare` in a fresh output directory before `--apply`;
prepare/apply/verify all revalidate the source and artifact. Existing differing
rows cannot be replaced. The candidate contains the evaluated December 2025 final
training origin and September 2026 observed audit cutoff; it generates no future
forecasts. Browser filters do not retrain it. No extra notebook run or upload is
needed for this connection.

## Remaining owner/action

Adrian refreshes Forecast and inspects models/windows/CSV. Frontend QA owns real
signed-in visual/responsive confirmation when browser control is available.
Analyst/source owners decide the next separately frozen investigation and actual
reporting-completeness/error acceptance. Large current errors, revised source
vintages and previously inspected audit dates prevent stronger operational or
untouched-holdout claims. No financial/model approval, future forecast, SKU demand,
procurement execution or objective completion score follows this connection.
