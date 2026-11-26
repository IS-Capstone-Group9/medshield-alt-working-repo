# Frontend work plan for 24 November 2026

Prepared on 23 November 2026, Asia/Manila. Owner: the user as frontend contributor, with Codex assisting. Primary objective: SO5, the integrated dashboard. First page: Planning, supporting SO4. The first deliverable is one clear, verified scenario workflow from assumptions to comparison and export.

This plan is based on branch `medshield/update_frontend_03`, commit `88670b7419310c770de8e10a62f766c9ea304920`, plus the existing uncommitted Product Sales changes. Tomorrow's first step is to compare incoming group changes with this baseline and revise the plan before implementation. Resume this plan when the user returns; no unattended run or reminder is scheduled.

## Current code to preserve

- Planning already has Stock estimates and Build a scenario tabs, including keyboard navigation and retained input state.
- Example inputs are in a closed disclosure. Advanced weights and shared-unit inputs appear only when relevant.
- Assumption acknowledgment, invalidated results after input edits, disabled stale exports, draft handling and explicit source failures already have code and focused tests.
- The scenario form has numerous controls and a horizontally scrolling input table. Calculated output has five headline cards; the stock-only comparison is in supporting details. These are candidates for a clarity review, not confirmed defects.
- Product Sales has ongoing, uncommitted layout work. Preserve it together with existing CSS, tests, lockfile and current-state changes.

The source manifest and byte-for-byte copies of selected files are in [baseline.json](baseline.json) and `baseline/files/`. They are comparison evidence, not a full repository backup. Prior progress estimates remain provisional; this plan does not change any completion score.

## Compare incoming changes first

1. Read current root and applicable nested instructions, inspect Git status and available project tasks, and identify the checked-out branch, HEAD and intended group branch. Read this plan and baseline before editing.
2. Protect the current uncommitted work before integration. Inspect fetched commits without blindly pulling them into the dirty checkout. Use a separate checkout or branch when useful; retain the user's existing changes and choose the appropriate merge/rebase only after inspecting overlap.
3. Compare the saved working-copy files, today's commit, tomorrow's working tree and the incoming changes. Review Planning, shared CSS/runtime, Product/Area, Forecast, frontend types, API payloads, dependencies and tests where affected. A changed hash is a review signal, not a defect.
4. Give each planned task one disposition: **still needed**, **already supplied**, **needs adaptation**, or **blocked by an identified dependency**. Record the relevant incoming commit or file and the reason. Verify supplied behavior before removing a task.
5. If changes concern data or models only, check their effects on frontend labels, fields, units, dates and availability behavior. Their owners retain analytical calculations and model decisions.

Save the comparison as `UPDATE_COMPARISON.md` alongside this plan. Identify the new revision, relevant local changes, which tasks remain and the first implementation task. Do not repeat work the group has already completed.

If the push has not arrived, proceed with the current-version Planning walkthrough, screenshots and a small, isolated frontend improvement. Recheck overlap before integrating a later push. Incoming updates should not block independent work while waiting.

## First implementation target

Walk the existing Planning page on desktop and phone before choosing the smallest useful change. Use supplied API results and the existing scenario engine. Inspect the current frontend against these outcomes:

| Task | Frontend outcome | Observable completion check |
|---|---|---|
| P1 Explain the task | Users can distinguish source-derived stock estimates from entered planning assumptions and identify the next action. | Both tabs have clear purpose, scope and next action; pesos, estimated units and assumptions retain their actual labels. |
| P2 Clarify inputs | Required entries and units are understandable; optional policy inputs do not overwhelm the main task. | Required fields, blank versus zero, example inputs and assumption acknowledgment are clear. Errors identify the affected field or product and explain the next action. |
| P3 Explain results | The calculated result leads with a short finding and a few decision-relevant values, including the change from the stock-only baseline. | Existing budget, coverage and unmet-demand outputs are understandable without opening every table. Exact values, method status and tables remain available in Details. |
| P4 Preserve trustworthy state | Edits, failure and infeasibility cannot leave an apparently current result or export. | An input edit invalidates the previous calculation; invalid/infeasible cases have clear feedback; exports match the solved scenario and remain disabled when invalid. |
| P5 Make the workflow usable | The same task works on phone and keyboard without losing entries. | Tab changes retain inputs; focus is usable; the page has no horizontal overflow while wide tables have intentional accessible scrolling. |

Choose one bounded slice from P1–P5 after the walkthrough and incoming comparison. Reuse the current navy selection, cool-gray canvas, white cards and existing spacing conventions. Keep calculation and handler ownership intact. New inline handlers require the established global-handler/window bridge.

An unavailable source stays unavailable. Examples remain explicitly illustrative, and entered assumptions remain visible as assumptions. Modeled expiry exposure must retain its scenario-specific scope; never turn an unavailable metric into zero or a claimed measured benefit.

## Verification for the chosen slice

Use the smallest existing suites that cover the changed behavior. From `frontend/`, the starting candidates are:

```text
node node_modules/typescript/bin/tsc --noEmit
npm run lint
node node_modules/@playwright/test/cli.js test e2e/planning-workspace.spec.ts e2e/prescriptive-planning.spec.ts --workers=1
```

Adapt paths and commands after the incoming comparison. Ensure the required app/harness and browser are available; record environment failures separately. Add draft, capacity, surge or shared-page regressions only when the slice affects them. Preserve a current baseline failure instead of attributing it automatically to the new work.

Check desktop and phone, keyboard flow, incomplete inputs, zero values, feasible and infeasible scenarios, input edits, source loss/recovery and matching CSV. Inspect screenshots. Fixture checks establish UI behavior; authenticated source-to-display/export checks are a separate scope when available.

Inspect running tasks before a production build. Never run a build against the same `.next` directory while `next dev` is running. No build, model run, live data query or application test is required merely to save today's plan.

## Tomorrow's expected handoff

- A completed incoming-change comparison and an adapted task list.
- One implemented Planning frontend slice, with before/after evidence and the affected checks recorded.
- A concise list of genuine remaining frontend issues and dependencies, separated from data/model work.
- If Planning already meets the checks after the push, move to Forecast interpretation: make Outlook, Past accuracy and Research understandable, with clear period, units, reference and error labels. Preserve ongoing Product/Area work and include affected integration checks.

Frontend completion means the reviewed task can be completed, its result and limitations explained, and its matching output exported. Actual reviewer acceptance remains a recorded review step, not a conclusion inferred from code or passing automated tests.

## Resume instruction

Continue the 24 November frontend plan. Read this file and baseline, compare the group's latest changes first, update task dispositions, and implement the highest-priority remaining frontend slice. Keep the user's scope on frontend work and preserve existing local changes.

The [Objective 5 completion plan](OBJECTIVE_5_COMPLETION_PLAN.md) expands this first-day task into the full dashboard backlog and eight observable acceptance checks. Read both plans when resuming; the original code baseline remains unchanged.
