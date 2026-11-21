# Source-linked commercial case review

27 October 2026, Asia/Manila. Accountable Data Analyst, with sequential frontend,
QA and writer self-review. Applied analytics/database guidance to source and metric
reconciliation, and coding, testing, security, frontend/UI and documentation
guidance to implementation. No independent human reviewer or delegated agent.

## Decision implemented

Commercial review now displays **net sales without paired margin support** beside
record-count coverage and in each product's evidence. The margin-gap queue sorts
by that signed unsupported net amount, descending, then positive sales and reporting
key. Full-queue CSV adds the value and a v2 metric-policy identifier. Missing profit
is not filled; no source correction or purchasing rule is activated.

For January–September 2026 Medical, **PHP3,968,863.78** of eligible recorded net
sales lacks paired margin support. This is an amount needing evidence, not an
estimate of loss or recoverable profit. Signed credits remain signed and
unavailable net remains unavailable. Record-count coverage is not monetary coverage.

CLINTOP shows why this matters: 8 of 9 records have margin support, but the
unsupported record contains **PHP829,080 of PHP876,330 recorded net sales**.
It carries TRANSFER_VALUE_FORMULA_MISMATCH. This identifies a recorded quality
flag; it does not independently certify quantity/unit inputs or a corrected cost.
CLINTOP now leads the Medical margin-gap queue, followed by GENVAC-PEPIA and VAXPRO.
Their exact unsupported amounts and current order are retained in the verified
complete review views.

## Eight initial cases checked against fresh Gold

The initial cohort comprises three leading comparable declines, both negative-profit
labels and three margin-gap labels selected under the earlier positive-sales ordering.
It contains **121 unique source records and 11 label/year control groups**.
The receipt preserves that exact selection and old-view hash; no prior evidence
was silently rebound to the new ranking.

The revised monetary ordering additionally elevates GENVAC-PEPIA and VAXPRO.
Their aggregate amounts reconcile to the complete captured Gold detail, but
they are not presented as record-level cases in the initial eight-case audit.
Source owners can inspect them in the updated queue.

### Negative supported gross profit

| Label | Jan–Sep 2026 recorded net PHP | Supported recorded cost PHP | Supported gross profit PHP |
|---|---:|---:|---:|
| ELCILLIN | 8,578.50 | 32,200.00 | -23,621.50 |
| CLONISUR | 3,643.30 | 3,990.00 | -346.70 |

Both reconcile to recorded net minus recorded acquisition cost. ELCILLIN has
one negative supported record. CLONISUR has one negative record of **-PHP2,851.20**
and a positive **PHP2,504.50** offset, leaving -PHP346.70 for the label.
These checked fields do not contain an aggregation error. Arithmetic consistency
does not validate the business cost, discount or pack basis. Verify the source
and invoice/credit terms before changing anything or stopping purchases.

### Largest recorded declines

| Label | Jan–Sep 2025 net PHP | Jan–Sep 2026 net PHP | Change PHP | Eligible source lines, prior → current |
|---|---:|---:|---:|---:|
| ENDOPROST 250MCG/ML | 1,592,700.00 | 9,600.00 | -1,583,100.00 | 7 → 1 |
| EXECORE 500MG TAB | 658,725.00 | 7,140.00 | -651,585.00 | 19 → 2 |
| ZINACARE 750MG W/ DILUENT | 2,045,950.00 | 1,454,350.00 | -591,600.00 | 18 → 13 |

A fixed count-first accounting bridge separates changes in eligible source-line
count from changes in mean recorded net per eligible line. Unrounded effects
conserve the exact recorded change. This is not product quantity, unit price,
order/customer count or causal demand attribution. Check missing coverage,
label/pack changes, large one-off records, prices/discounts and supply availability
before attributing these falls to reduced demand.

### Initially audited margin gaps

| Label | Unsupported margin records | Eligible net in those records PHP | Relevant recorded flags |
|---|---:|---:|---|
| SHARJVAX | 1 | 115,000.00 | MISSING_GROSS_MARGIN; month/delivery discrepancy also recorded |
| CLINTOP | 1 | 829,080.00 | TRANSFER_VALUE_FORMULA_MISMATCH |
| HYTRIX | 2 | 87,320.80 | Missing margin; one record also lacks net/quantity/cost-quantity fields |

Full source flags and source references are retained in [case results](results.json),
[fresh case capture](source.json) and [owner reference details](CASE_DETAILS.md).
Flags are observations, not proven root causes. Missing margin/cost/net is not
silently derived, averaged or approved.

## Actual verification

- Fresh original Gold Delta 0 read: 121 unique records, independent warehouse
  controls and prior review amounts agree; source release rechecked after read.
- Six case tests and 14 product regressions pass. Separate Fraction arithmetic
  checks 154 monetary/bridge assertions without importing the analyzer.
- The complete review uses the prior hash-pinned 40,171-record Gold capture.
  Twenty scope/category views pass 211,394 separate Decimal assertions plus
  count/status/queue checks. Prior capture remains audit-only; runtime uses the
  existing authenticated Gold detail endpoint.
- Compiled actual UI/table/CSV checks cover 80 scope/focus combinations and
  24,164 exported rows, including the new unsupported-net field, source inspection,
  empty/unavailable/recovery, formula protection and full combined-engine syntax.
- Frontend types/scoped lint and backend script types pass. No Next build was
  run alongside dev. Introduced evidence/paper links and actual claims are checked.
- No source, warehouse, approval or model-pointer write and no training. Export
  provenance and false financial/model approval flags remain unchanged.

Evidence: [case arithmetic](case-independent-verification.json),
[full-view arithmetic](review-independent-verification.json),
[compiled UI checks](compiled-ui-verification.json),
[current views](test-views.json), [source-capture reference](review-input.json).

Supported browser use remains disabled, so signed-in visual/responsive review is
unverified without bypass. The initially stopped local development services were
started using their existing commands; frontend root/backend health return 200
and unauthenticated analytical access returns 401. This is service/auth verification,
not signed-in visual acceptance. Working Markdown paper updates do not regenerate
DOCX/PDF or establish academic acceptance.

## Next action and owner

Adrian/source owner opens **Product Prioritization → Commercial review**, selects
January–September 2026 and Medical, then chooses **Margin gaps by unsupported
net sales**. Inspect CLINTOP, GENVAC-PEPIA and VAXPRO for monetary evidence gaps,
and review the two negative-profit cases using their source references.
Confirm the business facts before any source correction or stocking decision.
All source-owner conclusions remain pending; no repeat SO1 approval or
Bronze/Silver/Gold rerun is needed.

## Reproduction

From repository root:

    .venv-predictive/Scripts/python.exe -m unittest services.tests.test_commercial_case_review -v
    .venv-predictive/Scripts/python.exe -m services.analytics_service.commercial_case_review --directory outputs/commercial_case_review_20261027
    .venv-predictive/Scripts/python.exe outputs/commercial_case_review_20261027/verify-cases.py
    .venv-predictive/Scripts/python.exe outputs/commercial_case_review_20261027/verify-review.py
    node frontend/e2e/product-commercial-contracts.cjs

From backend/, the fresh extractor is:

    node --import tsx scripts/extract-commercial-cases.ts

Source capture is exclusive-write; a duplicate extraction refuses overwrite.
To recompute current review views from the explicit earlier capture, from backend/:

    node --import tsx ../outputs/commercial_case_review_20261027/recompute-review.ts

Local packets are audit evidence, never runtime analytical fallback or approvals.
