# Delivery-area implementation and verification — 2 November 2026

Accountable role: Orchestrator. Supporting backend/frontend/data/QA/documentation responsibilities were performed sequentially by the same agent (self-review). User-authorized scope: area-first Sales Diagnostic, historical comparison, separately fitted area STL, authenticated gateway/publication and evidence-bounded paper guidance.

## Result and boundaries

Delivery area is the first geographic comparison in Sales Diagnostic → Territory baseline. Defaults are Quezon and Batangas, January–September 2026 against the same months of 2025. Dynamic year/base-year dropdowns retain all supported source years. Historical mode intersects observed months across selected areas; YoY additionally intersects base-year eligibility across both areas. All excluded months are available in a disclosure. Charts show each area's actual monthly observations, while KPI/table totals use common periods. Missing values stay null, including CSV blank cells, rather than zero.

Nine exact confirmed labels remain distinct. Cavite province explicitly replaces Cavite + Lower Cavite; overlapping selections collapse to one population and are never added to company/source totals. Thirteen unallocated labels remain separate, without inferred geography. Optional regional summaries/experiments are collapsed below the primary area view. Financial amounts are PHP itemized recorded deliveries, contracts excluded, all buyers, independent of topbar Analysis filters. Coverage does not certify completeness or ceased deliveries. Gross margin uses supported gross profit divided by its paired revenue, before operating expenses.

## Source and warehouse identity

Fresh validated Gold read retained in [live-source.json](live-source.json): dataset `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`, original itemized analytical Delta 0; mapping SHA256 `4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4`; monthly digest `3c3732944ea115a3e12465bd48ee1d0322a503beb7c44e60a64e85b54cff586c`. Controls: 40,171 records and eligible signed net PHP638,015,351.53. Reader retains area rows during that same source-validation read; no extra unvalidated area query.

Area STL was independently executed offline with period 12, seasonal window 13, robust=True, minimum 36 continuous observed months; runs split at gaps without imputation. Source/artifact/code identities and environment are in [stl-analysis.json](stl-analysis.json). [Prepare plan](stage-plan.json), [creation/readback](stage-receipt.json), and [fresh verification](stage-verification.json) show one new immutable candidate table `workspace.medshield_original_gold_20261026.area_stl_b048eddb4de40a23_candidate` @0 and 195 components. Artifact SHA256 `b048eddb4de40a23596b8b1392f33dc86ca8b89ce9171b5c7b72fdc04f1dba1f`. Source tables, original mappings, model pointers and approvals were not changed. Gateway loads only warehouse components and revalidates current source/calendar/windows/reconstruction/strengths; failed reads return503 and clear UI/export state. No dashboard request fits a model.

## Supported area/window matrix

Observed means a month with eligible net sales. Every confirmed area supports descriptive analysis only on its actual observations and matched comparisons only where common periods exist. Historical STL eligibility does not activate forecasts.

| Area | Observed months | First | Latest | Longest continuous months | Actual fitted window | Trend strength | Seasonal strength |
|---|---:|---|---|---:|---|---:|---:|
| QUEZON | 103 | 2017-01 | 2026-09 | 76 | 2020-06–2026-09 (76 months) | 0.043121 | 0.000000 |
| BATANGAS | 104 | 2017-01 | 2026-09 | 81 | 2020-01–2026-09 (81 months) | 0.636689 | 0.073692 |
| CAVITE | 60 | 2017-01 | 2023-02 | 35 | Not fitted (<36) | Unavailable | Unavailable |
| LOWER CAVITE | 48 | 2019-02 | 2023-08 | 26 | Not fitted (<36) | Unavailable | Unavailable |
| LAGUNA | 40 | 2017-01 | 2023-10 | 19 | Not fitted (<36) | Unavailable | Unavailable |
| MARINDUQUE | 79 | 2017-01 | 2025-10 | 19 | Not fitted (<36) | Unavailable | Unavailable |
| ALBAY | 25 | 2018-03 | 2022-02 | 12 | Not fitted (<36) | Unavailable | Unavailable |
| CAM NORTE | 58 | 2017-01 | 2023-09 | 19 | Not fitted (<36) | Unavailable | Unavailable |
| CAM SUR | 54 | 2017-01 | 2023-02 | 19 | Not fitted (<36) | Unavailable | Unavailable |
| CAVITE PROVINCE | 65 | 2017-01 | 2023-08 | 38 | 2020-01–2023-02 (38 months) | 0.563106 | 0.298518 |

Quezon has zero measured seasonal strength under the declared variance definition; Batangas seasonality is weak. These retained findings do not establish no seasonality under every method, disease causation, future predictability or operational improvement. Maximum component reconstruction error is below PHP0.000001.

## Current matched comparison

| Area | Jan–Sep 2025 net | Jan–Sep 2026 net | Signed change | Growth | Supported gross profit 2026 | Paired gross margin 2026 |
|---|---:|---:|---:|---:|---:|---:|
| QUEZON | 2,869,780.21 | 4,176,874.21 | 1,307,094.00 | 45.55% | 2,179,143.97 | 61.04% |
| BATANGAS | 2,784,651.01 | 1,602,265.30 | -1,182,385.71 | -42.46% | 1,107,183.76 | 69.10% |

## Verification and reproducibility

Execution date: 2 November 2026, Asia/Manila; source capture and candidate receipts also retain UTC execution timestamps. Base Git revision `7ee2fd66cc68a1543d3b08720c86a624791cb06a` with pre-existing dirty changes preserved. [Checked code identity](checked-code.json) records file hashes for the final scoped working tree. Verification is self-review, not independent reviewer acceptance.

- Live-source: `cd backend; node --import tsx ../outputs/delivery_area_20261102/capture.ts` validated 1,032 groups against source/mapping/release hashes and company controls. The saved capture is the exact input to the offline evaluation; do not overwrite it when reproducing a later source read.
- Fixture/retained source: `cd backend; node --import tsx --test tests/deliveryAreaReview.test.ts tests/regionalSalesReview.test.ts tests/areaPriorityReview.test.ts tests/regionalStlReview.test.ts` passes 28 tests: source conservation, Cavite union, common/matched months, partial-year gaps, hand-solvable paired 20% margin, observed zero vs null, candidate mutation/version/source failure, protected endpoint 401/400/200/503 and no-store headers.
- Full selected-mode auth matrix: `cd backend; node --import tsx --test tests/role-matrix.test.ts` passes 21 checks including its parent test; combined final gateway run passes 49/49 with both new endpoints in the deny/read-failure matrix.
- Offline methods: `PYTHONPATH=services python -X utf8 -m unittest services.tests.test_delivery_area_stl` passes 4 tests; separately executed fitting job is `python -X utf8 -m analytics_service.delivery_area_stl` with PYTHONPATH=services.
- Independent arithmetic: `python -X utf8 outputs/delivery_area_20261102/verify_independent.py` passes 8,601 Decimal/source/calendar/reconstruction/strength checks plus 480 actual downloaded CSV assertions. Source values use Decimal; strengths use Python statistics variance separately from the fitter; amount tolerance PHP0.000001, strength tolerance1e-12. [Exact results](independent-checks.json).
- Authenticated browser: `cd frontend; npx playwright test e2e/delivery-area-live.spec.ts --workers=1 --output=../outputs/delivery_area_20261102/browser` passes 2 long user-flow cases at 1440/390px with real local sign-in and Gold-backed gateway responses. Checks native monthly/STL downloads, KPI/chart gap/table coverage, selector/keyboard operation, missing historical availability, Cavite overlap prevention, responsive containment and browser-only injected503 clearing/recovery. Downloaded bytes and screenshots are under [browser](browser/). Source failures are injected in this browser only; no live service was disrupted.
- Frontend/backend TypeScript no-emit checks, script TypeScript checks and scoped frontend ESLint pass. No Next build ran alongside development services. The whole dirty-tree `git diff --check` reports pre-existing/unrelated whitespace issues; these were preserved. Scoped new-file whitespace and documentation-link checks are recorded in verification.json.

Initial default network restrictions prevented the live read and isolated localhost route tests; approved network executions passed. The first test-file write used an incorrect doubled backend path and wrote no file; it was corrected before new tests ran. Windows CIM process inspection was denied and Get-Process supplied no service inventory; existing services were neither stopped nor rebuilt. Browser success establishes local services were available, not their launch ownership.

## Files, contracts and skills

Implementation: backend `regionalSalesReview.ts` retains validated area rows; `deliveryAreaReview.ts` supplies coverage/study comparison; `deliveryAreaStl.ts` validates the separate candidate; `server.ts` adds protected no-store endpoints; `stage-delivery-area-stl.ts` follows the existing prepare/apply/verify publication workflow. Frontend `delivery-area-model.ts` defines common/matched periods and CSV population; `delivery-area-panel.ts` provides controls/cards/chart/tables/exports/unavailable states; `use-dashboard-runtime.ts` installs/disposes it and makes regional detail optional. Offline fitter and focused tests/evidence accompany these files. Existing unrelated changes were preserved.

Applied repository skills: product-management-frameworks (sequence source→API→UI→evaluation→verification); business-analysis-frameworks (observable comparison and failure cases); architecture-patterns/technology-stack (Gold→gateway→browser and offline fitting); backend-standards/database-standards/security-standards (validated source/candidate identities, exact aggregation, inherited auth, safe failures); frontend-standards and UX/UI rules (native selects, keyboard/focus, responsive tables); analytics-frameworks (paired margin, common periods, nulls and bounded findings); coding-standards/testing-standards (focused regression and independent expected calculations); documentation-standards (current contracts versus dated historical experiments).

## Remaining gates and next owner

No integration blocker remains for the local area comparison or area STL candidate. Full release/performance/all-browser acceptance and actual client/adviser decisions are outside this scoped verification. Financial/model/external-join approvals remain false. Original objectives, historical experiment windows and approval records remain retained. Proposed SO1 wording stays “differences across supported delivery areas.” No manuscript-wide assembly, formal academic acceptance, forecast activation or procurement authority is implied.

Engineering/QA owns deployment of this reviewed working-tree change and environment-specific release checks. Data/model owners retain source completeness and scoped financial/model publication gates. Writer/adviser owns integrating the linked findings into the proposed Chapters 1–5 and recording actual scope decisions; this implementation does not revise the original source manuscript/PDF automatically.
