# SO1 available-data analytics and system delivery

29 October 2026, Asia/Manila. Accountable Orchestrator; analytical, BI/frontend,
QA and writing responsibilities performed sequentially. Verification is
implementer self-review with separate Decimal reconstruction, not independent
human acceptance.

## Delivered

Sales Diagnostics → Territory baseline now shows both financial and record
allocation into confirmed delivery regions. Its expandable comparison section
shows all three regions for the selected year, with their own matching observed
months, prior/current net sales, change and growth. The concise table shows month
counts; the **Export regional findings** CSV retains exact matched/omitted months,
selected totals, supported profit/basis/counts, last recorded regional month,
allocation, dataset/table/version/mapping identity and approval limitations.

Selecting a region/year without records displays unavailable amounts and its
last recorded source month, explicitly avoiding a zero-sales or stopped-delivery
claim. Region/year controls remain independent of Analysis filters. Existing
monthly/company detail, June source explanation, supported-cost rules, regional
STL and honest no-fit states are retained. Details remain collapsed by default.

Read the [regional findings and five-clause assessment](FINDINGS.md). The bounded
available-data engineering deliverable is finished; the full original objective
remains partial because source attribution and history are incomplete. The
existing provisional original-clause SO1 score stays **3/5 (60%)**. No criterion
was removed and no operational/model/academic approval was added.

## Important findings

- Full history: confirmed regions account for ₱115,614,895.77 of
  ₱638,015,351.53 recorded eligible itemized net sales (**18.12%**), while
  19,455/40,171 retained records are allocated. Money and record coverage differ.
- January–September 2026: confirmed allocation is **4.12%** of recorded net.
  CALABARZON has nine matched months and a ₱124,708.29 recorded increase (2.21%).
- Confirmed MIMAROPA observations end in October 2025; Bicol ends in September
  2023. Their unavailable 2026 results do not establish zero sales. Channel or
  unconfirmed labels cannot supply invented recent geography.
- CALABARZON retains 81 qualifying monthly STL components. MIMAROPA's 19-month
  and Bicol's 31-month maximum runs do not meet the unchanged 36-month protocol.
  Retrospective components remain diagnostic, not origin-safe forecast features.

## Scope, impact and plan executed

User outcome: finish supported SO1 analytics/system work without repeated setup
or requests to approve existing scope. Acceptance: conserving allocation by
records and eligible net; correct selected-year comparisons and absent-data
states; same-source CSV/table results; source failure clears new values/exports;
readable wide/narrow layout; explicit five-clause findings and remaining exits.

Changes are confined to the existing regional model/panel, its contract suite,
a read-only backend verifier, this evidence packet and canonical documentation.
No warehouse schema/API/auth change or dependency installation was needed.
Financial eligibility, source identities and browser-secret boundaries remain
unchanged. Order: source/contract review → fresh read → pure derived model/UI and
CSV → compiled/Decimal/regression checks → actual signed-in checks → findings
and evidence/working-paper integration.

## Verification

- [Fresh source receipt](live-verification.json): current Gold/regional mapping
  and STL read/validated; complete response agrees with prior source controls;
  local health 200 and unauthenticated regional endpoint 401. Zero table writes,
  model training or approvals. Read-only [backend verifier](../../backend/scripts/verify-so1-regional-completion.ts).
- [Compiled model/panel](frontend-check.json): 55 region/year views, 1,185 monthly
  slots, 165 CSV exports including 165 three-region finding rows; 33 retained STL
  selections / 162 component row comparisons. Source outage, invalid approvals,
  recovery/disposal, signed-share >100%, zero denominator and empty-year cases
  pass. Isolated DOM/Chart models are distinct from the live browser checks.
- [Separate Decimal verification](independent-verification.json): reconstructs
  all 11 year scopes from 1,032 retained raw area-month controls whose hash equals
  freshly validated Gold; allocation, pair sets, values, omitted months and last
  regional source dates reconcile. Also parses the four actual downloaded
  findings CSVs (2023, 2025, 2026, full history) and checks visible captured totals.
- Existing original SO1 and financial SO1 compiled suites pass: each retains 46
  selections, 2,898 monthly cases, nine daily selections and 5,060 contribution
  export rows. Their conditional daily assumptions remain labeled.
- Actual signed-in browser checks cover representative finding tables/exports,
  no-record regional explanations, Analysis-filter independence and regional
  fitted/no-fit states. See `browser-*.json` and `browser-findings-*.csv` here.
- Bounded wide/narrow layout checks retain contained table scrolling and no
  document overflow. Actual widths/dimensions are in [layout evidence](browser-layout.json).
  Viewport override reset. Screenshots: [overview](regional-findings-wide.png),
  [comparison](regional-comparison-wide.png), [narrow](regional-findings-narrow.png).
  These screenshots precede the final display-only shortening from exact month
  lists to month counts and removal of the omitted-month display column. Exact
  month sets remain in the unchanged CSV contract. The final six-column table
  passes compiled assertions, types and lint; a repeat live visual check was
  unavailable because local browser use was disabled in Work settings. This
  residual visual check is not recorded as passed, and settings were not changed.
- Frontend TypeScript and scoped ESLint; backend script TypeScript pass. No
  concurrent Next build was used. Source code/evidence identities are retained
  in `verification.json` and `manifest.json` when finalized.

## Reproduce

From backend:

```text
node node_modules/tsx/dist/cli.mjs scripts/verify-so1-regional-completion.ts
npm run typecheck:scripts
```

From root, set `REGIONAL_REVIEW_DIRECTORY` and `REGIONAL_OUTPUT_DIRECTORY` to
`outputs/so1_regional_completion_20261029`, `REGIONAL_STL_SOURCE` to that folder's
`actual-stl-response.json`, and `REGIONAL_STL_TEST=1`, then run:

```text
node frontend/e2e/regional-sales-contracts.cjs
.venv-predictive/Scripts/python.exe outputs/so1_regional_completion_20261029/verify_findings.py
.venv-predictive/Scripts/python.exe outputs/so1_regional_completion_20261029/build_report.py
```

Captured files are audit evidence, never runtime fallbacks. Preserve this dated
packet before a changed-source execution. The browser-binding failure recovered
with the documented inventory/reset/rebind sequence. Refresh was required to
replace an already-mounted older panel closure. One test selected an invalid
period option value; inspecting the actual options and choosing the existing
value recovered it. These were test/environment issues, not product defects.

## Remaining owner dependencies

Source/account owners may supply transaction-linked delivery attribution for the
remaining labels and genuine additional regional history/completeness evidence.
Finance may resolve unsupported cost facts without changing the current policy
prematurely. Analyst/model owners need a separate origin-safe, target-specific
forecast design before operational linkage. Academic acceptance remains with
the adviser/panel; Adrian's earlier scoped acceptance remains recorded and is
not requested again. No further Bronze/Silver/Gold rerun is required for this
delivery. A technical implementation cannot establish missing business facts.

Skills applied: repository product-management frameworks for scope/acceptance;
analytics and database standards for allocation, eligibility, missingness and
conserving grain; frontend/UX standards for simple progressive disclosure;
coding/testing/technology-stack for existing architecture and regression checks;
security for inherited read-only/auth/secret boundaries; documentation standards
for current evidence and paper claims. Computer-use skill and documented CUA
browser guidance informed actual UI checks. Unchanged guidance read earlier in
this conversation was reused where applicable. No delegation was used.
