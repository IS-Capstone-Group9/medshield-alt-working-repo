# Growth Scenario verification — 24 November 2026, Asia/Manila

[Decision 036](../../docs/DECISIONS.md#036-customer-level-analysis-is-limited-by-source-confidentiality) records the
customer-identification limit. [Decision 037](../../docs/DECISIONS.md#037-growth-scenario-supports-so4-what-if-planning)
adds the Growth Scenario under SO4. Review was performed by the implementer against checkout
`2dca05cbc5be45572ef49eb7935fe8a47bbb4b3a` and its working-tree changes. The shared frontend on port 3000
stayed active. The shared gateway was listening initially and was absent on the final port probe. The smoke
test used its own gateway on port 5100.
[Structured receipt](receipt.json)

## Backend

- **Pass · 8 of 8, 0 failed or skipped.** From `backend/`, `node --import tsx --test tests/growthScenario.test.ts`.
  Covers hand-worked calculations, monotonic costs, staged costs and remainder, invalid JSON values, 400 and 503
  bodies, baseline mismatch, segment selection and evidence windows.
- **Pass · 756 of 756, 0 failed or skipped.** From `backend/`, `node --import tsx --test tests/*.test.ts`.
- **Pass · exit 0.** From `backend/`, `npx tsc --noEmit`.

## Frontend

- **Pass · exit 0.** From `frontend/`, `npm run lint`.
- **Pass · 15 of 15, 0 failed or skipped.** From `frontend/`,
  `npx playwright test e2e/growth-scenario.spec.ts e2e/planning-workspace.spec.ts --workers=2`.
  Six Growth Scenario cases cover results, screen and CSV values, 503 and retry, stale and in-flight clearing,
  390 px layout with 16 px panel gutters, and keyboard operation. Nine cases cover existing Planning workflows.
  Two initial multiline text assertions were corrected after checking that both results were visible.
- **Pass · exit 0.** From the repository root, `node frontend/e2e/dashboard-script-bindings.cjs`.
  The requested root-relative `e2e/` path has no file. The existing binding check is under `frontend/e2e/`.

## Isolated production build

**Pass · exit 0.** Ran [the existing isolated build script](../analytical_closeout_20261123/isolated_build.cjs)
with its logs directed here. Build ID `3jj59znXhfIWI0xCvWQAj`. The build used a temporary source copy and
a separate `.next`. Next.js warned that its dependency tracer could not trace some linked dependencies under
the temporary root. The `next start` smoke passed for login (200), its compiled asset (200) and the anonymous
dashboard redirect (307). A separate current-code gateway on port 5100 accepted the isolated origin on port 3100
and rejected the anonymous scenario POST (401).
[Build metadata](e14-frontend-build.json) · [Build log](e14-frontend-build.log) · [Smoke result](anonymous-smoke.json)

## Gold reader checks

**Pass · two cases.** The gateway reader ran directly against Databricks with the current VACUUM guard. Source
is decision 030's recorded-sales dataset
`e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`, pinned Gold v0. The approved
`sales_area_v1` view gives Government and hospital 94.6095% of eligible net sales for October 2025–September 2026.
At +50%, the multiplier is 1.47304766.

- **Q4 2026 baseline** · 328.5 routine receipts (278.0–378.0), ₱22,346,564.76 routine sales
  (₱15,610,528.99–₱36,827,102.83), and the October Government readiness reserve proxy of ₱6,629,989.74.
- **+50% cash-first** · 483.9 receipts (409.5–556.9), ₱32,917,555.02 routine sales
  (₱22,995,053.26–₱54,248,077.78), and ₱9,766,290.90 readiness reserve proxy.
  ₱3,136,301.16 in additional reserve held with zero stock cost. Remaining at baseline leaves a gap
  of 155.4 receipts and ₱10,570,990.26 in routine sales value if growth occurs.
- **+50% with a +20% stock stage** · The stage sizes 390.7 receipts and ₱26,574,960.86 in routine sales.
  Carrying cost is ₱108,273.37 and simulated expiry is ₱135,125.16 if growth does not occur. Their
  combined cost is ₱243,398.53. If full growth occurs, the stage leaves 93.2 receipts and ₱6,342,594.15
  in routine sales value above preparation.
- **Context** · Combined Government and hospital recorded net was up 180.90% in July–September 2026
  versus the same months in 2025. Q3 recorded 392 receipts, above the normal range of 233.1–311.5.

An independent Decimal calculation passed 38 numeric checks across the scenario arithmetic, expiry evidence
and client-growth documentation. It confirmed both authority flags, the reserve period, receipt coverage
classification and matching text in all three paper reading copies. [Inputs, raw aggregate results and release](gold-reader-results.json)

## Signed-in verification

**Blocked.** `MEDSHIELD_E2E_USERNAME` and `MEDSHIELD_E2E_PASSWORD` were absent from the process environment.
The next QA check is to run the cash-first and staged examples on the isolated build after credentials are supplied
in the launcher environment and compare the signed-in screen, gateway response and CSV. The direct Gold checks
and browser fixtures cover their respective data and interaction scopes. The scenario carries no purchase authority.

## Applied repository guidance

The Orchestrator used product-management and analytics frameworks to define the SO1/SO4 claims and evidence,
architecture and database standards for the approved views, backend and security standards for validation and
authentication, frontend standards and the UI rules for keyboard and mobile use, and coding, testing, technology
stack, documentation and DevOps standards for implementation, manuscript and build verification.
