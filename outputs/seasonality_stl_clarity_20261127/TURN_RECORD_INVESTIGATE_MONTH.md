# STL investigation month check — 27 November 2026

Summary status: recorded. Date context: Asia/Manila.

Request: explain why Seasonality/STL shows Investigate 2021-10 and whether a recent/current month can be investigated. Workstream: Graphs. Accountable role: Frontend Engineer; analysis-only review.

Outcome: question answered; no application change. At HEAD `4c447e0` with pre-existing dirty frontend/docs changes preserved, `stl-view-model.ts:32` selects the largest absolute residual. `stl-panel.ts:128` binds both the button label and click to that period. The month example and chart clicks only update the additive explanation (`stl-panel.ts:79-90`); they do not update the investigation target. Full-history STL intentionally ignores dashboard date filters. The screenshot ends September 2026; it does not establish that November 2026 data exists. A fitted current month requires matching provider rows rather than extrapolation or substitute data.

Existing workaround: after opening the investigation, its From/Through fields and Analyze dates action (`diagnostic-panel.ts:46-47,211`) accept a chosen period. This is a same-dates-last-year sales comparison, not a new STL fit or proof of the residual's cause. Desired follow-up: a fitted-month selector adjacent to Investigate, defaulting to the latest available fitted month, while retaining the largest-residual finding as a separate shortcut. Implementation was not requested in this check and remains proposed.

Checks: source trace of selection, click dispatch, date scope and diagnostic controls; screenshot coverage compared with current canonical presentation guidance. No runtime/browser/API checks or test suite run; live warehouse availability and actual current-month observations remain unverified. Process CIM inspection denied; fallback Get-Process returned no visible node/python processes. No services changed. Self-review only.

Skills applied: `.skills/frontend-standards.md` (accessible, scoped interactions), `.skills/analytics-frameworks.md` (historical versus current evidence and diagnostic limits), `.agents/rules/ux-ui-design-rules.md` (controls beside their result). Read execution contract, frontend role, project memory, current state and relevant descriptive guidance. The configured `.codex/obsidian-memory.local.json` connection is missing; shared Obsidian reading/writing unavailable. This repository turn record is the fallback.

Next action/owner: frontend owner can implement and verify selectable fitted-month investigation if requested; source steward/provider controls availability of newer observations.
