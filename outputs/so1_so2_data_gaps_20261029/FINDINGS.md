# SO1–SO2 source gaps and next actions

29 October 2026. Original itemized candidate, contracts excluded. This review
resolves file-content uncertainty and prioritizes remaining factual gaps.

## Resolved in this review

**All ten local project CSVs reconcile to the uploaded originals.** Seven files
match their uploaded source hashes. The 2017, 2021 and 2026 files differ in bytes,
but their ordered parsed CSV field values match after UTF-8 BOM/newline
normalization, with zero different logical records. Order and repeated records
are preserved. No source content was replaced and no BSG rerun is required.

Fresh Gold controls retain 40,171 itemized records, 39,286 net-eligible records,
₱638,015,351.53 eligible net sales, 36,798 margin-supported records and
₱334,666,271.55 supported gross profit. The same margin-supported records have
₱566,954,921.92 net sales. Candidate and independent release gates remain.

The eight highest-absolute-net unsupported-margin cases were traced to stored
Silver payloads, hashes and source references. Independent arithmetic reproduces
their recorded total-cost versus quantity×unit-cost mismatches using the existing
₱0.02 tolerance. The source does not establish whether a correction is needed or which input should be corrected.
No replacement amount was invented.

## Remaining cost and net-value facts

The following are **exclusive primary reasons** for the 2,488 net-eligible rows
whose margin remains unsupported. Their recorded net sales total ₱71,060,429.61.
That amount is a margin-support gap, not lost revenue, missing profit or an
estimated correction.

| Primary reason | Records |
|---|---:|
| Missing recorded acquisition cost | 1,017 |
| Recorded total cost differs from quantity × unit cost | 1,346 |
| Missing recorded gross profit | 124 |
| Recorded gross profit differs from net sales − recorded cost | 1 |

### Rounding sensitivity within the 1,346 cost mismatches

All 1,346 were also traced to hash-verified Silver evidence. Under the explicit
hypothesis that the unit price and total may each carry half-cent rounding
error, the symmetric diagnostic bound is `abs(cost quantity) × ₱0.005 + ₱0.005`.

| Numerical result under that hypothesis | Records | Recorded net sales |
|---|---:|---:|
| Compatible with the bound | 1,095 | ₱47,952,975.13 |
| Beyond the bound | 251 | ₱4,755,626.46 |

The eight highest-value examples all fall within the hypothesis. This explains
why a rounding-policy review is useful; it does not prove source price precision,
rounding method or correct costs. All 1,346 remain margin-excluded under the
current policy. No hypothetical profit is added. Finance can assess the precision
evidence and separately investigate the 251 beyond-bound cases. The
[case table](TOP_COST_CASES.md) includes examples from both groups; the full
[sensitivity record](rounding-sensitivity.json) retains every classification.

The [cost queue](cost-review.json) contains 114 source-file/label/reason groups
with exact uploaded-file hashes and source-row references. Prioritize these
four groups first; together they contain ₱36,879,612.10 recorded net sales:

| Source file | Recorded label | Review | Rows | Recorded net sales |
|---|---|---|---:|---:|
| 2019 | HOSPITAL | Cost formula mismatch | 76 | ₱16,183,106.00 |
| 2025 | HOSPITAL | Cost formula mismatch | 32 | ₱7,811,993.00 |
| 2020 | HOSPITAL | Cost formula mismatch | 93 | ₱6,776,964.48 |
| 2020 | GOVERNMENT | Cost formula mismatch | 177 | ₱6,107,548.62 |

The [finance review tables](TOP_COST_CASES.md) show the largest traced examples
and beyond-bound cases with stored inputs and arithmetic differences.
Finance/source owner reviews recorded quantity, unit cost and total cost against
supporting records. A mathematically calculated alternative is not a verified
replacement. Use the controlled correction path when new facts justify a change.
Uploaded row references belong to their stated file hash; do not treat local
physical row numbers as identical where CSV representations differ.

Another 885 records remain net-ineligible: 884 lack recorded net sales; one has
another stored net-value exclusion. The [net-value queue](net-value-review.json)
retains references without estimating their amounts or treating them as zero.

Negative supported gross profit is a separate review: 469 records have positive
net sales, 366 negative net sales and 44 zero net sales. These strata must not be
combined into a claim of operational losses, physical returns or expiry wastage.
Existing signed financial and eligibility semantics remain unchanged.

## Remaining territory and identity facts

Nine confirmed delivery labels remain mapped. Thirteen other labels remain
unallocated, covering 20,716 records and ₱522,400,455.76 eligible net sales across
the full observed history. GOVERNMENT (₱270,635,618.69) and HOSPITAL
(₱210,738,137.58) account for 92.15% of that unallocated signed-net amount.
They cannot each be assigned wholesale to a province.

The [territory queue](territory-review.json) provides 63 label/year groups.
The required next evidence is a transaction-linked delivery province, retaining
the original channel/accounting label. Regional completeness is still unknown.
Earlier delivery-label confirmations and the retained June delivery-date policy
remain valid and are not asked again.

All ten inspected transaction headers lack explicit stable customer-ID,
SKU-ID and delivery-address columns. This is a structural finding, not proof
that no relevant information exists in separate business records. A delivery
reference or DOCTOR/SalesRep field does not establish a stable account key.
The 5,693 recorded product groups are source-label groups, not 5,693 verified
stock-keeping units. No price-based alias merge or pack conversion was made.
The separately confirmed BUPIRIGHT HOSPITAL ampoule research scope is retained.

## Next work by owner

1. **Finance/source owner:** review source price/total precision using the largest
   examples; investigate the 251 beyond-bound cases and missing-cost/profit rows
   with actual records. No exclusion changes without supported facts or a
   separately reviewed controlled policy.
2. **Sales/source owner:** supply transaction-linked delivery evidence for the
   material GOVERNMENT/HOSPITAL cohorts and a stable account crosswalk if one
   exists. A one-to-one or explicitly reviewed many-to-one source-record join
   must conserve recorded amounts.
3. **Product/inventory owner:** provide stable sellable identifiers and billing
   presentation/unit evidence where product-family or physical-demand analysis
   is required. Stocked periods and inventory evidence are needed for slow movers.
4. **Engineering/analyst:** validate submitted facts, prepare controlled
   corrections/mappings and rerun only affected checks. Supported research can
   continue while factual queues remain unresolved.

The [verification receipt](independent-verification.json) contains actual counts
and checks. No objective score, financial/model publication, clinical priority
or procurement approval is created by this review.
