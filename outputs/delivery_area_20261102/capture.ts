import '../../backend/node_modules/dotenv/config'
import {readDeliveryAreaReview} from '../../backend/src/deliveryAreaReview'
import {writeFileSync} from 'node:fs'
readDeliveryAreaReview().then(data=>{writeFileSync('../outputs/delivery_area_20261102/live-source.json',JSON.stringify({checked_at:new Date().toISOString(),...data},null,2));console.log(JSON.stringify({status:'PASS_LIVE_AREA',source:data.regional.source,rows:data.area_months.length}))}).catch(()=>{console.error('LIVE_AREA_SOURCE_FAILED: source access or validation; no credentials logged');process.exitCode=1})
