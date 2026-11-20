# Planning release integrity — 25 October 2026

Continued the prior process-completion work with a source-integrity repair and
fresh planning checks. User manual QA remains deferred by request.

The planning checksum previously covered ranking rows only. If those rows stayed
equal after a dataset, source version, mapping, financial release, scope or
historical-window change, an older draft could still match. The checksum now
binds these identities as well as every ranking row. The solver reloads the
shortlist and rejects a stale request; draft loading likewise rejects the old
checksum before changing any inputs. Rank values and allocation arithmetic are
unchanged. No database/schema write or model change was needed.

Refresh the dashboard before using Planning. Earlier drafts carrying the old
row-only checksum must be replaced with a freshly reviewed draft; do not edit
their checksum to make them appear current. Decimal/exponent input text that
the browser accepts, such as `.25` and `1e3`, can now be saved/restored intact.
Existing blank, zero, acknowledgment-reset and solver validation behavior stays
in force. Drafts remain unverified assumptions, not operational records.

## Actual verification

- [Thirteen backend cases](backend-final.txt) pass: stable same-evidence hashes;
  changed fact/dataset/policy/source/catalog/geography/scope/window/ranking rows;
  financial manifest/serving identity; unchanged hand-solvable allocation;
  stale solve rejection; actual shortlist reader populated/empty/outage paths;
  existing planning numerical validation.
- [Fresh warehouse/gateway checks](live-verification.json): 40 checks pass using
  the approved financial source and current Quezon shortlist, October 2025–
  September 2026. Five actual product labels are bound to the checksum. All
  entered demand, stock, reserves, packs, costs and supplier limits in this QA
  exercise are **synthetic test inputs**, not actual operating data. The expected
  spend is ₱55, with 100% entered-demand fulfillment and one protected unit per
  product. Zero-budget and infeasible-minimum cases behave as expected; the
  actual gateway wrapper rejects stale checksums.
- [Six browser cases](browser-attempt1.txt) pass, including all current-source
  research/workflow cases and the existing planning calculator case. The new
  warehouse replay reconciles request numbers, result CSV and draft source
  identity. A simulated release change retaining identical product values
  rejects the prior draft; same-source restore succeeds and clears review/result.
  Decimal/exponent input text survives round-trip. Desktop/490px layouts fit.
- Backend script types, frontend types and scoped ESLint pass. Exact checked
  source identities and local-link/whitespace results are in [verification](verification.json).
- [Desktop](planning-desktop.png) and [side-panel](planning-side-panel.png)
  previews were inspected. They replay fresh warehouse data and synthetic
  assumptions; no authenticated live UI walkthrough is claimed.

The [warehouse shortlist](warehouse-shortlist.json) retains release/source and
ranking evidence. [Scenario control](synthetic-scenario-control.json) is
explicitly marked synthetic. Reproduce the read-only module check from backend
with `node --import tsx ../outputs/planning_release_integrity_20261025/live-check.mjs`.
No purchase or procurement system call occurs.

## Scope, ownership and remaining work

Root/Orchestrator owns this bounded repair; supporting implementation,
analytical, frontend and QA work was performed sequentially as self-review.
[Plan and applied guidance](PLAN.md). No subagents or independent reviewer.
Changed source: gateway planning identity helper/shortlist binding and tests;
frontend draft numeric validation and integrated replay; canonical API,
Current State and Testing guidance. Existing unrelated dirty-tree changes and
running services were preserved. No production build ran while Next dev was active.

This closes the identified stale-release draft/solve gap and tests the current
planning path. The [prior workflow handoff](../workflow_completion_20261025/README.md)
retains the Forecast/historical/sales delivery, candidate publication boundary
and real operational dependencies. Missing verified quantity, inventory,
supplier, lead-time and expiry inputs still prevent dependable operational
recommendations. Forecast operational approval, original-objective acceptance
and manual QA are separate. Next: Adrian reviews the app later; engineering
handles reported issues, and source/model/operations owners resolve actual
inputs/decisions when available.
