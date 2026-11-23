import assert from 'node:assert/strict'
import test from 'node:test'
import {SALES_APPROVAL, salesApprovalFor} from '../src/salesApproval'
import {ITEMIZED_PREVIEW_BINDING} from '../src/itemizedPreviewBinding'

test('decision 030 approves only the pinned dataset and receipt', () => {
  const pinned = {dataset_id: ITEMIZED_PREVIEW_BINDING.datasetId, receipt_sha256: ITEMIZED_PREVIEW_BINDING.receiptSha256}
  assert.equal(salesApprovalFor(pinned)?.decision, '030')
  assert.equal(salesApprovalFor({...pinned, receipt_sha256: '0'.repeat(64)}), undefined)
  assert.equal(salesApprovalFor({...pinned, dataset_id: 'f'.repeat(64)}), undefined)
  assert.equal(salesApprovalFor({}), undefined)
})

test('the approval covers sales only, not forecasts, stock rules or units', () => {
  assert.equal(SALES_APPROVAL.records, 40171)
  for (const item of ['forecasts', 'stock rules', 'billing units']) assert.ok(SALES_APPROVAL.not_covered.includes(item))
  assert.ok(Object.isFrozen(SALES_APPROVAL))
})
