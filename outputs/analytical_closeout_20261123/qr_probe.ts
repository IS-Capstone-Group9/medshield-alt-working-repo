import '../../backend/node_modules/dotenv/config'
import {readQuarterlyRange} from '../../backend/src/quarterlyRange'
;(async()=>{try{const r:any=await readQuarterlyRange();console.log('OK',r.routine.next)}catch(e:any){console.error('ERR',e?.message,e?.stack?.split('\n').slice(0,4).join(' | '))}})()
