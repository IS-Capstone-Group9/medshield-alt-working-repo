# Outdated-file fixes 1–4 — 6 November 2026

User approved items 1–4 of the outdated-files audit. Accountable: Orchestrator, with DevOps, Backend, QA and Technical Writer responsibilities performed sequentially; self-review. **Nothing is committed or pushed.** No source data, Gold table, model or approval changed.

Skills applied: `.skills/testing-standards.md` and `.skills/documentation-standards.md`, reused from earlier in this session and not re-read, with the execution contract and the fixture README's packaging rules. `.skills/devops-standards.md` was not read.

## Changes

| Item | Change | Verification |
|---|---|---|
| 1. CI target | `.github/workflows/ci.yml` now runs `databricks_updated_2/medshield_project/tests`. The switch alone would fail: five tests read retained evidence absent from a clean checkout. Six named inputs were added to `tests/fixtures/retained` (67 → 73 files), so no test was skipped or weakened. | Clean LF export with fixture restore, in CI order: 215/215 Databricks tests, 10/10 fixture restore tests, 3/3 STL tests. |
| 2. `.env.example` | Adapter `original_itemized_v1`, descriptive fact `0`, new `DATABRICKS_RESEARCH_FACT_VERSION=20`. `docs/SETUP.md` updated. | `docker compose --env-file .env.example config --quiet` exits 0. `descriptiveBinding` resolves to `medshield_original_gold_20261026`; the old example resolved to `medshield_gold.sales_restart_fact_candidate`. |
| 3. `backend/dist` | Rebuilt with `npm run build`. Ignored by Git. | Exit 0. All Step 3 runtime identifiers present; the one absent name is a TypeScript type, erased at compile. No orphan files. No source file newer than the build at check time. |
| 4. Memory links | 751 links in 138 notes repointed to this repository. Only links whose target exists here were changed; Markdown only. | All 138 notes reverse to their backup byte for byte. 996 links to this repository in those notes resolve, 0 do not. `INDEX.md` has no old-path links. Details in `memory-link-migration.json`. |

Fixture safety: the builder first reproduced the existing archive byte for byte, so the format is unchanged. The adjusted CSV is byte-identical to `outputs/2025_databricks_final/medshield_data_2025.csv`, already in the package, so no new records were added. "Token" hits in the notebooks are parser identifiers; a credential-pattern scan found none.

Rollback: `git checkout` the tracked files. Notes: restore from `history/link-migration-20261106/notes-before-link-migration.zip` in the memory folder.

## Limits

- **Hosted CI not run.** The replica ran on Windows with Python 3.13. CI uses Linux, so its first run after a push is the real test.
- **Replica artefacts.** Three `services/tests` errors need a `.git` folder and `node_modules`, which a plain export lacks. They fail identically on untouched HEAD and pass in the real repository, where they need both. The replica's services run used HEAD's tracked files, so uncommitted services files were not in it.
- **Tests no longer in CI.** `databricks_updated/medshield_project/tests` no longer runs. That folder is historical under Decision 008. A clean CRLF export of it showed 3 failures and 3 errors; these were not investigated, as they are out of scope and that export did not match CI conditions.
- **Fresh-setup behaviour.** Binding was checked offline. No live connection was made from an example-based setup. Optional hash selectors stay blank in `.env.example`, and whether any panel needs them under the adapter is not verified.
- **`dist` will go stale again** with later source edits. Another session was active today; rebuild before `npm start`.
- **Links left on the old path:** 929 references across 174 targets: 927 dated evidence under `outputs/` that exists only in `medshield1`, plus `.github/dependabot.yml` and `lessons/REVIEW.md`. Removing `medshield1` would break them.
- **Repository docs** naming `medshield1` were not changed (three files under `docs/`).

## New finding

`lessons/` exists only in `medshield1`. Six repository guidance files link to it, including `.skills/analytics-frameworks.md`, so those links are broken here. It was left alone because it was not in the approved items. Adrian decides whether to copy it across.
