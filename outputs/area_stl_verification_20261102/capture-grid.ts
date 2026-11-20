import {readFileSync,writeFileSync} from 'node:fs'
import {DELIVERY_AREAS,deliveryAreaView} from '../../frontend/services/api/delivery-area-model'
const data=JSON.parse(readFileSync('../outputs/area_stl_verification_20261102/live-source.json','utf8'))
const cases=[]
for(const area of DELIVERY_AREAS)for(let year=2017;year<=2026;year++){
 const view=deliveryAreaView(data,[...new Set([area,'QUEZON'])],String(year),String(year-1),12)
 cases.push({area,year,common:view.common,matched:view.matched,areas:view.areas.map(r=>({area:r.area,summary:r.summary,current:r.current,previous:r.previous,change:r.change}))})
}
writeFileSync('../outputs/area_stl_verification_20261102/comparison-grid.json',JSON.stringify(cases,null,2))
console.log(JSON.stringify({cases:cases.length}))
