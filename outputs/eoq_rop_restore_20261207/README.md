# EOQ and ROP restoration — 7 December 2026

User request: bring the saved EOQ/ROP feature back. Base revision: `5ba64de`; restoration source: `575a50e`. Checked in Asia/Manila. Owner: Backend Engineer, applying Frontend, QA and Technical Writing guidance in the same turn; self-review, no delegated reviewer.

## Delivered behavior

Inventory Planning has `Stock review`, `EOQ sensitivity`, and `Medicine watchlist` in balanced three-column tabs, including mobile. EOQ/ROP uses the original historical v1 scenario, formula, holding-rate/order-cost/lead-time controls, ROP table, top-15 ingredient schedule and CSV export. Topbar and planning-scope text include the restored scenario. The gateway route and operations reader are restored. Policy comparison and the manual planning UI remain removed. No warehouse, model, manuscript, forecast activation or procurement approval change.

The reader retains immutable Delta0/checksum/current Gold identity verification; runtime figures come from Databricks, never local files. Invalid scopes, unauthorized/reset sessions, outages, incompatible source identity and invalid scenario contracts remain explicit errors. Source availability authorizes no purchase. Numbers remain PHP at cost for 192 routine ingredients, October 2025–September 2026.

## Acceptance and verification

1. **PASS — live source:** read-only `readSo4EoqSensitivity()` verified the existing candidate table at version 0 against the current Gold release, with 192 ingredients and false procurement approval. See [sanitized receipt](live-verification.json). Initial sandbox network read failed; the authorized network-enabled retry passed. No remote mutation.
2. **PASS — gateway boundaries and numerical payload:** from `backend`, `node --import tsx --test tests/so4EoqSensitivity.test.ts tests/http-boundaries.test.ts` passed **15/15**. Covers pinned source hash, known EOQ/ROP cells, checksum/release drift, 401 without authentication, 403 reset denial, 400 fixed-scope rejection, and 503 with no figures on missing warehouse. The sandbox initially blocked loopback health probes; network-enabled execution passed.
3. **PASS — gateway compilation:** `npm run build` and `npm run typecheck:scripts` in `backend` both passed.
4. **PASS — affected browser flows:** final Chromium run passed **8/8**: four SO3/EOQ panel tests and four affected planning layout/outage cases. Checks include controls, ROP changes, top-15 schedule, CSV provenance/approval columns, keyboard tab navigation, one-row/equal-width tabs at 1440/824/390px, no document overflow, WCAG 2 A/AA and 2.1 AA checks, explicit 503 state, disabled export, clearing stale visible results, rejecting approval-flag drift and source recovery. [Final browser artifacts](playwright-final-layout/).
5. **PASS — frontend static checks:** full `npm run lint`; final targeted ESLint; fresh `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false`; and `node e2e/dashboard-script-bindings.cjs`. A separate compiler-host comparison found zero diagnostics in both HEAD and restored source ([comparison](typescript-comparison.json)). The initial incremental `npx tsc --noEmit` emitted Chart.js diagnostics; fresh nonincremental checking and the comparison passed without source changes to those unrelated charts.
6. **PASS — review:** final diff reviewed, `git diff --check` clean, source hashes captured in [manifest](source-manifest.json). Desktop and mobile screenshots visually inspected. Restored core files match the retained implementation; later edits are limited to integration, navigation/scope wording, layout and tests.

Final focused browser command, from `frontend`:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = 'C:\Users\Kerr Atabelo\AppData\Local\ms-playwright'
node node_modules/@playwright/test/cli.js test e2e/so3-so4-panels.spec.ts e2e/planning-workspace.spec.ts --grep 'SO3|SO4|EOQ/ROP|Planning shows|source failure stays' --workers=2 --output=../outputs/eoq_rop_restore_20261207/playwright-final-layout
```

## Existing failures and verification limits

The complete initial browser run passed 7/9 before the extra recovery test. Two unchanged assertions failed: the planning summary expects a `Large-order history` heading removed by disclosure cleanup, and the stock-cost test attempts to click the hidden `#stockPolicyFamilyDetails` summary. Both exact failures reproduced using HEAD runtime files and HEAD CSS through `REVIEW_BASELINE`; see [baseline retry artifacts](playwright-baseline-retry/) versus [restored artifacts](playwright-cached-browser/). They are retained failures, outside this restoration's acceptance scope. Next owner: Frontend/QA to align those old tests with the current disclosure behavior.

First browser attempt could not find its sandbox-default Chromium cache; retry used the existing installed Chromium path. The first baseline setup lacked overrides.css; corrected snapshot retained it. A subsequent sandbox artifact mkdir failed; the network-enabled retry completed and reproduced the two known failures. Initial failed artifacts remain for diagnosis.

Browser coverage uses isolated gateway fixtures and proves UI behavior, not a signed-in production walkthrough. The separate live reader verifies source availability. No frontend production build, hosted deployment, persistent server start/restart or signed-in end-to-end live acceptance was performed. Current source restoration is complete; broader release/model/business acceptance gates remain unchanged.

## Guidance and memory

Applied `.agents/execution-contract.md`, Backend/Frontend/QA/Technical Writer roles; `.skills/backend-standards.md`, `frontend-standards.md`, `coding-standards.md`, `testing-standards.md`, `technology-stack.md`, `analytics-frameworks.md` (reused), `database-standards.md`, `security-standards.md`, and `documentation-standards.md`, plus `.agents/rules/ux-ui-design-rules.md`. They informed minimal restoration, source/authentication boundaries, scenario labels, focused verification and documentation. No new analytical method or database schema was introduced.

Local memory connection `.codex/obsidian-memory.local.json` is absent, so no vault note was accessed or updated. A unique repository fallback turn record is saved under `outputs/turns/`. Existing untracked user artifacts and later Policy comparison removal were preserved. Native task tools are unavailable; process inspection was attempted (CIM denied, sandbox Get-Process returned no matching services); no persistent service was operated.
