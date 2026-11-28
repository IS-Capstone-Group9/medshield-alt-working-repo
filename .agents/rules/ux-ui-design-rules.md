# Senior Enterprise UX/UI Product Design Rules

This document outlines constraints and design guidelines for creating highly functional, production-ready enterprise interfaces that are clean, professional, and optimized for data density and user utility.

---

## 1. Visual Restraint & Realism (No "Dribbble" Trends)
*   **No Faux Trends:** Do NOT use glassmorphism, excessive neon gradients, neon glows, or floating elements that lack a physical hierarchy.
*   **Purposeful Palette:** Avoid over-saturating colors. Stick to a strict, purposeful color palette consisting of:
    *   1 primary brand color (e.g. standard dark blue or slate).
    *   Standard semantic colors for statuses (Alerts/Errors = soft red, Warnings = soft amber, Success = soft green).
    *   A clean grayscale spectrum.
*   **Canvas vs. Card Layout:** Use a grounded card layout where the main page canvas is a soft, cool light gray (e.g. `#F8FAFC` or `#F3F4F6`) and all data containers and cards are pure white (`#FFFFFF`).
*   **Subtle Shadows:** Drop shadows must be ultra-subtle, realistic, and used ONLY to establish z-index depth hierarchy, never as decoration.

## 2. Functional UX Logic (Form Follows Function)
*   **Data-Appropriate Visualizations:** Do NOT use complex, flashy charts (like 3D graphs, radar charts, or multi-axis circles) if a simple bar, line, or metric-card is faster for a user to read.
*   **Standard Utility Icons:** Do not generate fake "squiggles" or placeholder blobs for icons. Use clean, recognizable standard utility icons (e.g. standard SVG line-art icons).
*   **Interactive Conventions:** Every button, dropdown, tab, and input must follow standard web conventions. Clearly distinguish primary, secondary, and tertiary actions with appropriate colors, borders, and weights.

## 3. Authentic UX Writing (No AI Buzzwords)
*   **No Buzzwords:** Do NOT use AI marketing buzzwords (e.g., "elevate," "synergize," "seamless," "paradigm-shifting," "harness," "empower").
*   **No Placeholders:** Do NOT use 'Lorem Ipsum' or alien text.
*   **Plain English Microcopy:** Write crisp, functional, human-like microcopy. Headers must be direct and plain (e.g., "Revenue by Territory" instead of "Comprehensive Territorial Financial Analytics Overview").

## 4. Code & Architecture (HTML/React/Tailwind)
*   **Semantic HTML:** Write clean, semantic HTML. Do not nest `<div>` tags unnecessarily to avoid "div soup." Use appropriate `<header>`, `<main>`, `<section>`, `<nav>`, `<aside>`, and `<footer>` tags.
*   **Interactive States:** Explicitly code styles for `:hover`, `:focus`, and `:disabled` states for all buttons and inputs.
*   **Resilient UI:** Build with empty states, pagination, search results, and loading states in mind, rather than just the "happy path" of perfect data.

## 5. Default results and text

Apply across all MedShield dashboard pages and their task views.

- **Keep the MedShield design.** Reuse the existing typography, color and spacing tokens (`--ms-navy: #0f2a44`, `--ms-card-border: #d5dee9`, `--ms-card-radius: 12px`, `--ms-card-inset: 20px`), card styles, navigation, filters and responsive layout. Keep chart controls next to the result they change.
- **Topbar-only page titles.** Display each page's title and subtitle once in `.topbar` (`#topbar-title` / `#topbar-sub`), matching the Sidebar navigation label exactly. Do not duplicate the page `<h1>` inside the page body; place only slim scope/status/action toolbars (`Exports ▾`, `Filters`) above the tabs or primary card.
- **Consistent card header bars & segmented tabs.** Use full-bleed `#0f2a44` dark-navy header bars on top-level primary cards across all 9 pages (keeping KPI tiles, disclosures, and nested sub-cards light) and one unified white-tray + `#0f2a44` active pill segmented tab style across all tabbed pages.
- **Lead with the result.** Give each task one primary chart, ranking, table or status panel. Use up to four headline metrics where they answer distinct questions. A short ranking can sit beside a trend when it adds information and stacks cleanly on a phone.
- **Keep essential context visible.** Use a short title and labels. Put the unit, active dates or population, and any interpretation-critical coverage or evidence status next to the result. Add one short finding only when it helps the reader interpret the data.
- **Use Details for depth.** Give each result one place on the page. Put repeated summaries, methods, secondary charts, source identities and exact chart values behind a named disclosure. Keep a table visible when inspecting records is the task. Reuse the existing control IDs, disclosures and export paths.
- **Keep the data truthful.** Generate figures from the existing analytical source. Retain the evidence labels for recorded data, derived values, candidate forecasts, proxies and entered scenarios. Preserve signed adjustments, observed zeros, partial periods and missing values. Show the unavailable state when a required source fails.
- **Make the result readable.** Give every chart readable labels, an accessible name and exact values available by keyboard. Distinguish series with text or line styles as well as color. Stack on narrow screens and use bounded scrolling for record tables.

## 6. Chart choices

- **Trends and ranges.** Use lines for ordered periods. Keep gaps visible. Distinguish recorded values from candidate estimates with labeled series and mark the forecast cutoff. Show a range band only when the source supplies bounds.
- **Ranks and changes.** Use horizontal bars or a ranked list for named entities. Use columns for a few periods and signed bars with a zero line for increases, decreases and adjustments. Use a common scale for amounts that readers must compare.
- **Parts of a whole.** Use a single-ring donut for two to four nonzero, mutually exclusive parts of one reconciled positive total with a common unit, population and period. Label the denominator and provide exact amounts and shares. Use raw amounts for segment sizes, keep observed zeros in Details and show unavailable when the basis fails. Use stacked bars for additive totals, 100% stacked bars for compatible composition comparisons, and signed bars when values cross zero.
- **Targets and status.** Use a labeled value, a progress bar for a verified whole, or a bar with an explicit target marker. Use separate status rows for independent checks. Prefer simple charts and tables for multi-metric comparisons.

Use the [page rollout plan](../../docs/ANALYTICS_TAB_OUTPUTS.md#visual-rollout-plan) when applying these rules to existing views.
