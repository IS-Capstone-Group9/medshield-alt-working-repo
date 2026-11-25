import '../../backend/node_modules/dotenv/config'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
;(async()=>{for(const t of ['workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates','workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_receipt']){
const r=await ex(`DESCRIBE HISTORY ${t} LIMIT 25`,{rowLimit:25});console.log('##',t);for(const x of r.rows as any[])console.log(x.version,x.timestamp,x.operation,(x.userName||'').replace(/@.*/,'@…'),JSON.stringify(x.operationParameters||'').slice(0,160))}})().catch(e=>{console.error('ERR',e.message);process.exit(1)})
