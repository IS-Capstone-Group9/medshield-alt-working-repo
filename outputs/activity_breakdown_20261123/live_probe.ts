import '../../backend/node_modules/dotenv/config'
import {readSegmentReceiptForecast} from '../../backend/src/segmentReceiptForecast'
;(async()=>{const d=await readSegmentReceiptForecast();for(const s of d.segments)console.log(s.id,s.backtest.wape_pct.toFixed(2),s.backtest.coverage_pct.toFixed(1),s.next.period,s.next.forecast,s.next.low.toFixed(1),s.next.high.toFixed(1))})().catch(e=>{console.error('ERR',e.message);process.exit(1)})
