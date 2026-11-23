import {ITEMIZED_PREVIEW_BINDING} from './itemizedPreviewBinding'

/**
 * Decision 030 (23 Nov 2026, Adrian): the pinned Gold v0 sales are approved as the dashboard's sales data.
 * Bound to one dataset and receipt; any other source stays a candidate. The Gold rows keep their recorded
 * approval flags (hash-bound evidence); this record is the separate business approval.
 * Covers recorded sales only. Forecasts, stock rules, billing units and mappings keep their own status.
 */
export const SALES_APPROVAL = Object.freeze({
  decision: '030',
  approved_by: 'Adrian (project owner)',
  approved_on: '2026-11-23',
  dataset_id: ITEMIZED_PREVIEW_BINDING.datasetId,
  receipt_sha256: ITEMIZED_PREVIEW_BINDING.receiptSha256,
  records: ITEMIZED_PREVIEW_BINDING.expectedRecords,
  covers: 'Recorded sales, January 2017 to September 2026, as held in pinned Gold v0',
  excludes: 'NDA contract lines (decision 026) and lines without a product (decision 029)',
  not_covered: ['forecasts', 'stock rules', 'billing units', 'geographic and product mappings'],
})

export function salesApprovalFor(identity: {dataset_id?: string; receipt_sha256?: string}) {
  return identity.dataset_id === SALES_APPROVAL.dataset_id && identity.receipt_sha256 === SALES_APPROVAL.receipt_sha256
    ? SALES_APPROVAL : undefined
}
