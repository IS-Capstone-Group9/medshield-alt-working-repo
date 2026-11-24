# Product Sales uniform presentation — 24 November 2026

Owner: Frontend Engineer. State: done after self-review and scoped verification. Branch: `medshield/update_10`, HEAD `43dec99630e5d72b6e78e68c5c6548dab4a621e4`, with the existing dirty worktree preserved. Source hashes are recorded in `verification.json`.

The user requested Product Sales spacing, text and fonts consistent with the fixed Overview and Area Prioritization / Sales by Area tabs. The current four-section Product layout remains. No warehouse, gateway, metric formula, source population, model or purchase action changed.

## Delivered

- `frontend/services/api/product-page-layout.ts`: scoped Inter inheritance including legacy div-based chart titles; responsive page title matching actual Overview line spacing; 17px card/section headings and 13px supporting text; common navy/gray colors, subtle borders/shadows, 20px desktop insets/gaps and 16px phone insets/gaps. Fixed the old phone title rule losing to desktop `!important`.
- Matched phone Filters/Exports width, alignment and 44px touch height. Anchored the export menu inside the viewport. Retained focus, keyboard actions and original IDs/handlers; added controlled-panel IDs to compact buttons.
- Shortened the category/inclusion explanation without changing its scope. Ingredient tests use the current visible action and existing preloaded compact state rather than the retired hidden native summary.
- Updated the two affected e2e files and the dated canonical current-state/testing entries. Previous Planning brief and source-history fixes remain intact.

## Acceptance and checks

1. Shared typography and card spacing: pass, computed comparison with Overview plus desktop/phone screenshot self-review.
2. Responsive fit: pass at 320, 390, 580, 1024 and 1440px, including expanded product tables, planning studies, phone export menu and long ingredient names. No page overflow.
3. Existing interactions/evidence: pass for category/inclusion filtering, full-population CSV, keyboard details/focus return, missing ingredient source and unavailable cost values.
4. Reference tabs: 24 Overview/Area cases passed; eight Product analytical and two evidence-policy cases also passed. These 34 checks are separate from live acceptance.

From `frontend/`:

```powershell
node node_modules/@playwright/test/cli.js test e2e/product-page-layout.spec.ts e2e/product-readability.spec.ts --workers=1 --reporter=line --output=../outputs/product_sales_uniform_20261124/final-browser
node node_modules/@playwright/test/cli.js test e2e/product-page-layout.spec.ts --grep 'Product Sales matches' --workers=1 --reporter=line --output=../outputs/product_sales_uniform_20261124/clean-previews
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/eslint/bin/eslint.js services/api/product-page-layout.ts e2e/product-page-layout.spec.ts e2e/product-readability.spec.ts
```

The affected Product run passed **13/13** after the font corrections (`final-playwright.log`). Subsequent responsive checks passed **5/5** after final phone-control width/height alignment (`reviewed-previews.log`); the final clean-capture run also passed **5/5** (`clean-previews.log`). Clean captures use instant scroll to avoid photographing an intermediate smooth-scroll position. Types and focused lint passed. `git -c core.whitespace=cr-at-eol diff --check` handles this checkout's CRLF files.

The broad run in `playwright.log` used the two affected Product specs plus `product-prioritization.spec.ts`, `product-evidence-policy.spec.ts`, `area-readability.spec.ts`, `overview-dashboard-grid.spec.ts` and `overview-monthly.spec.ts`: **42 passed / 5 failed**. The five visual failures caught the remaining chart-title font stack; they are not relabeled as a green broad run. An earlier 13-case attempt in `browser/` passed eight and failed five on actual Overview title line spacing. The intermediate phone-width attempt in `final-previews/` failed three because the nested export container still shrank; this was corrected and rerun. Logs/artifacts are retained.

## Preview and limits

- [Desktop fixture preview](product-sales-desktop-fixture.png)
- [Phone fixture preview](product-sales-phone-fixture.png)
- Full-page and ingredient captures remain under `final-browser/`; final responsive captures are under `clean-previews/`.

All preview amounts are **synthetic test fixtures**, never live financial evidence or a runtime fallback. Authentication, fresh signed-in Gold acceptance, production build and deployment were not performed. Next dev and the gateway were left running; no `.next` build was run. The local Obsidian pointer is absent, so the dated record is stored under `turns/` here.

Applied repository skills: `.skills/frontend-standards.md` for shared UI patterns and responsive states; `.agents/rules/ux-ui-design-rules.md` for restrained hierarchy and accessible details; coding/testing/technology-stack standards for bounded changes and checks. Reused the earlier scoped analytics-framework and canonical architecture reads; no analytical definition changed. Read the installed Next CSS guide before editing. No delegation or independent reviewer.

Pre-edit byte backup and SHA-256 manifest: `.cache/restore-points/product-sales-uniform-20261124-110533/`. Source/API/backend changes already present at turn start were preserved. Next action: user reviews Product Sales in the running app; authenticated live acceptance remains separate.
