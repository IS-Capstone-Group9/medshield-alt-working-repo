# Local source technical review — 6 November 2026

**Technical reconciliation passed; business/source approval remains pending.** Data Analyst, self-review, current base revision `2292400`. No source files, runtime, warehouse data, model choices or approval flags changed.

## What was verified

- Reparsed all 62,065 preserved physical lines from the ten original CSVs using the reviewed canonical parser, without Spark or table writes.
- Reconstructed 40,171 itemized rows, 39,286 eligible-net rows and ₱638,015,351.53 eligible signed net, matching the pinned runtime controls.
- Validated the accepted-category package against its manifest/file hashes and the runtime master checksum. Category acceptance does not approve physical SKU/unit identity.
- Reproduced all six buckets covering the 3,343 unreviewed-source itemized records.
- Reconstructed the runtime record-key checksum exactly from the uniquely matching reconciled source manifest.
- Rejected changed CSV field content and a deliberately false source digest. Confirmed that a valid checksum still returns UNREVIEWED_SOURCE_EXPORT.
- Verified source files remained unchanged. Thirty-five explicit control assertions passed in addition to canonical parser/package guards.

## Review work, now narrowed

| Population | Count | Next action |
|---|---:|---|
| Net-measure exclusion | 5 | Review source evidence first; no net value was imputed |
| Financial source check | 87 | Check stored financial/quantity/cost evidence |
| Quantity meaning check | 32 | Confirm meaning of separate sales/cost quantities; do not invent pack conversions |
| Transaction date check | 292 | Confirm recorded delivery dates versus source month/year; do not re-date by filename |
| Other unreviewed itemized rows | 2,927 | Technical triage found no selected priority flag; business source review still pending |
| Withheld identity-review physical lines | 29 | Separate parser-disposition review; not included in the 3,343 itemized population |
| Withheld possible-repeat physical lines | 48 | Verify repeat versus legitimate repeated line before any disposition change |

The 416 priority itemized rows are a subset of 3,343; the 77 withheld lines are a separate population. Priority classes are mutually exclusive triage reasons in net/financial/quantity/date order; each row retains all parser flags. Flags such as derived margin or dash interpreted as zero are retained as transformation evidence, not automatically treated as errors.

[Priority source locators](priority-review.csv) and [withheld-line locators](excluded-line-review.csv) contain local/runtime source IDs, physical row references, flags and blank owner/evidence fields. No raw financial records are copied. [Bucket controls](bucket-review.csv) retain aggregate reconciliation. Reviewers use the original export and supporting evidence, then record an actual disposition/reference; these files do not themselves modify or approve data.

## Cross-year and duplicate scope

The 2026 file has 3,431 physical lines: 3,343 itemized candidates and 88 other preserved lines, including the 77 review dispositions. Sixteen itemized entries have December 2025 transaction dates and remain historical-backfill candidates. No exact cross-file business-fingerprint repeats involving the retained 3,343-item review population were found. That does not declare the entire source duplicate-free: the 48 withheld possible-repeat lines retain their separate review status. No row was deduplicated by this audit.

## Representation identity matters

Local source bytes yield dataset `087bcd6e5b73faa627eca25fd555fdf09865f8b0da3c1ab952be3009eac10308`; the dashboard remains pinned to `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`. The 2017, 2021 and 2026 copies have exact-hash-verified newline/BOM representation differences. Normalized decoded content agrees; byte identity does not. Reconstructed pinned row keys match the runtime checksum, but no local source was rewritten and the local dataset ID was not substituted for the runtime ID. Future ingestion must retain actual byte provenance and the controlled candidate/activation process.

The first audit assumed BOM-only variants and stopped at 2017. That failed assumption is retained in `attempt-1.json` and the original audit script; the successful audit matches only finite, previously reconciled hash alternatives and verifies normalized content.

## Remaining decisions

Recognized SKU/unit/pack/customer-ID/address header tokens were not present in the inspected 2026 export schema. Price/quantity columns and packaging words do not establish billed-unit or stable business identity. The separately confirmed ampoule study remains narrow research evidence.

Source steward: review the five net-measure exclusions first, then the remaining financial/quantity/date and withheld-line locators. Catalog owner: provide source-linked SKU/pack interpretation. Any accepted correction goes through the controlled Databricks pipeline and a new source identity/re-evaluation; do not overwrite pinned Gold or silently repair historical targets. Model owner: retain current frozen research choices until the evidence justifies a registered development-only experiment. No accuracy improvement or operational approval is established here.

## Reproduction and evidence

`python -X utf8 outputs/source_review_20261106/review.py` performs local reads and in-memory candidate reconstruction only. It does not call `run_original_layer`, Spark, provider APIs or dashboard fallback paths. Archive existing fixed-name receipts before a repeat. `verification.json` binds source/code/output hashes. Source parsing reuses the canonical implementation; receipt/row-key/Decimal conservation checks do not constitute an independent invoice or business-truth audit.

Applied analytics, database/lineage, testing, security and coding guidance. User direction remains local-only data/model validation; no agents were delegated and no hosted work occurred.
