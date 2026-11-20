const fs=require('node:fs'),path=require('node:path'),url=require('node:url');
const log=process.env.MEDSHIELD_FIXTURE_TRACE,root=path.resolve(process.cwd(),'../outputs');
const append=fs.appendFileSync.bind(fs),seen=new Set();
function record(input){try{const p=path.resolve(input instanceof URL?url.fileURLToPath(input):String(input));if(p.startsWith(root+path.sep)&&!p.includes('ci_fixture_packaging_20261031')&&!seen.has(p)){seen.add(p);append(log,JSON.stringify(p)+'\n')}}catch{}}
for(const name of ['readFileSync','readFile']){const original=fs[name];fs[name]=function(p,...args){record(p);return original.call(this,p,...args)}}
const original=fs.promises.readFile;fs.promises.readFile=function(p,...args){record(p);return original.call(this,p,...args)}
