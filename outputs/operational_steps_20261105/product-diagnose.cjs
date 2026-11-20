const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'../..')
process.env.PLAYWRIGHT_BROWSERS_PATH=path.join(process.env.LOCALAPPDATA,'ms-playwright')
const {chromium}=require(path.join(root,'frontend/node_modules/playwright'))
;(async()=>{const browser=await chromium.launch({headless:true});try{
 const page=await browser.newPage(),events=[],errors=[],messages=[]
 page.on('response',r=>{if(new URL(r.url()).pathname.startsWith('/api/'))events.push({path:new URL(r.url()).pathname,status:r.status()})})
 page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api/'))events.push({request:new URL(r.url()).pathname})});page.on('requestfailed',r=>events.push({failed:new URL(r.url()).pathname,error:r.failure()?.errorText}));page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(['error','warning'].includes(m.type()))messages.push(m.text().slice(0,500))})
 const helper=fs.readFileSync(path.join(root,'frontend/e2e/helpers/dashboard.ts'),'utf8')
 const password=process.env.MEDSHIELD_E2E_PASSWORD||helper.match(/MEDSHIELD_E2E_PASSWORD \|\| '([^']+)'/)[1]
 await page.goto('http://localhost:3000/login');await page.fill('#username',process.env.MEDSHIELD_E2E_USERNAME||'admin');await page.fill('#password',password)
 await page.getByRole('button',{name:'Login',exact:true}).click();await page.waitForURL('http://localhost:3000/',{timeout:30000})
 await page.waitForFunction(()=>document.querySelector('.medshield-root')?.dataset.sourceState==='ready',{},{timeout:90000})
 const inspect=()=>page.evaluate(()=>({handlers:Object.fromEntries(['setSalesSectorsData','showPage','renderProductPrioritizationTimeline'].map(k=>[k,typeof window[k]])),enhanced:document.querySelector('.medshield-root').dataset.enhancementsInstalled,active:document.querySelector('.page.active')?.id,abc:document.querySelectorAll('[data-abc-research]').length,nav:document.querySelector('[data-dashboard-page="products"]').outerHTML,source:document.querySelector('#productFinding')?.textContent}))
 await page.evaluate(()=>{window.deferredErrors=[];const original=Promise.allSettled.bind(Promise);Promise.allSettled=(values)=>original(values).then(results=>{for(const r of results)if(r.status==='rejected')window.deferredErrors.push({message:r.reason?.message,stack:r.reason?.stack});return results})});const before=await inspect();await page.locator('[data-dashboard-page="products"]').click();await page.locator('#productPriorityExport:not([disabled])').waitFor({timeout:150000}).catch(()=>{});const after=await inspect()
 const directProbe=await page.evaluate(()=>{try{window.setSalesSectorsData(null,'Diagnostic loading probe');return {passed:true}}catch(e){return {passed:false,error:e.message,stack:e.stack}}});const deferredErrors=await page.evaluate(()=>window.deferredErrors);const result={deferredErrors,directProbe,at:new Date().toISOString(),events,errors,messages,before,after,disabled:await page.locator('#productPriorityExport').isDisabled()}
 fs.writeFileSync(path.join(__dirname,'product-deep-diagnosis.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result))
 }finally{await browser.close()}})().catch(e=>{console.error(e.message);process.exitCode=1})
