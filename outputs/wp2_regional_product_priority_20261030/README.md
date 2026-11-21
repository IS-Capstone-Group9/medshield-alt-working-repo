# Regional recorded-product sales priorities — 30 October 2026

**Bounded WP2/WP14 integration delivered; the full analytics implementation remains partial.**
Accountable role: Orchestrator. Backend/frontend implementation, numerical checks,
QA and documentation were performed sequentially by the same agent. This is
self-review with a separately implemented Decimal oracle, not a separate reviewer.

## Objective, readiness and plan

Connect available Gold-backed product sales evidence to the regional Decision
Board without treating an offline packet, source label or absent record as a
clinical/unit/inventory fact. The existing nine-label delivery mapping and pinned
original Gold support this slice; new model/classification/account/clinical
contracts remain separate work.

The dirty tree, source contracts, existing receipts, service ownership and
connected project memory were inspected before editing. The gateway/tsx watch
and Next dev belonged to the migration checkout. No manual service restart or
Next build was run. The original workspace, concurrent chapter files and existing
`backend/tests/originalItemizedSource.test.ts` edit were outside write ownership.

Plan: validate the bounded aggregate against complete regional/month controls;
derive the source-label ranking; version the board/CSV contract and retain v1
client compatibility; test failure/absence/signed cases; capture actual read-only
Gold and native authenticated outputs; independently reconcile and document.

Acceptance: exact controls, no alias/unit/clinical inference, deterministic
positive-net ranking with signed offsets, unknown prior records retained as null,
visible source quality, fail-closed optional/required sources, authenticated
API/typed UI/CSV parity, and stale-state clearing.

## Delivered contract

`backend/src/regionalProductPriority.ts` queries `normalized_product` by recorded
area/month from the existing original itemized fact `VERSION AS OF 0`, only for
the latest recorded year and prior year and the nine confirmed delivery labels.
SQL values use byte-preserving encoded literals. No new table, join, schema,
model run, publication pointer or assumption setting is written.

Before ranking, every regional/month record count, net-eligible count, paired
margin count, unreviewed count, signed net, supported gross profit and matching
margin basis must reconcile to the source-validated regional controls. Duplicate,
partial, wrong-area/year/source and inconsistent groups reject. Provider result
truncation fails; there is no local, Python, Supabase or partial ranking fallback.

Only regional months observed in both years enter comparison. Rank positive
current-period signed product net totals, descending, with source-label tie order;
retain the full positive/nonpositive reconciliation before selecting five labels.
Distinct normalized source labels stay separate. A prior-only or current-only
label is not imputed as zero demand. Missing prior net/change remain null.
Product-month coverage and net-sales-eligible record counts remain explicit.
Regional unreviewed-export record counts remain visible; candidate source quality
is not silently promoted by a ranking.

`regionalDecisionBoard.ts` now serves `regional_decision_board_v2`, with structured
`product_priority`, existing dataset/policy/mapping identity, query/aggregate
SHA-256 and false identity/unit/clinical/publication/procurement flags. V2 adds four
CSV provenance columns. Product-detail failure marks that domain unavailable;
required financial/STL failure still returns 503. The client accepts historical v1
and validates v2 before rendering/exporting. Ship gateway/client changes together;
older clients reject v2 until refreshed rather than silently interpreting it.

## Actual company evidence and limits

Final evidence is `live-final/`; `live/` and `live-verified/` are retained earlier
captures before the final provenance refinement. Their original timestamps/hashes
remain intact. Final tests/exports are `quality-*`, `compiled-quality/` and
`native-final/`. Earlier test/capture receipts are history, not final-code passes.

The fresh final read yields 1,329 area/month/product groups. CALABARZON has nine
common 2025/2026 months, 454 labels observed in either matched window and 369 positive
current-period labels. Signed net reconciles to ₱5,654,431.22 prior and ₱5,779,139.51
current. Current positive-product net is ₱5,779,139.51 and the nonpositive subtotal
is ₱0.00; this observed subtotal is not a zero-filled missing period. Matched-window
unreviewed-export counts are 842 current/0 prior.

| Recorded normalized label | Current net PHP | Prior net PHP | Recorded net change PHP |
|---|---:|---:|---:|
| KZIDINE 35MG | 220,310.00 | 350,790.00 | −130,480.00 |
| SPEEDA | 205,000.00 | Unavailable | Unavailable |
| KZIDINE | 186,145.00 | Unavailable | Unavailable |
| ENHAMOX 500MG/125MG | 181,320.00 | 299,280.00 | −117,960.00 |
| RETA | 180,030.00 | Unavailable | Unavailable |

These are recorded financial labels, not merged SKUs, comparable units, clinical
urgency or purchase recommendations. Product observation counts differ; no
unconstrained demand or complete regional market is inferred. MIMAROPA/Bicol have
no supported matched-year comparison here and remain unavailable. Their quality
counts are also null. The board has two available rows (CALABARZON financial/STL
and product priorities) and 16 unavailable rows; absent model/external/account/
scenario inputs and the official live bulletin remain explicit.

## Verification and reproduction

`quality-checks.json` records actual commands, Asia/Manila start/end times, exit
codes and logs for final source. The 29-test regional/STL/source suite, both workspace
types, backend script types, frontend lint, legacy v1 and v2 compiled panel checks
pass. V2 checks include source invalidation, malformed-priority rejection/recovery,
failure clearing, concurrent-load lock and disposal. Synthetic product allocations
are test fixtures only; the table above comes from actual captured Gold.

`verify.py` imports no gateway calculation. It separately groups Decimal values,
checks source/code/query/aggregate identities, monthly controls, ranking, absence,
quality counts and final compiled/native CSV/table equality. Its final receipt is
`verification.json` (2,961 assertions, including required final export files).
`live-final/capture.json` owns the real query identity/time;
these are fresh reads, not a relabeling of the older 17-verifier/182-backend/149-Python
receipts. All older sealed integration/proof packets stay unchanged.

From root, using a new output directory:

```powershell
node frontend/e2e/regional-decision-board-contracts.cjs outputs/wp2_regional_product_priority_20261030/live-final/board.json outputs/new_regional_priority_ui
python -X utf8 outputs/wp2_regional_product_priority_20261030/verify.py
```

Fresh controlled read-only capture, from `backend/`:

```powershell
node --import tsx scripts/capture-regional-product-priority.ts ../outputs/new_regional_priority_capture
```

Existing capture/export paths refuse overwrite. The receipt-runner destinations
are already occupied; choose fresh destinations for another run.

`manifest.json` binds implementation, affected canonical guidance and retained
packet bytes. `python -X utf8 outputs/wp2_regional_product_priority_20261030/seal.py --check`
checks the existing seal without rewriting it. A seal records evidence integrity,
not approval or clean Git status. Earlier receipts ran earlier verifier revisions;
the final `verification.json` includes required compiled/native files.

## Native review and remaining gates

Fresh browser discovery found no bound tab; a new localhost tab opened with an
existing signed-in Admin session. The final native table/export matches the
checked capture, including all 17 columns and source-quality text. Reload disables
export and recovers. An initial post-reload locator detached during source load;
fresh observation/navigation recovered without a service restart. Screenshot
scroll/clip behavior is retained as observations; it does not establish exact
device layout, full responsive/accessibility, other-role or client acceptance.
No synthetic operating inputs, warehouse writes or approvals were introduced.

Next engineering/model owners implement source-bound forecast/classifier research
readback and eligible consumers; they remain engineering work. Analyst/source
owners retain reviewed unit/clinical/account/as-of cohorts and real evaluations;
QA retains exact-device/all-role/recovery/controlled rollback; researcher/client/
adviser retains manuscript and attributable acceptance. Known unavailable operating
records remain constraints, not repeated intake requests. No original score changes.

Skills: reused current product-management/business-analysis, architecture/stack,
frontend/UI, analytics, coding/testing and documentation guidance for measurable
scope, typed fail-closed states, signed/unknown handling and honest handoff.
Backend/database/security guidance informed the newly added read-only query,
encoded literals, noninflating grain, exact controls and existing auth boundary.
Canonical API/database/business/current-state/testing and project-memory contracts
remain authoritative. No new framework, dependency or remote publication.
