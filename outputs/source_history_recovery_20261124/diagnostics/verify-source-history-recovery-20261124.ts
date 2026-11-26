import '../backend/node_modules/dotenv/config'
import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {readOriginalItemizedRelease} from '../backend/src/originalItemizedSource'
import {loadDatabricksDashboardSnapshot,getDatabricksSalesSummary} from '../backend/src/databricksDashboard'
import {executeDatabricksStatement as execute} from '../backend/src/databricks'
import {ITEMIZED_PREVIEW_BINDING as pin} from '../backend/src/itemizedPreviewBinding'
async function main(){
 const source=await readOriginalItemizedRelease()
 assert.equal(source.dataset_id,pin.datasetId);assert.equal(source.fact_delta_version,0)
 console.log('Pinned-source validation passed; checking dashboard and summary readers.')
 const [snapshot,summary]=await Promise.all([loadDatabricksDashboardSnapshot(),getDatabricksSalesSummary({})])
 assert.equal(snapshot.totals.total_transactions,pin.expectedRecords)
 assert.equal(summary.counts.rows,pin.expectedRecords)
 assert.ok(Math.abs(snapshot.totals.total_revenue-Number(pin.expectedNet))<0.000001)
 assert.ok(Math.abs(summary.sums.net_cost!-Number(pin.expectedNet))<0.000001)
 const before=JSON.parse(readFileSync('../outputs/source_history_recovery_20261124/history-before.json','utf8'))
 const histories=[]
 for(const original of before.histories){
  const q=original.table.split('.').map((part:string)=>'`'+part+'`').join('.')
  const rows=(await execute(`DESCRIBE HISTORY ${q} LIMIT 26`,{rowLimit:26})).rows
  const profile=rows.map(row=>({version:row.version,timestamp:row.timestamp,operation:row.operation,
   operation_parameters:row.operationParameters,operation_metrics:row.operationMetrics}))
  assert.deepEqual(profile,original.rows,'Source history changed during recovery')
  histories.push({table:original.table,latest_version:rows[0].version,unchanged:true})
 }
 const health=await fetch('http://127.0.0.1:5000/api/health')
 const anonymous=await fetch('http://127.0.0.1:5000/api/financial/dashboard')
 assert.equal(health.status,200);assert.equal(anonymous.status,401)
 const report={status:'PASS_LIVE_SOURCE_AND_DASHBOARD_RECOVERY',checked_at:new Date().toISOString(),dataset_id:source.dataset_id,
  analytical_version:0,source_validation:'passed without diagnostic overrides',dashboard:{records:snapshot.totals.total_transactions,
   net_sales:snapshot.totals.total_revenue,monthly_points:snapshot.monthly.length},summary:{records:summary.counts.rows,net_sales:summary.sums.net_cost},
  histories,local_gateway_health:health.status,anonymous_dashboard:anonymous.status,warehouse_writes:0}
 writeFileSync('../outputs/source_history_recovery_20261124/live-recovery.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'})
 console.log(JSON.stringify(report,null,2))
}
main().catch(error=>{console.error(error instanceof Error?error.message:'Live recovery verification failed');process.exitCode=1})
