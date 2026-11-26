import '../backend/node_modules/dotenv/config'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {inflateSync} from 'node:zlib'
import {writeFileSync} from 'node:fs'
import {executeDatabricksStatement as execute} from '../backend/src/databricks'
import {ITEMIZED_PREVIEW_BINDING as pin} from '../backend/src/itemizedPreviewBinding'
import {decimalMicros} from '../backend/src/itemizedPreview'
const quote=(table:string)=>table.split('.').map(part=>'`'+part+'`').join('.')
async function main(){
 const [controls,envelope]=await Promise.all([
  execute(`SELECT COUNT(*) AS records, COUNT(DISTINCT source_record_id) AS unique_records,
   SHA2(CONCAT_WS('|',SORT_ARRAY(COLLECT_LIST(source_record_id))),256) AS keys_sha256,
   SUM(CASE WHEN is_net_sales_technically_eligible THEN 1 ELSE 0 END) AS eligible_records,
   CAST(SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS STRING) AS eligible_net
   FROM ${quote(pin.itemizedTable)} VERSION AS OF 0`,{rowLimit:1,timeoutMs:90000}),
  execute(`SELECT dataset_id,record_id,payload_sha256,payload_b64 FROM ${quote(pin.receiptTable)} VERSION AS OF 0`,{rowLimit:2,timeoutMs:90000})
 ])
 assert.equal(controls.rows.length,1);const row=controls.rows[0]
 assert.equal(row.records,String(pin.expectedRecords));assert.equal(row.unique_records,row.records)
 assert.equal(row.keys_sha256,pin.keysSha256);assert.equal(row.eligible_records,String(pin.expectedEligibleRecords))
 assert.equal(decimalMicros(row.eligible_net!),decimalMicros(pin.expectedNet))
 assert.equal(envelope.rows.length,1);const r=envelope.rows[0]
 assert.equal(r.dataset_id,pin.datasetId);assert.equal(r.record_id,'gold_receipt');assert.equal(r.payload_sha256,pin.receiptSha256)
 const bytes=inflateSync(Buffer.from(r.payload_b64!,'base64'),{maxOutputLength:2*1024*1024})
 assert.equal(createHash('sha256').update(bytes).digest('hex'),pin.receiptSha256)
 assert.deepEqual(JSON.parse(bytes.toString('utf8')),pin.expectedGoldReceipt)
 const result={checked_at:new Date().toISOString(),status:'PASS_PINNED_SNAPSHOT_PREFLIGHT',dataset_id:pin.datasetId,
  source_version:0,controls:row,receipt_sha256:pin.receiptSha256,warehouse_writes:0,history_guard_bypassed_for_dashboard:false}
 writeFileSync('../outputs/source_history_recovery_20261124/snapshot-preflight.json',JSON.stringify(result,null,2)+'\n',{flag:'wx'})
 console.log(JSON.stringify(result,null,2))
}
main().catch(error=>{console.error(error instanceof Error?error.message:'Snapshot preflight failed');process.exitCode=1})
