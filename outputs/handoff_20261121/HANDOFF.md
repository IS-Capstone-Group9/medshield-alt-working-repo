# Handoff · 21 November 2026

Branch `medshield/updated_09` (pushed up to `af11fd8`). Everything below the first Overview commit is **uncommitted** in a working tree that a second session (Codex) is also editing.

## 1. First: commit safely
- Another session is editing the same files (navigation redesign, product page layout, flat Overview layout `overview-flat-layout.ts`, `chart-axis-standard.ts`, `overrides.css`, `page-layout.ts`, `dashboard-markup.ts`). Agree with it who commits what, then use `git commit -- <paths>`; never `git add -A`.
- My uncommitted work: `frontend/services/api/overview-monthly-layout.ts`, `overview-compact-cards.ts`, `sales-growth-layout.ts`, edits to `overview-analytics-runtime.ts`, `overview-trend-comparison-runtime.ts`, `hooks/use-dashboard-runtime.ts` and a large appended block in `app/overrides.css` (mixed with the other session's CSS); specs `overview-monthly`, `overview-dashboard-grid`, `sales-growth-layout`, plus updated `overview-evidence`, `overview-hero-layout`, `overview-reference-layout`, `dashboard-filter-placement`, `descriptive-chart-layout`, `source-2026`.
- After committing, verify the commit alone compiles: `git archive <commit> frontend | tar -x` into a temp folder, junction `node_modules`, run `npx tsc --noEmit`. (The tree is shared, so a green local run proves nothing about the commit.)
- Do not run `npm run build` while `next dev` is running (it corrupts `.next`).

## 2. Open decisions (need a person, not code)
1. **SO4 stock policy:** nobody has recorded a choice in `outputs/so4_segment_policy_20261121/decision_brief_2026_09.md` (recommendation: option A).
2. **Adviser approval** of the proposed objectives SO1–SO5 is pending.
3. **Supabase `planning_decisions` migration** (`supabase/migrations/20261117020000_planning_decisions.sql`) is written but **not applied** to the live instance. Needs explicit approval.
4. **Optional client question:** where are the products recorded for the 651 no-product lines (₱32.3M, 2023–2025 files)? Everything else in `outputs/client_data_request_20261121/REQUEST_FOLLOWUP.md` is answered or withdrawn.
5. **Automatic interval:** the header interval control shows Yearly | Monthly. Automatic is still in the Filters panel (it makes all-history yearly). Remove it only if you accept breaking that default and updating many specs.
6. **Duplicates in the Yearly Overview:** the highlight cards sit above the older "Explore sales…" and "Sales change by buyer sector" sections, so some figures appear twice. Decide whether to remove the older sections.
7. **Medicine-only scope** (`outputs/medicine_scope_20261121/`): decide whether to add it to paper §4.3/§4.10 or switch the forecast cards to medicines only.

## 3. Verification still to do
- **Live data:** all browser checks used synthetic fixtures. Run the credentialed e2e suite (needs `MEDSHIELD_E2E_USERNAME` / `MEDSHIELD_E2E_PASSWORD`) and look at the Monthly Overview against live Databricks, especially the buyer-sector panel and planning brief, which are empty in the harness.
- **Production build** (`next build --webpack`) has not been run for any of this work.
- **Sales Diagnostics axis standard:** the other session built `chart-axis-standard.ts`; I stopped to avoid colliding. Verify Sales Diagnostics and representative charts at 1440 and 390 px (clipping, units, ₱0 line on signed charts).
- **Growth tab:** no mockup image ever arrived, so the Growth layout follows the written brief only. Compare with the real mockup when available.
- **Filters on Sales Diagnostics:** the compact header and Filters button now apply to every Sales Diagnostics tab; the Exports hub moves into the header only on Growth.

## 4. Failing specs and why (not caused by the Overview work)
- Flat Overview layout (`overview-flat-layout.ts`) hides the measure select, menus and the values table: `overview-hero-layout` 108 and 132, `ui-simplification-structure` 8, 99, 163, 185.
- `descriptive-chart-integrity` 74, 139, 219 (failing before this work).
- Navigation redesign (new sidebar markup, untracked `dashboard-navigation.ts`): `navigation-redesign`, `diagnostic-drilldown` ("Unknown isolated module ./dashboard-navigation"), `sales-data-view`, `ingredient-segments`, `product-page-layout`, `product-readability`, `catalog-area`, `diagnostic-profile-panels`.
- Environment: missing login variables, Flask not installed (`external-regression`, `planning-release-integrity`, `prescriptive-planning`), and old evidence files that no longer exist (`tournament-opening`, `so1-panel`, `workflow-completion`, `historical-comparison`).

## 5. Smaller follow-ups
- Docs: `docs/CURRENT_STATE.md` has entries for the studies and the day-20 card, but **none yet** for the Overview dashboard grid, the Monthly Overview or the Sales Diagnostics header. Add them (and note the new `medshield:overview-monthly` event).
- The "Recorded sales summary" hub reads the tile context lines, so "Biggest change" shows the month but not the amount; adding the amount broke a hub spec fixture.
- Catalog: 24.5% of recent routine medicine value has no ATC group and ₱31.9M of labels are unclassified; improving mappings is the biggest gain for category views.
- Co-amoxiclav billing unit (₱886 per piece looks implausible): recheck.
- SO5 usability kit (task script, SUS, possibly ISO 25010) was proposed, not approved.

## 6. Settled facts (don't re-open)
- Contract lines (₱118.3M) are extra sales under an NDA: excluded permanently; 2024–2025 itemized coverage stays about half of stated sales.
- September 2026 is the last month obtainable: no forward test; the day-20 estimate is a replay only.
- mean_6 stays the reference. About 50 sales-only methods, a 23-family multi-scale benchmark and two transformation rounds all failed; the day-20 estimate and the quarterly range passed (retrospective).
- Customer-level DR names are confidential: use coded IDs.

## 7. Where things are
- Studies: `outputs/*_20261121/README.md` (multiscale_benchmark, transformation_round2, preprocessing_round, accuracy_round3, so4_*, crisp_semma_analysis, medicine_scope). Register: `docs/MODEL_REGISTER.md`.
- Monthly mockup and notes: `outputs/overview_monthly_mockup_20261121/`.
- Turn records: Obsidian vault `MedShield/turns/2026-11-21-*.md`.
- Gateway routes added: `GET /api/forecast/month-end-estimate` (day-20 card), `GET /api/sales/ingredient-segments`.
