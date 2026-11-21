# Fresh silent accessibility verification — 1 November 2026

QA Engineer accountable; self-review, with previously applied Frontend Engineer repairs. Adrian explicitly requests verification without speech/Narrator. These are browser/keyboard/DOM acceptance checks; no reader setup, installation or speech observation. Original spoken AT01–AT10 remain NOT VERIFIED outside this requested scope.

## Scope and identity

HEAD 7ee2fd66cc68a1543d3b08720c86a624791cb06a plus current dirty source; [timestamp/file hashes/environment](SILENT_VERIFICATION_IDENTITY_20261101.json). Windows / Asia/Manila / existing Admin session / localhost:3000. Browser version and zoom not established. Requested viewport widths differed from observed CSS widths: desktop 1899 and narrow 500 were recorded. Narrow drawer and horizontal overflow were actually observed. Overrides reset after testing. Do not claim exact target-device certification.

Plan/criteria: enumerate all nine actual page controls; activate by keyboard; verify current/active state and closed-drawer isolation; inspect loaded research versus unavailable evidence; expand seven specified tables and measure arrow-key scroll/focus; preserve blank Planning inputs and check validation/export lock; test desktop/drawer Help modality/trap/Escape; verify ledger filtering and departure/revisit to a settled selected scope. Preserve failures and unverified intermediate states. No analytical inputs, role, source/model or business approvals changed.

## Fresh executed results

These silent checks are independently named SV01–SV10 to avoid presenting them as completed spoken AT cases.

| Check | Result | Actual observed evidence |
|---|---|---|
| SV01 Heading/landmarks | PASS | Source ready, Recorded sales overview heading; one main and nav landmark present after source reload. Weather and Planning h2 repairs retained. Actual heading speech not tested. |
| SV02 Nine-page navigation | PASS (sampled traversal) | All nine controls activated with Enter: Overview, Sales Diagnostics, Products, Areas, Forecast, Planning, Data Source, ledger, Weather. Active page IDs and aria-current=page match each. Tab to next control and Shift+Tab back exercised for every item; narrow drawer becomes inert after activation. Sixteen subsequent Tab samples skipped closed sidebar/hidden content. This is bounded traversal, not every control path. |
| SV03 Source recheck | PARTIAL / intermediate NOT VERIFIED | Existing Recheck source triggered a document reload (root absent in immediate observation), then root returned ready and Overview heading/main survived. Intermediate live loading/busy content too brief to capture reliably. No misleading stale-success assertion inferred. |
| SV04 Forecast states | PASS (inspected panels) | Financial and unit research retain Unpublished/no-operational-approval labels; unavailable forecast evidence explicitly distinct. Regional panel was still loading in an early sample; no full settled regional-readiness claim from that sample. |
| SV05 Four research tables | PASS | Expanded fixed-origin/monthly-refresh exact values and comparisons. Four distinct named regions, tabindex 0, headers/rows. Narrow ArrowRight moved each scrollLeft above zero while retaining focus. |
| SV06 Three unit tables | PASS | Baseline errors, scored-month sensitivity, historical predictions all named/focusable with headers and ampoule/error units; narrow arrows scrolled while retaining current region. |
| SV07 Blank Planning | PASS (sampled traversal) | Explicit All within selected cluster; five products. Expanded Optional model inputs; 90 product input elements all blank and named. Twenty-four real Tab/Shift+Tab samples stayed inside active Planning and outside inert/hidden content. Global budget/minimum defaults not modified. |
| SV08 Incomplete validation | PASS (observed guard) | Enter on Calculate with blanks and review unchecked: Calculating… then status “Confirm that inputs are scenario assumptions for review”. Export remained disabled. No acknowledgment or facts invented; numeric-field validation after acknowledgment not claimed. Previous no-solved-result observation remains inherited, not freshly recomputed here. |
| SV09 Help desktop/drawer | PASS | aria-modal=true on named dialog. Desktop three and narrow five Tab/Shift+Tab samples remained inside. Escape closed dialog; desktop returned Open help; drawer returned Open navigation with sidebar inert. |
| SV10 Ledger filter/revisit | PASS | Initial Showing 1–25 of 40,171; select 2025 immediately clears table to Loading transactions and status Loading selected transaction evidence. Settles to Showing 1–25 of 3,787, 25 rows, first date 2025-12-31. All nine headers use scope=col. Navigate Overview then back: selected 2025 and settled same scoped count retained. No speech/header association announced claim. |

## Measured narrow research scroll receipt

All seven regions remained focused, tabindex 0. scrollLeft starts at 0; smooth-scroll samples may be fractional and do not represent final maximum movement.

| Region | Visible / scroll width | ArrowRight observed scrollLeft | Table rows including header |
|---|---|---|---|
| Fixed-origin research monthly values | 438 / 680 | 45.87 | 10 |
| Fixed-origin research model comparison | 438 / 680 | 32.00 | 22 |
| Monthly-refresh research monthly values | 438 / 680 | 39.47 | 10 |
| Monthly-refresh research model comparison | 438 / 680 | 34.13 | 22 |
| Unit research baseline errors | 438 / 814 | 40.53 | 5 |
| Unit research scored-month sensitivity | 438 / 720 | 39.47 | 5 |
| Unit research historical predictions | 438 / 946 | 36.27 | 25 |

Tool-call observations in this chat are the execution source for these receipts; no raw sales records, credentials or full transcripts copied.

## Commands and failure recovery

- `node frontend/e2e/dashboard-navigation-contracts.cjs`: PASS, nine breakpoint cases.
- `node frontend/e2e/dashboard-help-contracts.cjs`: PASS, isolated keyboard/modal lifecycle checks.
- `node frontend/e2e/planning-scope-recovery.cjs`: PASS, four compiled fixture cases.
- Frontend `node node_modules/typescript/bin/tsc --noEmit --incremental false`: PASS, exit 0.
- Frontend ESLint on dashboard-markup.ts and prescriptive-planning-runtime.ts: PASS, exit 0.
- Scoped `git -c core.whitespace=cr-at-eol diff --check`: PASS, exit 0. Original mixed per-line newline conventions restored in the two prior repair files, reducing unnecessary formatting churn. No semantic product change this turn.

Initial listener inventory was empty; before startup, another service occupied ports. Duplicate backend startup failed EADDRINUSE and frontend detected existing Next dev (PID27904) and exited. Stopped only the failed watcher started by this turn; existing services preserved. No build performed. Existing browser-tab bind failed with browser.user unavailable; fresh tab reused existing signed-in browser session successfully. Products wait/Forecast DOM calls hit CDP deadlines; fresh observations recovered without counting failed attempts as passes. No account/role or authentication automation.

Existing live Playwright suites were inspected but not executed because their helper initiates a fresh login. Existing authorized browser session was used instead. No fresh axe scan or full 27-viewport audit claimed. Regional Forecast settled state, all Sales subtabs/filter combinations, complete physical-device/visual/contrast acceptance, real non-Admin identities, hosted rollback and matching hosted CI are not closed by this pass. Source busy transition remains the concrete silent-verification limitation.

## Skills and handoff

Reused current `.skills/testing-standards.md`, `.skills/frontend-standards.md`, `.skills/coding-standards.md`, `.skills/technology-stack.md`, UI rules, QA/Frontend role and execution-contract guidance: observable criteria first, bounded real keyboard checks, measured region scroll, no fabricated operating values, explicit inherited/fresh evidence and failure recovery. Browser operations used documented cua_repl APIs. QA owns optional deeper silent timing/visual coverage; Adrian is not asked to enable a screen reader. Original AT speech cases remain NOT VERIFIED, and broader Step3/project/business/model gates remain open.
