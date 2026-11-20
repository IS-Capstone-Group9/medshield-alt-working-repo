# Reproducible CI fixture packaging — 31 October 2026

**Fixture packaging delivered; hosted CI/release and business acceptance are separate.**

The existing CI test suites read retained evidence under `outputs/`, but their
required inputs were partly untracked and partly absent from this migration
checkout. A clean checkout could not execute those tests. This task packages
only the required retained files and restores them safely before the suites,
without regenerating company results or weakening production validation.

Accountable role: Orchestrator; supporting DevOps/QA work performed sequentially
by the same agent. Review is self-review. Scope follows the user's final explicit
fixture-packaging request; earlier requests for broader native QA and analytical
work were superseded. No delegation, commit, push or hosted workflow dispatch.

## Acceptance and execution plan

1. Reproduce missing-fixture failures using the actual CI commands, inspect test
   reads and restore only named dependencies from preserved evidence.
2. Package exact bytes with membership, byte sizes and SHA-256 controls; add
   create-only, idempotent, fail-closed restoration and meaningful safety tests.
3. Restore in a separate workspace containing tracked/current source but **no
   outputs directory**, no application environment files or analytical fallback.
   Run full backend, Python services, Databricks offline and descriptive STL tests.
4. Integrate restoration into both relevant CI jobs, check YAML/ordering and
   document actual local results separately from unrun hosted CI/native acceptance.
5. Preserve original workspace, unrelated dirty changes, chapter edits and the
   existing originalItemizedSource test. Update canonical status/project memory.

## Delivered paths

- `tests/fixtures/retained/fixtures.tar.gz`: **58** exact retained files,
  **59,433,773** uncompressed bytes / **4,714,694** compressed bytes.
- `tests/fixtures/retained/manifest.json`: exact membership, sizes and per-file
  SHA-256; archive SHA-256
  `699d104953a1c0010ce090f851f5dd49ba1738210cf3b261261d1ef95b534dac`.
- `tests/fixtures/retained/README.md`: restoration, review and provenance scope.
- `scripts/restore_test_fixtures.py`: stdlib-only package verification and restore.
- `services/tests/test_retained_fixture_restore.py`: ten portable boundary tests.
- `.github/workflows/ci.yml`: restoration before backend/Python tests; offline
  numerical thread limits. Existing required jobs/actions and runtime unchanged.
- `.gitattributes`: binary archive and LF manifest handling.
- `services/tests/test_original_rolling.py`: explicit drift-rejection test plus
  isolated mocked-forecast scheduling/cache test, explained below.
- `docs/TESTING.md`, `CURRENT_STATE.md`, `SALES_EXTERNAL_IMPLEMENTATION_STATUS.md`:
  reproducibility instructions and distinct technical/acceptance limits.

## Restore contract

The restore checks compressed archive hash, bounded decompression, exact archive
membership, ordinary file types, duplicate/traversal/unsafe paths, per-file sizes
and hashes. It does **not** call tar extraction. It validates every existing
workspace destination before creating any missing fixture; conflicting evidence,
links/junctions and non-file targets reject. Identical files are preserved. Missing
files use exclusive create; no overwrite or checksum rewriting. Rechecking all
58 entries after all suites confirms test runs did not alter fixture bytes.

The tests cover exact CRLF/UTF-8 byte retention, idempotence, check-only missing
failure, corruption, conflicting destination before partial restore, member hash/
membership mismatch, traversal/duplicate/link/extra members, schema/size controls,
existing directory and symlink escape. All ten pass, including the actual local
symlink denial case. Restore safety fixtures are explicitly synthetic; packaged
business/research evidence retains its actual source identities/limitations.

## Failure discovery and recovery

`backend-initial.txt` reproduced **5** missing-file module failures (421/426 tests
passed); `python-initial.txt` reproduced **21** errors over 425 tests. The Python
errors included missing source/protocol files and a local sklearn/joblib thread-
pool failure on Python3.13. Named missing evidence was recovered read-only from
`medshield1/medshield`, preserving every existing migration file; `recovered.json`
records hashes/sizes for 21 recovered dependencies. The original workspace was
never written. Other required inputs were present locally but untracked.

Read tracing identified test dependencies rather than sweeping entire output
folders. Initial 54-file packaging let full backend/service suites pass in the
clean workspace. The separate Databricks job then exposed four additional retained
inputs (catalog receipt/prior file, original CSV archive and reviewed 2025 CSV):
its first clean attempt had five errors and one skipped class. Final membership
adds those four exact inputs; the final Databricks run no longer skips that class.
`initial-package-manifest.json` and first-attempt logs preserve the discovery.

Restoration exposed a real **expected** frozen-code rejection in one old Python
test: current `engine.py`/`metrics.py` differ from the historical registration.
No production guard, protocol hash, source or artifact was changed. The test had
already mocked every forecast while mixing scheduling expectations with a frozen
adapter identity requirement. It now explicitly proves altered adapters reject
before any fit/output, and separately exercises all original scheduling/cache/
failure assertions under a bounded test-only frozen-identity handshake. That
method test records actual current runner hashes for run/readback validation.
This is test isolation, not a newly approved historical experiment or new company
forecast. The focused four-test receipt is `rolling-isolation.txt`.

Offline CI sets `OMP_NUM_THREADS`, `OPENBLAS_NUM_THREADS`, `MKL_NUM_THREADS` to1;
this limits thread-pool creation for deterministic small offline tests. It does
not change dashboard runtime, registered model configuration or publication.

An initial parallel Python log redirection raced directory creation and never
started that invocation; it was corrected before the retained Python baseline.
All subsequent test execution and file recovery were sequenced appropriately.

## Verification

`clean-workspace.json` identifies a separately created bounded temporary tree.
It copies current tracked source and required new source/fixture files, excluding
**all outputs**, ignored environment files and original-workspace references.
Only already-installed Node dependencies are linked; tests resolve their source
and fixture paths inside the clean tree. The archive initially restored54 then
four added entries; repeat/check-only runs restored0 and verified58. No test read
was satisfied by linking an original/local outputs directory.

Final results in the isolated workspace:

| Check | Passed | Failed / skipped |
|---|---:|---:|
| Full backend | 453 | 0 / 0 |
| Python services | 458 | 0 / 0 |
| Databricks transformations offline | 171 | 0 / 0 |
| Descriptive STL | 3 | 0 / 0 |
| Restore boundary tests (included in service suite) | 10 | 0 / 0 |

Commands, environment, source/fixture hashes and log references are in
`checks.json`. All58 fixtures remain byte-identical after tests. The temporary
workspace was checked for exact path/link ownership, its two dependency links
unlinked, then safely removed; `cleanup.json` retains the scope. The complete checked logs are `backend-clean.txt`,
`python-clean.txt`, `databricks-clean-final.txt`, `stl-clean.txt`. Initial failures
are retained separately. Backend build and scripts typecheck pass in the isolated
workspace. Workflow YAML parses, with restoration before both test jobs. Original
source/approval/model/runtime gates are unchanged.

The fixture package is local repository material; no remote upload/publication is
performed. It is used only by explicit offline test setup. Runtime analytical
values still come from Databricks Gold; Python studies stay offline. Selected
credential-marker scans pass, but do not constitute a complete security audit.
No Next build ran, and the migration's existing dev services were not restarted.

## Guidance applied and remaining gates

Worker/execution/orchestrator guidance and product-management skill informed the
observable scope/acceptance and superseding user steering. DevOps/GitHub skills
informed CI prerequisites and exact reviewable artifacts; testing/coding/stack
skills informed safe restoration, clean-workspace verification and meaningful
failure coverage. Security/backend/architecture guidance preserved Gold runtime,
secrets and fail-closed contracts; documentation/project-memory guidance informed
attributable status without repeating inherited counts. Current previously read
supporting guidance was reused where applicable.

This closes the fixture reproducibility task for the checked commands. Local
Windows Node22/Python3.13 results do not claim an Ubuntu/Python3.12 hosted Actions
run, Docker build, production release, final native all-role/device/rollback or
client/adviser acceptance. Next engineering/reviewer can include this package in
the intended branch and inspect actual hosted CI when publication is authorized;
QA retains native/release gates. No original objective score or model approval
is increased. Earlier packets/tests retain their own dates and were not relabeled.
