# Surge investigation and advance-signal readiness

Executed 1–2 November 2026, Asia/Manila. Primary Data Analyst; sequential implementation, QA and documentation self-review. The five requested surges are traced. Real advance-signal verification and future comparison remain blocked by absent source evidence and unobserved outcomes.

## Reconciled findings

Amounts below are recorded original-itemized eligible signed net sales, Contracts excluded. A positive contribution is actual minus that exact label's mean over the six preceding completed months. It is a financial contribution, not a cause, medicine demand or incremental profit.

| Surge month | Company sales PHP | Company underforecast PHP | Largest product contribution PHP | Largest buyer/channel contribution PHP |
|---|---:|---:|---|---|
| February 2023 | 13,794,078.18 | 9,371,101.42 | SAPHLOR-50: 581,700.00 | GOVERNMENT: 10,814,209.33 |
| May 2023 | 14,537,368.30 | 9,068,929.13 | PROHAB 10MG/ML 20ML: 2,110,000.00 | GOVERNMENT: 9,223,814.61 |
| June 2025 | 12,502,958.23 | 7,565,337.62 | LOMOH-60 60MG/0.6ML: 708,730.00 | GOVERNMENT: 4,771,375.93 |
| February 2026 | 17,872,095.25 | 9,673,258.52 | SHARJVAX 1500IU/0.7ML: 3,819,750.00 | GOVERNMENT: 9,404,555.45 |
| April 2026 | 19,158,821.44 | 10,305,250.05 | SPEEDA: 7,920,000.00 | GOVERNMENT: 8,396,025.47 |

Contributions can exceed the company miss because other groups offset them. All negative values and financially eligible corrections remain. Buyer/channel names are exact source labels, not verified customers, tender identities or approved territories. Product labels remain distinct; aliases are not merged. A government label alone does not establish a tender or procurement event.

[Complete results](study/results.json) include the top five product, buyer/channel and joint product/channel contributions for each month. [All 9,669 contributions](study/contributions.json) reconcile signed totals, including offsetting labels; joint keys are JSON pairs `[product, buyer/channel]`. [Delivery-day aggregates](study/delivery_days.json) retain all 74 observed days, record/eligible counts, positive/negative/net amounts. For example, 23 April 2026 contributes PHP4,166,542.64 recorded sales across59 eligible lines. Delivery-day concentration is observed outcome evidence, not advance knowledge.

## Product/pack review completed to available evidence

[Prioritized queue](study/product_review_queue.json) ranks30 labels by their summed positive surge contributions across the five months. This ranking can count growth and offsets differently from whole-company error; it is a review priority, not an error-share percentage. Eleven labels have an exact label in the existing price-list brand-candidate queue;19 do not. Candidate descriptions, pack sizes and PDF page/evidence IDs are carried forward without approving identity, units or historical availability. The old queue comes from a different historical financial layer: its matching amounts are never imported or added to this original-source analysis.

Start with SPEEDA, SHARJVAX1500IU/0.7ML, SEROALBUMIN, PROHAB10MG/ML20ML and BUPIRIGHT5MG/ML0.5%IN8%4ML. The source/business owner verifies exact generic/strength/form/pack and quantity basis against dated permitted invoice/product evidence. The unchanged2026catalog is a candidate reference, not proof of historical packaging or a source of earlier realized prices. Existing narrower pilot approvals are not broadened. No master rows or mappings changed.

## Advance-signal check and prepared input contract

[Signal readiness](study/signal_readiness.json) records inspected assessed/Gold field names. No verified confirmed-order history, availability timestamps, cancellation revisions or stable customer identity was found in these inputs. The field `product_buyer_key` is a derived diagnostic pair created by this job, not a source-recorded customer or order field. Findings are scoped to local original CSVs, the reviewed parser and retained project evidence; they do not establish that the business has no other records.

Prepared [header-only input template](advance_events.csv) contains no invented events. The new `as_of_events` validator requires anonymous event/revision keys, timezone-aware known/captured timestamps, planned month, compatible original-itemized population, confirmed-order evidence, compatible decimal-string financial basis, and verified linkage/custody assertions. A delivery reference or present-day recollection cannot fill these fields. Capture and knowledge must precede issuance; later cancellations cannot alter earlier issues. Assertion fields are not independent proof: retain actual dated evidence/custody externally and do not mark them true just to pass validation. No restricted contract itemization or personal customer information is requested.

**Eligible real advance events:0. No timing-feature fit was performed.** An empty list is absence of evidence, not a zero-order forecast. Order values must not be added on top of sales indiscriminately or treated as verified medicine quantities. A later study must define population linkage, order-to-realization relationship and cancellation treatment before fitting.

## Future comparison: readiness checked, issuance blocked

[Fresh readiness receipt](study/forward_readiness.json) was captured at00:00 Manila on2 November. The existing November1–3 issue window is open and requires history through October2026. The retained verified financial history ends September. No verified controlled successor snapshot/custody was available in the inspected evidence, and no issue was created.

The development-qualified `product_tsb_gap_a30_b10` remains an exploratory candidate with worse later performance. It is **not** included in the existing frozen forward protocol. Preserve that protocol; do not silently insert a candidate or backdate registration. The [comparison handoff](comparison-handoff.json) specifies pending inputs and the separate pre-issue design required for any candidate comparison. No future actuals, target score, accuracy improvement,10%/5% attainment or publication follows from this readiness packet.

## Acceptance and verification

1. Five surge decompositions: PASS. Explicit offline reconstruction through the existing reviewed original-layer parser reconciles81months against frozen Gold for exact amount, retained count and eligible count:243 checks. Three signed dimensions and daily totals add20 checks,263 source/conservation checks total. Missing company months fail; absent captured label subsets are additive empty financial sets, not observed zero demand.
2. Product and signal investigation: PASS for scoped inspection and evidence queue; identity/pack/as-of approval remains OPEN with the source/business owner. No source/mapping changes.
3. Future evaluation: readiness check PASS; actual candidate registration, controlled issue and future scoring NOT PERFORMED for the explicit input/protocol/time dependencies above.
4. Four new meaningful unit tests pass: hand-solvable signed contributions, future cancellation invariance, backfilled capture exclusion, unverified/incompatible/duplicate/invalid event rejection. [Separate Decimal verification](verification.json) passes22,623 checks over input/code hashes, all exported component arithmetic, joint-to-product/channel regrouping, signed totals and delivery-day counts against the frozen source. This does not independently reparse raw source, prove a cause or attest live warehouse/time custody.

[Final combined test log](tests-final.txt) records23 passing tests:4 new surge/event tests plus19 existing forward/snapshot contract tests. The existing prospective code, protocol and recipes are unchanged.

No fresh warehouse query, service restart, application build, source/model/default/publication write or raw transaction export occurred. Existing running Next/gateway tasks and unrelated dirty-tree changes were preserved. Root-level JSON files retain the initial two-dimension pass; **study/** is the final three-dimension evidence. An initial display command used the Windows default codec and failed on the review queue; subsequent UTF-8 reads succeeded. No data was changed to address that display failure.

Reproduction, from root with a new absent output directory:

```powershell
$env:PYTHONPATH='services'
python -X utf8 -m unittest services.tests.test_surge_investigation -v
python -X utf8 -m analytics_service.jobs.run_surge_investigation --out <new-evidence-directory>
```

The retained verifier reads this dated study and exclusively creates its receipt; do not overwrite the existing receipt. Applied/reused `.skills/analytics-frameworks.md` (signed localization/as-of limits), `database-standards.md` (financial grain, source reconciliation), `coding-standards.md`, `testing-standards.md`, `technology-stack.md` (offline boundary), and `security-standards.md` (aggregate-only export and evidence assertions). Canonical architecture, business definitions, security and predictive/forward contracts remain authoritative.

Next owners: source/business owner supplies permitted dated event/identity evidence; data operator provides a reconciled October successor snapshot and external custody; model owner prepares a separate reviewed candidate protocol before a genuine future issue and retains all later outcomes. If a frozen window is missed, record it; do not backdate or weaken acceptance.
