const fs=require('node:fs'),path=require('node:path')
;(async()=>{
 const root=path.resolve(__dirname,'../..'),helper=fs.readFileSync(path.join(root,'frontend/e2e/helpers/dashboard.ts'),'utf8')
 const password=process.env.MEDSHIELD_E2E_PASSWORD||helper.match(/MEDSHIELD_E2E_PASSWORD \|\| '([^']+)'/)[1]
 const login=await fetch('http://localhost:5000/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:process.env.MEDSHIELD_E2E_USERNAME||'admin',password})})
 const session=await login.json(), token=session.access_token||session.token,records=[]
 for(const name of ['sectors','abc-research']){
  const start=Date.now(),res=await fetch('http://localhost:5000/api/sales/'+name,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(180000)})
  const body=await res.json();const row={route:name,status:res.status,elapsed_ms:Date.now()-start,timing:res.headers.get('server-timing'),code:body.code,error:res.ok?undefined:body.error,rows:res.ok?(body.rows?.length||body.groups?.length):undefined}
  records.push(row);fs.writeFileSync(path.join(__dirname,'isolated-source-probe.json'),JSON.stringify({at:new Date().toISOString(),records},null,2)+'\n');console.log(JSON.stringify(row))
 }
})().catch(e=>{console.error(e.name+': '+e.message);process.exitCode=1})
