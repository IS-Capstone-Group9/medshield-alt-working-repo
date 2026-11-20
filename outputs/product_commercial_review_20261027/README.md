# Product commercial review — 27 October 2026

Adrian requested the best practical analytics for MedShield after the frozen
classifier comparison. Accountable Orchestrator, with sequential Data Analyst,
BI, Frontend, QA and writer self-review. Applied product-management, analytics,
business-analysis, frontend/backend/database, UI, security, coding/testing/stack
and documentation guidance. No separate reviewer or delegated agent participated.

## Delivered and how to use it

Refresh **Product Prioritization → Commercial review**. Existing observed
ABC/concentration charts stay primary. The new section adds selected-period net
sales, supported gross profit, matching-revenue margin and supported-record
coverage. It uses existing authenticated Gold detail from `/api/sales/sectors`;
there is no new endpoint, source fallback, model activation or table write.

Choose a period and category, then a review focus:

- **Largest positive-sales contributors:** compare revenue contribution with
  supported profit and evidence coverage.
- **Recorded sales declines:** investigate the largest signed falls among labels
  observed on both sides of a comparable date window.
- **Negative supported gross profit:** inspect costs, discounts, credits and source
  records before treating an amount as a business loss.
- **Margin evidence gaps:** prioritize financially material labels whose profit
  record support is incomplete or unknown.

The table shows up to 15 rows. **Export review rows** includes the complete focused
queue, exact amounts, comparison bounds/months, source statuses, dataset/table/
version/policy/receipt identity and false publication flag. Missing amounts export
as blank, not zero. **Inspect records** opens the existing filtered source drilldown.
Keyboard focus returns to the selector after changing focus. Failed/unavailable
source data clears the section and removes stale export controls.

Review always uses the full selected period/category before the existing Top %
display filter. It does not silently inherit table search/paging or treat a short
cohort as the whole population. Itemized product analytics exclude contracts;
changing Financial scope cannot invent contract product allocations.

## Findings that support immediate investigation

Select custom dates **2026-01-01 to 2026-09-30**, then **Medical**. Medical is the
accepted broad category of medicine/supplies/equipment labels, not certified SKUs
or clinical priority. Compare the same January–September 2025 company months.

| Recorded Medical evidence | Verified finding |
|---|---:|
| Selected net sales | PHP108,307,262.54 |
| Supported gross profit | PHP55,245,417.84 |
| Matching margin revenue | PHP104,338,398.76 |
| Weighted margin on that matching revenue | 52.9483% |
| Margin record support | 2,267 / 2,337 = 97.0047% |
| Labels with comparable signed sales declines | 72 |
| Labels with negative supported gross profit | 2 |
| Labels with incomplete/unknown margin record support | 64 |

These queues overlap and must not be added as unique counts. Company/category
growth does not mean every product grew. Recorded Medical net increased 80.28%
on the matching company months while the 72 comparable labels above declined.
This is recorded financial growth, not certified medicine demand or completeness.

The largest recorded declines include ENDOPROST 250MCG/ML (PHP1,583,100.00),
EXECORE 500MG TAB (PHP651,585.00) and ZINACARE 750MG W/ DILUENT (PHP591,600.00).
Check label/pack identity changes, prices/discounts, supply availability and
reporting coverage before attributing a decline to demand. No absent label is
treated as a zero sale or assigned a fabricated minus-100% growth rate.

ELCILLIN has supported gross profit of -PHP23,621.50 and CLONISUR -PHP346.70.
These warrant record/cost/discount verification, not automatic discontinuation.
SHARJVAX leads the margin-gap queue with PHP9,879,025.00 recorded sales and
96.77% margin-record support; CLINTOP and HYTRIX follow. Missing profit support
is not silently filled and coverage is not a probability of financial accuracy.
The 2026 source remains marked `UNREVIEWED_SOURCE_EXPORT`; technical eligibility
and accepted categories do not grant financial publication or SKU approval.

## Calculation and comparison contract

Supported profit and its revenue basis are summed from the same paired rows.
Margin is 100 × paired profit / paired revenue, only with a positive denominator.
Signed/zero amounts remain observable; nonpositive bases have unavailable rates.
Gross profit is before operating expenses, not company net profit. Coverage is
paired supported records / retained records, including records with no eligible
net revenue. Aggregate rows without eligible counts cannot manufacture coverage.

Money accumulates as integer micro-PHP before display conversion. This avoids
binary floating-point drift creating tiny false sales declines. Estimates are
excluded; source statuses and unavailable values remain explicit.

Comparable growth requires a valid non-overlapping date range of at most 366 days
and exact dated source detail. Its prior window shifts back one calendar year,
clamping leap-day bounds to February 28. Only months with company observations in
both windows enter comparison, before category/product filtering. Unmatched
months are listed. Products require eligible observations on both sides for a
signed change and a positive prior basis for a percentage. Selected-scope money
and matched-window change are distinct fields; product completeness is uncertified.
All-history or otherwise unsupported windows explicitly disable decline selection,
rather than claim there were zero declines. No zero-filled source months are added.

Raw labels are not verified SKU families, geography or account identities.
Financial adjustments do not prove physical returns. A declining label or C class
does not establish dead stock, inventory availability, lead times, reorder quantity
or permission to purchase. The [evaluated classifier](../original_abc_evaluation_20261027/README.md)
remains research, with no predictions driving these queues.

## Actual verification

- Fresh read-only Gold detail: all 40,171 records, 5,693 labels, 39,286 net-eligible
  records, PHP638,015,351.53 net, PHP334,666,271.55 supported profit and
  PHP566,954,921.92 paired revenue reconcile. Source identity rechecked after read.
- 20 actual period/category views, including rolling and partial-day windows.
- 13 targeted/preserved product tests pass: paired weighting/support, unavailable
  rows, signed/zero/aggregate evidence, month matching, exact dates/leap bounds,
  nonpositive bases, malformed contribution and decimal accumulation.
- Separate Python Decimal recomputation: 192,172 money/rate assertions across the
  captured actual views, plus product/count/status/queue checks.
- Actual compiled renderer with isolated DOM: 80 scope/focus combinations,
  24,164 exported rows, 68 record-inspection actions, empty/unavailable/recovery,
  formula-safe export and full combined dashboard-script syntax pass.
- Frontend types and scoped ESLint, backend script types and scoped diff checks
  pass. Next dev remains running; no simultaneous Next build was run.

Evidence: [live controls](live-verification.json), [captured views](test-views.json),
[independent reconciliation](independent-verification.json),
[compiled UI checks](compiled-ui-verification.json), [source capture](live-input.json).
Captured local evidence is audit-only and never a runtime fallback. The initial
compiler check exposed an audit script outside the backend root; it now lives
with this packet. The compiled test loader was corrected to resolve the project's
`@/` alias before the full engine syntax check passed. No suppressed failed check.

Supported browser control was already disabled in Work settings; real signed-in
visual/responsive review remains unverified. No browser/session workaround was
used. Working Chapters 4–5 add the bounded result; DOCX/PDF not regenerated.
No warehouse/source/approval/model pointer was changed and no model was trained.

## Reproduce and next owner

From repository root:

```powershell
.venv-predictive/Scripts/python.exe outputs/product_commercial_review_20261027/verify.py
node frontend/e2e/product-commercial-contracts.cjs
```

From `backend/`:

```powershell
node --import tsx --test tests/product-commercial-review.test.ts tests/descriptive-products.test.ts
node --import dotenv/config --import tsx ../outputs/product_commercial_review_20261027/verify-live.ts
```

The last command performs fresh read-only Gold verification. Add `--captured` to
recompute a previously captured audit input without querying the warehouse; it
writes a separately labeled calculation receipt. This is not a runtime mode.

Next Adrian/source owner inspects the queued records and resolves identity,
cost/discount and missing margin evidence. Frontend QA finishes signed-in visual
review when supported access is available. Engineering can subsequently expose
the frozen classifier comparison as separate research; operational replenishment
still needs verified inventory/supplier/lead-time/expiry evidence. No Databricks
layer rerun or repeated SO1 acceptance is needed to use this review.
