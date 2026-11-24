# Shared header and sidebar alignment — 24 November 2026

Accountable owner: Frontend Engineer. State: done after self-review. User request: match the top header to the sidebar's color and align their layout, based on the three attached screenshots. The user's subsequent “Continue” resumed this same task. No delegation or separate reviewer.

## Delivered

`frontend/app/overrides.css` now uses the existing sidebar navy as one shared `--dashboard-shell-navy` token (`#0f2a44`) for both surfaces. The previous header gradient is removed. The logo row and topbar share an 80px header-height token. Menu controls are centered, 44px square, and use 24px desktop / 16px phone insets. Long titles wrap beside the menu icon. Mobile branding scales to fit beside the close button, which stays inset within the drawer.

The sidebar's 250px expanded / 72px collapsed widths, amber current-page marker, navigation destinations, source-details strip, Product tabs and earlier Planning brief changes remain. No analytical, gateway, model or authentication behavior was changed.

## Acceptance and verification

All five cases in `frontend/e2e/dashboard-shell-alignment.spec.ts` pass at **320, 390, 768, 1024 and 1440px**. They check:

- Identical sidebar/header background colors with no gradient.
- Matching header top/bottom edges and vertically centered 44px controls, using the longer “Recorded sales overview” title from the screenshot.
- Expanded/collapsed desktop edge alignment, open mobile drawer and fully completed closure, and close-button inset.
- Product Sales tab retention, consistent shell color across all dashboard destinations, and no sideways page overflow.

From `frontend/`:

```powershell
node node_modules/@playwright/test/cli.js test e2e/dashboard-shell-alignment.spec.ts --workers=1 --reporter=line --output=../outputs/shell_alignment_20261124/final-previews
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/eslint/bin/eslint.js e2e/dashboard-shell-alignment.spec.ts
```

Final result: **5/5 browser cases**, frontend TypeScript and focused ESLint pass. `git -c core.whitespace=cr-at-eol diff --check` passes. Final desktop, phone and open-drawer screenshots were visually inspected. `verification.json` binds these checks to source hashes and the checked branch/HEAD.

Initial attempts remain visible: the first two five-case runs passed two and failed three mobile-centering checks. Computed geometry showed a legacy `align-items:flex-start` and automatic flex basis; removing those conflicts fixed the offset. The longer title then exposed wrapping at 320px (one failed / four passed); zero flex basis and explicit title wrapping resolved it. The reviewed and final five-case runs pass. Intermediate previews photographed a closing drawer; final captures wait for the drawer's edge to leave the viewport. Do not treat early failures as passing runs.

## Previews and limits

- [Desktop fixture](shell-desktop-fixture.png)
- [Phone fixture](shell-phone-fixture.png)
- [Open mobile drawer fixture](shell-drawer-fixture.png)

These screenshots use synthetic fixture data. The harness does not load the production logo image; the live image asset was not changed. The long title is set by the test to reproduce the user's screenshot; application heading wording is unchanged. Fresh signed-in live analytical acceptance, a production build and deployment were not performed. Dev servers were preserved and no shared `.next` build ran.

## Recovery and handoff

Pre-change byte copies and SHA-256 manifest: `.cache/restore-points/shell-alignment-20261124-132057/`. Compare later edits before restoring `frontend/app/overrides.css`; that snapshot preserves all earlier uncommitted Planning brief styles too. Reconcile dated documentation instead of overwriting later entries. New regression coverage is isolated in `frontend/e2e/dashboard-shell-alignment.spec.ts`.

Applied/reused guidance: worker operating model, execution contract, Frontend Engineer role, frontend/coding/testing/technology-stack standards, UI design rules, installed Next CSS guide and scoped project-memory/current-state/testing guidance. Local shared memory is unavailable because `.codex/obsidian-memory.local.json` is absent; the fallback turn record is under `turns/` here. Changes remain local and uncommitted.

Next action/owner: user refreshes the running dashboard and reviews the matching header/sidebar.
