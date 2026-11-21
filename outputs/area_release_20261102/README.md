# Delivery-area isolated release candidate — 2 November 2026

Accountable role: DevOps Engineer; QA/security responsibilities performed sequentially (self-review). The user asked to continue after all-area acceptance. This step packages and builds a feature-only candidate without publishing, deploying, changing source tables or including unrelated dirty work.

## Delivered

- [Reviewable source patch](delivery-area.patch): 16 scoped files against commit `7ee2fd66cc68a1543d3b08720c86a624791cb06a`. Includes area gateway/STL readers, validated area-month retention, route/runtime installation, the all-nine UI/model, staging helper, offline fitter and focused tests. Shared server/hook/auth-test changes were reconstructed from the committed baseline with only area-specific additions. Unrelated intake, Overview companions and other dirty changes are excluded.
- [Candidate manifest](candidate-manifest.json): exact feature-file hashes and named aggregate test fixtures. Four aggregate fixture files support local tests but are excluded from the patch and review ZIP. The separate `private-area-test-fixtures.zip` provides those aggregate inputs for authorized local test reproduction; it is not a public/runtime artifact. Restore its paths at the review-checkout root before running the focused tests. Hosted CI still needs controlled provisioning of these fixtures; no hosted-CI result is claimed. Populated environment files, credentials and raw sales records were not copied.
- [Patch verification](patch-verification.json): clean forward application to a fresh baseline file set, exact resulting file hashes, and reverse-application check. No shared checkout/index/branch was changed by these checks.
- [Review bundle](delivery-area-review.zip): patch, manifest, patch verification and these release notes. Apply it in a separate review checkout at the recorded base, rather than applying the whole dirty working tree.
- [Windows standalone frontend runtime](medshield-area-frontend-win32-x64.zip): generated from the isolated production build, with public/static assets assembled. It is a local/demo build, not a hosted-environment configuration or a Linux artifact. Its byte hash and platform are in [release verification](verification.json).

## Actual checks

| Check | Result / evidence |
|---|---|
| Isolated frontend production build | PASS; [final build log](frontend-build-final.log), Next16.4.2/webpack, separate candidate `.next` cache |
| Standalone packaging | PASS; installed363 locked frontend packages from the local npm cache with lifecycle scripts disabled; no links outside runtime root or populated `.env` files |
| Temporary standalone runtime | PASS; [smoke receipt](standalone-smoke.json): anonymous login200 and11 static assets200; isolated free loopback port, then temporary server stopped |
| Isolated gateway compilation | PASS; [gateway build log](backend-build.log) |
| Candidate gateway/auth regression | PASS30 checks; [final TAP receipt](backend-tests-final.tap), including linked-role/restricted-session matrix and safe source failures |
| Offline area/STL regression | PASS4 tests; [Python receipt](python-tests.log); fixture-backed offline evaluation, no model activation or warehouse publication |
| Source patch | PASS forward/exact-hash/reverse checks; [receipt](patch-verification.json) |

This runtime smoke does not establish authenticated warehouse analytics in the isolated build. The preceding [all-nine live acceptance](../all_area_acceptance_20261102/README.md) checked the composite working application's real login/source/exports, while these checks establish buildability of the narrower candidate. Those are distinct source snapshots and must not be conflated. A target-specific authenticated flow remains a release exit.

Initial environment issues were retained rather than counted as passes: default junction creation was denied; restricted Next output creation failed EPERM; approved isolated runs recovered. The first dependency-linked build passed but warned about standalone tracing outside its root. Only the isolated frontend dependency junction and its verified isolated `.next` cache were removed, followed by local-cache dependency installation and a clean final build with no outside-root tracing warning. Original dependencies/dev cache were preserved. A first patch check failed because the generated patch normalized BOM/line endings; exact-byte regeneration corrected it, and both application directions now check successfully. [Restricted log](frontend-build-restricted.log) and [linked-dependency build log](frontend-build-linked-dependencies.log) retain the earlier build limitations.

## How to review and release

1. Create an independent checkout at the manifest's base revision. Review `delivery-area.patch` and run `git apply --check` before applying it there. Never apply this candidate over unreviewed unrelated edits in the shared checkout. The included source patch is credential-free; source analytical/model approval gates remain unchanged.
2. Reproduce the manifest's file hashes after application. Install the committed lockfiles with the target's documented toolchain. The verified local toolchain is Windows x64, Node22.14.0/npm10.9.2; hosted CI uses its separately declared `.nvmrc` and npm setup. The Windows runtime ZIP is not a substitute for a Linux/hosted build.
3. Configure the selected environment's existing authentication mode, public API origin/CORS and server-only warehouse settings through the documented setup/security contracts. No populated environment was exported here. The supplied frontend runtime uses build-time defaults suitable for local demonstration, including localhost API origin; rebuild for a different public origin/auth configuration.
4. On the actual target, verify linked-role login/denials, fresh Gold identity, all-nine history/export behavior, area-STL availability/failure and static assets. Keep source/model approval state explicit. Use the original [acceptance evidence](../all_area_acceptance_20261102/README.md) as a checklist, not proof of a different environment.
5. Record operator/reviewer, exact artifact hashes, environment and smoke receipts before rollout. Rollback restores the prior frontend/gateway artifact pair; retain the immutable area-STL candidate and source facts. The patch reverse check proves source reversibility only; it is not a production restore drill.

The candidate assumes the already-staged immutable area-STL warehouse object described in the [implementation packet](../delivery_area_20261102/README.md). No staging helper, ingestion or migration was executed during release preparation. If that object or its current source validation is unavailable, the intended behavior is explicit503/unavailable, never local fixture components.

## Remaining owner actions

| Action | Owner | Status |
|---|---|---|
| Source-only candidate, local builds and package smoke | DevOps/QA | Complete in the named isolated scope |
| Select local/demo, hosted target or review-only delivery | User/release owner | User clarified target as http://localhost:3000/; local application, not hosted production |
| Target configuration, authenticated acceptance and deployment | Release operator/QA | Not executed; no production deployment or new approval |
| Explain missing submissions versus no delivery and review ambiguous labels | Source owner/data steward | [Existing22-row review queue](../all_area_acceptance_20261102/source-review-queue.csv) remains pending source evidence |
| Institutional manuscript formatting and actual adviser/client decisions | Writer/adviser/client | Working text integrated previously; formal acceptance remains separate |

Applied repository guidance: DevOps standards for isolated builds/package/rollback; GitHub standards for a focused reviewable change without auto-committing the dirty tree; security/technology-stack guidance for credential-free artifacts and unchanged gateway/Gold boundaries; testing standards for source-bound receipts, actual failure recovery and separation of fixture/build/live evidence. Existing operating-model/execution-contract and project-memory guidance were reused. No shared application source was edited this turn; only this output packet and the canonical deployment pointer were updated.


## Target clarification — 2 November 2026

User selected an existing environment and then supplied http://localhost:3000/. This identifies the existing local app, not a remote hosting project. The live composite working app already contains the delivery-area implementation; no replacement/restart or hosted deployment is required by this clarification. Fresh authenticated verification is recorded in confirmed-local-browser.log. The narrower isolated release candidate remains separately packaged; its prior anonymous smoke is not relabeled as live analytics acceptance.

Fresh confirmed-local result: one authenticated desktop all-nine flow passed, covering history buttons, API/chart/KPI values, nine historical CSVs, coverage CSV, January–September2026 availability, keyboard scrolling, source503 clearing/recovery. Evidence: confirmed-local-browser.log and confirmed-local-browser/. No shared app source, environment values or running services changed; no remote deployment.
