# Product evidence content simplification — 24 November 2026

Owner: Frontend Engineer; self-reviewed, no delegation. The user approved the recommendation to keep everyday sales information visible and place technical evidence in a closed section.

The Product Explorer's existing full-width evidence panel now shows Sales before adjustments, Adjustments, Months with recorded sales and Category. Inspect records remains immediately available. Short notes explain identity review, missing pack quantities, reconciliation failures and coverage limitations when relevant.

The closed **Technical details** disclosure retains all 15 original label/value pairs, including dataset/reporting IDs, cumulative share, source version/policy, provenance, raw identity/unit metadata, original aliases and the complete source lineage. No evidence was removed from the underlying records. A separate closed Other recorded names section appears only for names different from the displayed product, ignoring case/outer whitespace. Values, full-cohort exports, source scope and drilldown arguments are unchanged. Non-workspace Product consumers retain their original disclosure.

Changed production files: `frontend/services/api/descriptive-products-runtime.ts` and `frontend/services/api/product-sales-workspace.ts`. The existing local renderer and browser regression specs were updated for the new hierarchy. Previous Product tabs, full-width expansion, shell alignment, Planning brief and backend edits are retained.

From `frontend/`, these local checks pass:

```powershell
node e2e/product-evidence-contracts.cjs
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/eslint/bin/eslint.js services/api/descriptive-products-runtime.ts services/api/product-sales-workspace.ts e2e/product-evidence-contracts.cjs e2e/product-evidence-expansion.spec.ts
```

The contract executes the actual compiled renderer against an isolated DOM model and syntax-checks the complete Product script. Checks cover the four summary fields, all 15 retained technical fields, disclosures initially closed, alternative-name filtering, conditional identity/pack notes, zero versus unavailable amounts, retained raw source/alias/lineage values, full-width expansion, paging/search/source cleanup, stale-control protection, Inspect records arguments and unchanged legacy behavior. Output: `renderer-check.log`. CRLF-aware diff checking passes too.

The seven Playwright geometry/keyboard cases in `e2e/product-evidence-expansion.spec.ts` are prepared but **unrun**, including new technical-disclosure assertions. The previous attempt to launch browser verification did not execute because automatic approval review could not complete after the account usage limit was reached. No bypass or new browser attempt occurred in this turn. No fresh screenshot, visual pass, keyboard pass or authenticated analytics acceptance is claimed.

Source identity/hashes: `verification.json`. Pre-edit byte backup and manifest: `.cache/restore-points/product-evidence-copy-20261124-142720/`. Review later changes before restoring. No build, process restart, commit, push, deployment, API/warehouse/model mutation or publication decision.

Applied/reused guidance: Frontend Engineer role and execution contract; frontend/coding/testing/technology-stack standards, analytics frameworks for honest missing-versus-zero/coverage wording, UI rules and installed Next CSS guidance. The project-memory connection remains unavailable; the fallback turn record is in `turns/`.

Next action: user refreshes Product Explorer and reviews View evidence. Browser regression verification remains pending when approval review is available.
