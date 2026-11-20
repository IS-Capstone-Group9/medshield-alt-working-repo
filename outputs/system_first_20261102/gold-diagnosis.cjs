const path = require('node:path')
const fs = require('node:fs')
const root = path.resolve(__dirname, '../..')
require(path.join(root, 'backend/node_modules/dotenv')).config({path:path.join(root,'backend/.env'),quiet:true})
const secrets = Object.entries(process.env).filter(([k,v]) => /TOKEN|SECRET|PASSWORD|KEY|HOST/.test(k) && v && v.length > 5).map(([,v])=>v)
function safe(value) {
  let s=String(value || '')
  for(const secret of secrets) s=s.split(secret).join('[redacted]')
  return s.replace(/https?:\/\/[^\s)]+/g,'[redacted-url]').replace(/Bearer\s+\S+/gi,'Bearer [redacted]').slice(0,2200)
}
const events=[]
const original=global.fetch
global.fetch=async(...args)=>{
  const response=await original(...args)
  const body=await response.clone().json().catch(()=>({}))
  events.push({http_status:response.status,statement_state:body.status?.state,error_code:body.status?.error?.error_code || body.error_code,message:safe(body.status?.error?.message || body.message)})
  return response
}
const timeout=setTimeout(()=>finish({status:'TIMEOUT'}),45000)
function finish(result){clearTimeout(timeout);const out={checked_at:new Date().toISOString(),read_only:true,...result,events};fs.writeFileSync(path.join(__dirname,'gold-diagnosis.json'),JSON.stringify(out,null,2));console.log(JSON.stringify(out));process.exit(result.status==='PASS'?0:1)}
;(async()=>{try{const {getDatabricksSalesStatus}=require(path.join(root,'backend/src/databricksDashboard.ts'));await getDatabricksSalesStatus();finish({status:'PASS'})}catch(e){finish({status:'FAILED',error_name:e?.name,message:safe(e?.message)})}})()
