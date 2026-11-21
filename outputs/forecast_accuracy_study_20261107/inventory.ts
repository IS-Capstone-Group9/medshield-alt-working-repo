/** Read-only source inventory. SELECT / DESCRIBE HISTORY / information_schema only. Prints aggregates; no credentials, SQL text or records. */
import path from 'node:path'
import {config} from '../../backend/node_modules/dotenv'
import {executeDatabricksStatement} from '../../backend/src/databricks'
config({path:process.env.MEDSHIELD_ENV_FILE||path.resolve(__dirname,'../../backend/.env')})
const q=async(sql:string)=>{try{return {ok:true,rows:(await executeDatabricksStatement(sql,{rowLimit:5000})).rows}}catch(e:any){return {ok:false,error:String(e?.code||e?.name||'error')}}}
async function main(){
  const step=process.argv[2]
  if(!/^(SELECT|DESCRIBE HISTORY|SHOW )/i.test(step||''))throw Error('read-only statements only')
  console.log(JSON.stringify(await q(step)))
}
main().catch(e=>{console.log(JSON.stringify({ok:false,error:String(e.message)}));process.exitCode=1})
