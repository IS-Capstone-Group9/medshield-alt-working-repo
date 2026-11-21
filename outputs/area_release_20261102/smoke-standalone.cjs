const {spawn}=require('node:child_process');const {createServer}=require('node:net');const fs=require('node:fs');const path=require('node:path');
(async()=>{
 const temporary=createServer();await new Promise(resolve=>temporary.listen(0,'127.0.0.1',resolve));const port=temporary.address().port;await new Promise(resolve=>temporary.close(resolve));
 const cwd=path.resolve(__dirname,'candidate/frontend/.next/standalone');const child=spawn(process.execPath,['server.js'],{cwd,windowsHide:true,env:{...process.env,NODE_ENV:'production',HOSTNAME:'127.0.0.1',PORT:String(port)},stdio:['ignore','pipe','pipe']});let diagnostics='';child.stdout.on('data',b=>diagnostics+=b);child.stderr.on('data',b=>diagnostics+=b);
 try{
  let response;for(let i=0;i<100;i++){try{response=await fetch(`http://127.0.0.1:${port}/login`);if(response.ok)break}catch{}await new Promise(resolve=>setTimeout(resolve,200))}
  if(!response?.ok)throw Error('Standalone login unavailable');const html=await response.text();if(!html.includes('username')||!html.includes('password'))throw Error('Login fields absent');
  const assets=[...new Set([...html.matchAll(/(?:src|href)="([^\"]*\/_next\/static\/[^\"]+)"/g)].map(m=>m[1]))];if(!assets.length)throw Error('No static assets');
  const checked=[];for(const asset of assets){const r=await fetch(`http://127.0.0.1:${port}${asset}`);if(!r.ok)throw Error('Asset unavailable');checked.push({path:asset,status:r.status,bytes:(await r.arrayBuffer()).byteLength})}
  const result={status:'PASS',checked_at:new Date().toISOString(),scope:'isolated_production_standalone_login_and_assets',login_status:response.status,static_assets:checked,authenticated_analytics_verified:false,production_deployed:false};fs.writeFileSync(path.join(__dirname,'standalone-smoke.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({status:'PASS',login:200,assets:checked.length}));
 }finally{child.kill();await new Promise(resolve=>child.once('exit',resolve))}
})().catch(()=>{console.error('Standalone smoke failed; no credentials logged');process.exitCode=1});
