# Product records category filter — 26 November 2026

User request: add an immediately available Medical/Non-Medical choice to the Product sales records shown in the three supplied screenshots. Accountable role: Frontend Engineer, with QA guidance applied in the same worker. Review: self-review.

## Delivered scope and acceptance

1. **PASS:** Product Sales → Find a product shows Product category next to search, even when the main Filters panel is closed. Options: All categories, Medical, Non-Medical, Unclassified.
2. **PASS:** Both category controls use the existing runtime category state and source metadata. Medical/Non-Medical membership is not inferred from product names. The sales summary, table population and full selected-cohort CSV use the same selection; search remains table-only.
3. **PASS:** Category changes reset pagination and combine with the existing search. Unclassified retains rows without a category. Unavailable sources clear old results and disable export.
4. **PASS:** Native labeled controls work by keyboard, preserve focus and fit at 320, 390, 824 and 1440 pixels. Desktop/phone screenshots were inspected.

Changed implementation: `frontend/services/api/descriptive-products-runtime.ts` shares the control factory and category state and leaves the connected records panel under its workspace owner during refresh. `frontend/app/overrides.css` wraps the desktop toolbar and stacks its inputs on phones. Added `frontend/e2e/product-category-filter.spec.ts`. Updated the existing current-state/testing guidance. Other local Product workspace changes and existing layout tests are preserved.

## Verification and evidence

Revision: `a3e1b048d079fcd2334c8381bd9b22510c645002` plus the dirty working tree. `baseline.json` records pre-turn file identities; `verification.json` records final source identities and preservation checks. Prior merge work remains uncommitted.

From `frontend/`:

- `node node_modules/typescript/bin/tsc --noEmit --incremental false`: PASS, `types.log`.
- `node node_modules/eslint/bin/eslint.js services/api/descriptive-products-runtime.ts e2e/product-category-filter.spec.ts`: PASS, `lint.log`.
- `node --test e2e/product-evidence-contracts.cjs e2e/dashboard-script-bindings.cjs`: 2/2 PASS, `renderer-contracts.log`.
- `node node_modules/@playwright/test/cli.js test e2e/product-category-filter.spec.ts e2e/product-page-layout.spec.ts --workers=2 --max-failures=4 --output=../outputs/product_category_filter_20261126/browser-final`: 22/22 PASS, `browser-final.log` and `browser-final/`.
- PostCSS parses the merged stylesheet: PASS.

From repository root: `git -c core.whitespace=cr-at-eol diff --check`: PASS.

The first browser attempt (`browser.log`, `browser/`) passed the two filtering/export cases, failed four focus-retention assertions, interrupted one existing layout case and did not run the remaining 15 after the failure limit. Category refresh reparented the records panel out of the workspace, dropping focus. The renderer now leaves that connected panel in place; the same keyboard assertions pass on final rerun. No assertion was removed.

The synthetic cohort intentionally includes seven Medical, three Non-Medical and one uncategorized product. The CSV control verifies exactly OFFICE 1/2/3 in Non-Medical, including their Category fields, while a Medical-only search has no table match. These fixtures validate UI behavior and export consistency, not real source classification or signed-in warehouse acceptance. Screenshots include the fixture shell's independent unavailable study panels.

## Boundaries and handoff

No API/backend, source mapping, authentication, model, supplier, forecast or procurement change. Existing `.env`, `backend/.env` and `frontend/.env.local` remain byte-for-byte unchanged. No commit, push, application server, production build or deployment was started. `manage_task` is unavailable; the available process list showed no Node processes before editing.

The optional `.codex/obsidian-memory.local.json` connection is still missing. Shared vault notes were not read or changed. `TURN_RECORD.md` records this turn locally. The user can use the new dropdown after the normal local frontend refresh; live signed-in review remains separate.

Applied skills: `.skills/frontend-standards.md` and `.agents/rules/ux-ui-design-rules.md` for control placement/accessibility; `.skills/analytics-frameworks.md` and `docs/BUSINESS_DEFINITIONS.md` for existing category and export populations; `.skills/testing-standards.md` for focused checks and original failure retention. Coding/technology-stack skills and QA role guidance read earlier in this chat were reused; current operating/execution/project-memory guidance was consulted again.
