# Dated-capacity interface and native workflow evidence — 30 October 2026

Scoped technical delivery; full MedShield/WP9 acceptance remains open. Accountable
role: Orchestrator, with frontend implementation, QA and documentation performed
sequentially by the same agent. Review mode: self-review, no separate reviewer.

## Readiness, impact and plan

The migration workspace's dirty tree and existing receipts were inspected before
editing. Gateway PID9928 (tsx parent34604) and Next dev PID31248 (parent13860)
belonged to this checkout. They were left running; no concurrent Next build or
restart occurred. Connected project memory was validated and read. The preserved
workspace, chapter edits and existing originalItemizedSource test were outside
write ownership. The old182 backend/149 Python/17-verifier receipts retain their
own execution dates; this packet does not relabel them as new runs.

Business goal: reviewers can enter an optional dated purchase cap, distinguish
zero from omission, understand joint conflicts and retain only current validated
results. Example: two packs of three units consume six purchase-capacity units;
a five-unit cap must report a conflict. Existing stock and expected receipts do
not consume this purchase cap. Unit labels are entered assumptions, not conversions.

Plan executed: inspect contracts/consumers → add opt-in template/help/import checks
→ reconcile fixed and selected full-pack readback → exercise compiled actual
handlers/gateway → independently enumerate captured examples → test actual
authenticated downloads/recovery → update canonical guidance and memory.

Architecture/data/security impact: frontend validation/export only; no gateway,
schema, analytical source, auth, model, activation or procurement-policy change.
No new dependency, analytical fallback, training-on-request or cloud rollback.
Databricks Gold remains the runtime analytical source; user-entered scenarios
remain assumptions. JSON text is rendered through textContent.

## Delivered behavior and acceptance

`frontend/services/api/operating-input-review.ts` now emits `capacity_help` in the
template while omitting both optional root fields by default. Import validates
numeric integer0–1e9 capacity and matching trimmed product units. Null, strings,
Booleans, fractions and orphan labels reject. The review retains a labeled
`purchase_capacity_constraint`; exported JSON also retains `entered_snapshot`.

Fixed review validates returned cap/evidence/storage identity, products, pack
sizes, total proposed units and used/remaining arithmetic. A negative remaining
value requires infeasibility and an explicit capacity conflict. Feasibility and
conflicts must agree. Selection additionally checks the declared constraint,
selected full-plan verification and unchanged input snapshot except selected
receipt quantities. Arrival/expiry dates, cap, budget and other inputs cannot
silently change. JSON object-key order is immaterial.

| User acceptance | Result | Observable evidence |
|---|---|---|
| 1. Omission preserves legacy; explicit zero stays zero | Pass | Compiled omitted/0/2/5/7/20 cases; actual zero and uncapped JSON downloads. |
| 2. Compatible declared units; no conversion | Pass | Invalid/orphan/mixed inputs reject before server calls; trimmed labels pass; native mixed-unit import disables review/export. |
| 3. Fixed review reports capacity with budget/expiry/service | Pass | Compiled simultaneous-conflict case; native fixed10/6 reports remaining−4 and conflict. |
| 4. Selected constraint and full packs agree | Pass | Actual gateway/compiled handlers; independent finite enumeration; native6/6 selection, zero packs at cap0, selected snapshot/export checks. |
| 5. Missing/inconsistent requested-capacity response cannot succeed | Pass | Missing/altered cap, units, labels, flags, rows, selected inputs, dates and full-plan readback reject; exported server result is null. |
| 6. Source/input changes clear results and exports | Pass | Compiled event/source failure/in-flight invalidation; native horizon/cap edits and source reload clear results/export/acknowledgment. |
| 7. Compiled checks use actual handlers/gateway | Pass | New58-case harness transpiles production module and invokes actual reviewDatedPlan/selectDatedPlan. |
| 8. Existing dated/ordinary behavior retained | Pass | Existing operating-review checks,45 focused backend tests,33 ordinary compiled capacity cases, FEFO/proposed-lot regressions and actual ordinary/draft downloads. |

## Actual checks and identities

`checks.json` and `review-checks.json` retain commands, start/end times in
Asia/Manila, exit codes and logs. `reviewed/results.json` binds the final checked
frontend/harness/gateway source hashes.
`manifest.json` binds this scoped dirty-tree evidence; HEAD alone is not its identity.
The initial57-case run passed; content-order self-review added a58th case and a
feasibility/conflict guard before the scoped checks. A final trimming probe
incorrectly expected padded product names to pass the existing selector; its
failed attempt is retained in `self-review-first-attempt.txt`. The frontend now
preserves fixed-review trimming; the corrected probe verifies selection rejection
and exact-label recovery. All58 cases then pass on the final source. No failed
attempt is counted as a pass, and no gateway validation was changed.

- 58 compiled dated cases: `reviewed/results.json`, `reviewed/captures.json`.
- 33 ordinary capacity/draft/gateway/CSV cases: `compiled-ordinary.txt`.
- 45 backend tests: `backend-focused.txt`; dated/ordinary planning only.
- Final frontend TypeScript and full lint: `reviewed-types.txt`, `reviewed-lint.txt`.
- Existing operating snapshot:24 rejected-input cases plus isolated lifecycle
  checks, `compiled-legacy.txt`. Existing FEFO54-case/11-rejection and proposed-lot
  162-case/10-rejection scripts also passed; their default generated outputs are
  regression fixtures, not newly sealed historical studies.
- 72 separate Fraction/enumeration checks: `verify.py`, `reviewed-independent.txt`.
- 151 checks over actual three dated JSON reviews, two ordinary CSVs, one draft
  and18-row Decision Board/table: `verify_native.py`, `native-verification.txt`.

Reproduce into new destinations (from backend):

```powershell
node --import tsx ../frontend/e2e/dated-capacity-contracts.cjs ../outputs/new_dated_capacity_ui
node --import tsx ../frontend/e2e/planning-capacity-contracts.cjs ../outputs/new_ordinary_capacity_ui
```

From root, verify this retained packet:

```powershell
python -X utf8 outputs/wp9_dated_capacity_ui_20261030/verify.py
python -X utf8 outputs/wp9_dated_capacity_ui_20261030/verify_native.py
```

`run_checks.py` is the receipt of this scoped execution; its named output
destinations are already occupied. Use new destinations for another capture.
Native repetition uses a freshly downloaded source-bound template, not an old
checksum edited to bypass source checks.

## Native scope and limitations

Fresh browser discovery and a new localhost tab succeeded with an existing
signed-in Admin session. Earlier disabled-access receipts are historical.
`native/` retains the actual template, explicitly synthetic operating inputs,
downloaded JSON/CSVs and table capture. All labels remain `synthetic QA units`;
no product-unit, stock, supplier, demand or operating fact was inferred.

Native dated observations: fixed10/6 units is infeasible; selected6/6 spends₱3
with30% weighted fulfillment; cap0 selects no packs; omission selects full20
scenario units with100% fulfillment. Mixed-unit import clears old results and
disables review/export; valid reimport recovers; horizon changes invalidate.
Ordinary balanced allocation reconciles cap6/0 to CSV; actual draft load restores
cap6 and clears results/acknowledgment. All synthetic inputs were cleared through
source reload, budget/horizon defaults restored and viewport override reset.

The live Decision Board loads18 rows and its actual CSV matches DOM cells and
the retained source-bound response. One regional financial/STL row is available;
17 rows remain unavailable. Reload locks export. This verifies the existing
bounded board, not integration of absent forecast/classifier/clinical/account
contracts, a new forecast issue or human acceptance.

Requested viewport sizes1440×900 and390×844 produced measured document widths
2110 and555 CSS pixels respectively. The narrow dated panel measured493px with
no internal horizontal overflow; controls wrapped. Screenshot/viewport scaling
and scroll clipping prevent a claim of exact-device390px visual completion.
Retained screenshots are observations, not full responsive/accessibility approval.
Other roles, actual service-outage recovery, full mobile/keyboard QA and controlled
remote rollback were not executed. Do not disrupt active services to manufacture
those checks. Actual inputs remain unverified; no company allocation/benefit claim.

## Documentation, paper and next owners

[Citation check](citation-review.md) verifies bounded metadata/primary guidance;
no A1–A9 numeric policy changes. [Paper insert](PAPER_INSERT.md) is an attributed
technical-evidence supplement; no concurrent chapter file was edited. The
[prepared review supplement](review-preparation.json) has null SUS responses,
score, reviewer and adviser decision. Only actual people can fill those outcomes.

Dependency order remains: engineering/model owners build source-bound Gold
research contracts and forecast/classification/priority consumers; reviewed
territorial/unit/clinical/availability/account/as-of inputs enable the remaining
real evaluations and compatible-unit study. QA completes exact-device/all-role/
recovery/controlled rollback; researcher completes citation/manuscript assembly;
client/adviser conduct attributable review. Known unavailable operating records
remain explicit constraints, not repeated intake requests. Unimplemented adapters
are engineering work, not disguised as completed or purely human-approval gates.

Skills applied: `.skills/product-management-frameworks.md` and
`business-analysis-frameworks.md` for sequence and observable acceptance;
`architecture-patterns.md`, `technology-stack.md`, `backend-standards.md` for
Gold/gateway/offline boundaries; `frontend-standards.md` and UI design rules for
states/help/text rendering; `analytics-frameworks.md` for compatible units and
claim labels; `coding-standards.md`/`testing-standards.md` for actual-handler and
independent checks; `documentation-standards.md` for canonical status and bounded
paper/review handoff. Computer-use guidance informed fresh native discovery.
