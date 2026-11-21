# Forecast retirement and local closeout — 6 November 2026

Accountable Orchestrator; Frontend/Backend/Database/QA responsibilities performed sequentially, self-review. Request: continue the recommended removal of the obsolete Stored predictive research section and complete its dependent checks. No commit, push, deployment, source pin, analytical values or model change.

## Delivered

- Removed the retired section from production `MEDSHIELD_MARKUP` and from the Forecast deferred-loader list. Its obsolete event is no longer bound by common dashboard interactions. The archival helper exits without a request when its panel is absent.
- Kept the historical renderer and backend unavailable contract. Historical renderer tests now explicitly mount an archival fixture; obsolete results are not available in the current dashboard.
- Updated the live spec to assert zero obsolete requests, absence of the retired section, HTTP 200 from every one of the eight active Forecast sources, a settled source-backed forecast, and responsive fit at 1440 and 390 pixels.
- Extended the existing backend inspection CLI with optional `--explain-monthly`: a fixed `EXPLAIN FORMATTED` of the same pinned monthly SELECT. It retains operator presence and hashes rather than raw plan text or source rows.
- Updated `docs/API.md` and `docs/DESCRIPTIVE_ANALYTICS_LOGIC.md` to describe the current behavior.

Changed files and byte hashes are in [identity.json](identity.json). All prior gateway runtime/test hashes still match Step 3. The original three user documentation files were not edited by this turn. At final review, CURRENT_STATE.md contained a newer analytical-improvement/workbook-reconciliation section and therefore differed from the earlier baseline; this was preserved, not overwritten or labelled unchanged. Other untracked refined-objective work was also preserved.

## Verification

| Criterion | Result | Command / evidence |
|---|---|---|
| Retired section absent and no obsolete request | PASS | Five live repetitions; live-verification.json |
| All eight current Forecast sources load | PASS | Every live repetition asserts all eight HTTP 200 paths; zero HTTP errors |
| Desktop/phone fit | PASS in tested settled Forecast states | 1440/390 screenshots and document-width assertions on every live repetition |
| Local 20 s proposed benchmark | Observed PASS, not a contractual SLA | 13.332 / 14.111 / 12.079 / 11.076 / 10.092 s |
| Archival renderer / forecast validation / chart initialization | PASS, 23 cases | Initial fixture run; these unaffected cases passed |
| Deferred recovery, publication limits and absent-panel guard | PASS, 7 cases | recovery-final.log after correcting two fixture assumptions |
| Frontend TypeScript | PASS | `npx tsc --noEmit`, types-final.log, exit 0 |
| Frontend lint | PASS | `npm run lint`, lint.log, exit 0; runtime unchanged after this run |
| Backend scripts TypeScript | PASS | `npm run typecheck:scripts`, script-types.log, exit 0 |
| Generated script bindings | PASS | `node frontend/e2e/dashboard-script-bindings.cjs`, bindings.log |
| Real-loopback request cancellation | PASS | `node frontend/e2e/common-request-cancellation.cjs`, cancellation.log |
| Affected monthly query plan | PASS, read-only scoped inspection | `node --import tsx scripts/inspect-forecast-warehouse.ts --explain-monthly`, warehouse-plan.json |
| Started services stopped; ports free | PASS | cleanup.json, ports 3000/5000 have no listeners |
| Cold, multi-user, production/proxy reliability or every query plan | NOT VERIFIED | Outside this bounded local sample; no general reliability claim |
| Model accuracy / business or adviser approval | NOT VERIFIED | No model work or approval in this turn |

Thirty distinct fixture cases are covered: 23 unaffected cases passed in the initial run and seven current recovery cases passed in the final rerun. These are not 35 distinct fixture cases. The initial result was **28 passed / 2 failed**, retained in fixtures.log. One assertion expected older publication wording. Another incorrectly expected monthly forecast evidence to clear when the independent regression reader failed after Overview had recovered the monthly data. The repaired test now requires successful monthly evidence to remain visible while the regression error stays explicit; its exact call counts also exclude retired research. No production error behavior or acceptance criterion was weakened.

Initial fixture command, from frontend/:

```text
npx playwright test e2e/dashboard-recovery.spec.ts e2e/predictive-research.spec.ts e2e/forecast-validation.spec.ts e2e/chart-initialization-contract.spec.ts --workers=2 --reporter=list --output=../outputs/improvement_step3_closeout_20261106/fixture-results
```

Recovery rerun: same command with only `e2e/dashboard-recovery.spec.ts` and `--output=../outputs/improvement_step3_closeout_20261106/recovery-final-results`.

Live command, from frontend/, with login supplied only through ephemeral process environment variables:

```text
node node_modules/@playwright/test/cli.js test e2e/predictive-research-live.spec.ts --workers=1 --repeat-each=5 --reporter=json --output=<absolute closeout folder>/live-results
```

**Five passed, zero failures, zero flaky cases.** [JSON reporter](live-tests.log), [sanitized per-load receipts](live-verification.json), [combined verification](verification.json). Each run uses a new browser test context and login, waits for the core source to be ready, then opens Forecast. Timing starts at Forecast navigation and includes waiting for pending dashboard GETs to finish; it excludes login/core readiness. Warehouse/cache warmth and a single test identity limit generalization. A desktop and phone full-page capture were visually inspected; no claim of a full readability audit of every research paragraph.

Gateway and frontend were started from current source (`node --import tsx src/server.ts`, `node node_modules/next/dist/bin/next dev`); no frontend build was run. Credentials, tokens and login storage state were not saved. Own service trees were stopped and ephemeral login fields cleared. The previous 80 backend cases are inherited evidence for unchanged runtime/test hashes, not rerun results in this turn.

## Plan finding

The affected monthly query produced an 85-line physical plan. Retained operators include AdaptiveSparkPlan, PhotonScan, PhotonGroupingAgg and PhotonShuffleExchangeSink. [Input/plan hashes and allowlisted operator summary](warehouse-plan.json). This is the shared original-itemized monthly aggregate at Delta version 0. It supports the scoped review of scan/aggregation/shuffle work; it does not establish a new runtime bottleneck or warrant a warehouse sizing change. Full plan text is held only during inspection and not retained. The SQL is explained without running its underlying aggregation or changing data, per the [Databricks EXPLAIN contract](https://docs.databricks.com/aws/en/sql/language-manual/sql-ref-syntax-qry-explain).

## Ownership and next action

The retired-panel/request issue is closed. Local checks pass against the plan's proposed 20-second benchmark; no separate contractual SLA, cold-start or production-load acceptance is inferred. Broader operator profiling remains an explicitly unverified operational follow-up.

Before model work, the model owner should read the newer [Current State target/workbook reconciliation](../../docs/CURRENT_STATE.md#analytical-improvement-plan-and-workbook-reconciliation--6-november-2026), resolve reporting/forecast target choice D2 and adviser wording D1 with their named owners, and freeze the current PD0 harness/experiment register. Do not blindly repeat older stable-series recipes or fit against a silently changed target. No accuracy improvement or original-objective amendment is claimed here.

Applied current repository operating/execution contracts, Orchestrator ownership and Frontend/Database guidance; reused product-management, frontend/UI rules, analytics, coding/stack, testing and security skills from the preceding phases. These informed obsolete-vs-current evidence separation, explicit archival fixtures, safe read-only inspection, preservation of source identity, and distinction between fresh and inherited verification. Memory turn/handoff is recorded separately; no independent reviewer participated.
