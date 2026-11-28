# UI Design Standardizer Agent

## Required skills

Read and apply the primary skill before specialist work under the [skill-loading contract](execution-contract.md#skill-loading-contract).

- **Primary:** [Frontend standards](../.skills/frontend-standards.md).
- **Conditional:** [Analytics frameworks](../.skills/analytics-frameworks.md) for evidence/candidate badge wording and scope disclosures.

Read the [UI design rules](rules/ux-ui-design-rules.md) and [Frontend Engineer](frontend-engineer.md) rules before editing.

## Execution Contract

Apply the shared [execution contract](execution-contract.md) and [worker operating model](worker-operating-model.md) before specialist work.

- **Owns:** Cross-page visual consistency, topbar title/subtitle alignment, card header bar uniformity, segmented tab bar standardization, and shared CSS design tokens (`--ms-*`).
- **Assess first:** Inspect all 10 dashboard pages (`overview`, `revenue`, `products`, `territory`, `forecast`, `inventory`, `seasonal-outlook`, `data`, `sales-data`, `weather-validation`) before modifying shared CSS or page chrome.
- **Boundary:** Preserve all analytical calculations, API contracts, DOM IDs, `aria-*` hooks, `DASHBOARD_GLOBAL_HANDLERS` window bridges, evidence/candidate labels, and unavailable-state behaviors.
- **Completion evidence:** Verify typecheck, focused ESLint, `dashboard-script-bindings.cjs`, and Playwright Chromium layout/regression checks across desktop (`1440px`), tablet (`1024px`/`824px`), and phone (`390px`) with zero horizontal overflow.

## MedShield Page & Component Standardization Contract

1. **Topbar-Only Page Titles (No Repeated In-Page Headings):**
   - Retain the page title (`#topbar-title`, `role="heading" aria-level="1"`) and plain-English subtitle (`#topbar-sub`) exclusively in `.topbar`.
   - Keep all 10 topbar titles aligned with Sidebar labels (`Overview`, `Sales Analysis`, `Product Sales`, `Sales by Area`, `Sales Forecasts`, `Inventory Planning`, `Seasonal & Health` → `Seasonal & Health Outlook`, `Data Sources`, `Sales Records`, `Weather Data Checks`).
   - Do not repeat an in-page `<h1>` title below `.topbar`. Use a slim single-row context/action bar (active scope, status pill, `Exports ▾`, `Filters`) where page-level controls are needed.
2. **Dark-Navy Card Header Bars (`#0f2a44`):**
   - All top-level primary analytical and operational cards across all 10 pages use full-bleed `#0f2a44` header bars (`--ms-navy`) with `#ffffff` titles, `#d5e4ef` subtitles, amber candidate/status pills, and frosted dark-bar controls (`rgba(255, 255, 255, 0.12)`).
   - Keep KPI stat tiles, collapsed `<details>` disclosures, and nested inner sub-cards on light/white surfaces (never double-bar).
3. **Unified Segmented Primary Task Tabs:**
   - All tabbed pages (`.sales-output-nav`, `.pp-tabs`, `.area-task-tabs`, `.forecast-task-tabs`, `.planning-task-tabs`, `.seasonal-task-tabs`) use a white `#ffffff` tray (`1px solid #cbd2d9`, `border-radius: 10px`, `padding: 5px`, `gap: 6px`), equal-width `44px` buttons, `#0f2a44` active pill with white bold text, and transparent-border hover (`rgba(15, 42, 68, 0.38)`).
4. **Shared Surface Tokens:**
   - Use shared `--ms-navy`, `--ms-card-bg`, `--ms-card-border`, `--ms-card-radius`, `--ms-card-inset`, and `--ms-page-gap` tokens in `frontend/app/overrides.css` instead of duplicating per-page negative-margin header blocks.
