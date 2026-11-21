# Client input checklist (internal), 12 November 2026

Every open input found in a scan of `docs/` and the evidence packets that the client must supply for the models and
analytics to produce usable outputs. The client-facing questions are in [REQUEST.md](REQUEST.md), which also includes
the five questions from the [7 November request](../client_data_request_20261107/REQUEST.md). Send one or the other.
If the 7 November note was already sent, send REQUEST.md as a follow-up and say that A1–A5 repeat it.

## What each question unlocks

| Q | Input | Unlocks | Blocked today | Source |
|---|---|---|---|---|
| A1 | Delivery province for Government/Hospital (₱522.4M; Gov ₱270.6M, Hosp ₱210.7M) | Territory analytics, DOH/PAGASA joins, regional LP allocation, original SO3 | Only 18.1% of net has a territory; DII withheld | CURRENT_STATE 10 Nov; so1_so2_data_gaps FINDINGS |
| A2 | Contract lines ₱118.3M: additive or duplicate | Company totals; business rule "contract-name rows" | Contracts excluded from all models | 7 Nov request; BUSINESS_RULES_APPROVAL_CHECKLIST |
| A3 | 716 no-price 2023 lines | 2023 net and margin | Treated as dash = 0 | 7 Nov request |
| A4 | 10 absent months (2017–2019) | Completeness of history | Outside the 2020+ model window, low impact | 7 Nov request |
| A5 | 16 lines dated 2025 in the 2026 file | December 2025 total | Kept as backfill candidates | 7 Nov request; source_review_20261106 |
| A6 | Line queues: 5 net exclusions, 48 possible repeats, 29 identity, 87 financial, 32 quantity, 292 date | Source acceptance of 3,343 unreviewed 2026 rows | Business source review pending | source_review_20261106 (`priority-review.csv`, `excluded-line-review.csv`) |
| A7 | Months after 2026-09 | Re-test queue R1–R5, forward test, the only non-retrospective evidence | All re-tests PENDING (0/12) | retest_queue_20261112; MODEL_REGISTER |
| B1 | Unit and pack for top products | Unit forecasts, purchase quantities instead of pesos | Units 18% worse than pesos; no SKU/pack fields | MODEL_REGISTER; so1_so2 FINDINGS |
| B2 | Family mapping confirmation, generic names, medicine vs non-medicine | Family ABC–XYZ out of candidate status (decision 015); "medicine scope" and "SKU aliases" rules; disease link D3 | Mapping AI-reviewed only | DECISIONS 015; BUSINESS_RULES checklist; ASSUMPTIONS D1/D3 |
| C1 | Holding cost | Newsvendor, EOQ, replaces assumption A1 (25%) | Researcher assumption | ASSUMPTIONS_REGISTER |
| C2 | Stockout consequence | Newsvendor critical ratio, service target | 1:1 weights | PREDICTIVE_CLIENT_DECISION_BRIEF |
| C3 | Ordering cost, MOQ | EOQ, replaces A2 (₱1,500/order) | Researcher assumption | ASSUMPTIONS_REGISTER |
| C4 | Lead time, typical and worst case | Order-up-to horizon, replaces A3/A4 (14 ± 3 days) | 1 and 3 months assumed in today's check | ASSUMPTIONS_REGISTER; branch_model_check_20261112 |
| C5 | Stock balances, shelf life on receipt | Real reorder points, slow-mover analysis, replaces A6/A7; tells stockouts apart from no demand | No inventory evidence | ASSUMPTIONS_REGISTER; so1_so2 FINDINGS |
| C6 | Budget and capacity | LP allocation, replaces A8/A9 | Researcher assumption | ASSUMPTIONS_REGISTER |
| D1 | Business error limit (MAE and WAPE) | Business acceptance of forecasts | 10% WAPE is a research goal, not agreed | PREDICTIVE_CLIENT_DECISION_BRIEF |
| D2 | Over vs under cost asymmetry | Bias rules, newsvendor ratio | 1:1 | PREDICTIVE_CLIENT_DECISION_BRIEF |
| D3 | Named decision-maker and record form | Any operational use | No named approver | PREDICTIVE_CLIENT_DECISION_BRIEF; CURRENT_STATE (CEO release) |

**If the client answers only a few, prioritize:** A1, A7, B1, C1, C2, C4.

## Already answered: do not ask again

| Topic | Recorded answer | Source |
|---|---|---|
| Delivery receipts | Unavailable; sales files are the only evidence (15 Oct) | PREDICTIVE_CLIENT_DECISION_BRIEF |
| Meaning of Date Delivered | Delivery date, settled (15 Oct) | PREDICTIVE_CLIENT_DECISION_BRIEF |
| Sales 2017 to Sept 2026 | Already supplied | ANALYTICS.md |
| BUPIRIGHT (Hospital) and TRIVASC units | Confirmed | CURRENT_STATE; wp4_territorial_research_20261031 |
| Nine confirmed delivery labels | Confirmed | CURRENT_STATE |
| Broad blank-date question | Do not repeat | CURRENT_STATE |
| Order and tender pipeline | Commercially sensitive, not shared | paper_draft_20261112 Limitation 2 |
| Intended use, lead groups | Choice 3 (outlook and budget), groups 1–3/1–6/1–12 | PREDICTIVE_CLIENT_DECISION_BRIEF |

## Not for the client (your group or adviser decides)

- Business rules still pending in [BUSINESS_RULES_APPROVAL_CHECKLIST](../../docs/BUSINESS_RULES_APPROVAL_CHECKLIST.md):
  2025 holdout eligibility, weather source labels, PAGASA limits, DOH limits, inventory outputs as scenarios. Medicine
  scope, contract handling and SKU aliases need the client answers to A2 and B2 first.
- DOH territory mapping approval for DII (needs A1 first).
- Citations for assumptions A1–A9, or keep the "researcher assumption" wording (ASSUMPTIONS_REGISTER).
- Adviser acceptance of the academic objectives, which is separate from client acceptance.
