# Product evidence expansion repair — 24 November 2026

Owner: Frontend Engineer. State: implemented; browser verification remains unavailable. Self-reviewed, no separate reviewer or delegation. The user supplied a screenshot showing View evidence squeezed into the rightmost table cell with a large blank product row, then requested “Continue” after a tool interruption.

## Change

The three-tab Product Explorer now keeps its native, keyboard-operable disclosure control in the original product row and inserts the evidence in an adjacent six-column row. The panel has a product-specific heading/region name and a responsive grid of 15 fields. It retains all values, aliases, source lineage, caveats and the existing Inspect records handler. The original product row is no longer stretched by the evidence, and the evidence has no fixed-height internal scroll area. The summary exposes its expanded state and controlled panel. Closing removes the extra row; rerendering after paging/search/source changes clears it, and detached old controls cannot reattach stale content.

`frontend/services/api/descriptive-products-runtime.ts` implements expansion only when the existing Product workspace flag is active. Other consumers keep their original disclosure behavior. `product-sales-workspace.ts` styles the spanning row and responsive grid, handles the mobile card row's spanning cell, and lets the workspace table shrink below the old 836px minimum. The existing layout test now locates the separate named evidence region instead of expecting evidence inside the original row.

No monetary formula, chart/export population, data source, API, model, publication status or purchase behavior changed. Earlier Product tabs, Planning brief, shared shell alignment and backend fixes remain.

## Checked and unverified

Passed locally from `frontend/`:

```powershell
node e2e/product-evidence-contracts.cjs
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/eslint/bin/eslint.js services/api/descriptive-products-runtime.ts services/api/product-sales-workspace.ts e2e/product-page-layout.spec.ts e2e/product-evidence-expansion.spec.ts e2e/product-evidence-contracts.cjs
```

The isolated DOM check executes the actual compiled renderer and syntax-checks the complete Product script. It verifies signed amounts, source identity/policy, alias/lineage text, all 15 label/value pairs, six-column structure, compact original disclosure contents, close/reopen, paging/search/source cleanup, detached-control protection, Inspect records parameters and legacy behavior. This is not a browser or CSS geometry test. Output is retained in `renderer-check.log`.

`git -c core.whitespace=cr-at-eol diff --check` passes. Source hashes and preservation checks are in `verification.json`. The first preservation-manifest attempt used an older pre-three-tab test hash and stopped; comparison against the latest integration/three-tab/shell records confirms the unrelated files are preserved.

Prepared but **not run**:

```powershell
node node_modules/@playwright/test/cli.js test e2e/product-evidence-expansion.spec.ts e2e/product-page-layout.spec.ts e2e/product-readability.spec.ts e2e/product-prioritization.spec.ts e2e/diagnostic-drilldown.spec.ts --workers=1 --reporter=line --output=../outputs/product_evidence_layout_20261124/browser
```

The new browser spec covers 320/390/768/1024/1440/2148px on the second product page, full-width geometry, no internal evidence scroll, short original row, Enter close/reopen, focus and cleanup on paging/search/source loss. Existing browser assertions were adapted where evidence intentionally moved out of the product row. No new browser screenshot or browser pass is claimed.

The attempted pre-fix desktop reproduction command was **not executed**. Automatic approval review failed because the account's usage limit was reached; the tool explicitly stated this was a review failure, not an unsafe-action determination. No approval bypass or alternative browser launch was attempted. Local renderer/type/lint checks are distinct sandboxed checks. Browser geometry and native keyboard behavior still require the pending browser run when approval review is available.

## Recovery and identity

Branch: `medshield/medshield_frontend_04`, HEAD `2dca05cbc5be45572ef49eb7935fe8a47bbb4b3a`, with existing local changes. Pre-edit bytes and manifest: `.cache/restore-points/product-evidence-20261124-140925/`. This snapshot includes the latest three-tab Product source and tests; compare subsequent edits before restoring. Reconcile dated docs rather than overwriting later records. The newly added local contract and browser specs are scoped to this correction.

Applied/reused guidance: worker operating model, execution contract, Frontend Engineer role; frontend/coding/testing/technology-stack standards; UI rules; installed Next CSS guide and scoped current-state/testing/project-memory guidance. `.codex/obsidian-memory.local.json` is absent, so the fallback record is under `turns/` here. No shared-cache build, commit, push, deployment, credential access or warehouse write.

Next action: user can refresh Product Explorer and review the expansion. Browser QA remains pending when automatic approval review is available.
