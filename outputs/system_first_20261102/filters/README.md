# Study filters and recorded-sales verification — 2 November 2026

Primary worker: Frontend Engineer, with Data Analyst calculation responsibilities; accountable integration owner: root Orchestrator. Manuscript work is deferred.

## Delivered

- Study preset now ends **30 September 2026**, beginning January 2017. All available years stays dynamic; frozen external studies keep their historical windows.
- Filter option, overview study wording and sector CSV identify the current study and partial 2026. CSV retains release identity plus study start/end, partial-year and unavailable-not-zero policy.
- Existing margin, negative adjustment, missing observation and ABC definitions are unchanged.
- Regression fixtures now supply their existing itemized financial scope; omission had disabled the buyer selector and prevented genuine interaction checks.

## Acceptance and evidence

- `node frontend/e2e/descriptive-export-scope.cjs`: passed scope/period, signed values, nulls, identity and new study/missingness fields.
- From backend: `node --import tsx --test tests/descriptive-metrics.test.ts tests/descriptive-null-contract.test.ts tests/descriptive-products.test.ts tests/product-commercial-review.test.ts tests/areaPriorityReview.test.ts tests/so1Financial.test.ts tests/regionalSalesReview.test.ts`: **34 passed**; see `backend-recovered.txt`. Initial sandbox execution passed 32 and could not fetch two ephemeral route servers (`backend-tests.txt`); authorized local HTTP recovery passed all.
- `node frontend/e2e/so1-financial-contracts.cjs`: passed 46 selections, 2,898 monthly cases, nine daily windows and 5,060 contribution-export rows. Its existing deterministic runner rewrites its original `outputs/so1_financial_scope_20261027/frontend-check.json`; parent informed.
- `source-reconciliation.json`: independent Python Decimal summation of all 1,032 retained area/month controls reproduces 40,171 records, 39,286 net eligible, 36,798 paired-margin eligible, ₱638,015,351.53 net sales, ₱334,666,271.55 gross profit and ₱566,954,921.92 paired margin revenue. Exact source hashes are retained. Calendar: 117 slots, 107 observed, ten explicitly missing, nine observed 2026 months. Area signed totals conserve company totals.
- Final browser command: from frontend, `node node_modules/@playwright/test/cli.js test e2e/dashboard-filter-placement.spec.ts e2e/sector-overview.spec.ts --workers=1 --output=../outputs/system_first_20261102/filters/browser-complete`: **17 passed (36.9s)**; see `browser-complete.txt`. Ten filter tests include all 36 scope/window/granularity/comparison combinations, exact September cutoff, future-year support, custom boundaries, CSV parity and narrow layout. Seven sector tests cover paired margins, missing/zero/negative values, comparisons, source failure/retry and exports. Initial browser sandbox location lacked installed executable (`browser-tests.txt`); recovery used the installed browser via `PLAYWRIGHT_BROWSERS_PATH` and permission. First recovered interaction attempt exposed stale missing financial-scope fixture metadata; corrected before final run. Further sector fixtures were corrected to explicitly select Government and declare their observed end February2025; expected missing months use98 calendar slots minus3 Government observed=95. Financial/ABC expected values were retained. Test evidence is isolated, not authenticated live Gold acceptance.

## Skills applied

Read/applied `.skills/frontend-standards.md` and `.agents/rules/ux-ui-design-rules.md` for existing controls/accessibility; `.skills/analytics-frameworks.md` and `database-standards.md` for independent same-population Decimal controls, partial/missing evidence and identity; coding/testing/technology-stack standards for minimal runtime edits and focused isolated checks. Read frontend/data-analyst roles plus operating model/execution contract, affected API/business definitions/descriptive logic/testing and S1–S3 roadmap guidance.

## Remaining limits and owner

Current authenticated Databricks source-to-browser/export review and formal full-release acceptance remain with integration QA/data operator. Candidate status, financial/source completeness, mapping, model and business approvals are unchanged. No paper, raw source, remote warehouse, trained model or approval edit was performed. Parent owns canonical documentation updates and final combined type/lint verification.

## Evidence preservation limitation

The pre-existing compiled financial runner rewrote `outputs/so1_financial_scope_20261027/frontend-check.json` before its write behavior was noticed. No pre-run hash was captured, so identical bytes cannot be asserted; current SHA256 is `3a6e4726d5bc53c123f1714fb5c88dc00bda8750f8028f08161ac6a7bcfd6e6d`. Fresh result is copied to `financial-compiled.json`. Earlier browser runs also wrote their hardcoded historical screenshot paths in `frontend/test-results-filter-placement/`, `frontend/test-results-chart-cleanup/` and `outputs/sector_contribution_visual_20261025/`; previous bytes cannot be recovered from captured evidence. Both assigned suites now use `testInfo.outputPath` so future runs retain current-run images. No guessed restoration was performed.
