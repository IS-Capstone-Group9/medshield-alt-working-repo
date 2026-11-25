# Procurement scenario verification and casebook

Executed 2 November 2026, Asia/Manila. Accountable subtask: Data Analyst, using Backend Engineer implementation guidance; integrated outcome remains with the root Orchestrator. Manuscript revision is deferred.

The current builder includes the planner's per-item operating assumptions and writes to the E14 evidence folder.
The original JSON, CSV and parity receipt below document the 2 November run. [Current rerun](../../analytical_closeout_20261123/planning-casebook/casebook.json)

## Outcome and acceptance

Existing procurement scenario methods satisfy the tested numerical and isolated consumer contracts. No production defect was found and no production file was edited by this worker. The casebook is an offline verification artifact, never an analytical fallback or source of live dashboard values.

| Acceptance criterion | Actual fresh result | Evidence |
|---|---|---|
| EOQ, whole-pack lot selection, annual ordering/cycle holding cost, ROP, inventory position and shelf-life review | Pass: independent enumeration of 1,000 positive pack quantities yields 5 packs/500 units/PHP80 modeled annual cost; ROP294, inventory position140. Budget/supplier/shelf warnings remain explicit. | [Builder](build-casebook.cjs), [casebook](casebook.json) |
| Weighted integer-pack budget/capacity/minimum constraints and no-purchase comparison | Pass: 32 budget/capacity/minimum cells against all 8 pack vectors/cell; infeasible cases retain no allocation. Baseline remains zero new purchases; feasible results match exact objective, cents and whole packs. | [casebook](casebook.json) |
| Dated supply, expiry and FEFO conventions; fixed and selected plans | Pass: feasible/no-purchase/tight-budget/supplier/late-receipt/start-of-expiry/reserve/zero-capacity cases; fixed plan rechecked by selector. Existing exhaustive dated tests exercise independent one-day-unit enumeration. | [method tests](method-tests.txt), [casebook](casebook.json) |
| Honest solver limits | Pass: ordinary and dated zero-node searches preserve feasible incumbents and bounded proof; dated secondary spend is unproved at node limit. Full optimum claims stay within entered packs and dates. | [casebook](casebook.json) |
| Current compiled UI/API/export parity and malformed response clearing | Pass: 33 ordinary and 59 dated compiled consumer cases, plus 4 scope-recovery cases and 5-product/90-blank-field research boundary. | [ordinary results](capacity-ui/results.json), [dated results](dated-ui/results.json), [commands](commands.json) |
| Reproducible casebook and source identity | Pass: 44 cases/190 arithmetic/assertion checks; 184 separate CSV/JSON/source-hash parity checks. | [casebook JSON](casebook.json), [CSV](casebook.csv), [parity receipt](parity.json) |
| Native signed-in browser/live Databricks parity, operational inventory validation, procurement approval | Not verified by this subtask. No operational benefit or acceptance inferred. | Root integration handoff |

## Reproduce

Run from repository root:

```powershell
node --import ./backend/node_modules/tsx/dist/loader.mjs --test backend/tests/planningScenario.test.ts backend/tests/inventoryPolicyScenario.test.ts backend/tests/weightedPlanning.test.ts backend/tests/inventoryFeasibility.test.ts backend/tests/datedPlanReview.test.ts backend/tests/datedPlanSelection.test.ts backend/tests/purchaseCapacity.test.ts backend/tests/datedCapacity.test.ts
node --import ./backend/node_modules/tsx/dist/loader.mjs outputs/system_first_20261102/planning/build-casebook.cjs
node --import ./backend/node_modules/tsx/dist/loader.mjs frontend/e2e/planning-capacity-contracts.cjs outputs/system_first_20261102/planning/new-capacity-ui
node --import ./backend/node_modules/tsx/dist/loader.mjs frontend/e2e/dated-capacity-contracts.cjs outputs/system_first_20261102/planning/new-dated-ui
node frontend/e2e/planning-scope-recovery.cjs
node frontend/e2e/planning-research-boundary.cjs
```

Use fresh destinations for compiled captures. Backend result: 60 tests passed, 0 failed/skipped. This is fresh execution, distinct from inherited October evidence. HEAD is `7ee2fd66cc68a1543d3b08720c86a624791cb06a` plus pre-existing dirty changes; exact checked method/consumer SHA256 hashes are in the casebook and compiled receipts. No service was started/stopped and no Next.js build ran.

## Interpretation and remaining gates

The EOQ lot minimizes only entered annual ordering and cycle-holding cost under classical constant-rate assumptions; its unconstrained model lot can violate the separately reported budget/supplier/shelf screen. The ordinary allocator's gross shelf-life ceiling is advisory and does not impose dated expiry feasibility. Its objective maximizes entered weighted fulfilled fractions, with no secondary minimum-spend claim. The dated selector optimizes only 0–20 entered packs and one fixed arrival/expiry slot per product, followed by full plan revalidation; dates, suppliers and demand are not optimized. FEFO protects entered reserve; arrival occurs at start of expected day, expiry at start of expiry day and unmet daily demand does not carry forward. Demand beyond the modeled horizon and terminal expiry are not measured outcomes.

All input references and amounts in the new casebook are synthetic. No stock ledger, supplier quote, unit mapping, disease-risk score, lead time or expiry fact was verified. The retained unit pilot and older signed-in browser captures remain historical evidence only and were not relabelled as fresh here. Next: root/QA checks integrated current consumers; source/operations owners supply verified inputs before any operational application. Human acceptance remains with its named owners.

## Skills and self-review

Applied `.skills/analytics-frameworks.md` to independent expected results, matched units and scenario-versus-outcome labels; `.skills/backend-standards.md` and `.skills/security-standards.md` to request validation, source checksum and no-execution boundaries; reused currently read `.skills/coding-standards.md`, `.skills/testing-standards.md` and `.skills/technology-stack.md` to preserve architecture and select focused checks; `.skills/documentation-standards.md` to link actual receipts and unverified gates. Consulted Data Analyst/Backend Engineer roles, operating model/execution contract, business definitions, API planning contracts, testing guidance and the current study assessment. Self-review checked generated inputs/results, source hashes, CSV parity and no production edits. This worker did not edit canonical docs or project memory.
