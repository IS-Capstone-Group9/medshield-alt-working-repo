const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {spawnSync} = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const source = path.join(root, 'frontend');
const target = fs.mkdtempSync(path.join(os.tmpdir(), 'medshield-system-qa-'));
const names = ['app','components','hooks','lib','public','services','types','package.json','package-lock.json','tsconfig.json','next-env.d.ts','next.config.mjs','proxy.ts'];
for (const name of names) fs.cpSync(path.join(source,name),path.join(target,name),{recursive:true});
fs.symlinkSync(path.join(source,'node_modules'),path.join(target,'node_modules'),'junction');
const result = spawnSync(process.execPath,[path.join(target,'node_modules/next/dist/bin/next'),'build','--webpack'],{
  cwd:target,env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',NEXT_PUBLIC_API_BASE_URL:'http://localhost:5000',NEXT_PUBLIC_SUPABASE_URL:'',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:''},encoding:'utf8',maxBuffer:20_000_000
});
fs.writeFileSync(path.join(__dirname,'isolated-build.log'),`${result.stdout||''}\n${result.stderr||''}`);
fs.writeFileSync(path.join(__dirname,'isolated-build.json'),JSON.stringify({exit_code:result.status,isolated_source:target,shared_dev_cache_used:false,environment_files_copied:false,dependency_junction:true,command:'node node_modules/next/dist/bin/next build --webpack'},null,2));
console.log(`Isolated build exit: ${result.status}`);
process.exit(result.status??1);
