# Final integrated pass — data, gateway and warehouse layers, 12 November 2026

**Accountable role:** QA Engineer; Database, Backend and Security perspectives performed sequentially (self-review, no independent reviewer).
**Scope:** the automated and live-source portion of the SO5 final integrated acceptance (see [the 2 November acceptance](../so5_acceptance_20261102/README.md)) after the upload pipeline, warehouse, dashboard-source setting and signals were added.
**Not in scope and not run: the browser traversal of the nine dashboard pages.** The dashboard front end has 26 uncommitted files from another session mid-way through a UI simplification; its last edit was about 22 hours before this run. A browser pass against half-finished UI work would not be attributable, and it needs an interactive Supabase sign-in. This pass therefore does **not** by itself earn the SO5 final-pass points; it supplies everything underneath the browser.

## Identity of what was checked
- Branch `medshield/update_05`, `HEAD e3f43a66ae8f9128a6765dc70483e7aa35d278aa`, 0 unpushed commits at the start. Run 12 November 2026, 13:02–14:30 +0800.
- Source manifests (SHA256 prefix, CRLF-normalized): backend/src 84 files `bd0ea2bd4e6bfe03`, backend/tests 97 `a6b9e2f15d04575f`, Databricks code 34 `5e1d3f6ed09304b5`, Databricks tests 27 `68013bed72b6064c`, Databricks jobs 4 `cd8adc2696dc0e2d`. All committed, no uncommitted entries. `frontend/services` 86 files `f05cce9c7a452111`, **26 uncommitted** (another session).
- After this run, one fix (below) changed `backend/src/databricksDashboard.ts` and `backend/tests/sales-diagnostics-query.test.ts`; the suites were re-run on the changed tree.
- Data: pinned original itemized Gold Delta 0 (dataset `e87cae21…ff10`) and warehouse release `5df98130b9ec13ef`; isolated test gateways used process-only settings and local test sessions, never the running gateway or `backend/.env` values.

## Results
| Check | Result |
|---|---|
| Gateway full suite | **643 pass, 0 fail, 0 skipped** (641 before the fix, +2 new tests) |
| Backend types; frontend types; project lint (`npm run lint` scope) | all pass |
| Databricks Python suite and four generator `--check`s | pass / all match |
| 46 live endpoint calls × three runs (gold, warehouse, repeat gold), all pages' backing APIs, three contract scopes | **45 of 46 identical** gold vs warehouse; **0 unstable** between two gold runs. The one difference is `so1` `source.sql_sha256`, the hash of SQL text naming the warehouse table |
| Access control | no token 401, bad token 401, viewer asking for contracts scope 403, viewer on intake 403, legacy upload 409 — the same in both modes |
| Expected unavailability | `heatmap` and `predictive-research` return 503 by design (unapproved units; research on superseded contract allocations withheld) in both modes |
| Exports after fix, live | itemized 40,171 rows / ₱638,015,351.53; contracts 352 / ₱118,330,249.95; combined 40,523 / ₱756,345,601.48. Each equals its pinned control, has unique record keys, and is **byte-identical** between gold and warehouse modes (SHA256 `dce63740…`, `686f715f…`, `02adfd25…`) |

## Defect found and fixed: complete ledger export failed
`GET /api/sales/financial-export` returned 503 for the itemized and combined scopes in **both** modes: Databricks rejected the single inline result (about 35 MB) against its 25 MB limit. Only the contracts export (352 rows) worked. The code requested all rows in one statement. The dataset (about 40,000 rows) had outgrown that design, so this is not caused by the warehouse switch. **Fix:** read the ledger in ordered 8,000-row chunks (the ordering ends in a unique key) and keep the existing completeness check, so a partial export is still refused. Tests: chunk boundaries (0, 1, 7, 8, 9, 15, 16, 17, 23 rows) and the cap. Live proof above.

## My own errors during the pass
- First lint run used `eslint .`, which includes the `e2e` folder that the project's lint script excludes; its 15 errors are in that folder (six of eight files unchanged since 30 October) and are not part of the project's lint gate. The project's own script passes.
- A scripted first attempt at the fix produced invalid code; I restored the committed file and redid the edit by hand.

## Not verified
Browser traversal of the nine pages and chart/table/export UI behavior; role coverage beyond admin and viewer; accessibility; client usability; any real client upload through the browser; concurrent users. Pass/fail counts here are not a score change — scoring decisions stay with the register owners and the adviser.
