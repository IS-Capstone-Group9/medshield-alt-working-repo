# System-first closeout — 2 November 2026

Accountable role: Orchestrator. Scope: implementation and bounded verification of the requested seven system tasks; manuscript revision is deferred. See [plan and acceptance criteria](PLAN.md) and [initial dirty-tree identity](initial-context.json).

[Final source/evidence manifest](final-manifest.json) binds the checked dirty tree and packet. [Local link receipt](link-check.json) records evidence-navigation checks.

## Outcome

The current study preset now covers **1 January 2017–30 September 2026**, with partial-2026 and missing-observation disclosures and matching sector CSV metadata. All-available-year analysis remains dynamic, including a tested 2027 example. Frozen historical research windows retain their actual dates.

Company forecast tables now show each saved unavailability reason, matching the export, rather than describing every unavailable recipe as a missing dependency. Existing sales, ABC, forecasting and planning methods were retained. New reproducible source reconciliation, model matrices and scenario casebook provide an evidence trail without supplying dashboard values from local artifacts.

**Bounded implementation/verification is delivered. Full authenticated live-source integration remains open:** the configured read-only Gold aggregate probe failed, and no current signed-in source-to-browser/native-export walkthrough is claimed. No source, mapping, trained model, runtime model selection, release, objective score or publication approval changed. No manuscript was edited.

## Guide-to-system acceptance

| Requested task | Implementation and fresh evidence | Status and remaining boundary |
|---|---|---|
| 1. Check implementation/gaps | Existing guide and assessment compared with installed modules, focused tests and bound retained artifacts. Findings are consolidated in this table and worker packets. | Pass for scoped gap review; unresolved gates below remain open. |
| 2. Align data/filters | Study bound in `descriptive-period-runtime.ts`; labels in filter/enhancement/sector runtimes; CSV study start/end/partial-year/missingness fields. [Filter evidence](filters/README.md). | Implemented; all 17 filter/sector browser checks and the export oracle pass, including future-year behavior. No new source publication. |
| 3. Verify sales and priorities | [Financial/source checks](filters/README.md), [independent Decimal receipt](filters/source-reconciliation.json), [additional scope/area/missing-value tests](integration/backend-contracts.log). | Pass in retained-source/isolated scope. Stable SKU/account identity and complete geography are not inferred. |
| 4. Complete model reporting | [410-row forecast and 44-row ABC matrices](models/README.md), independent recomputation and gateway/chart/table/export guards. Actual unavailable-reason fix has regression coverage. | Reporting complete for retained experiments; XGBoost remains validation-only, later baseline results do not establish challenger held-out performance. Poor errors remain findings. |
| 5. Verify procurement | [44-case casebook](planning/README.md), independent EOQ/enumerated pack checks, dated baseline/expiry/reserve/capacity and proof-limit cases. | Pass for explicitly assumed scenarios; no verified operating inventory or procurement approval. |
| 6. Dashboard integration | [17 isolated browser cases](integration/browser-retry.log), [navigation](integration/navigation.log), [lifecycle](integration/lifecycle.log), plus worker native-output contract checks. Covers nine companions, changing source/run/visibility guards, stale clearing, observed zero/missingness, charts and 1440/824/390px layouts. | Pass for isolated current consumers. Actual authenticated Gold/browser/export parity remains not verified. |
| 7. Checks/evidence/blockers | Source hashes, command logs and reproducible builders retained; combined [frontend types](integration/frontend-types.log), [backend types](integration/backend-types.log), [frontend lint](integration/frontend-lint.log) pass. | Scoped checks pass; see failed attempts and unresolved acceptance below. |
| 8. Paper later | No chapter/manuscript edit. Current evidence is ready for later integration, with its scope and limits retained. | Deferred by user; no academic acceptance implied. |

## Numerical findings

Fresh Decimal aggregation over 1,032 retained area/month controls reconciles 40,171 retained records, 39,286 net-eligible records and **₱638,015,351.53 eligible signed net sales**. Paired-margin eligibility is 36,798 records with **₱566,954,921.92 margin revenue basis**; its denominator is not total independently eligible net sales. January 2017–September 2026 has 117 month slots, 107 observed and ten explicitly missing. All nine January–September 2026 months are observed in this retained company population. These controls do not certify complete company sales.

The model packet freshly checks 10,681 arithmetic assertions over inherited predictions. Company mean6 lead-one WAPE remains 71.660928% development, 58.229127% audit and 56.529574% extension. The ABC baseline wins the frozen development comparison; XGBoost has no retained held-out challenger assessment. Financial PHP and the limited HOSPITAL ampoule pilot are separate targets. MIMAROPA/Bicol remain unavailable under the registered complete-history regional design. No result was converted into an operational demand forecast.

Planning verification includes 60 method tests, 33 ordinary and 59 dated compiled consumer cases, four scope-recovery cases and the research/blank-input boundary. The new synthetic casebook checks 44 cases with 190 numerical assertions and 184 separate CSV/JSON/hash checks. Its results are assumptions-based comparisons, not observed savings, avoided stockouts or reduced expiry losses.

Counts from different suites overlap; they must not be added into a unique overall test total.

## Actual verification and recovery

Root integration commands run from the named package directory:

```powershell
# backend/
node --import tsx --test tests/financialScope.test.ts tests/historical-comparison.test.ts tests/areaPriorityReview.test.ts tests/descriptive-metrics.test.ts tests/descriptive-null-contract.test.ts
node node_modules/typescript/bin/tsc --noEmit
# frontend/
node node_modules/@playwright/test/cli.js test e2e/analytics-output-hub.spec.ts e2e/overview-analytics-sections.spec.ts --workers=1 --output=../outputs/system_first_20261102/integration/browser-retry
node node_modules/typescript/bin/tsc --noEmit
npm run lint
# repository root
node frontend/e2e/dashboard-navigation-contracts.cjs
node frontend/e2e/dashboard-runtime-lifecycle.cjs
git -c core.whitespace=cr-at-eol diff --check
```

The root gateway suite passed 17/17 after permission for ephemeral local HTTP. Initial sandbox execution passed 15 and failed two localhost fetches. Initial browser execution failed all 17 before launch because the sandbox browser executable was absent; using the installed browser outside that sandbox passed 17/17. Worker packets retain their first attempts and recovered checks; sector fixtures were corrected to declare their existing itemized financial scope and actual observed period rather than manufacturing 2026 observations. Browser evidence uses isolated data, not production login or source integration. No Next.js build, shared service start/stop or remote write occurred.

The [read-only live aggregate probe](integration/live-source-probe.cjs) was attempted and retried once with sanitized diagnostic classification. [Current receipt](integration/live-source-status.json) remains `NOT_VERIFIED` (`source_contract_or_provider_failure`); provider details and credentials are deliberately omitted. [First receipt](integration/live-source-first-attempt.json) is retained. No substitute analytical values were used. The data operator must diagnose configured provider/source-contract access and rerun a successful bound probe before claiming live parity.

An existing financial compiled-test runner rewrote the untracked historical `outputs/so1_financial_scope_20261027/frontend-check.json`. The worker did not retain its pre-run bytes, so byte-for-byte preservation cannot be asserted or safely reconstructed; its fresh output is also captured as [financial-compiled.json](filters/financial-compiled.json). Older hardcoded chart screenshot destinations were also exercised before the assigned test was redirected to per-run output paths. These are verification-artifact side effects, not refreshed historical live acceptance. Preserve the receipts; do not guess an original restoration.

## Remaining gates and owners

| Gate | Next action and owner |
|---|---|
| Live Gold source read and source-to-browser/export parity | Data operator diagnoses configured source/provider failure; QA then verifies the named revision, dataset/run identities and actual authenticated views/downloads. |
| Stronger ABC/generalized forecasting claims | Model owner declares a separate legitimate held-out/prospective protocol and obtains admissible issue-time inputs; preserve current validation-only conclusions. |
| Regional completeness, stable medicine/account identities and real external joins | Source/mapping owners provide reviewed source-linked evidence. Missing history is not filled with zero or proxies. |
| Operational replenishment | Operations supplies verified stock batches, costs, supplier/lead-time/expiry inputs; named authorities accept applicable data/model contracts before operational use. |
| Complete release and human acceptance | QA/release owner completes applicable live/role/recovery delivery checks; client/adviser records actual decisions. Scoped technical passes do not close these gates. |
| Manuscript assembly | Writer integrates checked evidence only when paper work resumes; adviser owns any objective amendment. |

## Skills and review

Root applied repository product-management, business-analysis, architecture/technology-stack, analytics, frontend/UI, coding, security, testing and documentation guidance. Worker packets record Data Analyst/Frontend/Backend required skill reads and their task-specific use. Independent worker arithmetic and root integration review were performed; this is not an independent release audit. Root reviewed changes against the initial dirty-tree receipt, minimal runtime scope, explicit unavailable states and preserved candidate/publication boundaries.
