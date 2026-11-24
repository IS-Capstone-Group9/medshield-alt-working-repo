# Product Sales for nontechnical users — 24 November 2026

Owner: Frontend Engineer; self-reviewed, no delegation. The user asked what else Product Prioritization should improve, requested comparison with the fixed tabs, and clarified that the page must be understandable and easy for nontechnical people. State: implemented; fresh browser verification remains unavailable.

The source comparison used `overview-monthly-layout.ts`, `area-workspace.ts`, their shared styles and current records. The useful patterns are a clear task per view, a short explanation of the figures and coverage, and detailed evidence available when needed.

| Observed Product gap | Change |
|---|---|
| Different sidebar/page names and an ABC/Pareto subtitle | Product Sales title and a plain purpose sentence |
| Product explorer does not immediately say what to do | Sales summary / Find a product / Planning studies; each starts with a question and short explanation |
| Financial shorthand assumes prior knowledge | Closed What these figures mean guide; gross margin, cost coverage, K/M, recorded names and grouping explained with illustrative examples |
| Unavailable margin gives little direction | “Not enough matching sales and cost data.” |
| Positive amounts, labels and full-population jargon | Plain table/filter/chart wording with an explicit sales-before-adjustments basis |
| Study terminology and purchase implications unclear | Plain study topics, dates/results caveat, current-stock/lead-time/expiry reminder and retained candidate/research limits |

## Changes and boundaries

Production changes are in `product-sales-workspace.ts`, `descriptive-products-runtime.ts` and the Product entry in `dashboard-enhancement-listeners.ts`. The three-view structure, filters, selected tab state, keyboard handlers and full-width evidence behavior remain. The existing technical evidence stays available in its closed section. Non-workspace analytical consumers keep their original table/chart labels.

The KPI sources and values, gross-margin formula, A/B/C thresholds, positive-sales denominator, category/inclusion filters, Top 3/6 values, exact evidence, CSV population and source failure behavior were not changed. Grouping still does not set buying priority or approve an order. Candidate labels remain; the guide explains them. Gross margin is explicitly distinguished from net profit. The 20% / ₱20-per-₱100 and ₱1.5M examples are marked as examples, not live values.

## Verification

Passed from `frontend/`:

```powershell
node e2e/product-evidence-contracts.cjs
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/eslint/bin/eslint.js services/api/product-sales-workspace.ts services/api/descriptive-products-runtime.ts services/api/dashboard-enhancement-listeners.ts e2e/product-page-layout.spec.ts e2e/product-readability.spec.ts e2e/product-evidence-expansion.spec.ts e2e/dashboard-shell-alignment.spec.ts
```

The isolated check executes the actual table renderer, syntax-checks the complete Product script and retains signed/zero/unavailable values, evidence hierarchy, lifecycle, drilldown arguments and legacy behavior. Output: `renderer-check.log`. CRLF-aware diff checking passes. Source hashes and preservation checks are in `verification.json`.

Browser tests were updated for the renamed tabs, purpose text, guide open/close, plain table headers, missing-cost explanation and planning boundary. Existing scope/value/export/state checks remain. They are **unrun**: automatic approval review previously failed on the account usage limit. No browser launch bypass, fresh screenshot, geometry/keyboard pass or signed-in analytics acceptance is claimed.

Pending browser run, from `frontend/`:

```powershell
node node_modules/@playwright/test/cli.js test e2e/product-page-layout.spec.ts e2e/product-readability.spec.ts e2e/product-evidence-expansion.spec.ts e2e/product-prioritization.spec.ts e2e/dashboard-shell-alignment.spec.ts --workers=1 --reporter=line --output=../outputs/product_plain_language_20261124/browser
```

## Recovery and handoff

Pre-edit byte backup/manifest: `.cache/restore-points/product-plain-language-20261124-144819/`. Compare later changes before restoring, especially the Product workspace and runtime that already contained prior fixes. Reconcile dated docs rather than overwriting them. Existing backend, Overview, Area, Planning brief and shell styles remain unchanged. No production build, process restart, branch switch, commit, push, warehouse write or model/publication change.

Applied/reused guidance: Frontend Engineer role, worker model/execution contract, frontend/coding/testing/technology-stack standards, analytics frameworks for exact bases/coverage, UI design rules, installed Next CSS docs and scoped project memory/current-state/testing guidance. The local memory pointer is absent; the fallback turn record is under `turns/` here.

Next action: user refreshes Product Sales and reviews the simplified wording. Browser QA remains pending when automatic approval review is available; no user-research result is claimed.
