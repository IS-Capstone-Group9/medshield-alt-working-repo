# Forecast and planning workflow delivery — 25 October 2026

The remaining available software work is implemented. Adrian will perform manual
QA afterward, as requested. This handoff completes the bounded candidate-view
and scenario-draft work; it does not manufacture model approval or unavailable
operational records. Accountable role: Orchestrator/root, with sequential
implementation/analytical/QA/documentation self-review. No separate reviewer or
delegated agent participated.

## What to review in the app

Refresh MedShield, then:

1. **Sales Diagnostics → Disease & weather:** the previously delivered historical
   DOH/PAGASA/NASA comparison, exact values, year control and CSV.
2. **Forecast Modeling → Current-source financial research · Unpublished:**
   switch between the 2025 audit, Jan–Sep 2026 extension and future candidate;
   inspect model comparisons, exact values and CSV. This company-PHP panel uses
   its own fixed scope rather than the topbar filters. Older stored experiments
   remain separately identified below it.
3. **Prescriptive Planning:** choose a scope, enter assumptions or explicitly
   request examples, save an incomplete input draft and load it back. Review
   every entered value, acknowledge the assumptions, calculate and inspect the
   scenario CSV. Any edit or draft import clears the review acknowledgment and
   calculated result. No purchase is executed.

## Process status and real remaining dependencies

| Process | Delivered/verified scope | Remaining real dependency |
|---|---|---|
| Sales | Scoped Janice Palima approval, approved financial serving and earlier authenticated Overview/yearly CSV checks | Other product/unit/mapping approvals remain separate |
| Historical external context | Actual warehouse sources and historical comparison in the app | Optional augmented models need supported geography/station/disease/time policy; historical viewing does not require a live-alert reviewer |
| Forecast | Completed offline evaluation and now Gold-backed current-source candidate view with exact errors/export | Operational publication remains unapproved; actual error/use decision and applicable contracts are required |
| Planning | Validated scenario calculator, source-bound draft portability and review reset | Verified product/site quantity, inventory, supplier, lead-time/expiry inputs and applicable accepted forecasts are absent |

The original study remains 2017–2025. The 2026 extension is separately labelled.
NASA POWER observations in this application are completed-month historical grid
proxies; this delivery did not refresh the provider or create live alerts.
Original medicine-demand objectives and manuscript acceptance are not closed by
this software handoff.

## Actual candidate staging and lineage

The already evaluated extension is inserted once into the existing Gold
`workspace.medshield_gold.fact_forecast_run_candidate`, using the separate
`extension_` namespace. No fitted model, source table, old experiment, external
join decision or operational model pointer was changed.

- [Prepared plan](stage-plan.json), [apply/readback receipt](stage-receipt.json)
  and [separate verification](stage-verification.json).
- Artifact SHA-256:
  `529e2f0e5649c78be09185759ead2f9ce70d5a14f8e6c8664fc8299e2de5fe91`.
- Source: isolated Gold v8 fact at Delta 0; dataset
  `abb5af9adc151cc7a88b5e2241ea6d4d0a1c78bbd7875a10e66fa67c1353f94d`.
- Frozen input SHA-256:
  `9243a9f370a7bef1fd8205bb300866debb4e0a951668fd7edc65c645193f123a`.
- Existing [research-only source decision and evaluated evidence](../analytics_completion_20261024/README.md)
  remain intact. Candidate persistence is distinct from business model approval.
- A single nonsecret backend setting, `DATABRICKS_EXTENSION_RESEARCH_SHA256`, pins
  the reader. Removing it disables only this separate panel explicitly. Nothing
  is added to browser credentials or `NEXT_PUBLIC_*` configuration.

The gateway validates the content hash/current source, frozen selection,
calendar keys and independently recomputed errors. All dashboard analytical
values come from the staged Gold payload; local evidence below is QA input,
not a runtime fallback. Only the authenticated fixed-scope route is exposed.

The selected last-value benchmark is preserved. Its 2025 WAPE is 37.84%; its
nine-month 2026 WAPE is 56.96%, with MAE ₱8,872,511.72. These are substantial
retrospective errors. The six-month mean's lower extension error does not
replace the frozen selection. Future actuals/errors are unavailable, and
company pesos do not establish medicine quantities or dependable replenishment.

## Verification actually performed

| Check | Actual result/evidence |
|---|---|
| Registered artifact/source checks, insert-only stage and exact payload readback | PASS; three staging records above |
| Fresh gateway readback versus registered original cases/independent MAE-WAPE sums | [1,352 checks PASS](live-verification.json); 15 models, 327 review points; original research reader still usable |
| Backend source/hash/case/score/future guards, planning and old research regressions | [29 cases PASS](backend-tests.txt) |
| Surrounding Overview, diagnostics, planning and new feature browser suite | [30 cases PASS](browser-final.txt) |
| Final feature rerun after adding every displayed-table value check and stricter incomplete-response guard | [Four cases PASS](browser-delivery.txt); all 315 retrospective chart/table/CSV points checked across models/windows; future chart actuals are null |
| Backend scripts and frontend TypeScript; scoped ESLint | PASS; [final verification identity](verification.json) |
| Actual local HTTP health and unauthenticated new route | [200 and 401](http-access-checks-final.json) |
| Signed-in live UI walkthrough | Deferred to Adrian by request; replay previews are not authenticated UI evidence |

Commands: backend `node --import tsx --test tests/extension-research.test.ts
tests/planningScenario.test.ts tests/predictiveResearch.test.ts` and
`npx tsc -p tsconfig.scripts.json --noEmit`; frontend `npx tsc --noEmit`, scoped
ESLint and the Playwright file sets recorded in the browser logs. Fresh warehouse
readback: from backend `node --import tsx
../outputs/workflow_completion_20261025/live-check.mjs`.

The current-source endpoint rejects unsupported query scope, unavailable source,
missing/duplicate payload and hash/identity mismatch. Browser replay checks
source/publication failure, stale-value clearing, recovery, disposal, fixed
future selection, nulls and narrow layout. Planning checks blank/zero round-trip,
stale source/scope/product keys, forbidden restored acknowledgment, malformed/
oversized files and missing source. Solver validation remains server-side.

The earlier diagnostic last-N fixture expected a wall-clock window despite the
existing recorded-month filter contract. Its oracle now correctly expects
February–April 2025 from its latest April fixture; the surrounding suite passes
without any filter behavior change. During development, TypeScript caught table
element typing and one test callback type; both were corrected before final
checks. The first evidence runner import path and `/health` probe were corrected
to the backend dependency path and actual `/api/health` route, respectively.
The initial 404 remains retained; it is not reported as a service outage.

Reviewed replay previews: [desktop research](research-desktop.png),
[side-panel research](research-side-panel.png), [planning controls](planning-drafts.png).
Planning fixtures contain explicitly synthetic QA inputs, not operational data.
No production build was run while Next dev was active. Existing unrelated
working-tree changes and project processes were preserved.

## Ownership and next action

Implementation state: done for this bounded deliverable. Automated/source
verification: pass within the listed scopes. Manual QA: Adrian, later as
requested. Source/model/operations owners retain the actual unsupported-input
and approval dependencies in the table above; no additional request for a
historical-data or live-alert reviewer is pending. See [plan and applied
skills](PLAN.md), [current state](../../docs/CURRENT_STATE.md),
[API](../../docs/API.md), [predictive operation](../../docs/PREDICTIVE_OPERATIONS.md)
and [ordered process checkpoint](../../docs/ANALYTICAL_COMPLETION_STEPS.md).
