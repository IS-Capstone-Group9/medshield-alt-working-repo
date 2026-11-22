# Area Prioritization mockup review — 22 November 2026

- Summary status: recorded
- Request: simplify the supplied Area Prioritization screens for nontechnical users, reduce wording and scrolling, and present a mockup before app changes.
- Accountable role: Frontend Engineer, with BI presentation guidance applied by the same agent.
- Scope: visual proposal only; no application implementation or analytical contract changes.
- Evidence: user-supplied screenshots; current source at revision 80f1fac in frontend/services/api/area-priority-panel.ts and area-classification-panel.ts; docs/CURRENT_STATE.md.
- Proposal: preserve page/menu names; separate Sales summary, Sales history and Seasonal context into tabs; three headline amounts; retain a visible 4.12% confirmed-area coverage warning; compact area bars and follow-up list; closed Details and Advanced settings.
- Acceptance: (1) summary fits one proposed desktop screen; (2) short plain labels and compact follow-ups; (3) coverage limitation remains visible; (4) no application changes before review. Visual proposal supplied through image generation; shipped layout, interactions, accessibility and mobile behavior remain unverified.
- Data limits: screenshot numbers illustrate the proposal, not a fresh live warehouse query. Confirmed-area and interpreted-province scopes must remain distinct. Seasonal context does not drive forecasts. Follow-ups do not authorize procurement.
- Checks: operating model, execution contract, frontend and BI role files, frontend standards, analytics frameworks, UI rules, current state and affected source reviewed. Existing frontend/package-lock.json edit preserved. CIM process inspection denied; no build or service operations performed.
- Memory limitation: .codex/obsidian-memory.local.json is absent, so the configured shared-memory turn record could not be saved. This repository record is a fallback evidence note, not a replacement memory connection.
- Review: self-review of proposal scope and wording; no separate reviewer.
- Next action: user reviews the visual proposal and identifies desired adjustments; implement only after design direction is accepted.
