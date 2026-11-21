# MedShield system QA — 18 November 2026

**Outcome: local regression coverage is strong; release acceptance remains open.** One high-severity production dependency finding and development-tool advisories require remediation. No application code, dependency lockfile, cloud source, model, account or running service was changed by this QA work.

## Scope and identity

- Accountable role: QA Engineer, with Technical Writer support applied by the same agent. Self-review; no independent reviewer or subagent.
- Test execution: approximately 20:39–20:48 Asia/Manila, Windows, Node/TypeScript, Python 3.13.3, Chromium fixture browser; evidence closeout followed. See retained logs and identity receipts for actual environment and results.
- Initial HEAD: `1c4a49c151205312ac4bd104dc606d91c99e39be`; concurrent commit during execution: `e2a256c376b38c21e6bea9f90e182debdc4e463b`. The checkout was already substantially dirty. Initial status/stat are retained; this is active-worktree evidence, not clean-checkout certification.
- [858-file mid-run identity](source-identity.json) and [closeout](identity-closeout.json) show no changes to those files between manifest capture and closeout. Initial untracked bytes were not frozen; do not infer full revision reproducibility.
- Existing Next dev, gateway and Playwright test-server processes were preserved. No task-manager connector was available; Windows process inspection was used. Next compilation used a separate temporary source/cache directory.

## Findings and next owners

### P1 — production request-body parser has a high-severity DoS advisory

`backend/package-lock.json:593` and the installed package identify `body-parser` **1.20.8**, affected by [GHSA-27r3-jxmh-p828](https://github.com/advisories/GHSA-27r3-jxmh-p828), CVSS 7.5. The affected range is `<1.20.9`. `backend/src/server.ts:169` installs `express.json()` globally before authenticated routes, using its default compressed-body support. The audit reports a fix available. This establishes affected dependency/configuration exposure, not an executed exploit or confirmed service crash.

Backend/Security owner: update the resolved parser through a compatible dependency change to at least 1.20.9, verify the resolved tree, and rerun request-body/error/auth regressions and audit. Do not send the malicious compressed-body probe to a shared service. [Audit receipt](backend-audit.json).

### P2 — frontend development dependency audit is not clean

The full frontend audit reports **15 affected package entries: 9 high, 6 moderate, 0 critical**. Every reported node is marked development-only in the lockfile; none is a production dependency in this audit. These are overlapping transitive dependency findings, not 15 independently demonstrated exploits. Root advisories cover `picomatch` ReDoS and `minimatch` glob amplification, propagated through lint/glob tooling. This audit does not certify absence of all runtime vulnerabilities.

Frontend/DevOps owner: review compatible lint/tooling dependency upgrades and rerun lint/types/build/audit. Some automatic suggestions propose a major downgrade of `eslint-config-next`; do not apply `npm audit fix --force` blindly. [Audit receipt](frontend-audit.json).

### P2 — rollback rehearsal has a startup-sensitive failure

The full gateway suite recorded **714 passed, 1 failed, 0 skipped** out of 715. `tests/regionalCodeRollback.test.ts:48` failed with `Scratch gateway must start`; the test polls its child server for a bounded startup window. Its isolated retry passed all baseline/upgrade/rollback/reapply checks with no source edit. Resource/startup contention is plausible but not proven. The first failure remains visible; the broad run is not relabeled green.

QA/Backend owner: make scratch startup diagnostics and readiness timing robust, then confirm a repeatable full-suite run. [First run](backend-tests.log), [focused retry](rollback-retry.log).

### Verification gap — deployment packaging and signed-in live flows

Isolated Next.js 16.4.6 production compilation exited 0, but the dependency junction caused **27 traced files to be omitted from standalone output**. This is an isolation-harness limitation; it does not demonstrate a normal production packaging defect. A package build with copied or freshly installed lock-matched dependencies and a standalone smoke is still required.

No E2E username/password were available in the process, and the connected browser inventory had no existing tabs. Authenticated Gold-backed browser/API parity, actual non-Admin roles, cloud writes, target migrations, hosted deployment, backup/restore, sustained load and human/assistive-technology acceptance were not verified. No prior live receipt was counted as a fresh pass. Release/data/model/publication gates remain separate.

## Acceptance checks and actual results

1. **Static correctness: PASS.** Frontend types, backend types, backend script types, frontend lint and generated dashboard handler bindings all exit 0. [Frontend types](frontend-types.log), [lint](frontend-lint.log), [backend types](backend-types.log), [script types](script-types.log), [bindings](script-bindings.log). Empty type logs mean no diagnostics; exit results were observed through the process tools.
2. **Gateway logic/boundaries: FAIL on first broad run; affected retry PASS.** 715 cases, 714 pass/1 startup failure. Focused retry passes 1 case. Fixture auth, role, source-unavailable, scope, policy and analytical-contract checks do not establish live cloud behavior.
3. **Offline services/models: PASS.** 706 cases in 357.290 seconds. Statsmodels convergence/small-sample warnings and degenerate-fit AIC/BIC warnings are retained. Fixture passing is not a new backtest result, higher forecast accuracy or activation approval. [Log](python-services.log).
4. **Canonical warehouse transformations: PASS.** 310 cases in 399.921 seconds against `databricks_updated_2/medshield_project/tests`. The log retains a SQLite ResourceWarning and explicit missing-master/mapping-pending notice. This is offline transformation evidence, not execution in Databricks. [Log](python-warehouse.log).
5. **Browser regressions: PASS.** 133 selected Chromium cases across 19 specs, two workers, 5.1 minutes. Covers dynamic year/period filters, partial/missing/zero/signed measures, chart/table/CSV scope, source/release changes, outage clearing/retry, Overview, Sales/diagnostics, Products, Forecast/research, Planning and tested desktop/narrow layouts. Synthetic gateway fixtures exercise actual production renderers; they do not supply live analytical acceptance. [Log](browser-tests.log).
6. **Local anonymous HTTP: PASS for corrected implemented contracts.** Login/health 200, root follows redirect to `/login`, and four sampled protected API contracts return 401. The first `/api/sales/monthly` probe was an invalid path and returned 404; corrected `/api/monthly` returns 401. No product defect is attributed to that probe error. [Receipt](anonymous-http.json).
7. **Production compilation: PASS; standalone packaging NOT VERIFIED.** Separate source/cache, no environment files copied, dependencies linked by junction. [Build receipt](isolated-build.json), [log](isolated-build.log), [reproducer](isolated-build.cjs).
8. **Dependency gate: FAIL.** Backend 1 high production dependency entry; frontend 15 development entries (9 high/6 moderate). Neither dependency tree was changed.

## Commands

From `backend/`:

```powershell
node --import tsx --test --test-concurrency=1 tests/*.test.ts
node --import tsx --test --test-concurrency=1 tests/regionalCodeRollback.test.ts
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.scripts.json
npm audit --json
```

From repository root:

```powershell
python -X utf8 -m unittest discover -s services/tests -p test_*.py
python -X utf8 -m unittest discover -s databricks_updated_2/medshield_project/tests
node frontend/e2e/dashboard-script-bindings.cjs
node outputs/system_qa_20261118_b3b8e8ee/isolated-build.cjs
```

From `frontend/`:

```powershell
node node_modules/typescript/bin/tsc --noEmit --incremental false
npm run lint
npm audit --json
node node_modules/@playwright/test/cli.js test e2e/dashboard-filter-placement.spec.ts e2e/overview-evidence.spec.ts e2e/overview-analytics-sections.spec.ts e2e/forecast-validation.spec.ts e2e/planning-workspace.spec.ts e2e/product-prioritization.spec.ts e2e/sales-data-view.spec.ts e2e/diagnostic-drilldown.spec.ts e2e/external-context.spec.ts e2e/surge-preparedness.spec.ts e2e/full-model-review.spec.ts e2e/research-outcomes.spec.ts e2e/sarima-comparison.spec.ts e2e/seasonal-naive-comparison.spec.ts e2e/forecast-workspace.spec.ts e2e/product-evidence-policy.spec.ts e2e/dashboard-recovery.spec.ts e2e/current-year-observations.spec.ts e2e/ui-simplification-structure.spec.ts --grep-invert 'live Gold' --workers=2 --output=../outputs/system_qa_20261118_b3b8e8ee/browser-artifacts
```

## Skills and handoff

Applied `.skills/testing-standards.md` for risk/layer selection and first-attempt retention; frontend/backend/database standards for source and runtime boundaries; security standards for dependency/auth checks; analytics frameworks for scope/missing/zero/candidate claims; documentation standards and technology stack for evidence wording and canonical updates. Canonical Architecture/API/Database/Security/Testing/Deployment and the current Databricks guide governed scope. No product implementation assignment or repair was performed.

Next: Backend/Security resolves the production parser advisory first; Frontend/DevOps reviews development dependency remediation; QA addresses rollback startup flakiness and verifies real authentication/Gold flows and standalone packaging in a controlled environment. Technical passes do not close business, source, forecast, procurement or manuscript approval.
