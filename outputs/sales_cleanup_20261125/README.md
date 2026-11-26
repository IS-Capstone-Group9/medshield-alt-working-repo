# Sales Analysis presentation cleanup — 25 November 2026

Owner: Frontend Engineer, with BI presentation and QA guidance applied by the same implementer. Review mode: self-review. Repository revision: `d1bb3dc` plus the scoped dirty sources identified in `source-hashes.json`. The workspace already contained unrelated Product, Planning, test and documentation changes; those remain.

## Acceptance and delivered behavior

1. Balanced framing: 24px desktop / 16px phone content margins, 20px / 16px card padding and gaps, white cards and gray borders on the existing navy/blue shell. Growth's complementary charts share a desktop row and stack on narrower screens. Existing font and utility icons are retained.
2. Summary first: trend, monthly movement, growth, gross margin, historical-source charts and seasonal components have short response-derived findings. Methods, exact values and long tables sit under closed Details disclosures. Renderer-owned nodes/IDs and event listeners are moved rather than copied.
3. Selected output first: the territory baseline's primary chart and controls are no longer inside an extra disclosure. Date/interval changes immediately refresh the existing chart. Shared financial KPIs appear on Trend/Growth; unrelated independent study tabs start with their own content. Header scope explicitly distinguishes the historical pilot, full-history decomposition and separate territory controls.
4. Preserved analytical contracts: no gateway, warehouse, filter, formula or model activation changes. Existing monetary/unit meanings, missing-versus-zero behavior, partial-year labels, candidate status, scope limits and CSV identities remain. Trend and margin exact-value tables reuse the chart series / the same margin rows.
5. Shared actions: Filters and Exports retain one position on all Sales tabs; keyboard operation, CSV downloading and restoration on leaving Sales remain checked.

## Verification and limits

- Chromium self-contained regression run: **28 passed, 4 existing retired-selector tests skipped**, in `accepted-browser/`. Covered chart/filter/export agreement, signed and missing values, matched years, daily limitations, unavailable sources, keyboard navigation, all seven output tabs and 1440/1024/390px viewports. These use synthetic responses; they establish UI and calculation-consumer behavior, not current live warehouse acceptance.
- Final targeted layout runs pass **11/11** after correcting an inherited mobile KPI CSS override and moving the duplicate latest-margin badge into its calculation details (`reviewed-layout/`; prior final phone previews in `final-layout/`). Phone checks require full-width KPI cards and readable label dimensions, in addition to no page overflow.
- Frontend `npx tsc --noEmit` and focused ESLint on all changed runtime modules and the hook passed. Scoped `git diff --check` passed with `cr-at-eol` enabled for the repository's Windows line endings.
- Production build: sandboxed attempts failed first with a Node allocation error, then an EPERM creating `.next` output. An authorized build outside the sandbox passed compilation, TypeScript, static generation and route output. Final source verification is recorded in `build-final.log`.
- Earlier failures are retained in `baseline/`, `first-check/`, `verification/`, `layout-final/` and `final-browser/`: absent browser-path configuration; old assertions expecting Growth-only exports or vertical-only chart order; two harness readiness timeouts; a synthetic SO1 response marked unreconciled and correctly rejected by the existing source gate. Corrections changed the test expectations/fixture or presentation, without weakening source gates.
- Six historical-capture checks could not run: `outputs/so1_dashboard_20261025/test-views.json` (five checks) and `outputs/historical_comparison_ui_20261025/gateway-live.json` (one check) are absent. They were attempted and failed with ENOENT; the final self-contained run excludes the absent warehouse capture and uses a separately labelled synthetic SO1 test. No historical capture was fabricated and no live Databricks/authentication acceptance is claimed.
- Shared Obsidian memory is disconnected: `.codex/obsidian-memory.local.json` is absent. The dated fallback turn record is retained here; no vault was created or searched.

## Skills and contracts applied

- `.skills/frontend-standards.md` and `.agents/rules/ux-ui-design-rules.md`: responsive fit, existing theme, semantic controls, summary-first cards and detail disclosures.
- `.skills/analytics-frameworks.md`: correct measure/period labels, observational findings, scope separation and explicit analytical limitations.
- `.skills/coding-standards.md`: scoped controllers, existing nodes/IDs and renderer-owned calculations.
- `.skills/testing-standards.md`: focused behavioral regressions and explicit fixture/live/environment boundaries.
- `.skills/technology-stack.md`: existing Next.js/TypeScript and Chart.js runtime; no new package, server or provider.
- Canonical architecture, setup, testing, business definitions, descriptive analytics logic and current-state guidance were consulted. No trust boundary, publication gate or operational procurement behavior changed.

Next action: user reviews the updated page against the current live source. Any formal data/model/business acceptance remains with the existing named authorities.
