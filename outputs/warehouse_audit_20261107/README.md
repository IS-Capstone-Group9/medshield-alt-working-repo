# Databricks workspace and warehouse audit — 7 November 2026

**Question:** is the workspace logically correct, and is it the best analytical warehouse for the sales and other available data?

**Method:** read-only. Live SQL and metadata against `dbc-470e400f-fa68` (catalog `workspace`), and an offline replay of the ten real sales CSVs through the current `warehouse_pipeline.py`. Primary table: `medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates`, Delta version 0. No workspace object or pipeline code changed. Aggregates only; no raw records retained. Review mode: self-review, including of the author's own pipeline.

**Verdict:** the pinned sales data is sound. The new upload pipeline is not logically correct for real files yet. The workspace is a strong evidence store, but not yet the best warehouse for the stated purpose, because seasonal and regional analysis has almost no usable geography and no sales-to-external join.

## Sound

| Check | Result |
|---|---|
| Key uniqueness | 40,171 rows, 40,171 distinct `source_record_id` |
| Required fields | 0 null dates, areas or products |
| Controls | 39,286 eligible, ₱638,015,351.53 net; matches recorded controls |
| Margin identity | net − cost = margin holds on all 36,798 margin-eligible rows (0 breaks, tolerance 0.02) |
| Delta history | versions 1–3 are metadata only; version 0 is the only data write |
| Replay reconciliation | with the source-year defect bypassed, 2020–2024 and 2026 reproduce Gold eligible net by year exactly. 2025 differs by ₱220,236.00, exactly the 16 2025-dated rows held in the 2026 file. Same parser on both sides, so this is consistency, not independent validation |
| Evidence handling | missing stays missing; DOH absent months stay unknown, not zero; candidate and join-ready flags are honestly false |

## Fix status (later on 7 November 2026)

Defects 1–4 are fixed in the repository and regression-tested against the real CSVs: all 2020–2026 files now match Gold after the 16 itemized stray rows, and restoring defect 1 fails all 4 replay tests. Promotion's gate changed (decision 010 amended). Defects 5 and 6 remain open.

**Live confirmation (redeployed the same day):** three changed objects overwritten and `acknowledge_warnings` added to the promote Job. A synthetic client-layout file through the real gateway code (candidate `fb722882…e034`, 4 rows dated 2025-03 plus 1 stray 2024-12 row) gave `NEEDS_REVIEW`, accepted 4, rejected 1, non-transaction 2, net 180.00; the old code would have accepted none. Plan (run 845775204518487): before 4 / 180.00, removed 0, added 4 / 180.00, after 8 / 360.00, warning `HELD_ROWS` with ₱15.00 known net. Refused as required with the pointer unchanged: wrong hash (719126492412517), no acknowledgement (408996875578402), out-of-date base (613611824593609). Apply (653622904169961) created release `ef462b5c6933035d`, previous `acc946d4d553ada8`; replay (952698704400325) was idempotent. SQL readback: 8 rows, 360.00 net, 2025-03 and 2026-10 each 4 / 180.00, stray row absent, earlier release still 4 / 180.00, `business_approval=false`, `dashboard_serving_changed=false`.

**Remaining live cases and model gaps (same day):** `status()` now reads the report before the receipts. Added a full `dim_date` calendar with `has_sales`, `territory_id`, province and region from the confirmed mapping (unconfirmed labels stay unallocated), `is_margin_eligible`, margin measures and `mart_area_monthly`. Offline, the margin population reproduces Gold by year exactly for 2020–2024 and 2026. Live: malformed file refused; another account got 404; two uploads ran concurrently through the queue (99 s and 173 s). Plan 311772077419254: before 8 / 360.00, removed 4 / 180.00, added 1 / 40.00, after 5 / 220.00, warning `MONTH_SHRINK`. Refused with the pointer unchanged: no acknowledgement (350526754299916), declared month with rows but none in the file (753092157899226), unmapped product (1091645900121928). Apply 712854331180328 created release `16fbf69189702e7a`, previous `ef462b5c6933035d`. SQL readback: 5 rows, 220.00; 2025-03 unchanged at 4 / 180.00; 2026-10 is 1 / 40.00; 610 calendar days, 5 with sales, and 18 months visibly without sales; territories resolved from the mapping; earlier releases intact at 4 and 8 rows. Rows carried from older releases show margin count 0 because they predate the eligibility column.

**History seed (same day, decision 011):** Job `medshield-seed-warehouse` (id 810037212639760). Plan 759946936974903 (hash `9f81a5f5…cdc6`) matched the pinned baseline; apply 788046465022928 created release `5df98130b9ec13ef`, previous `16fbf69189702e7a`. Independent reconciliation against the separately coded monthly baseline (`1fea3e77…1854`): 107 months, 0 differing, 39,286 rows, ₱638,015,351.53. Both marts match the fact in every month. 39,286 unique line keys and source records, 0 synthetic rows, 0 rows absent from Gold eligible, 0 line values differing. Margin 36,798 rows, ₱566,954,921.92 net, ₱334,666,271.55 margin, 59.03%. Calendar 3,560 days with the 10 missing months visible. Delivery allocation: 9 confirmed labels ₱115,614,895.77 (18.1%), 13 unallocated ₱522,400,455.76 (81.9%). Held: 884 with no net and 1 formula mismatch (₱22,059.00); 3,970 unclassified rows ₱42,024,153.05. Gold history unchanged at version 3.

**Real file through upload (same day):** commit `0ddc27f`; intake enabled in the local `backend/.env`. The real `medshield_data_2026.csv` ran through the gateway code (run 278905759035763, 101 s): `NEEDS_REVIEW`, received 3,431 lines, accepted 3,322, held 100, non-transaction 9, category review 467, net ₱140,199,402.67, all stages verified. Read-only plan 257521314436357 on head `5df98130b9ec13ef` for 2026-01 to 2026-09: removed 3,322 / ₱140,199,402.67 and added the same, with 0 line keys differing in either direction. Not applied, because it would rewrite identical rows.

**Still not run live:** route-level role denial through an authenticated gateway. **Still open:** contract fact and the remaining sales tables (not retired).

## Defects in the new pipeline (as found)

1. **Blocker: every pre-current-year row is rejected.** `bronze_rows` sets `data_source_year=as_of.year`, and the reviewed parser treats anything before the earliest source year as out of scope. As the code stands, 2020–2025 files accept 0 of their transactions (for example 2023: 0 accepted, 5,890 rejected). A December file processed in January would fail the same way. Tests and the live synthetic run used only 2026 dates, so they missed it.
2. **Blocker: real files can never be promoted.** Promotion requires 0 rejected rows, and no real file reaches 0 (15 to 1,225 rejected per file after bypassing defect 1). Reasons include contract-parent rows, `REVIEW_INVALID_TRANSACTION_IDENTITY`, exact repeats and missing net. There is no disposition path, so the gate is unreachable.
3. **Logic bug: approved "unclassified" labels skip review.** `build_gold` marks any reference hit as `approved`, including labels whose disposition is `unclassified`. The same row gives `NEEDS_REVIEW` in `controlled_sales_intake` and `READY_FOR_APPROVAL` in `warehouse_pipeline`. Across the 2020–2026 files this is 2,384 rows and ₱34,924,746.25.
4. **Design risk: no completeness guard on replacement.** `replace_months` replaces every declared month with whatever the file holds, so a partial file silently shrinks a month. Conservation passes because the arithmetic is right. Fixing defect 1 exposes this at once: the 16 2025-dated rows in the 2026 file would need 2025 months declared, replacing those months with a handful of rows.
5. **Model gaps in the release:**
   - `dim_date` holds only dates present, so a missing month cannot be seen. The old chain has a full 3,652-day calendar.
   - The fact has no `territory_id`, although the docs describe a join slot.
   - The mart is net by month and category only, with no area, cost or margin.
   - No contract fact exists.
6. **Legacy layouts** 2017–2019 cannot be uploaded (documented limit). History needs a separate seed.

## Weaknesses in the warehouse and data

- **No single source of truth.** 160 objects in 16 schemas, and seven sales facts:

| Table | Rows | Net (₱) |
|---|---|---|
| `medshield_gold.sales_restart_fact_candidate` (current head) | 37,728 | 626,946,741.81 |
| `medshield_gold_source_20261022.sales_restart_fact_candidate` | 41,073 | 768,057,456.23 |
| `..truth_48a447f8fe9556d3_fact` | 40,160 | 637,944,458.53 |
| `..financial_0b178092136f93e0_fact` | 41,071 | 767,388,439.48 |
| original itemized (all rows) | 40,171 | 638,037,410.53 |
| original financial | 40,523 | 756,367,660.48 |
| `medshield_gold.fact_sales_candidate` | 40,086 | not computed |

  Scopes differ by design, so this is not arithmetic error, but the configuration also spans generations: descriptive reads original itemized version 0, research stays pinned to version 20 of the old fact.

- **`area` is mostly a sales channel, not geography.** Eleven geographic labels hold ₱116,993,779.20, 18.3% of eligible net; the nine labels Adrian confirmed in the regional mapping (`4c5f4401…`) hold ₱115,614,895.77, 18.1%. *(Corrected: this audit first said five labels and 14.8%, using the older reference CSV. The confirmed mapping is authoritative.)* The geographic share falls from 64.7% in 2017 to 4.1% in 2026, while `GOVERNMENT` + `HOSPITAL` reach 95.1%. Only Batangas and Quezon run into 2026; Cavite, Cam Sur, Cam Norte and Laguna stop in 2023, Marinduque in October 2025. Reported labels `LOSSES` and `PERSONAL` sit inside sales.
- **External data exists but is not connected.** DOH (4,484,337 raw rows; 96 months for 7 territories, 2018–2025), PAGASA (161,742 daily rows, 2017–2024) and NASA POWER (540 monthly rows) are live. All 7 territories are `needs_review` with `join_ready=false`, 3 have no same-province station (Camarines Sur, Laguna, Marinduque), and `sales_restart_external_input_candidate` has 0 rows.
- **Unequal coverage over time.** 10 of 117 months are absent (2017-05 to 08, 2017-10, 2018-01, 2018-02, 2019-10 to 12); they must stay unknown, not zero. 2024 and 2025 have about half of stated sales; contracts add ₱21.8M and ₱85.4M. 2026 ₱140.2M against 2025 ₱88.6M is not comparable growth.
- **No physical demand.** `physical_quantity` and `quantity_unit` are populated on 0 rows; 5,693 product labels have no SKU key. No customer dimension, inventory, supplier, lead-time or expiry data exists, so replenishment cannot be derived. Top 100 labels hold 45.7% of net.
- **Zero-priced lines are probably excluded.** 713 of 716 no-net lines in 2023 carry margin equal to minus cost (₱2,350,442.85). Inference: the source treats them as zero-priced issues, but that needs client confirmation. The 59.03% margin is on the 36,798-row population (₱566,954,921.92 net), not all eligible net.
- **Model release is empty.** `model_release_pointer` and `model_release_manifest` have 0 rows, in line with no accepted model.

## Not verified

Live refusal cases and client-layout submission; concurrent runs; whether the head of `medshield_gold.sales_restart_fact_candidate` equals its pinned version 20; `fact_sales_candidate` net total (query type error, not investigated); ownership of `LOSSES` and `PERSONAL` scope.
