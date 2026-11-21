# Current local integration QA — 5 November 2026

Status is PASS_SCOPED_CURRENT_INTEGRATION. Accountable role is QA Engineer, with frontend
repair and self-review. This follows the user's approval to check current
integration after the proposed-objective evidence matrix identified source drift.

The production build exposed a real CSV defect. `analyticalScopeCsv.toString()`
was inserted as a named function declaration, but production optimization renamed
the function. Exporters still called `analyticalScopeCsv`, raising a ReferenceError.
The [repair](../../frontend/services/api/dashboard-engine.ts) gives the inserted
function an explicit local binding. The [regression](../../frontend/e2e/dashboard-script-bindings.cjs)
forces a renamed helper, checks the generated declaration and validates scope and
approval metadata. An in-memory probe of the original expression fails that check,
while repaired source passes. Production source was never changed by the probe.

| Acceptance criterion | Actual verification | Result |
|---|---|---|
| Production frontend corresponds to current source | Fresh isolated offline dependency install and production build, 150 source/configuration hashes matched | PASS |
| Gateway corresponds to current source | Existing compiled gateway and its executable hashes matched 82 current source/configuration files | PASS, inherited build execution |
| Native analytical outputs agree | Six fresh source-backed production-browser cases, API/chart/table/download comparisons, matched partial-year periods and explicit-input planning | PASS |
| Other affected user flows, unavailable-state recovery and responsive checks | Fresh 34-case browser run, combined with the six native-output cases for 40 total | PASS |
| Gateway validation, request/cache and role boundaries | Same-session 146 tests, zero failures, unchanged gateway source; backend types pass | PASS, check reuse after frontend-only repair |
| Frontend types, lint and renamed-helper regression | Fresh commands recorded in final execution receipt | PASS |
| Hook install/dispose, pending and replacement-source behavior | Eight fresh modeled lifecycle cases | PASS, isolated dependencies |
| Independent source/model/native CSV arithmetic | 11,283 checks, 18 actual area-history CSVs, 1,032 area-month groups, 195 STL components, 40 ABC and 198 tournament groups | PASS |
| Selected actual desktop/mobile captures | Three captures inspected with observations in visual-review.json | PASS for reviewed captures |
| Stable application/test snapshot and temporary-server cleanup | 426 application/test/configuration files unchanged during final runtime checks, owned servers stopped and TCP bind/close checks on ports 3000/5000 | PASS |
| Proposed-objective matrix remains consistent | Updated documentation verifier and matrix-verification.json | See bound documentation receipt |

The [execution plan](final/plan.json) and [commands](final/execution.json) identify
the actual environment. The final browser scope comprises 20 authenticated live
cases and 20 isolated browser/pure explanation cases. Counts from these different
layers are separate measures. The 27 navigation/accessibility page-width audits
and 27 settled-page audits passed with zero automated rule violations and cover
nine pages at 1440, 824 and 390
CSS pixels. Additional model/selector cases include 320 and 720 CSS-pixel widths.
The underlying [independent recalculation](final/independent-verification.json)
reuses the earlier independent arithmetic oracle on freshly captured responses
and actual current downloads. It does not refit a model.

Source identity is original itemized dataset
`e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`,
fact version 0. Company study history is January 2017–September 2026, with 107
observed months in 117 calendar slots. Contracts remain excluded. CSV downloads
retain their own source/run/scope receipts. Product export checks cover 5,623
current product-label rows. Raw product and transaction-ledger downloads are
checked in memory and retained only as hashes/counts in the core browser receipts.
Area CSVs contain the scoped grouped comparison evidence used by the independent
check. Credentials and authentication tokens are not captured.

The initial full attempt is retained in `verified/`. It passed 34 cases, then
the overview CSV case timed out. The next case was interrupted deliberately
after the production ReferenceError was reproduced. Remaining cases were unrun.
`export-diagnosis.json`, `interruption.json`, the failed regression log and the
initial execution receipt remain visible. The first harness setup failure
compared a test configuration against a build-only copy and was corrected before
that attempt. An initial dependency command ran from the repository root, failed
for lack of package.json, and was rerun successfully in the isolated frontend.
The repaired run uses a new destination and checks critical exports first.

Reproduction uses `node outputs/current_integration_20261105/run.cjs <fresh-name>`
from the repository root. It requires the retained isolated production frontend,
the source-matched gateway artifact, current configured access and free ports
3000/5000. It checks source/artifact hashes before launching temporary servers,
records commands, and stops only its owned servers. Never run a build alongside
an existing Next development server. The grouped-source verifier is
`verify_final_independent.py`; its path is intentionally bound to this final
capture. The consolidated verifier is `verify_current.py`. These receipts
describe this local run and do not replace a clean-checkout or hosted release run.

The [consolidated receipt](verification.json) binds the current source, executable
artifacts, documentation and test evidence. [Matrix verification](matrix-verification.json)
retains the checkpoint drift and all 25 proposed deliverables. The original
documentation receipt remains historical in the earlier matrix evidence folder.

Applied repository skills are [testing](../../.skills/testing-standards.md) for
regression and live/fixture separation, [frontend](../../.skills/frontend-standards.md)
and [coding](../../.skills/coding-standards.md) for the minimal closure repair,
[backend](../../.skills/backend-standards.md) and [security](../../.skills/security-standards.md)
for source-matched authenticated reads and safe evidence,
[analytics](../../.skills/analytics-frameworks.md) for cohort/unit/missingness/approval
parity, [technology stack](../../.skills/technology-stack.md) for runtime boundaries,
and [documentation](../../.skills/documentation-standards.md) for dated evidence
and remaining gates. Relevant installed Next.js production and webpack guidance
was read before repairing and rebuilding the frontend.

Actual client understanding remains deferred. Source completeness, formal
proposed-objective acceptance, model promotion and operational planning inputs
retain their named owners in the [matrix](../../docs/ANALYTICS_EVIDENCE_MATRIX.md).
Model owner next evaluates eligible new outcomes when available. Writer next uses
the updated crosswalk for the four-layer explanation/manuscript. Release owner
handles any later hosted build/acceptance. No future-accuracy, procurement-benefit,
human screen-reader/native zoom or remote deployment claim is made by this QA.
