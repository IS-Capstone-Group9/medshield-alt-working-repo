# Growth & margin chart-width advice — 26 November 2026

- Summary status: recorded.
- Time: 22:43 Asia/Manila (UTC+08:00), 26 November 2026.
- Request/workstream: user asks whether each Growth & margin chart should have its own wider section because monthly bars would become crowded. Explicitly a question, not an implementation request.
- Owner/outcome: BI Specialist with reused Frontend/UI guidance. Advice delivered; no product, mockup, calculation, source data or canonical status changed.
- Recommendation: use two vertically stacked, full-width sections for Sales growth and Gross margin in both intervals. Keep sales changes as signed bars and margin history as a line. Consistent placement helps readers switch Yearly/Monthly without relearning the layout. Deeper breakdowns stay under Details.
- Readability boundary: full width does not make the full 2017–2026 monthly history sparse. Offer an explicit, clearly labeled recent-month range (for example 12 months), retain longer/all-history access, and keep exact values available. Do not silently truncate selected data or imply omitted/missing periods are zero. Thin tick labels rather than removing plotted observations.
- Evidence: current `sales-growth-layout.ts`, responsive Growth grid in `frontend/app/overrides.css`, `diagnosticMarginRows` in `current-year-runtime.ts`, and existing growth chart renderer/table in `sales-diagnostics-runtime.ts`. Current margin grain follows the interval, so the concern applies to actual monthly density, not only the mockup. This is a design recommendation, not a fresh layout/browser verification.
- Skills/guidance reused: `.skills/analytics-frameworks.md`, `.skills/frontend-standards.md`, `.agents/rules/ux-ui-design-rules.md` and the shared worker/execution contract. Self-review; no delegation. No application tests/build needed for advice only.
- Memory/status: local Obsidian pointer remains absent; this repository record is the dated fallback. Existing dirty changes preserved. Next action: user decides on the proposed full-width layout; no automatic mockup revision or app implementation was authorized by this question.
