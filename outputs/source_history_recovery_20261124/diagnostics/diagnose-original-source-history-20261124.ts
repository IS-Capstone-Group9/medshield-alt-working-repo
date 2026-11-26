import '../backend/node_modules/dotenv/config'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {executeDatabricksStatement as execute} from '../backend/src/databricks'
import {ITEMIZED_PREVIEW_BINDING as pin} from '../backend/src/itemizedPreviewBinding'

async function main(){
  const histories=[]
  for(const table of [pin.itemizedTable,pin.receiptTable]){
    const quoted=table.split('.').map(part=>'`'+part+'`').join('.')
    const result=await execute(`DESCRIBE HISTORY ${quoted} LIMIT 26`,{rowLimit:26,timeoutMs:90000})
    histories.push({table,rows:result.rows.map(row=>({version:row.version,timestamp:row.timestamp,operation:row.operation,
      operation_parameters:row.operationParameters,operation_metrics:row.operationMetrics}))})
  }
  const directory=resolve('../outputs/source_history_recovery_20261124')
  mkdirSync(directory,{recursive:true})
  const result={checked_at:new Date().toISOString(),dataset_id:pin.datasetId,analytical_version:0,histories,warehouse_writes:0}
  writeFileSync(resolve(directory,'history-before.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'})
  console.log(JSON.stringify(result,null,2))
}
main().catch(error=>{console.error(error instanceof Error?error.message:'Source history diagnosis failed');process.exitCode=1})
