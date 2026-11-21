# Five-month review and advance-order intake — 18 November 2026

Prepared a two-sheet workbook for Sales/source-steward review and prospective aggregate order capture. It contains five prefilled monthly comparisons, 20 unanswered source questions, all 33 assessment cases and an empty revision-preserving order log. No Sales response or real advance order was supplied. No source record, dashboard, active model or accuracy score changed.

The same retained read-only Gold diagnosis recomputes mean_6 WAPE of **32.6732%**. Five months contribute **₱22,768,036.72**, or **56.8136%**, of its absolute error. Government/Hospital signed buyer-label contributions reconcile to the net misses with offsets elsewhere. This localizes investigation; it does not establish genuine growth, a posting error, or information available before forecasting. All spikes remain scored.

## User clarification after template delivery

Adrian subsequently answered the four general questions: genuine recorded sales **Yes**, correct delivery month **Yes**, consistent export coverage **Yes**, documented knowledge before forecast issue **Unknown**. Attribution and limits are retained in `user-confirmation.json`. Use these confirmations for the current interpretation: genuine sales surges remain scored and no correction or exclusion is indicated. These are user statements, not a new independent record audit or dated advance-order archive. They do not establish that the higher sales level will persist. The originally delivered workbook remains the blank source-review template; its twenty blank response fields do not represent the latest conversation status. No new fit, source change or WAPE improvement occurred.

## Use the workbook

**Technical review — 18 November 2026:** the existing template is **ready for order capture** within its 20 reserved rows. The 28 independent saved-file/cutoff checks were rerun and pass; the 31 authoring checks and visual review remain prior evidence. `technical-review.json` binds this limited structural sign-off to the workbook hash. The saved log still has zero entries. This review does not attest order authenticity/completeness, supply an operator receipt, approve business publication or authorize model training. Native Excel interaction remains unverified. The workbook was not modified or closed while in use.

1. On **Forecast review**, Sales/source steward fills amber answer, evidence-reference, reviewer and date cells. Answer genuine sale, correct month, consistent export coverage and known-before-issue separately for each month. A supported “No” to the advance-knowledge question is a valid reviewed answer. An adverse source answer remains a follow-up, not permission to edit Gold. Record source corrections through controlled ingestion.
2. On **Order log**, start with permitted anonymous aggregate event/batch IDs. No customer names or confidential product identities are required. Only affirm custody/linkage when supported by retained source evidence and permitted use. A batch must have a stable, non-overlapping membership definition so the same expected sale is not counted twice.
3. Enter actual availability and capture timestamps as Excel date/time values in **Asia/Manila (+08:00)**. `known_at` is source-backed availability, not a retrospective estimate. `captured_at` is the real archive-capture time. A capture made now cannot validate historical forecast access.
4. Use the first day of the expected delivery month for the typed `planned_month`. Store compatible **net PHP**, not gross contract values or collections. Preserve a genuine zero amount; leave unknown amounts blank.
5. Keep revisions append-only. A reschedule is a higher confirmed revision with its revised planned month. A cancellation is a higher cancelled revision. Retain the prior rows. Select the latest revision available at each forecast cutoff **before** filtering on planned month. Later captures and later cancellations cannot change what the earlier forecast knew.
6. Twenty blank input rows are reserved. In native Excel the table can expand; the entry count and duplicate/status formulas are verified only for rows 13–32. Ask the analyst to extend and recheck the bounded ranges before exceeding those rows. Do not delete or sort columns independently.

“Record captured” checks worksheet completeness and basic consistency only. It does not certify source completeness, authenticity, permissible use or model eligibility. The source operator must retain and verify the complete target-scope archive and attributable receipt. A blank archive is **unknown**, not zero confirmed orders.

## Export and future model gate

`advance_events.csv` is a **header-only** copy of the existing contract, with no invented business rows. Do not export the workbook's formatting or the extra `Entry review` column directly as the analytical CSV. After real records are available, the analyst must normalize columns A–L into the exact header, timezone-aware timestamp strings, `YYYY-MM` month strings, lowercase boolean strings and ungrouped decimal-string PHP amounts, then run the existing validator with an actual source-operator receipt. Native Save As CSV alone does not guarantee that contract.

The existing preflight uses `original_itemized_sales_contracts_excluded`, a **company itemized total** scope. It is not a verified routine-only order signal. A routine-PHP SARIMAX needs a separately registered compatible scope, treatment of the document-value threshold and aggregation, no overlap/double counting, true archived issue-time features and matching outcomes. No scope identity can be assumed from an aggregate amount alone. There is no automatic ingestion or model fitting from this workbook.

The source operator supplies the actual receipt fields defined in `docs/PREDICTIVE_OPERATIONS.md`: schema/status, scope/target, cutoff/verification times, exact export and lineage hashes, and confirmed target-scope completeness. No receipt is generated here because it would not be an independent attestation. Compare a future order-aware candidate against mean_6 on identical targets and timing, and confirm on untouched later months. Existing ETS/blend registrations and the reference model remain unchanged.

## Evidence and reproduction

- Source: `outputs/routine_error_diagnosis_20261118/results.json` and its linked capture, with dataset/table/version/policy retained in the workbook and exact input SHA-256 in `verification.json`. This is reused historical evidence, not a fresh warehouse extraction.
- Authoring: `build.mjs`, using bundled Node and `@oai/artifact-tool`. Re-running rebuilds this blank template and **must not overwrite a populated working copy**.
- Artifact-engine checks: `verification.json`, `formula-scan.ndjson`, `inspection.ndjson`. Synthetic edits are restored before export. Both sheets and source/response/date/evidence regions are rendered and visually reviewed.
- Independent saved-XLSX and canonical revision/cutoff checks: `verify.py`, output `independent-verification.json`.
- Native Excel interaction is unverified. No new model fit, WAPE reduction, prospective validation, data correction or publication approval is claimed.

Accountable role: Business Analyst, applying `.skills/business-analysis-frameworks.md` for owner/action requirements and reusing `.skills/analytics-frameworks.md` and `.skills/testing-standards.md` for matched targets and verification. Coding/technology/security standards apply to the offline builders and anonymous evidence intake. The packaged Spreadsheets skill governs artifact authoring, formulas, rendering and export. No delegation, service restart, shared frontend build or external message was performed.
