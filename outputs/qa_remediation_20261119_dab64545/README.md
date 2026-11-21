# QA findings remediation — 19 November 2026

Outcome: the three requested findings have local repairs and fresh verification. Both full dependency audits report zero vulnerabilities. No analytical data, model, forecast score, auth policy or source pointer changed; package manifests and frontend runtime dependencies are unchanged.

## Changes

- `backend/package-lock.json`: compatible transitive `body-parser` **1.20.8 → 1.20.9**, fixing GHSA-27r3-jxmh-p828. Express remains 4.22.3. No override, forced major upgrade or suppression.
- `frontend/package-lock.json`: TypeScript ESLint family **8.71.2 → 8.73.0**, nested `minimatch` **10.2.6 → 11.0.9**, plus allowed supporting transitive updates. The first compatible minimatch update moved 10.2.5 → 10.2.6 but was insufficient; the parent-package update supplies the actual fix. `npm ls --all --json` succeeds for both installed trees, and present installed package versions agree with the locks.
- The earlier nine high frontend entries came from a `picomatch` advisory [withdrawn upstream](https://github.com/advisories/GHSA-fc5q-39xc-vjpf) at 2026-11-18T15:38:56Z. This is an upstream advisory-status change, not a local picomatch security patch. [Official advisory receipt](picomatch-advisory.json). An intermediate audit had seven moderate entries before the TypeScript ESLint update; the final audit has zero. Neither lint rules nor audit settings were weakened.
- `backend/tests/regionalCodeRollback.test.ts`: replace 150 polls (~4.5 seconds plus request time) with a 30-second monotonic deadline, per-request timeout of at most one second, immediate child spawn/exit/signal detection and phase-specific diagnostics. Cleanup skips children that never spawned or already exited by signal. Existing four-phase baseline/upgrade/rollback/reapply, role denial, byte identity and no-write assertions are unchanged.
- `backend/tests/http-boundaries.test.ts`: one new actual isolated-gateway subtest checks gzip/deflate parsing does not bypass authentication, invalid compressed streams return 400, trailer behavior is codec-specific, and the gateway remains healthy. Gunzip rejects a garbage trailer; Node Inflate ignores bytes beyond a complete stream, and that request remains denied with 401. This is bounded malformed-input regression coverage, not a demonstration that every possible DoS payload is harmless.

## Verification

- **PASS:** backend full audit, all severity counts zero: [receipt](backend-audit.json).
- **PASS:** frontend full audit, all severity counts zero: [receipt](frontend-audit.json).
- **PASS:** full gateway run **716/716**, zero skipped/cancelled: [final run](backend-full-final.log). An earlier 715/715 run preceded the new HTTP subtest; it is retained separately. The final repeat after the cleanup guard also passes **716/716** in 128.271 seconds: [closeout run](backend-full-closeout.log).
- **PASS:** corrected focused HTTP/rollback run **12/12**: [receipt](backend-focused-corrected.log).
- **PASS:** three consecutive four-phase rollback rehearsals while the broad gateway suite also ran: [first](rollback-repeat-1.log), [second](rollback-repeat-2.log), [third](rollback-repeat-3.log). These demonstrate the tested local runs, not universal absence of timing failures.
- **PASS:** frontend lint and no-emit types; backend source/script no-emit types. [Lint](frontend-lint.log), [frontend types](frontend-types.log), [backend types](backend-types.log), [script types](backend-script-types.log).
- **PASS:** installed dependency-tree validation: [backend](backend-dependency-tree.json), [frontend](frontend-dependency-tree.json), [parser resolution](backend-parser-tree.json). No peer bypass was used.
- **PASS:** the existing local tsx watcher reloaded the gateway following a metadata-only server-file touch. Child PID changed 18536 → 20360 under the same parent 40604; server bytes are unchanged. Health returns 200 and two protected endpoints return 401 without a token. [Before](gateway-reload-before.json), [process](gateway-reload-process.json), [HTTP](gateway-reload-health.json). The Next dev process/cache was left alone.

First authoring failures are retained: `backend-focused.log` has a syntax error in the initial readiness edit, corrected before the passing runs; `backend-focused-final.log` has an incorrect initial assumption that deflate trailers must return 400. Node's codec behavior was checked and the test expectation corrected without a product change. They are not hidden or relabeled product passes.

## Reproduce

From `backend/`:

```powershell
npm update body-parser --ignore-scripts --no-audit --no-fund
npm audit --json
npm ls --all --json
node --import tsx --test --test-concurrency=1 tests/*.test.ts
node --import tsx --test --test-concurrency=1 tests/http-boundaries.test.ts tests/regionalCodeRollback.test.ts
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.scripts.json
```

From `frontend/` (the lockfiles retain exact tested versions):

```powershell
npm update picomatch minimatch --ignore-scripts --no-audit --no-fund
npm update typescript-eslint @typescript-eslint/eslint-plugin @typescript-eslint/parser @typescript-eslint/type-utils @typescript-eslint/typescript-estree @typescript-eslint/utils --ignore-scripts --no-audit --no-fund
npm audit --json
npm ls --all --json
npm run lint
node node_modules/typescript/bin/tsc --noEmit --incremental false
```

Actual update/audit calls also used bounded network timeouts/retries. The three targeted rollback repeats used the same `node --import tsx --test --test-concurrency=1 tests/regionalCodeRollback.test.ts` command. Logs, before-byte snapshots and [initial](initial-identity.json)/[final](final-identity.json) identities bind the changes to initial HEAD `022ae10ef2c6a5a21767e366fb754498f0114792` and the existing dirty worktree. Unrelated user changes were preserved; no commit or deployment was made.

## Handoff and limits

Accountable role: Orchestrator, applying Backend, Security, DevOps, QA and Technical Writer guidance in the same agent; no delegation or independent reviewer. Applied `.skills/product-management-frameworks.md`, coding/testing/security/backend/DevOps/documentation/technology-stack standards; reused the canonical architecture, API, security, testing and deployment contracts. Acceptance was scoped to compatible dependency repair, unchanged gateway boundaries, bounded rollback readiness and real executed checks.

No Next production build was rerun: frontend runtime dependencies/code did not change, and lint/type checks exercise the updated development tooling. The preceding standalone-package tracing gap, signed-in Gold/real-role verification, hosted deployment and business/data/model/publication acceptance remain separate and unverified. These repairs do not close those gates. Future deployments must install the updated lockfiles and restart their own gateway processes; this turn reloaded only the existing local gateway. Release owner retains the broader acceptance work.
