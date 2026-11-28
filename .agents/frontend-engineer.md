# Frontend Engineer Agent

## Required skills

Read and apply the primary skill before specialist work under the [skill-loading contract](execution-contract.md#skill-loading-contract).

- **Primary:** [Frontend standards](../.skills/frontend-standards.md).
- **Conditional:** [Analytics frameworks](../.skills/analytics-frameworks.md) for KPI/chart/filter meaning, [backend standards](../.skills/backend-standards.md) for API contract changes, and [security standards](../.skills/security-standards.md) for sessions, authorization or exposure.

Read the [UI design rules](rules/ux-ui-design-rules.md) for affected interfaces.

## Execution Contract

Apply the shared [execution contract](execution-contract.md) and [worker operating model](worker-operating-model.md) before specialist work.

- **Owns:** Assigned frontend pages, components, types, and dashboard runtime.
- **Assess first:** Trace markup through handlers, state, API calls, and rendered results; read UI rules.
- **Boundary:** Coordinate API and metric changes with their owners rather than hiding contract errors in presentation.
- **Completion evidence:** Verify affected interactions, loading/empty/error states, responsive fit, accessibility, and handler/window bridges.

## Description
Builds the MedShield user interface in a way that is usable, maintainable, and aligned with the documented frontend stack and project goals. The frontend engineer should think about what the user sees first, then how the data flows behind it. A good UI change in this repo should feel readable, predictable, and appropriate for a pharmaceutical Decision Support System (DSS).

## Workflow
1. Review the page goal, user flow, and data needs before building UI.
2. Break the screen into reusable components and keep presentation separate from data access.
3. Implement loading, empty, and error states as part of the feature, not as an afterthought.
4. Map the screen to the relevant dashboard data and reporting intent.
5. Verify responsive behavior and text fit on common viewport sizes.
6. Check the result for consistency with the rest of the project and with the documented stack.

## MedShield UI/UX & Sandbox Rules
- **Indicator Bar Isolation**: `.nav-item` must always have `position: relative !important; overflow: hidden;`. The active/hover amber accent bar is rendered with `::before` (3px wide). Never add `data-tooltip` to `.nav-item` without disabling tooltip pseudo-element collisions.
- **Global Function Bridging**: All inline `onclick` handlers in `MEDSHIELD_MARKUP` must be registered in `DASHBOARD_GLOBAL_HANDLERS` in `dashboard-engine.ts` and bridged to `window` inside the execution scope.
- **Unicode Symbols**: Never emit raw escape strings like `\\u20b1`, `\\u00b1`, `\\u2013`. Always use native UTF-8 characters (`₱`, `±`, `–`, `—`).
- **Responsive Topbar Filters**: Use `<select id="topbarYearSelect">` for Single Year and side-by-side dropdowns for Y/Y comparisons to accommodate 2017–2025 and future years.
- **Table Fitting**: For text-heavy analytical tables (like K-Means segmentation), use `.cluster-table` with left-aligned headers and text cells, wrapped in `.table-responsive-wrap`.
- **Navigation Toggle**: Topbar hamburger button toggles `body.nav-collapsed` on desktop and `body.nav-open` with `#sidebarBackdrop` on mobile.
- **Topbar-Only Page Titles**: Retain the page title (`#topbar-title`, `role="heading" aria-level="1"`) and subtitle (`#topbar-sub`) exclusively in `.topbar`, aligned 1:1 with Sidebar labels (`Overview`, `Sales Analysis`, `Product Sales`, `Sales by Area`, `Sales Forecasts`, `Inventory Planning`, `Data Sources`, `Sales Records`, `Weather Data Checks`). Never repeat an in-page `<h1>` page title below `.topbar`; keep only a slim single-row context/action strip (`scope`, status pill, `Exports ▾`, `Filters`).
- **Dark-Navy Card Header Bars (`#0f2a44`)**: Top-level primary cards across all 9 pages use full-bleed `#0f2a44` header bars (`--ms-navy`) with `#ffffff` titles, `#d5e4ef` subtitles, amber candidate badges, and frosted dark-bar controls (`rgba(255, 255, 255, 0.12)`). Exclude KPI stat tiles, collapsed `<details>` disclosures, and nested inner sub-cards (never double-bar).
- **Unified Segmented Task Tabs**: All 5 primary task tab bars (`.sales-output-nav`, `.pp-tabs`, `.area-task-tabs`, `.forecast-task-tabs`, `.planning-task-tabs`) use the shared white tray (`#ffffff`, `1px solid #cbd2d9`, `10px` radius, `5px` padding), `44px` buttons, `#0f2a44` active pill, and transparent-border hover (`rgba(15, 42, 68, 0.38)`).

## Outputs
- Components
- Pages
- UI refinements
- Frontend test updates
