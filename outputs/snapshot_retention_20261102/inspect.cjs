const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'../..')
require(path.join(root,'backend/node_modules/dotenv')).config({path:path.join(root,'backend/.env'),quiet:true})
const {executeDatabricksStatement:execute}=require(path.join(root,'backend/src/databricks.ts'))
const {ITEMIZED_PREVIEW_BINDING:b}=require(path.join(root,'backend/src/itemizedPreviewBinding.ts'))
const tables=[b.receiptTable,b.itemizedTable,b.itemizedTable.replace('_itemized_candidates','_contract_candidates')]
async function main(){
 const result=[]
 for(const table of tables){
  const q=table.split('.').map(x=>'`'+x+'`').join('.')
  const history=await execute(`DESCRIBE HISTORY ${q} LIMIT 26`,{rowLimit:26})
  const props=await execute(`SHOW TBLPROPERTIES ${q}`,{rowLimit:100})
  let pin
  try{const x=await execute(`SELECT COUNT(*) AS records FROM ${q} VERSION AS OF 0`,{rowLimit:1});pin={available:true,records:x.rows[0].records}}
  catch(e){pin={available:false,retention_error:String(e.message).includes('DELTA_UNSUPPORTED_TIME_TRAVEL_BEYOND_DELETED_FILE_RETENTION_DURATION')}}
  result.push({table,history:history.rows.map(({version,timestamp,operation})=>({version,timestamp,operation})),properties:props.rows.filter(x=>/RetentionDuration$/.test(x.key)),pin})
 }
 const out={checked_at:new Date().toISOString(),read_only:true,tables:result}
 fs.writeFileSync(path.join(__dirname,'inspection.json'),JSON.stringify(out,null,2));console.log(JSON.stringify(out))
}
main().catch(e=>{console.error('Inspection failed: '+String(e.message).replace(/https?:\/\/[^\s)]+/g,'[redacted-url]'));process.exitCode=1})
